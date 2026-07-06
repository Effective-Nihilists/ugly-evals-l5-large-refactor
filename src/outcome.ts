// LEGACY validation abstraction, used across every module in src/.
//
// The refactor task (see README / TICKET) is to REPLACE this ad-hoc
// `{ valid, value?, message? }` shape with a proper discriminated-union
// Result type, updating every call site, WITHOUT changing any observable
// behaviour (the tests in src/*.test.ts are the behavioural contract and
// must stay green). This file is expected to disappear when the refactor
// is complete.

export interface ValidationOutcome<T> {
  valid: boolean;
  /** Present only on success. Reading it on a failure is a latent bug the
   *  legacy shape allows (it's just `undefined`) — the new Result type must
   *  not silently paper over those call sites. */
  value?: T;
  /** Human-readable reason on failure; also used to carry a non-fatal
   *  warning string alongside a successful outcome (see report.ts). */
  message?: string;
}

export function pass<T>(value: T, warning?: string): ValidationOutcome<T> {
  return warning ? { valid: true, value, message: warning } : { valid: true, value };
}

export function failWith(message: string): ValidationOutcome<never> {
  return { valid: false, message };
}
