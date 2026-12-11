// Standalone state layer: progress, code drafts, and check results are
// stored in the browser's localStorage instead of the Muse artifact's
// server database. Same shape as the original server getState response,
// so App.tsx needs no logic changes — only the storage backend changed.

export interface LessonProgress {
  lessonId: string;
  done: boolean;
  completedAt: string | null;
}

export interface CodeDraft {
  exerciseId: string;
  code: string;
  updatedAt: string;
}

export interface ExerciseResult {
  exerciseId: string;
  passed: boolean;
}

export interface State {
  progress: LessonProgress[];
  drafts: CodeDraft[];
  results: ExerciseResult[];
}

const KEY = "belajar-react-state-v1";

function emptyState(): State {
  return { progress: [], drafts: [], results: [] };
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as State;
    return {
      progress: Array.isArray(parsed.progress) ? parsed.progress : [],
      drafts: Array.isArray(parsed.drafts) ? parsed.drafts : [],
      results: Array.isArray(parsed.results) ? parsed.results : [],
    };
  } catch {
    return emptyState();
  }
}

function save(state: State): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage penuh / privat — progres sesi ini tetap jalan di memori.
  }
}

export const api = {
  async getState(): Promise<State> {
    return load();
  },

  async saveDraft(args: { exerciseId: string; code: string }): Promise<{ ok: true }> {
    const state = load();
    const now = new Date().toISOString();
    const i = state.drafts.findIndex((d) => d.exerciseId === args.exerciseId);
    if (i >= 0) {
      state.drafts[i] = { exerciseId: args.exerciseId, code: args.code, updatedAt: now };
    } else {
      state.drafts.push({ exerciseId: args.exerciseId, code: args.code, updatedAt: now });
    }
    save(state);
    return { ok: true as const };
  },

  async recordResult(args: { exerciseId: string; passed: boolean }): Promise<{ ok: true }> {
    const state = load();
    const i = state.results.findIndex((r) => r.exerciseId === args.exerciseId);
    if (i >= 0) {
      state.results[i] = { exerciseId: args.exerciseId, passed: args.passed };
    } else {
      state.results.push({ exerciseId: args.exerciseId, passed: args.passed });
    }
    save(state);
    return { ok: true as const };
  },

  async setLessonDone(args: { lessonId: string; done: boolean }): Promise<{ ok: true }> {
    const state = load();
    const now = new Date().toISOString();
    const i = state.progress.findIndex((p) => p.lessonId === args.lessonId);
    if (i >= 0) {
      state.progress[i] = {
        lessonId: args.lessonId,
        done: args.done,
        completedAt: args.done ? now : null,
      };
    } else {
      state.progress.push({
        lessonId: args.lessonId,
        done: args.done,
        completedAt: args.done ? now : null,
      });
    }
    save(state);
    return { ok: true as const };
  },
};
