// Client-side code execution for the standalone app.
//
// The original Muse artifact ran learner code on the server (the artifact
// client runs in a closed VM without Function/eval). In this standalone
// build the code runs in the learner's own browser instead: Sucrase
// transforms the JSX, and the mini React renderer (mini-react.ts, ported
// unchanged from the artifact's server) walks the element tree, keeps
// hook state, runs effects, and applies synthetic interactions for the
// checks. Nothing is sent to a server — running code here is as safe as
// opening the browser console on your own machine.

import { executeUserCode, type ExecResult } from "./mini-react";
import type { CheckStep } from "./curriculum";

export type { ExecResult };
export type CheckOutcome = ExecResult["outcomes"][number];

export async function runPreview(code: string): Promise<ExecResult> {
  return await executeUserCode(code, null);
}

export async function runChecks(code: string, steps: CheckStep[]): Promise<ExecResult> {
  return await executeUserCode(code, steps);
}
