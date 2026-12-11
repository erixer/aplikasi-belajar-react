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
      const el: REl = { kind: "el", tag: node.type, props: node.props, children: [], parent };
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

async function executeInner(code: string, steps: CheckStepLike[] | null): Promise<ExecResult> {
  if (code.includes("______")) {
    return {
      html: "",
      error:
        "Masih ada bagian ______ yang belum diisi. Lengkapi dulu semua bagian kosongnya, lalu jalankan lagi.",
      outcomes: [],
    };
  }

  let compiled: string;
  try {
    compiled = transform(code, { transforms: ["jsx", "imports"] }).code;
  } catch (err) {
    return {
      html: "",
      error: `Kode belum bisa dibaca: ${err instanceof Error ? err.message : String(err)}`,
      outcomes: [],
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
      html: "",
      error: `Kode error saat dijalankan: ${err instanceof Error ? err.message : String(err)}`,
      outcomes: [],
    };
  }

  const component = moduleObj.exports.default;
  if (typeof component !== "function") {
    return {
      html: "",
      error:
        "Komponen App tidak ditemukan. Pastikan ada komponen bernama App, atau export default komponenmu.",
      outcomes: [],
    };
  }
  const componentFn = component as (props: Props) => unknown;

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

  const outcomes: ExecOutcome[] = [];
  for (const step of steps) {
    if (step.type === "wait") {
      await sleep(Math.min(step.ms ?? 0, 5000));
      if (session.dirty) tree = await settle(session, componentFn, 4000);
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
      tree = await settle(session, componentFn, 4000);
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

  return { html: serialize(tree), error: null, outcomes };
}
