// Harness verifikasi jalur AI Engineer: menjalankan SEMUA contoh dan
// solusi acuan dengan Skulpt (interpreter yang sama dengan di
// browser), memastikan pemeriksaan latihan lulus untuk solusi dan
// TIDAK lulus untuk kode awal. Jalankan: bun tests/run-ai-checks.ts
import { readFileSync } from "node:fs";
import { AI_PHASES } from "../client/src/curriculum-ai";
import { evaluatePyChecks } from "../client/src/python";
import { AI_SOLUTIONS_1 } from "./ai-solutions-1";
import { AI_SOLUTIONS_2 } from "./ai-solutions-2";
import { AI_SOLUTIONS_3 } from "./ai-solutions-3";

const solutions: Record<string, string> = {
  ...AI_SOLUTIONS_1,
  ...AI_SOLUTIONS_2,
  ...AI_SOLUTIONS_3,
};

// Muat Skulpt vendor lokal ke global, sama seperti <script> di browser.
for (const f of ["skulpt.min.js", "skulpt-stdlib.js"]) {
  const src = readFileSync(new URL(`../client/public/${f}`, import.meta.url), "utf8");
  (0, eval)(src);
}
const Sk = (globalThis as any).Sk;

async function run(code: string): Promise<{ output: string; error: string | null }> {
  let output = "";
  try {
    Sk.configure({
      output: (t: string) => (output += t),
      read: (filename: string) => {
        const files = Sk.builtinFiles?.files;
        if (!files || files[filename] === undefined) throw new Error(`File not found: ${filename}`);
        return files[filename];
      },
      __future__: Sk.python3,
      execLimit: 8000,
    });
    await Sk.misceval.asyncToPromise(() => Sk.importMainWithBody("<stdin>", false, code, true));
    return { output, error: null };
  } catch (err) {
    return { output, error: err instanceof Error ? err.message : String(err) };
  }
}

let failures = 0;
let lessons = 0;
let exercises = 0;
let examples = 0;

for (const phase of AI_PHASES) {
  for (const lesson of phase.lessons) {
    lessons++;
    if (lesson.example) {
      examples++;
      const res = await run(lesson.example.code);
      if (res.error) {
        failures++;
        console.log(`FAIL contoh ${lesson.id}: ${res.error}`);
      }
    }
    const ex = lesson.exercise;
    if (!ex) continue;
    exercises++;
    const solution = solutions[ex.id];
    if (!solution) {
      failures++;
      console.log(`FAIL ${ex.id}: solusi acuan tidak ada`);
      continue;
    }
    const solRes = await run(solution);
    const solChecks = evaluatePyChecks(ex.checks, solution, solRes);
    if (solRes.error || solChecks.some((c) => c.status !== "pass")) {
      failures++;
      console.log(
        `FAIL solusi ${ex.id}: error=${solRes.error} checks=${JSON.stringify(solChecks)} output=${JSON.stringify(solRes.output)}`,
      );
    }
    const startRes = await run(ex.starterCode);
    const startChecks = evaluatePyChecks(ex.checks, ex.starterCode, startRes);
    if (!startRes.error && startChecks.every((c) => c.status === "pass")) {
      failures++;
      console.log(`FAIL kode awal ${ex.id}: sudah lulus semua pemeriksaan sebelum dikerjakan`);
    }
  }
}

console.log(
  `\n${AI_PHASES.length} fase, ${lessons} pelajaran, ${exercises} latihan, ${examples} contoh — kegagalan: ${failures}`,
);
process.exit(failures ? 1 : 0);
