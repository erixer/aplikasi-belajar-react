// Mini renderer for learner code (server-side).
//
// The artifact's client bundle runs in a closed VM where dynamic code
// execution (Function/eval) is unavailable, so learner code is executed
// here instead: Sucrase transforms the JSX/ESM to CJS, and the module
// runs against a small React-compatible shim (createElement + useState +
// useEffect + friends) implemented below. The shim walks the element
// tree itself, keeps hook state per component instance, runs effects
// (fetch included — the server can reach the practice API), serializes
// to HTML for the preview, and can apply synthetic interactions
// (typing, clicking, submitting) so exercise checks test real behavior.
//
// Executions are serialized through a promise queue: hook context is
// module-level during the synchronous render walk.

import { transform } from "sucrase";

export interface CheckStepLike {
  type: "type" | "click" | "wait" | "expectText" | "expectCount" | "expectValue" | "expectCode";
  target?: string;
  value?: string;
  text?: string;
  label?: string;
  pattern?: string;
  ms?: number;
  count?: number;
  soft?: boolean;
}

export interface ExecOutcome {
  label: string;
  status: "pass" | "fail" | "manual";
}

export interface ExecResult {
  html: string;
  error: string | null;
  outcomes: ExecOutcome[];
}

// ---------------------------------------------------------------------------
// Element + shim
// ---------------------------------------------------------------------------

const ELEMENT = Symbol.for("aplikasi-belajar-react.element");
export const Fragment = Symbol.for("aplikasi-belajar-react.fragment");

type Props = Record<string, unknown>;

interface El {
  $$typeof: typeof ELEMENT;
  type: unknown;
  props: Props;
}

function createElement(type: unknown, props: Props | null, ...children: unknown[]): El {
  const next: Props = { ...(props ?? {}) };
  // Sucrase's classic JSX runtime adds these dev-only props; React strips
  // them in createElement, and so do we.
  delete next.__self;
  delete next.__source;
  if (children.length === 1) next.children = children[0];
  else if (children.length > 1) next.children = children;
  return { $$typeof: ELEMENT, type, props: next };
}

function jsx(type: unknown, props: Props | null): El {
  const next: Props = { ...(props ?? {}) };
  delete next.__self;
  delete next.__source;
  return { $$typeof: ELEMENT, type, props: next };
}

interface HookStore {
  states: unknown[];
  effects: { deps?: unknown[]; cleanup?: unknown }[];
}

interface QueuedEffect {
  store: HookStore;
  index: number;
  cb: () => unknown;
  deps?: unknown[];
}

class Session {
  stores = new Map<string, HookStore>();
  effectQueue: QueuedEffect[] = [];
  dirty = false;
  lastChange = Date.now();
  // Called (async) whenever a setState marks the session dirty, so a live
  // preview can re-render. Null for the serialized check path.
  onDirty: (() => void) | null = null;

  storeFor(path: string): HookStore {
    let store = this.stores.get(path);
    if (!store) {
      store = { states: [], effects: [] };
      this.stores.set(path, store);
    }
    return store;
  }

  markDirty() {
    this.dirty = true;
    this.lastChange = Date.now();
    this.onDirty?.();
  }
}

let currentSession: Session | null = null;
let currentPath = "";
let hookCursor = 0;

function requireRenderContext(): { session: Session; store: HookStore } {
  if (!currentSession) {
    throw new Error("Hooks hanya bisa dipakai di dalam komponen saat render.");
  }
  return { session: currentSession, store: currentSession.storeFor(currentPath) };
}

function useState(initial: unknown): [unknown, (next: unknown) => void] {
  const { session, store } = requireRenderContext();
  const index = hookCursor++;
  if (!(index in store.states)) {
    store.states[index] = typeof initial === "function" ? (initial as () => unknown)() : initial;
  }
  const setState = (next: unknown) => {
    const prev = store.states[index];
    store.states[index] = typeof next === "function" ? (next as (p: unknown) => unknown)(prev) : next;
    session.markDirty();
  };
  return [store.states[index], setState];
}

function useEffect(cb: () => unknown, deps?: unknown[]): void {
  const { session, store } = requireRenderContext();
  const index = hookCursor++;
  const prev = store.effects[index];
  const changed =
    !prev ||
    !deps ||
    !prev.deps ||
    deps.length !== prev.deps.length ||
    deps.some((dep, i) => !Object.is(dep, (prev.deps as unknown[])[i]));
  if (changed) session.effectQueue.push({ store, index, cb, deps });
}

function useRef(initial: unknown): { current: unknown } {
  const [ref] = useState(() => ({ current: initial }));
  return ref as { current: unknown };
}

function useMemo(factory: () => unknown): unknown {
  return factory();
}

const reactShim: Props = {
  createElement,
  Fragment,
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback: (fn: unknown) => fn,
};
reactShim.default = reactShim;
reactShim.__esModule = true;

const jsxRuntimeShim: Props = { jsx, jsxs: jsx, Fragment };

function requireShim(name: string): unknown {
  if (name === "react") return reactShim;
  if (name === "react/jsx-runtime") return jsxRuntimeShim;
  throw new Error(
    `Modul "${name}" tidak tersedia di latihan ini. Untuk latihan ini cukup impor dari "react" saja.`,
  );
}

// ---------------------------------------------------------------------------
// Render walk
// ---------------------------------------------------------------------------

// Safety boundary (mirrors the artifact server serializer): scriptable /
// framing tags never enter the element tree, and html/head/body are
// unwrapped so their children render inline.
const DROP_TAGS = new Set([
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "base",
  "meta",
  "link",
  "title",
  "frame",
  "frameset",
  "applet",
  "noscript",
  "template",
  "svg",
  "math",
]);
const UNWRAP_TAGS = new Set(["html", "head", "body"]);
const SAFE_TAG_NAME = /^[a-z][a-z0-9-]*$/;

interface RText {
  kind: "text";
  text: string;
}

interface REl {
  kind: "el";
  tag: string;
  props: Props;
  children: RNode[];
  parent: REl | null;
}

type RNode = RText | REl;

function isEl(node: unknown): node is El {
  return typeof node === "object" && node !== null && (node as El).$$typeof === ELEMENT;
}

function walk(node: unknown, path: string, parent: REl | null, session: Session, out: RNode[]): void {
  if (node === null || node === undefined || typeof node === "boolean") return;
  if (typeof node === "string" || typeof node === "number") {
    out.push({ kind: "text", text: String(node) });
    return;
  }
  if (Array.isArray(node)) {
    node.forEach((child, i) => walk(child, `${path}/${i}`, parent, session, out));
    return;
  }
  if (isEl(node)) {
    if (node.type === Fragment) {
      walk(node.props.children, `${path}/f`, parent, session, out);
      return;
    }
    if (typeof node.type === "string") {
      const tag = node.type.toLowerCase();
      if (DROP_TAGS.has(tag) || !SAFE_TAG_NAME.test(tag)) return;
      if (UNWRAP_TAGS.has(tag)) {
        walk(node.props.children, `${path}/c`, parent, session, out);
        return;
      }
      const el: REl = { kind: "el", tag, props: node.props, children: [], parent };
      walk(node.props.children, `${path}/c`, el, session, el.children);
      out.push(el);
      return;
    }
    if (typeof node.type === "function") {
      const prevSession = currentSession;
      const prevPath = currentPath;
      const prevCursor = hookCursor;
      currentSession = session;
      currentPath = path;
      hookCursor = 0;
      let rendered: unknown;
      try {
        rendered = (node.type as (props: Props) => unknown)(node.props);
      } finally {
        currentSession = prevSession;
        currentPath = prevPath;
        hookCursor = prevCursor;
      }
      walk(rendered, `${path}/r`, parent, session, out);
      return;
    }
    throw new Error(
      "Ada elemen dengan tipe yang tidak dikenal — mungkin komponen yang belum didefinisikan atau salah impor.",
    );
  }
  throw new Error("Ada nilai yang tidak bisa ditampilkan sebagai elemen React.");
}

function renderRoot(session: Session, component: (props: Props) => unknown): RNode[] {
  const out: RNode[] = [];
  walk({ $$typeof: ELEMENT, type: component, props: {} } as El, "root", null, session, out);
  return out;
}

function runQueuedEffects(session: Session): void {
  const queue = session.effectQueue.splice(0, session.effectQueue.length);
  for (const effect of queue) {
    const prev = effect.store.effects[effect.index];
    if (typeof prev?.cleanup === "function") (prev.cleanup as () => void)();
    const cleanup = effect.cb();
    effect.store.effects[effect.index] = { deps: effect.deps, cleanup };
  }
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Renders and re-renders (effects, async setState) until stable or deadline. */
async function settle(
  session: Session,
  component: (props: Props) => unknown,
  deadlineMs: number,
): Promise<RNode[]> {
  const deadline = Date.now() + deadlineMs;
  let tree = renderRoot(session, component);
  let rounds = 0;
  while (true) {
    rounds++;
    if (rounds > 40) {
      throw new Error(
        "Komponen dirender ulang terlalu banyak kali — biasanya karena setState dipanggil saat render atau di dalam useEffect tanpa dependensi.",
      );
    }
    session.dirty = false;
    runQueuedEffects(session);
    await sleep(60);
    if (session.dirty) {
      tree = renderRoot(session, component);
      continue;
    }
    if (Date.now() - session.lastChange > 300 || Date.now() > deadline) break;
    if (Date.now() > deadline) break;
  }
  if (session.dirty) tree = renderRoot(session, component);
  return tree;
}

// ---------------------------------------------------------------------------
// Serialization
// ---------------------------------------------------------------------------

const VOID_TAGS = new Set(["input", "br", "img", "hr", "meta", "link"]);
const ATTR_NAME_MAP: Record<string, string> = { className: "class", htmlFor: "for" };
const UNITLESS_CSS = new Set(["flex", "flexGrow", "flexShrink", "zIndex", "opacity", "fontWeight", "lineHeight", "order"]);

function escapeText(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeAttr(value: string): string {
  return escapeText(value).replace(/"/g, "&quot;");
}

function styleToCss(style: Props): string {
  return Object.entries(style)
    .map(([key, value]) => {
      const cssKey = key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
      const cssValue =
        typeof value === "number" && !UNITLESS_CSS.has(key) ? `${value}px` : String(value);
      return `${cssKey}:${cssValue}`;
    })
    .join(";");
}

function serializeNode(node: RNode, selectValue: unknown): string {
  if (node.kind === "text") return escapeText(node.text);
  const { tag, props } = node;
  const attrs: string[] = [];
  for (const [rawKey, value] of Object.entries(props)) {
    if (rawKey === "children" || rawKey === "key" || rawKey === "ref") continue;
    if (rawKey.startsWith("on")) continue;
    if (value === null || value === undefined || value === false) continue;
    const key = ATTR_NAME_MAP[rawKey] ?? rawKey;
    if (key === "style" && typeof value === "object") {
      attrs.push(`style="${escapeAttr(styleToCss(value as Props))}"`);
      continue;
    }
    if (value === true) {
      attrs.push(key);
      continue;
    }
    attrs.push(`${key}="${escapeAttr(String(value))}"`);
  }
  if (tag === "input") {
    const value = props.value ?? props.defaultValue;
    if (value !== undefined && value !== null && !attrs.some((a) => a.startsWith("value="))) {
      attrs.push(`value="${escapeAttr(String(value))}"`);
    }
    if (props.checked) attrs.push("checked");
  }
  if (tag === "option" && selectValue !== undefined) {
    const optionValue = props.value ?? textContent(node);
    if (String(optionValue) === String(selectValue)) attrs.push("selected");
  }
  const attrText = attrs.length ? ` ${attrs.join(" ")}` : "";
  if (VOID_TAGS.has(tag)) return `<${tag}${attrText}>`;
  const childSelectValue = tag === "select" ? (props.value ?? props.defaultValue) : undefined;
  const inner =
    tag === "textarea"
      ? escapeText(String(props.value ?? props.defaultValue ?? ""))
      : node.children.map((child) => serializeNode(child, childSelectValue)).join("");
  return `<${tag}${attrText}>${inner}</${tag}>`;
}

function serialize(tree: RNode[]): string {
  return tree.map((node) => serializeNode(node, undefined)).join("");
}

function textContent(node: RNode): string {
  if (node.kind === "text") return node.text;
  return node.children.map(textContent).join("");
}

function treeText(tree: RNode[]): string {
  return tree.map(textContent).join("");
}

// ---------------------------------------------------------------------------
// Target resolution + synthetic events (mirrors the check-step semantics)
// ---------------------------------------------------------------------------

function collectElements(nodes: RNode[], into: REl[] = []): REl[] {
  for (const node of nodes) {
    if (node.kind === "el") {
      into.push(node);
      collectElements(node.children, into);
    }
  }
  return into;
}

function matchesSimple(el: REl, simple: string): boolean {
  const match = /^([a-zA-Z][\w-]*)?(?:\[([\w-]+)=['"]?([^'"\]]+)['"]?\])?$/.exec(simple.trim());
  if (!match) return false;
  const [, tag, attr, attrValue] = match;
  if (tag && el.tag !== tag.toLowerCase()) return false;
  if (attr) {
    const propKey = attr === "class" ? "className" : attr === "for" ? "htmlFor" : attr;
    if (String(el.props[propKey] ?? "") !== attrValue) return false;
  }
  return true;
}

function resolveTarget(tree: RNode[], target: string): REl | null {
  if (target.startsWith("text:")) {
    const needle = target.slice("text:".length).trim().toLowerCase();
    const candidates = collectElements(tree).filter(
      (el) =>
        el.tag === "button" ||
        el.tag === "a" ||
        (el.tag === "input" && ["submit", "button"].includes(String(el.props.type ?? ""))),
    );
    for (const el of candidates) {
      const label = (el.tag === "input" ? String(el.props.value ?? "") : textContent(el))
        .trim()
        .toLowerCase();
      if (label.includes(needle)) return el;
    }
    return null;
  }
  const [selectorPart = "", indexPart] = target.split(">>");
  const index = indexPart ? Number(indexPart) : 0;
  const parts = selectorPart.trim().split(/\s+/).filter(Boolean);
  let current: RNode[] = tree;
  let found: REl[] = [];
  for (const part of parts) {
    found = collectElements(current).filter((el) => matchesSimple(el, part));
    current = found;
  }
  return found[index] ?? null;
}

function fakeEvent(target: Props): Props {
  return {
    preventDefault: () => {},
    stopPropagation: () => {},
    target,
    currentTarget: target,
  };
}

function applyType(el: REl, value: string): boolean {
  const onChange = el.props.onChange;
  if (typeof onChange !== "function") return false;
  const target: Props = {
    value,
    name: el.props.name ?? "",
    type: el.props.type ?? (el.tag === "select" ? "select-one" : "text"),
    checked: el.props.checked ?? false,
  };
  (onChange as (event: Props) => void)(fakeEvent(target));
  return true;
}

function applyClick(el: REl): void {
  const event = fakeEvent({ value: el.props.value ?? "", name: el.props.name ?? "" });
  if (typeof el.props.onClick === "function") {
    (el.props.onClick as (event: Props) => void)(event);
  }
  const type = el.props.type;
  const isSubmitButton =
    (el.tag === "button" && (type === "submit" || type === undefined)) ||
    (el.tag === "input" && type === "submit");
  if (isSubmitButton) {
    let ancestor = el.parent;
    while (ancestor && ancestor.tag !== "form") ancestor = ancestor.parent;
    if (ancestor && typeof ancestor.props.onSubmit === "function") {
      (ancestor.props.onSubmit as (event: Props) => void)(
        fakeEvent({ value: "", name: "" }),
      );
    }
  }
}

// ---------------------------------------------------------------------------
// Execution entry point (serialized)
// ---------------------------------------------------------------------------

let queue: Promise<unknown> = Promise.resolve();

export function executeUserCode(code: string, steps: CheckStepLike[] | null): Promise<ExecResult> {
  const run = () => executeInner(code, steps).catch((err): ExecResult => ({
    html: "",
    error: `Kode error: ${err instanceof Error ? err.message : String(err)}`,
    outcomes: [],
  }));
  const result = queue.then(run, run);
  queue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

export interface CompiledComponent {
  component?: (props: Props) => unknown;
  error?: string;
}

/** Compiles learner source to the App component (or an error message). */
export function compileComponent(code: string): CompiledComponent {
  if (code.includes("______")) {
    return {
      error:
        "Masih ada bagian ______ yang belum diisi. Lengkapi dulu semua bagian kosongnya, lalu jalankan lagi.",
    };
  }
  let compiled: string;
  try {
    compiled = transform(code, { transforms: ["jsx", "imports"] }).code;
  } catch (err) {
    return {
      error: `Kode belum bisa dibaca: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
  const moduleObj: { exports: Props } = { exports: {} };
  try {
    const capture =
      "\n;if (!module.exports.default && typeof App !== \"undefined\") { module.exports.default = App; }";
    const fn = new Function("require", "module", "exports", "React", compiled + capture);
    fn(requireShim, moduleObj, moduleObj.exports, reactShim);
  } catch (err) {
    return {
      error: `Kode error saat dijalankan: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
  const component = moduleObj.exports.default;
  if (typeof component !== "function") {
    return {
      error:
        "Komponen App tidak ditemukan. Pastikan ada komponen bernama App, atau export default komponenmu.",
    };
  }
  return { component: component as (props: Props) => unknown };
}

/**
 * Applies one exercise's check steps to a live session, re-settling after
 * each interaction. Shared by the serialized path (executeUserCode) and the
 * live preview, so checks test the same behavior the learner sees.
 */
async function runSteps(
  session: Session,
  component: (props: Props) => unknown,
  steps: CheckStepLike[],
  code: string,
  tree: RNode[],
  onTree?: (tree: RNode[]) => void,
): Promise<{ outcomes: ExecOutcome[]; tree: RNode[] }> {
  const outcomes: ExecOutcome[] = [];
  for (const step of steps) {
    if (step.type === "wait") {
      await sleep(Math.min(step.ms ?? 0, 5000));
      if (session.dirty) {
        tree = await settle(session, component, 4000);
        onTree?.(tree);
      }
      continue;
    }
    if (step.type === "type" || step.type === "click") {
      const el = resolveTarget(tree, step.target ?? "");
      if (!el) {
        outcomes.push({
          label:
            step.type === "type"
              ? `Elemen untuk mengetik "${step.value ?? ""}" tidak ditemukan (${step.target ?? ""})`
              : `Tombol "${(step.target ?? "").replace("text:", "")}" tidak ditemukan`,
          status: "fail",
        });
        break;
      }
      try {
        if (step.type === "type") {
          if (!applyType(el, step.value ?? "")) {
            outcomes.push({
              label: `Elemen ${step.target ?? ""} tidak punya onChange — ketikan tidak akan mengubah state`,
              status: "fail",
            });
            break;
          }
        } else {
          applyClick(el);
        }
      } catch (err) {
        outcomes.push({
          label: `Error saat interaksi: ${err instanceof Error ? err.message : String(err)}`,
          status: "fail",
        });
        break;
      }
      tree = await settle(session, component, 4000);
      onTree?.(tree);
      continue;
    }
    if (step.type === "expectCode") {
      let pass = false;
      try {
        pass = new RegExp(step.pattern ?? "").test(code);
      } catch {
        pass = code.includes(step.pattern ?? "");
      }
      outcomes.push({ label: step.label ?? "Pola kode", status: pass ? "pass" : "fail" });
      continue;
    }
    let pass = false;
    if (step.type === "expectText") {
      pass = treeText(tree).includes(step.text ?? "");
    } else if (step.type === "expectCount") {
      const target = step.target ?? "";
      const parts = target.trim().split(/\s+/).filter(Boolean);
      let current: RNode[] = tree;
      let found: REl[] = [];
      for (const part of parts) {
        found = collectElements(current).filter((el) => matchesSimple(el, part));
        current = found;
      }
      pass = found.length === (step.count ?? -1);
    } else if (step.type === "expectValue") {
      const el = resolveTarget(tree, step.target ?? "");
      pass = el ? String(el.props.value ?? el.props.defaultValue ?? "") === (step.value ?? "") : false;
    }
    outcomes.push({
      label: step.label ?? "Pemeriksaan",
      status: pass ? "pass" : step.soft ? "manual" : "fail",
    });
  }
  return { outcomes, tree };
}

async function executeInner(code: string, steps: CheckStepLike[] | null): Promise<ExecResult> {
  const compiled = compileComponent(code);
  if (compiled.error || !compiled.component) {
    return { html: "", error: compiled.error ?? "Kode tidak bisa dijalankan.", outcomes: [] };
  }
  const componentFn = compiled.component;
  const session = new Session();
  let tree: RNode[];
  try {
    tree = await settle(session, componentFn, 4000);
  } catch (err) {
    return {
      html: "",
      error: `Error saat menampilkan: ${err instanceof Error ? err.message : String(err)}`,
      outcomes: [],
    };
  }
  if (!steps) return { html: serialize(tree), error: null, outcomes: [] };
  const result = await runSteps(session, componentFn, steps, code, tree);
  return { html: serialize(result.tree), error: null, outcomes: result.outcomes };
}

// ---------------------------------------------------------------------------
// Live DOM preview
//
// The old preview serialized the render to static HTML once, so typing in
// a preview input only changed that input's DOM value — no handler ran, no
// state changed, and dependent text never updated. The live preview mounts
// the learner component as real DOM instead: handlers are wired to real
// events, setState re-renders, and the DOM is rebuilt with focus and
// caret preserved. Checks run against the same live session, so what the
// learner sees is what gets checked.
// ---------------------------------------------------------------------------

const BLOCKED_ATTRS = new Set([
  "srcdoc",
  "ping",
  "action",
  "formaction",
  "background",
  "dynsrc",
  "lowsrc",
  "autofocus",
  "accesskey",
  "xmlns",
]);
const URL_ATTRS = new Set(["href", "src", "cite", "longdesc", "code", "codebase", "archive", "manifest"]);
const UNSAFE_CSS = /expression\s*\(|javascript:|vbscript:|behavior|-moz-binding/i;
const SAFE_ATTR_NAME = /^[a-zA-Z][a-zA-Z0-9_-]*$/;

function isSafeUrl(value: string, attr: string): boolean {
  // Browsers ignore ASCII whitespace/control characters inside the scheme,
  // so strip them before checking ("java\tscript:" etc.).
  const normalized = value.replace(/[\u0000-\u0020]/g, "").toLowerCase();
  if (normalized.startsWith("javascript:") || normalized.startsWith("vbscript:")) return false;
  if (normalized.startsWith("data:")) {
    return attr === "src" && normalized.startsWith("data:image/");
  }
  return true;
}

function safeStyleToCss(style: Props): string {
  return Object.entries(style)
    .filter(([, value]) => !UNSAFE_CSS.test(String(value)))
    .map(([key, value]) => {
      const cssKey = key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
      const cssValue =
        typeof value === "number" && !UNITLESS_CSS.has(key) ? `${value}px` : String(value);
      return `${cssKey}:${cssValue}`;
    })
    .join(";");
}

export interface LiveSession {
  component: (props: Props) => unknown;
  code: string;
  tree: RNode[];
  onTree: (() => void) | null;
  onError: ((message: string) => void) | null;
  renderSync: () => void;
  refresh: () => Promise<void>;
  runSteps: (steps: CheckStepLike[]) => Promise<ExecOutcome[]>;
  destroy: () => void;
}

export function createLiveSession(
  component: (props: Props) => unknown,
  code: string,
): LiveSession {
  const session = new Session();
  let currentRefresh: Promise<void> | null = null;
  let refreshRequested = false;
  let stepsRunning = false;
  let destroyed = false;

  const live: LiveSession = {
    component,
    code,
    tree: [],
    onTree: null,
    onError: null,

    renderSync() {
      live.tree = renderRoot(session, component);
      live.onTree?.();
    },

    refresh() {
      refreshRequested = true;
      if (stepsRunning) return currentRefresh ?? Promise.resolve();
      if (currentRefresh) return currentRefresh;
      currentRefresh = (async () => {
        while (refreshRequested && !destroyed) {
          refreshRequested = false;
          try {
            live.tree = await settle(session, component, 4000);
            live.onTree?.();
          } catch (err) {
            live.onError?.(err instanceof Error ? err.message : String(err));
            break;
          }
        }
        currentRefresh = null;
      })();
      return currentRefresh;
    },

    async runSteps(steps) {
      stepsRunning = true;
      if (currentRefresh) await currentRefresh;
      try {
        const result = await runSteps(session, component, steps, code, live.tree, (t) => {
          live.tree = t;
          live.onTree?.();
        });
        live.tree = result.tree;
        return result.outcomes;
      } finally {
        stepsRunning = false;
        if (refreshRequested) void live.refresh();
      }
    },

    destroy() {
      destroyed = true;
      session.onDirty = null;
      live.onTree = null;
      live.onError = null;
    },
  };

  // Defer through a microtask: setState may fire while a render walk is
  // still on the stack, and refresh() must never re-enter a walk.
  session.onDirty = () => {
    if (!destroyed) queueMicrotask(() => void live.refresh());
  };
  return live;
}

const EVENT_MAP: Record<string, string> = {
  onchange: "input",
  oninput: "input",
  onclick: "click",
  onsubmit: "submit",
  onkeydown: "keydown",
  onkeyup: "keyup",
  onkeypress: "keypress",
  onfocus: "focus",
  onblur: "blur",
  ondblclick: "dblclick",
  onmouseover: "mouseover",
  onmouseout: "mouseout",
  onmouseenter: "mouseenter",
  onmouseleave: "mouseleave",
  onmousedown: "mousedown",
  onmouseup: "mouseup",
  oncontextmenu: "contextmenu",
};

/**
 * Mounts a live session into a container element. Returns an unmount
 * function. The preview is real DOM: learner handlers run on real events,
 * forms never navigate away, and links never leave the lesson page.
 */
export function mountLive(
  container: HTMLElement,
  live: LiveSession,
  onError: (message: string) => void,
): () => void {
  let destroyed = false;
  let propsByElement = new WeakMap<Element, Props>();
  live.onError = onError;
  live.onTree = () => renderDom();

  function pathFromContainer(root: HTMLElement, el: HTMLElement): number[] {
    const path: number[] = [];
    let node: HTMLElement | null = el;
    while (node && node !== root) {
      const parent: HTMLElement | null = node.parentElement;
      if (!parent) break;
      path.unshift(Array.prototype.indexOf.call(parent.children, node));
      node = parent;
    }
    return path;
  }

  function nodeAtPath(root: HTMLElement, path: number[]): Element | null {
    let node: Element | null = root;
    for (const index of path) {
      node = node?.children[index] ?? null;
      if (!node) return null;
    }
    return node;
  }

  function snapshotInputs(root: HTMLElement): Map<string, { value: string; checked: boolean }> {
    const map = new Map<string, { value: string; checked: boolean }>();
    root.querySelectorAll("input, textarea, select").forEach((el) => {
      const input = el as HTMLInputElement;
      map.set(pathFromContainer(root, el as HTMLElement).join("/"), {
        value: input.value,
        checked: input.checked,
      });
    });
    return map;
  }

  function makeFakeEvent(el: Element, domEvent: Event): Props {
    const target = el as HTMLInputElement;
    const targetProps: Props = {
      value: target.value ?? "",
      name: target.name ?? "",
      type: target.type ?? el.tagName.toLowerCase(),
      checked: target.checked ?? false,
    };
    return {
      preventDefault: () => domEvent.preventDefault(),
      stopPropagation: () => domEvent.stopPropagation(),
      target: targetProps,
      currentTarget: targetProps,
    };
  }

  function callHandler(props: Props, key: string, el: Element, domEvent: Event) {
    const handler = props[key];
    if (typeof handler !== "function") return;
    try {
      (handler as (event: Props) => void)(makeFakeEvent(el, domEvent));
    } catch (err) {
      onError(err instanceof Error ? err.message : String(err));
      return;
    }
    void live.refresh().catch(() => {});
  }

  function buildDom(node: RNode, selectValue: unknown): Node | null {
    if (node.kind === "text") return document.createTextNode(node.text);
    const { tag, props } = node;
    if (UNWRAP_TAGS.has(tag)) {
      const frag = document.createDocumentFragment();
      for (const child of node.children) {
        const dom = buildDom(child, undefined);
        if (dom) frag.appendChild(dom);
      }
      return frag;
    }
    if (DROP_TAGS.has(tag) || !SAFE_TAG_NAME.test(tag)) return null;
    const el = document.createElement(tag);
    propsByElement.set(el, props);

    for (const [rawKey, value] of Object.entries(props)) {
      if (rawKey === "children" || rawKey === "key" || rawKey === "ref") continue;
      if (rawKey.toLowerCase().startsWith("on")) continue;
      if (value === null || value === undefined || value === false) continue;
      const key = ATTR_NAME_MAP[rawKey] ?? rawKey;
      const lowerKey = key.toLowerCase();
      if (!SAFE_ATTR_NAME.test(key) || BLOCKED_ATTRS.has(lowerKey)) continue;
      if (lowerKey === "style" && typeof value === "object") {
        el.setAttribute("style", safeStyleToCss(value as Props));
        continue;
      }
      if (lowerKey === "style" && UNSAFE_CSS.test(String(value))) continue;
      if (URL_ATTRS.has(lowerKey) && !isSafeUrl(String(value), lowerKey)) continue;
      if (value === true) {
        el.setAttribute(key, "");
        continue;
      }
      el.setAttribute(key, String(value));
    }

    if (tag !== "textarea") {
      const childSelectValue = tag === "select" ? (props.value ?? props.defaultValue) : undefined;
      for (const child of node.children) {
        const dom = buildDom(child, childSelectValue);
        if (dom) el.appendChild(dom);
      }
      if (tag === "select" && childSelectValue !== undefined) {
        (el as HTMLSelectElement).value = String(childSelectValue);
      }
    }
    if (tag === "option" && selectValue !== undefined) {
      const optionValue = props.value ?? textContent(node);
      if (String(optionValue) === String(selectValue)) (el as HTMLOptionElement).selected = true;
    }
    if (tag === "input") {
      const input = el as HTMLInputElement;
      if (props.value !== undefined) input.value = String(props.value);
      else if (props.defaultValue !== undefined) input.setAttribute("value", String(props.defaultValue));
      if (props.checked) input.checked = true;
    }
    if (tag === "textarea") {
      const value = props.value ?? props.defaultValue;
      if (value !== undefined && value !== null) (el as HTMLTextAreaElement).value = String(value);
    }

    for (const [rawKey, value] of Object.entries(props)) {
      if (typeof value !== "function") continue;
      const lowerKey = rawKey.toLowerCase();
      if (!lowerKey.startsWith("on") || lowerKey === "onsubmit") continue;
      let domEventName = EVENT_MAP[lowerKey] ?? lowerKey.slice(2);
      if (
        lowerKey === "onchange" &&
        (tag === "select" ||
          (tag === "input" && ["checkbox", "radio"].includes(String(props.type ?? ""))))
      ) {
        domEventName = "change";
      }
      el.addEventListener(domEventName, (domEvent) => {
        if (tag === "a") domEvent.preventDefault();
        callHandler(props, rawKey, el, domEvent);
        if (lowerKey === "onclick") {
          const type = props.type;
          const isSubmitButton =
            (tag === "button" && (type === "submit" || type === undefined)) ||
            (tag === "input" && type === "submit");
          if (isSubmitButton) {
            // Stop the browser's own submit (it would navigate away) and
            // invoke the enclosing form's onSubmit exactly once.
            domEvent.preventDefault();
            const form = el.closest("form");
            if (form) {
              const formProps = propsByElement.get(form);
              if (formProps && typeof formProps.onSubmit === "function") {
                try {
                  (formProps.onSubmit as (e: Props) => void)(makeFakeEvent(form, domEvent));
                } catch (err) {
                  onError(err instanceof Error ? err.message : String(err));
                  return;
                }
                void live.refresh().catch(() => {});
              }
            }
          }
        }
      });
    }
    if (tag === "form") {
      el.addEventListener("submit", (domEvent) => {
        domEvent.preventDefault();
        callHandler(props, "onSubmit", el, domEvent);
      });
    }
    if (tag === "a") {
      el.addEventListener("click", (domEvent) => domEvent.preventDefault());
    }
    return el;
  }

  function renderDom() {
    if (destroyed) return;
    const snapshot = snapshotInputs(container);
    const active = document.activeElement as HTMLElement | null;
    let focusPath: number[] | null = null;
    let selStart: number | null = null;
    let selEnd: number | null = null;
    if (active && container.contains(active)) {
      focusPath = pathFromContainer(container, active);
      if (active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement) {
        try {
          selStart = active.selectionStart;
          selEnd = active.selectionEnd;
        } catch {
          // Some input types do not support selections.
        }
      }
    }
    propsByElement = new WeakMap();
    container.replaceChildren();
    for (const node of live.tree) {
      const dom = buildDom(node, undefined);
      if (dom) container.appendChild(dom);
    }
    // Restore typed values in uncontrolled inputs: they live only in the
    // old DOM nodes. Controlled inputs keep the state value instead.
    container.querySelectorAll("input, textarea, select").forEach((el) => {
      const input = el as HTMLInputElement;
      const props = propsByElement.get(el);
      if (!props) return;
      const saved = snapshot.get(pathFromContainer(container, el as HTMLElement).join("/"));
      if (!saved) return;
      if (props.value === undefined && input.value !== saved.value) input.value = saved.value;
      if (props.checked === undefined && input.checked !== saved.checked) {
        input.checked = saved.checked;
      }
    });
    if (focusPath) {
      const el = nodeAtPath(container, focusPath);
      if (
        el instanceof HTMLElement &&
        (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT")
      ) {
        el.focus({ preventScroll: true });
        if ((el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) && selStart !== null) {
          try {
            el.setSelectionRange(selStart, selEnd);
          } catch {
            // Some input types do not support selections.
          }
        }
      }
    }
  }

  renderDom();
  return () => {
    destroyed = true;
    live.onTree = null;
    live.onError = null;
    live.destroy();
    container.replaceChildren();
  };
}
