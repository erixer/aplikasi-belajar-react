// Aplikasi Belajar React — UI.
//
// Home leads with the next unfinished lesson (tonight's session first),
// then the full 8-session path. A session view is an accordion of
// lessons; each lesson carries its material, a runnable worked example,
// and an exercise with a real code editor. Code executes in the
// learner's own browser via the mini React renderer (see
// client/src/mini-react.ts): "Jalankan" shows the rendered result,
// "Periksa jawaban" runs the exercise's interaction checks against
// the live render. Progress, drafts, and check results live in
// localStorage (see client/src/api.ts).

import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
AlertCircle,
BookOpen,
Check,
CheckCircle2,
ChevronDown,
ChevronLeft,
Circle,
Clock,
Code2,
Flag,
Lightbulb,
Pause,
Play,
RotateCcw,
Timer,
XCircle,
} from "lucide-react";
import { api, type State } from "./api";
import {
ALL_LESSONS,
PLAYGROUND_ID,
PLAYGROUND_STARTER,
SESSIONS,
type CheckStep,
type Exercise,
type Lesson,
type Session,
} from "./curriculum";
import {
AI_PHASES,
AI_PLAYGROUND_ID,
AI_PLAYGROUND_STARTER,
ALL_AI_LESSONS,
type AiPhase,
type PyExercise,
type PyLesson,
} from "./curriculum-ai";
import { evaluatePyChecks, loadPython, runPython, type PyCheckOutcome, type PyRunResult } from "./python";
import {
compileComponent,
createLiveSession,
mountLive,
type ExecOutcome,
type LiveSession,
} from "./mini-react";

type CheckOutcome = ExecOutcome;

type Track = "react" | "ai";

type View =
  | { kind: "home" }
  | { kind: "session"; sessionId: string; focusLessonId?: string }
  | { kind: "playground" }
  | { kind: "phase"; phaseId: string; focusLessonId?: string }
  | { kind: "ai-playground" };

// ---------------------------------------------------------------------------
// Live preview: the learner component is mounted as real, interactive DOM,
// so typing/clicking in the preview runs handlers, updates state, and
// re-renders — exactly like React. (The old preview rendered static HTML
// once, so typed text never reached state.)
// ---------------------------------------------------------------------------

function useLivePreview() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const liveRef = useRef<LiveSession | null>(null);
  const unmountRef = useRef<(() => void) | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  const clear = useCallback(() => {
    unmountRef.current?.();
    unmountRef.current = null;
    liveRef.current = null;
    if (containerRef.current) containerRef.current.replaceChildren();
    setError(null);
    setMounted(false);
  }, []);

  const run = useCallback(
    async (code: string): Promise<boolean> => {
      setLoading(true);
      setError(null);
      try {
        clear();
        const compiled = compileComponent(code);
        if (compiled.error || !compiled.component) {
          setError(compiled.error ?? "Kode tidak bisa dijalankan.");
          return false;
        }
        // The container only exists once the preview panel is rendered;
        // give React a chance to mount it (e.g. CodeExample opens the
        // panel in the same click that starts the run).
        let container = containerRef.current;
        if (!container) {
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          container = containerRef.current;
        }
        if (!container) return false;
        const live = createLiveSession(compiled.component, code);
        liveRef.current = live;
        unmountRef.current = mountLive(container, live, (message) => setError(message));
        live.renderSync();
        setMounted(true);
        await live.refresh();
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
        return false;
      } finally {
        setLoading(false);
      }
    },
    [clear],
  );

  // Runs the exercise checks against the same live session the learner
  // sees, so the preview shows the state left by the check steps.
  const check = useCallback(
    async (code: string, steps: CheckStep[]): Promise<CheckOutcome[] | null> => {
      if (!liveRef.current || liveRef.current.code !== code) {
        const ok = await run(code);
        if (!ok) return null;
      }
      const live = liveRef.current;
      if (!live) return null;
      try {
        return await live.runSteps(steps);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
        return null;
      }
    },
    [run],
  );

  return { containerRef, error, loading, mounted, run, check, clear };
}

function PreviewPanel({ preview }: { preview: ReturnType<typeof useLivePreview> }) {
  return (
    <div>
      <div className="preview-scope overflow-hidden rounded-lg border border-[var(--border)]" style={{ minHeight: 110 }}>
        {!preview.mounted && (
          <p className="p-3" style={{ color: "#64748b" }}>
            {preview.loading
              ? "Menjalankan kodemu…"
              : "Pratinjau kosong — tekan Jalankan untuk melihat hasil render kodemu di sini."}
          </p>
        )}
        {/* The container must stay empty of React children: the live
            preview owns this div and rebuilds it with replaceChildren().
            If React children lived inside it, React would later try to
            remove nodes it no longer owns and crash the whole app. */}
        <div ref={preview.containerRef} className="p-3" />
      </div>
      {preview.error && (
        <p role="alert" className="mt-2 flex items-start gap-2 text-sm text-[var(--bad)]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>{preview.error}</span>
        </p>
      )}
    </div>
  );
}

function handleTabKey(event: ReactKeyboardEvent<HTMLTextAreaElement>, code: string, setCode: (next: string) => void) {
  if (event.key !== "Tab") return;
  event.preventDefault();
  const ta = event.currentTarget;
  const start = ta.selectionStart;
  const end = ta.selectionEnd;
  setCode(code.slice(0, start) + "  " + code.slice(end));
  requestAnimationFrame(() => {
    ta.selectionStart = start + 2;
    ta.selectionEnd = start + 2;
  });
}

// ---------------------------------------------------------------------------
// Runnable worked example (read-only code).
// ---------------------------------------------------------------------------

function CodeExample({ title, code }: { title: string; code: string }) {
  const preview = useLivePreview();
  const [open, setOpen] = useState(false);

  // Run after the panel mounts: the preview container does not exist
  // until `open` renders it, so starting the run in the click handler
  // would find no container to mount into.
  useEffect(() => {
    if (open) void preview.run(code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open ]);

  return (
    <div className="mt-4">
      <p className="font-mono text-xs tracking-wide text-[var(--dim)] uppercase">{title}</p>
      <pre className="code-block mt-2 overflow-x-auto rounded-lg p-4 whitespace-pre">{code}</pre>
      <button
        type="button"
        className="mt-2 inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm font-medium"
        onClick={() => {
          if (open) void preview.run(code);
          else setOpen(true);
        }}
        disabled={preview.loading}
      >
        <Play className="h-4 w-4" aria-hidden /> {preview.loading ? "Menjalankan…" : "Jalankan contoh"}
      </button>
      {open && (
        <div className="mt-3">
          <PreviewPanel preview={preview} />
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Exercise: editor + run + checks.
// ---------------------------------------------------------------------------

function ExerciseRunner({
  exercise,
  savedCode,
  savedPassed,
}: {
  exercise: Exercise;
  savedCode: string | undefined;
  savedPassed: boolean;
}) {
  const queryClient = useQueryClient();
  const [code, setCode] = useState(savedCode ?? exercise.starterCode);
  const [outcomes, setOutcomes] = useState<CheckOutcome[] | null>(null);
  const [checking, setChecking] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const preview = useLivePreview();

  const saveDraft = useMutation({
    mutationFn: async (value: string) => await api.saveDraft({ exerciseId: exercise.id, code: value }),
    onError: () => {},
  });
  const saveDraftRef = useRef(saveDraft.mutate);
  saveDraftRef.current = saveDraft.mutate;

  const recordResult = useMutation({
    mutationFn: async (passed: boolean) => await api.recordResult({ exerciseId: exercise.id, passed }),
    onError: () => {},
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
  });

  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const timer = setTimeout(() => saveDraftRef.current(code), 900);
    return () => clearTimeout(timer);
  }, [code]);

  const handleCheck = async () => {
    setChecking(true);
    setOutcomes(null);
    try {
      const outcomes = await preview.check(code, exercise.checks);
      if (outcomes) {
        setOutcomes(outcomes);
        const passed = outcomes.length > 0 && outcomes.every((o) => o.status !== "fail");
        if (passed !== savedPassed) recordResult.mutate(passed);
      }
    } catch {
      // The error is already shown in the preview panel.
    }
    setChecking(false);
  };

  return (
    <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3 sm:p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Code2 className="h-4 w-4 text-[var(--accent)]" aria-hidden />
        <h4 className="text-base font-semibold">{exercise.title}</h4>
        <span className="inline-flex items-center gap-1 font-mono text-xs text-[var(--dim)]">
          <Clock className="h-3.5 w-3.5" aria-hidden /> {exercise.minutes} mnt
        </span>
        {savedPassed && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--accent)]">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> Pemeriksaan lulus
          </span>
        )}
      </div>

      {exercise.instruction.map((line, i) => (
        <p key={i} className="mt-2 text-sm leading-relaxed">
          {line}
        </p>
      ))}

      <label htmlFor={`editor-${exercise.id}`} className="mt-3 block font-mono text-xs text-[var(--dim)]">
        Editor — tulis kodemu di sini (tersimpan otomatis)
      </label>
      <textarea
        id={`editor-${exercise.id}`}
        className="code-editor mt-1.5 w-full rounded-lg p-3"
        rows={Math.min(22, Math.max(8, code.split("\n").length + 1))}
        value={code}
        spellCheck={false}
        onChange={(event) => setCode(event.target.value)}
        onKeyDown={(event) => handleTabKey(event, code, setCode)}
      />

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--on-accent)]"
          onClick={() => {
            setOutcomes(null);
            void preview.run(code);
          }}
          disabled={preview.loading}
        >
          <Play className="h-4 w-4" aria-hidden /> {preview.loading ? "Menjalankan…" : "Jalankan"}
        </button>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent)]"
          onClick={handleCheck}
          disabled={checking}
        >
          <Flag className="h-4 w-4" aria-hidden /> {checking ? "Memeriksa…" : "Periksa jawaban"}
        </button>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-sm font-medium"
          onClick={() => setShowHints((v) => !v)}
          aria-expanded={showHints}
        >
          <Lightbulb className="h-4 w-4" aria-hidden /> Petunjuk
        </button>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-sm font-medium"
          onClick={() => {
            setCode(exercise.starterCode);
            setOutcomes(null);
            preview.clear();
          }}
        >
          <RotateCcw className="h-4 w-4" aria-hidden /> Ulangi kode awal
        </button>
      </div>

      {showHints && (
        <ul className="mt-3 space-y-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
          {exercise.hints.map((hint, i) => (
            <li key={i} className="flex items-start gap-2 text-sm">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warn)]" aria-hidden />
              <span>{hint}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4">
        <p className="mb-1.5 font-mono text-xs text-[var(--dim)]">
          Pratinjau hasil render — ketik dan klik langsung di sini; Periksa jawaban menjalankan langkah pemeriksaannya
        </p>
        <PreviewPanel preview={preview} />
      </div>

      {outcomes && (
        <div className="mt-4">
          <p className="font-mono text-xs text-[var(--dim)]">Hasil pemeriksaan</p>
          <ul className="mt-1.5 space-y-1.5">
            {outcomes.map((outcome, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                {outcome.status === "pass" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--good)]" aria-hidden />
                ) : outcome.status === "manual" ? (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warn)]" aria-hidden />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--bad)]" aria-hidden />
                )}
                <span>
                  {outcome.label}
                  {outcome.status === "manual" && (
                    <span className="text-[var(--dim)]">
                      {" "}
                      — cek manual: pastikan sendiri dari hasil render (biasanya soal koneksi internet).
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Lesson card inside a session.
// ---------------------------------------------------------------------------

function LessonCard({
  lesson,
  state,
  expanded,
  onToggle,
}: {
  lesson: Lesson;
  state: State;
  expanded: boolean;
  onToggle: () => void;
}) {
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState("");
  const done = state.progress.find((p) => p.lessonId === lesson.id)?.done ?? false;
  const exercisePassed = lesson.exercise
    ? (state.results.find((r) => r.exerciseId === lesson.exercise?.id)?.passed ?? false)
    : false;

  const setDone = useMutation({
    mutationFn: async (next: boolean) => await api.setLessonDone({ lessonId: lesson.id, done: next }),
    onSuccess: (_data, next) => setNotice(next ? "Pelajaran ditandai selesai." : "Tanda selesai dibatalkan."),
    onError: () => setNotice("Gagal menyimpan tanda selesai. Coba lagi."),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
  });

  return (
    <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
      <button
        type="button"
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
        onClick={onToggle}
        aria-expanded={expanded}
      >
        {done ? (
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--good)]" aria-hidden />
        ) : (
          <Circle className="h-5 w-5 shrink-0 text-[var(--dim)]" aria-hidden />
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-base font-semibold">{lesson.title}</span>
          <span className="mt-0.5 flex items-center gap-2 font-mono text-xs text-[var(--dim)]">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden /> {lesson.minutes} mnt
            </span>
            {lesson.exercise && <span>{exercisePassed ? "latihan lulus" : "ada latihan kode"}</span>}
          </span>
        </span>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-[var(--dim)] transition-transform ${expanded ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      {expanded && (
        <div className="border-t border-[var(--border)] px-4 py-4">
          {lesson.body.map((paragraph, i) => (
            <p key={i} className="mt-2 text-[15px] leading-relaxed first:mt-0">
              {paragraph}
            </p>
          ))}

          {lesson.example && <CodeExample title={lesson.example.title} code={lesson.example.code} />}

          {lesson.exercise && (
            <ExerciseRunner
              key={lesson.exercise.id}
              exercise={lesson.exercise}
              savedCode={state.drafts.find((d) => d.exerciseId === lesson.exercise?.id)?.code}
              savedPassed={exercisePassed}
            />
          )}

          {lesson.explain && lesson.explain.length > 0 && (
            <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3 sm:p-4">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <BookOpen className="h-4 w-4 text-[var(--accent)]" aria-hidden />
                Jelaskan dengan suara keras
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed">
                {lesson.explain.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className={
                done
                  ? "inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-semibold"
                  : "inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--on-accent)]"
              }
              onClick={() => setDone.mutate(!done)}
              disabled={setDone.isPending}
            >
              <Check className="h-4 w-4" aria-hidden />
              {done ? "Batalkan tanda selesai" : "Tandai pelajaran selesai"}
            </button>
            {notice && (
              <span role="status" className="text-sm text-[var(--dim)]">
                {notice}
              </span>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Countdown timer for the livecode simulation session.
// ---------------------------------------------------------------------------

function SessionTimer({ minutes }: { minutes: number }) {
  const [secondsLeft, setSecondsLeft] = useState(minutes * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
      <Timer className="h-5 w-5 text-[var(--accent)]" aria-hidden />
      <span className="font-mono text-2xl font-semibold tabular-nums" aria-label={`Sisa waktu ${mm} menit ${ss} detik`}>
        {mm}:{ss}
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-sm font-semibold text-[var(--on-accent)]"
          onClick={() => setRunning((v) => !v)}
        >
          {running ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
          {running ? "Jeda" : "Mulai"}
        </button>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm font-medium"
          onClick={() => {
            setRunning(false);
            setSecondsLeft(minutes * 60);
          }}
        >
          <RotateCcw className="h-4 w-4" aria-hidden /> Reset
        </button>
      </div>
      {secondsLeft === 0 && (
        <span role="status" className="text-sm font-semibold text-[var(--bad)]">
          Waktu habis — berhenti mengetik, lanjut ke sesi penjelasan.
        </span>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Session view.
// ---------------------------------------------------------------------------

function SessionView({
  session,
  state,
  focusLessonId,
  onBack,
}: {
  session: Session;
  state: State;
  focusLessonId?: string;
  onBack: () => void;
}) {
  const firstOpen =
    focusLessonId ??
    session.lessons.find((l) => !state.progress.find((p) => p.lessonId === l.id)?.done)?.id ??
    session.lessons[0]?.id;
  const [expandedId, setExpandedId] = useState<string | undefined>(firstOpen);
  const doneCount = session.lessons.filter(
    (l) => state.progress.find((p) => p.lessonId === l.id)?.done,
  ).length;

  return (
    <div>
      <button
        type="button"
        className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)]"
        onClick={onBack}
        aria-label="Kembali ke daftar sesi"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden /> Semua sesi
      </button>

      <p className="mt-4 font-mono text-xs tracking-wide text-[var(--accent)] uppercase">
        {session.dayLabel} · {session.dateLabel} · {session.timeLabel} WIB
      </p>
      <h2 className="mt-1 text-2xl font-bold">{session.title}</h2>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[var(--dim)]">{session.goal}</p>
      <p className="mt-2 font-mono text-xs text-[var(--dim)]">
        {doneCount}/{session.lessons.length} pelajaran selesai
      </p>

      {session.timerMinutes && <SessionTimer minutes={session.timerMinutes} />}

      <div className="mt-5 space-y-3">
        {session.lessons.map((lesson) => (
          <LessonCard
            key={lesson.id}
            lesson={lesson}
            state={state}
            expanded={expandedId === lesson.id}
            onToggle={() => setExpandedId(expandedId === lesson.id ? undefined : lesson.id)}
          />
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Free playground.
// ---------------------------------------------------------------------------

function PlaygroundView({ state, onBack }: { state: State; onBack: () => void }) {
  const saved = state.drafts.find((d) => d.exerciseId === PLAYGROUND_ID)?.code;
  const [code, setCode] = useState(saved ?? PLAYGROUND_STARTER);
  const preview = useLivePreview();

  const saveDraft = useMutation({
    mutationFn: async (value: string) => await api.saveDraft({ exerciseId: PLAYGROUND_ID, code: value }),
    onError: () => {},
  });
  const saveDraftRef = useRef(saveDraft.mutate);
  saveDraftRef.current = saveDraft.mutate;

  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const timer = setTimeout(() => saveDraftRef.current(code), 900);
    return () => clearTimeout(timer);
  }, [code]);

  return (
    <div>
      <button
        type="button"
        className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)]"
        onClick={onBack}
        aria-label="Kembali ke daftar sesi"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden /> Semua sesi
      </button>
      <h2 className="mt-4 text-2xl font-bold">Latihan Bebas</h2>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[var(--dim)]">
        Ruang bebas untuk menulis ulang materi dari ingatan atau mencoba ide sendiri. Kodemu tersimpan
        otomatis; tekan Jalankan untuk merendernya.
      </p>

      <label htmlFor="editor-playground" className="mt-4 block font-mono text-xs text-[var(--dim)]">
        Editor
      </label>
      <textarea
        id="editor-playground"
        className="code-editor mt-1.5 w-full rounded-lg p-3"
        rows={16}
        value={code}
        spellCheck={false}
        onChange={(event) => setCode(event.target.value)}
        onKeyDown={(event) => handleTabKey(event, code, setCode)}
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--on-accent)]"
          onClick={() => void preview.run(code)}
          disabled={preview.loading}
        >
          <Play className="h-4 w-4" aria-hidden /> {preview.loading ? "Menjalankan…" : "Jalankan"}
        </button>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-sm font-medium"
          onClick={() => {
            setCode(PLAYGROUND_STARTER);
            preview.clear();
          }}
        >
          <RotateCcw className="h-4 w-4" aria-hidden /> Ulangi kode awal
        </button>
      </div>
      <div className="mt-4">
        <p className="mb-1.5 font-mono text-xs text-[var(--dim)]">Pratinjau hasil render</p>
        <PreviewPanel preview={preview} />
      </div>
    </div>
  );
}


// ---------------------------------------------------------------------------
// Jalur AI Engineer Python: contoh & latihan dijalankan sungguhan di
// browser memakai Skulpt (lihat client/src/python.ts).
// ---------------------------------------------------------------------------

function PyOutput({ result, running }: { result: PyRunResult | null; running: boolean }) {
  if (running) return <p className="text-sm text-[var(--dim)]">Menjalankan Python…</p>;
  if (!result) {
    return (
      <p className="text-sm" style={{ color: "#64748b" }}>
        Output kosong — tekan Jalankan untuk menjalankan kodemu.
      </p>
    );
  }
  return (
    <div>
      {result.output ? (
        <pre className="code-block overflow-x-auto rounded-lg p-3 whitespace-pre-wrap">{result.output}</pre>
      ) : (
        <p className="text-sm text-[var(--dim)]">(tidak ada output — tambahkan print(...) untuk melihat hasil)</p>
      )}
      {result.error && (
        <p role="alert" className="mt-2 flex items-start gap-2 text-sm text-[var(--bad)]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>{result.error}</span>
        </p>
      )}
    </div>
  );
}

function PyCodeExample({ title, code }: { title: string; code: string }) {
  const [result, setResult] = useState<PyRunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [open, setOpen] = useState(false);

  const run = async () => {
    setOpen(true);
    setRunning(true);
    setResult(await runPython(code));
    setRunning(false);
  };

  return (
    <div className="mt-4">
      <p className="font-mono text-xs tracking-wide text-[var(--dim)] uppercase">{title}</p>
      <pre className="code-block mt-2 overflow-x-auto rounded-lg p-4 whitespace-pre">{code}</pre>
      <button
        type="button"
        className="mt-2 inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm font-medium"
        onClick={() => void run()}
        disabled={running}
      >
        <Play className="h-4 w-4" aria-hidden /> {running ? "Menjalankan…" : "Jalankan contoh"}
      </button>
      {open && (
        <div className="mt-3">
          <PyOutput result={result} running={running} />
        </div>
      )}
    </div>
  );
}

function PyExerciseRunner({
  exercise,
  savedCode,
  savedPassed,
}: {
  exercise: PyExercise;
  savedCode: string | undefined;
  savedPassed: boolean;
}) {
  const queryClient = useQueryClient();
  const [code, setCode] = useState(savedCode ?? exercise.starterCode);
  const [result, setResult] = useState<PyRunResult | null>(null);
  const [outcomes, setOutcomes] = useState<PyCheckOutcome[] | null>(null);
  const [running, setRunning] = useState(false);
  const [showHints, setShowHints] = useState(false);

  const saveDraft = useMutation({
    mutationFn: async (value: string) => await api.saveDraft({ exerciseId: exercise.id, code: value }),
    onError: () => {},
  });
  const saveDraftRef = useRef(saveDraft.mutate);
  saveDraftRef.current = saveDraft.mutate;

  const recordResult = useMutation({
    mutationFn: async (passed: boolean) => await api.recordResult({ exerciseId: exercise.id, passed }),
    onError: () => {},
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
  });

  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const timer = setTimeout(() => saveDraftRef.current(code), 900);
    return () => clearTimeout(timer);
  }, [code]);

  const handleRun = async () => {
    setRunning(true);
    setOutcomes(null);
    setResult(await runPython(code));
    setRunning(false);
  };

  const handleCheck = async () => {
    setRunning(true);
    const res = await runPython(code);
    setResult(res);
    const evaluated = evaluatePyChecks(exercise.checks, code, res);
    setOutcomes(evaluated);
    const passed = evaluated.length > 0 && evaluated.every((o) => o.status === "pass");
    if (passed !== savedPassed) recordResult.mutate(passed);
    setRunning(false);
  };

  return (
    <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3 sm:p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Code2 className="h-4 w-4 text-[var(--accent)]" aria-hidden />
        <h4 className="text-base font-semibold">{exercise.title}</h4>
        <span className="inline-flex items-center gap-1 font-mono text-xs text-[var(--dim)]">
          <Clock className="h-3.5 w-3.5" aria-hidden /> {exercise.minutes} mnt
        </span>
        {savedPassed && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--accent)]">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> Pemeriksaan lulus
          </span>
        )}
      </div>

      {exercise.instruction.map((line, i) => (
        <p key={i} className="mt-2 text-sm leading-relaxed">
          {line}
        </p>
      ))}

      <label htmlFor={`editor-${exercise.id}`} className="mt-3 block font-mono text-xs text-[var(--dim)]">
        Editor Python — tulis kodemu di sini (tersimpan otomatis)
      </label>
      <textarea
        id={`editor-${exercise.id}`}
        className="code-editor mt-1.5 w-full rounded-lg p-3"
        rows={Math.min(26, Math.max(8, code.split("\n").length + 1))}
        value={code}
        spellCheck={false}
        onChange={(event) => setCode(event.target.value)}
        onKeyDown={(event) => handleTabKey(event, code, setCode)}
      />

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--on-accent)]"
          onClick={() => void handleRun()}
          disabled={running}
        >
          <Play className="h-4 w-4" aria-hidden /> {running ? "Menjalankan…" : "Jalankan"}
        </button>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent)]"
          onClick={() => void handleCheck()}
          disabled={running}
        >
          <Flag className="h-4 w-4" aria-hidden /> {running ? "Memeriksa…" : "Periksa jawaban"}
        </button>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-sm font-medium"
          onClick={() => setShowHints((v) => !v)}
          aria-expanded={showHints}
        >
          <Lightbulb className="h-4 w-4" aria-hidden /> Petunjuk
        </button>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-sm font-medium"
          onClick={() => {
            setCode(exercise.starterCode);
            setResult(null);
            setOutcomes(null);
          }}
        >
          <RotateCcw className="h-4 w-4" aria-hidden /> Ulangi kode awal
        </button>
      </div>

      {showHints && (
        <ul className="mt-3 space-y-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
          {exercise.hints.map((hint, i) => (
            <li key={i} className="flex items-start gap-2 text-sm">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warn)]" aria-hidden />
              <span>{hint}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4">
        <p className="mb-1.5 font-mono text-xs text-[var(--dim)]">Output program</p>
        <PyOutput result={result} running={running} />
      </div>

      {outcomes && (
        <div className="mt-4">
          <p className="font-mono text-xs text-[var(--dim)]">Hasil pemeriksaan</p>
          <ul className="mt-1.5 space-y-1.5">
            {outcomes.map((outcome, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                {outcome.status === "pass" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--good)]" aria-hidden />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--bad)]" aria-hidden />
                )}
                <span>{outcome.label}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function PyLessonCard({
  lesson,
  state,
  expanded,
  onToggle,
}: {
  lesson: PyLesson;
  state: State;
  expanded: boolean;
  onToggle: () => void;
}) {
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState("");
  const done = state.progress.find((p) => p.lessonId === lesson.id)?.done ?? false;
  const exercisePassed = lesson.exercise
    ? (state.results.find((r) => r.exerciseId === lesson.exercise?.id)?.passed ?? false)
    : false;

  const setDone = useMutation({
    mutationFn: async (next: boolean) => await api.setLessonDone({ lessonId: lesson.id, done: next }),
    onSuccess: (_data, next) => setNotice(next ? "Pelajaran ditandai selesai." : "Tanda selesai dibatalkan."),
    onError: () => setNotice("Gagal menyimpan tanda selesai. Coba lagi."),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
  });

  return (
    <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
      <button
        type="button"
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
        onClick={onToggle}
        aria-expanded={expanded}
      >
        {done ? (
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--good)]" aria-hidden />
        ) : (
          <Circle className="h-5 w-5 shrink-0 text-[var(--dim)]" aria-hidden />
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-base font-semibold">{lesson.title}</span>
          <span className="mt-0.5 flex items-center gap-2 font-mono text-xs text-[var(--dim)]">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden /> {lesson.minutes} mnt
            </span>
            {lesson.exercise && <span>{exercisePassed ? "latihan lulus" : "ada latihan Python"}</span>}
          </span>
        </span>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-[var(--dim)] transition-transform ${expanded ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      {expanded && (
        <div className="border-t border-[var(--border)] px-4 py-4">
          {lesson.body.map((paragraph, i) => (
            <p key={i} className="mt-2 text-[15px] leading-relaxed first:mt-0">
              {paragraph}
            </p>
          ))}

          {lesson.example && <PyCodeExample title={lesson.example.title} code={lesson.example.code} />}

          {lesson.exercise && (
            <PyExerciseRunner
              key={lesson.exercise.id}
              exercise={lesson.exercise}
              savedCode={state.drafts.find((d) => d.exerciseId === lesson.exercise?.id)?.code}
              savedPassed={exercisePassed}
            />
          )}

          {lesson.explain && lesson.explain.length > 0 && (
            <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3 sm:p-4">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <BookOpen className="h-4 w-4 text-[var(--accent)]" aria-hidden />
                Jelaskan dengan suara keras
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed">
                {lesson.explain.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className={
                done
                  ? "inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-semibold"
                  : "inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--on-accent)]"
              }
              onClick={() => setDone.mutate(!done)}
              disabled={setDone.isPending}
            >
              <Check className="h-4 w-4" aria-hidden />
              {done ? "Batalkan tanda selesai" : "Tandai pelajaran selesai"}
            </button>
            {notice && (
              <span role="status" className="text-sm text-[var(--dim)]">
                {notice}
              </span>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function PhaseView({
  phase,
  state,
  focusLessonId,
  onBack,
}: {
  phase: AiPhase;
  state: State;
  focusLessonId?: string;
  onBack: () => void;
}) {
  const firstOpen =
    focusLessonId ??
    phase.lessons.find((l) => !state.progress.find((p) => p.lessonId === l.id)?.done)?.id ??
    phase.lessons[0]?.id;
  const [expandedId, setExpandedId] = useState<string | undefined>(firstOpen);
  const doneCount = phase.lessons.filter(
    (l) => state.progress.find((p) => p.lessonId === l.id)?.done,
  ).length;

  // Muat interpreter Python di latar belakang supaya Jalankan pertama cepat.
  useEffect(() => {
    void loadPython().catch(() => {});
  }, []);

  return (
    <div>
      <button
        type="button"
        className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)]"
        onClick={onBack}
        aria-label="Kembali ke daftar fase AI Engineer"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden /> Semua fase
      </button>

      <p className="mt-4 font-mono text-xs tracking-wide text-[var(--accent)] uppercase">
        AI Engineer · {phase.phaseLabel} dari {AI_PHASES.length}
      </p>
      <h2 className="mt-1 text-2xl font-bold">{phase.title}</h2>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[var(--dim)]">{phase.goal}</p>
      <p className="mt-2 font-mono text-xs text-[var(--dim)]">
        {doneCount}/{phase.lessons.length} pelajaran selesai
      </p>

      <div className="mt-5 space-y-3">
        {phase.lessons.map((lesson) => (
          <PyLessonCard
            key={lesson.id}
            lesson={lesson}
            state={state}
            expanded={expandedId === lesson.id}
            onToggle={() => setExpandedId(expandedId === lesson.id ? undefined : lesson.id)}
          />
        ))}
      </div>
    </div>
  );
}

function AiPlaygroundView({ state, onBack }: { state: State; onBack: () => void }) {
  const saved = state.drafts.find((d) => d.exerciseId === AI_PLAYGROUND_ID)?.code;
  const [code, setCode] = useState(saved ?? AI_PLAYGROUND_STARTER);
  const [result, setResult] = useState<PyRunResult | null>(null);
  const [running, setRunning] = useState(false);

  const saveDraft = useMutation({
    mutationFn: async (value: string) => await api.saveDraft({ exerciseId: AI_PLAYGROUND_ID, code: value }),
    onError: () => {},
  });
  const saveDraftRef = useRef(saveDraft.mutate);
  saveDraftRef.current = saveDraft.mutate;

  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const timer = setTimeout(() => saveDraftRef.current(code), 900);
    return () => clearTimeout(timer);
  }, [code]);

  useEffect(() => {
    void loadPython().catch(() => {});
  }, []);

  return (
    <div>
      <button
        type="button"
        className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)]"
        onClick={onBack}
        aria-label="Kembali ke daftar fase AI Engineer"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden /> Semua fase
      </button>
      <h2 className="mt-4 text-2xl font-bold">Latihan Bebas Python</h2>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[var(--dim)]">
        Ruang bebas untuk menulis ulang materi dari ingatan atau mencoba ide sendiri. Kodemu tersimpan
        otomatis; tekan Jalankan untuk menjalankannya. Python berjalan di browser-mu, tanpa API key.
      </p>

      <label htmlFor="editor-ai-playground" className="mt-4 block font-mono text-xs text-[var(--dim)]">
        Editor Python
      </label>
      <textarea
        id="editor-ai-playground"
        className="code-editor mt-1.5 w-full rounded-lg p-3"
        rows={16}
        value={code}
        spellCheck={false}
        onChange={(event) => setCode(event.target.value)}
        onKeyDown={(event) => handleTabKey(event, code, setCode)}
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--on-accent)]"
          onClick={() => {
            setRunning(true);
            void runPython(code).then((res) => {
              setResult(res);
              setRunning(false);
            });
          }}
          disabled={running}
        >
          <Play className="h-4 w-4" aria-hidden /> {running ? "Menjalankan…" : "Jalankan"}
        </button>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-sm font-medium"
          onClick={() => {
            setCode(AI_PLAYGROUND_STARTER);
            setResult(null);
          }}
        >
          <RotateCcw className="h-4 w-4" aria-hidden /> Ulangi kode awal
        </button>
      </div>
      <div className="mt-4">
        <p className="mb-1.5 font-mono text-xs text-[var(--dim)]">Output program</p>
        <PyOutput result={result} running={running} />
      </div>
    </div>
  );
}

function AiHome({ state, setView }: { state: State; setView: (view: View) => void }) {
  const doneOf = (lessonId: string) => state.progress.find((p) => p.lessonId === lessonId)?.done ?? false;
  const totalLessons = ALL_AI_LESSONS.length;
  const doneLessons = ALL_AI_LESSONS.filter(({ lesson }) => doneOf(lesson.id)).length;
  const aiExerciseIds = new Set(
    ALL_AI_LESSONS.filter(({ lesson }) => lesson.exercise).map(({ lesson }) => lesson.exercise!.id),
  );
  const passedExercises = state.results.filter((r) => r.passed && aiExerciseIds.has(r.exerciseId)).length;
  const next = ALL_AI_LESSONS.find(({ lesson }) => !doneOf(lesson.id));
  const pct = totalLessons ? Math.round((doneLessons / totalLessons) * 100) : 0;

  return (
    <div>
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        {next ? (
          <>
            <p className="font-mono text-xs tracking-wide text-[var(--accent)] uppercase">
              AI Engineer Python — {next.phase.phaseLabel}
            </p>
            <h1 className="mt-2 text-2xl leading-tight font-bold">{next.phase.title}</h1>
            <p className="mt-3 text-[15px] leading-relaxed text-[var(--dim)]">
              Pelajaran berikutnya: <span className="font-semibold text-[var(--text)]">{next.lesson.title}</span>
            </p>
            <button
              type="button"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--on-accent)]"
              onClick={() => setView({ kind: "phase", phaseId: next.phase.id, focusLessonId: next.lesson.id })}
            >
              <Play className="h-4 w-4" aria-hidden /> Mulai latihan
            </button>
          </>
        ) : (
          <>
            <p className="font-mono text-xs tracking-wide text-[var(--accent)] uppercase">Jalur AI Engineer tuntas</p>
            <h1 className="mt-2 text-2xl leading-tight font-bold">Semua fase selesai.</h1>
            <p className="mt-3 text-[15px] leading-relaxed text-[var(--dim)]">
              Ulangi capstone dan simulasi interview untuk menjaga ketajaman, atau pakai Latihan Bebas Python
              untuk eksperimen sendiri.
            </p>
          </>
        )}

        <div className="mt-5">
          <div className="flex items-center justify-between font-mono text-xs text-[var(--dim)]">
            <span>
              {doneLessons}/{totalLessons} pelajaran · {passedExercises}/{aiExerciseIds.size} latihan lulus
            </span>
            <span>{pct}%</span>
          </div>
          <div
            className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--border)]"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progres jalur AI Engineer"
          >
            <div className="h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[var(--dim)]">
          Semua kode Python berjalan di browser-mu (interpreter lokal, tanpa API key dan tanpa biaya). Bagian
          LLM disimulasikan dengan mock berbentuk API sungguhan. Aturan sama: ketik sendiri, jangan copy-paste
          jawaban.
        </p>
      </section>

      <h2 className="mt-8 font-mono text-xs tracking-wide text-[var(--dim)] uppercase">
        10 fase sampai mahir
      </h2>
      <div className="mt-3 space-y-3">
        {AI_PHASES.map((phase) => {
          const done = phase.lessons.filter((l) => doneOf(l.id)).length;
          const allDone = done === phase.lessons.length;
          return (
            <button
              key={phase.id}
              type="button"
              className="flex w-full items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4 text-left"
              onClick={() => setView({ kind: "phase", phaseId: phase.id })}
              aria-label={`Buka ${phase.phaseLabel}: ${phase.title}`}
            >
              {allDone ? (
                <CheckCircle2 className="h-6 w-6 shrink-0 text-[var(--good)]" aria-hidden />
              ) : (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--border)] font-mono text-[11px] text-[var(--dim)]">
                  {done}/{phase.lessons.length}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block font-mono text-[11px] tracking-wide text-[var(--accent)] uppercase">
                  {phase.phaseLabel}
                </span>
                <span className="mt-0.5 block truncate text-base font-semibold">{phase.title}</span>
                <span className="mt-0.5 block truncate text-sm text-[var(--dim)]">{phase.goal}</span>
              </span>
              <ChevronDown className="h-5 w-5 shrink-0 -rotate-90 text-[var(--dim)]" aria-hidden />
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className="mt-3 flex w-full items-center gap-3 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface-2)] px-4 py-4 text-left"
        onClick={() => setView({ kind: "ai-playground" })}
        aria-label="Buka latihan bebas Python"
      >
        <Code2 className="h-6 w-6 shrink-0 text-[var(--accent)]" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block text-base font-semibold">Latihan Bebas Python</span>
          <span className="mt-0.5 block text-sm text-[var(--dim)]">
            Editor Python + output tanpa soal — untuk menulis ulang dari ingatan.
          </span>
        </span>
        <ChevronDown className="h-5 w-5 shrink-0 -rotate-90 text-[var(--dim)]" aria-hidden />
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// App shell + home.
// ---------------------------------------------------------------------------

export function App() {
  const [view, setView] = useState<View>({ kind: "home" });
  const [track, setTrack] = useState<Track>(() => {
    try {
      return localStorage.getItem("belajar-track") === "ai" ? "ai" : "react";
    } catch {
      return "react";
    }
  });

  const switchTrack = (next: Track) => {
    setTrack(next);
    setView({ kind: "home" });
    try {
      localStorage.setItem("belajar-track", next);
    } catch {
      // abaikan
    }
  };
  const state = useQuery({ queryKey: ["state"], queryFn: () => api.getState() });

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view]);

  const data = state.data;

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <main className="mx-auto w-full max-w-3xl px-4 pt-6 pb-10 text-[var(--text)]">
        {state.isPending && <p className="text-sm text-[var(--dim)]">Memuat progres belajarmu…</p>}
        {state.error && (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <p className="flex items-center gap-2 text-sm font-medium">
              <AlertCircle className="h-4 w-4 text-[var(--bad)]" aria-hidden />
              Progres tidak bisa dimuat.
            </p>
            <button
              type="button"
              className="mt-3 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--on-accent)]"
              onClick={() => state.refetch()}
            >
              Coba lagi
            </button>
          </div>
        )}

        {data && view.kind === "session" && (
          <SessionView
            session={SESSIONS.find((s) => s.id === view.sessionId) ?? SESSIONS[0]!}
            state={data}
            focusLessonId={view.focusLessonId}
            onBack={() => setView({ kind: "home" })}
          />
        )}
        {data && view.kind === "playground" && (
          <PlaygroundView state={data} onBack={() => setView({ kind: "home" })} />
        )}
        {data && view.kind === "phase" && (
          <PhaseView
            phase={AI_PHASES.find((p) => p.id === view.phaseId) ?? AI_PHASES[0]!}
            state={data}
            focusLessonId={view.focusLessonId}
            onBack={() => setView({ kind: "home" })}
          />
        )}
        {data && view.kind === "ai-playground" && (
          <AiPlaygroundView state={data} onBack={() => setView({ kind: "home" })} />
        )}
        {data && view.kind === "home" && (
          <>
            <div
              className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-1"
              role="tablist"
              aria-label="Pilih jalur belajar"
            >
              <button
                type="button"
                role="tab"
                aria-selected={track === "react"}
                className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                  track === "react" ? "bg-[var(--accent)] text-[var(--on-accent)]" : "text-[var(--dim)]"
                }`}
                onClick={() => switchTrack("react")}
              >
                React
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={track === "ai"}
                className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                  track === "ai" ? "bg-[var(--accent)] text-[var(--on-accent)]" : "text-[var(--dim)]"
                }`}
                onClick={() => switchTrack("ai")}
              >
                AI Engineer
              </button>
            </div>
            {track === "react" ? (
              <Home state={data} setView={setView} />
            ) : (
              <AiHome state={data} setView={setView} />
            )}
          </>
        )}
      </main>
    </div>
  );
}

function Home({ state, setView }: { state: State; setView: (view: View) => void }) {
  const doneOf = (lessonId: string) => state.progress.find((p) => p.lessonId === lessonId)?.done ?? false;
  const totalLessons = ALL_LESSONS.length;
  const doneLessons = ALL_LESSONS.filter(({ lesson }) => doneOf(lesson.id)).length;
  const reactExerciseIds = new Set(
    ALL_LESSONS.filter(({ lesson }) => lesson.exercise).map(({ lesson }) => lesson.exercise!.id),
  );
  const passedExercises = state.results.filter((r) => r.passed && reactExerciseIds.has(r.exerciseId)).length;
  const totalExercises = reactExerciseIds.size;
  const next = ALL_LESSONS.find(({ lesson }) => !doneOf(lesson.id));
  const pct = totalLessons ? Math.round((doneLessons / totalLessons) * 100) : 0;

  return (
    <div>
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        {next ? (
          <>
            <p className="font-mono text-xs tracking-wide text-[var(--accent)] uppercase">
              {next.session.id === "malam-ini" ? "Mulai di sini — sesi malam ini" : "Lanjut belajar"}
            </p>
            <h1 className="mt-2 text-2xl leading-tight font-bold">
              {next.session.dayLabel} · {next.session.title}
            </h1>
            <p className="mt-1 font-mono text-xs text-[var(--dim)]">
              {next.session.dateLabel} · {next.session.timeLabel} WIB
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-[var(--dim)]">
              Pelajaran berikutnya: <span className="font-semibold text-[var(--text)]">{next.lesson.title}</span>
            </p>
            <button
              type="button"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--on-accent)]"
              onClick={() => setView({ kind: "session", sessionId: next.session.id, focusLessonId: next.lesson.id })}
            >
              <Play className="h-4 w-4" aria-hidden /> Mulai latihan
            </button>
          </>
        ) : (
          <>
            <p className="font-mono text-xs tracking-wide text-[var(--accent)] uppercase">Rencana 1 minggu tuntas</p>
            <h1 className="mt-2 text-2xl leading-tight font-bold">Semua pelajaran selesai.</h1>
            <p className="mt-3 text-[15px] leading-relaxed text-[var(--dim)]">
              Ulangi simulasi livecode di sesi Jumat untuk menjaga kecepatan, atau pakai Latihan Bebas untuk
              menulis ulang form dari nol.
            </p>
          </>
        )}

        <div className="mt-5">
          <div className="flex items-center justify-between font-mono text-xs text-[var(--dim)]">
            <span>
              {doneLessons}/{totalLessons} pelajaran · {passedExercises}/{totalExercises} latihan lulus
            </span>
            <span>{pct}%</span>
          </div>
          <div
            className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--border)]"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progres keseluruhan"
          >
            <div className="h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[var(--dim)]">
          Aturan latihan: tanpa AI dan tanpa Copilot saat menulis kode. Stuck lebih dari 15 menit? Kecilkan
          soalnya — jangan langsung mencari jawaban lengkap.
        </p>
      </section>

      <h2 className="mt-8 font-mono text-xs tracking-wide text-[var(--dim)] uppercase">Rencana 1 minggu</h2>
      <div className="mt-3 space-y-3">
        {SESSIONS.map((session) => {
          const done = session.lessons.filter((l) => doneOf(l.id)).length;
          const allDone = done === session.lessons.length;
          return (
            <button
              key={session.id}
              type="button"
              className="flex w-full items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4 text-left"
              onClick={() => setView({ kind: "session", sessionId: session.id })}
              aria-label={`Buka sesi ${session.dayLabel}: ${session.title}`}
            >
              {allDone ? (
                <CheckCircle2 className="h-6 w-6 shrink-0 text-[var(--good)]" aria-hidden />
              ) : (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--border)] font-mono text-[11px] text-[var(--dim)]">
                  {done}/{session.lessons.length}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block font-mono text-[11px] tracking-wide text-[var(--accent)] uppercase">
                  {session.dayLabel} · {session.timeLabel} WIB
                </span>
                <span className="mt-0.5 block truncate text-base font-semibold">{session.title}</span>
                <span className="mt-0.5 block truncate text-sm text-[var(--dim)]">{session.dateLabel}</span>
              </span>
              <ChevronDown className="h-5 w-5 shrink-0 -rotate-90 text-[var(--dim)]" aria-hidden />
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className="mt-3 flex w-full items-center gap-3 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface-2)] px-4 py-4 text-left"
        onClick={() => setView({ kind: "playground" })}
        aria-label="Buka latihan bebas"
      >
        <Code2 className="h-6 w-6 shrink-0 text-[var(--accent)]" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block text-base font-semibold">Latihan Bebas</span>
          <span className="mt-0.5 block text-sm text-[var(--dim)]">
            Editor + pratinjau tanpa soal — untuk menulis ulang dari ingatan.
          </span>
        </span>
        <ChevronDown className="h-5 w-5 shrink-0 -rotate-90 text-[var(--dim)]" aria-hidden />
      </button>
    </div>
  );
}
