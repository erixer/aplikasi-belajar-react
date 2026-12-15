// Kurikulum jalur AI Engineer dengan Python.
//
// Jalur kedua di samping jalur React: 10 fase sampai mahir, dari
// fondasi Python sampai capstone asisten RAG + tool dan simulasi
// interview. Semua materi Bahasa Indonesia. Latihan dijalankan
// sungguhan di browser memakai interpreter Python Skulpt yang
// di-vendor lokal (client/public/skulpt*.js) — tanpa API key, tanpa
// biaya, bisa offline setelah halaman termuat. Bagian LLM
// disimulasikan lokal dengan mock berbentuk API sungguhan yang
// terlihat di kode awal latihan, supaya bentuk panggilannya sama
// seperti API LLM asli.
//
// Pemeriksaan latihan memeriksa output program yang benar-benar
// dijalankan (dan pola kode bila perlu), bukan mencocokkan teks
// jawaban secara persis.

export interface PyCheck {
  label: string;
  /** Substring yang harus muncul di output program. */
  expectOutput?: string;
  /** Regex (sumber pola) yang harus cocok dengan output program. */
  expectOutputPattern?: string;
  /** Regex (sumber pola) yang harus cocok dengan kode peserta. */
  expectCode?: string;
}

export interface PyExercise {
  id: string;
  title: string;
  minutes: number;
  instruction: string[];
  starterCode: string;
  hints: string[];
  checks: PyCheck[];
}

export interface PyLesson {
  id: string;
  title: string;
  minutes: number;
  body: string[];
  example?: { title: string; code: string };
  exercise?: PyExercise;
  explain?: string[];
}

export interface AiPhase {
  id: string;
  phaseLabel: string;
  title: string;
  goal: string;
  lessons: PyLesson[];
}

import { AI_PHASES_1 } from "./curriculum-ai-1";
import { AI_PHASES_2 } from "./curriculum-ai-2";
import { AI_PHASES_3 } from "./curriculum-ai-3";

export const AI_PHASES: AiPhase[] = [...AI_PHASES_1, ...AI_PHASES_2, ...AI_PHASES_3];

export const ALL_AI_LESSONS = AI_PHASES.flatMap((phase) =>
  phase.lessons.map((lesson) => ({ phase, lesson })),
);

export const AI_PLAYGROUND_ID = "ai-playground";

export const AI_PLAYGROUND_STARTER = `# Latihan Bebas Python
# Tulis kode Python apa saja di sini, lalu tekan Jalankan.
# Kodemu tersimpan otomatis di browser ini.

nama = "Ahmad"
print(f"Halo, {nama}! Ini Python yang jalan di browser-mu.")

for i in range(1, 6):
    print(i, i * i)
`;
