import { type ValidationOutcome } from './outcome.js';

/**
 * Render an outcome for the UI.
 *
 * Behavioural contract (see report.test.ts):
 *  - failure                → `"✗ <message>"`
 *  - success, no warning    → `"✓ ok"`
 *  - success WITH a warning → `"✓ ok (⚠ <message>)"`
 *
 * The success-with-warning branch reads `message` on a *valid* outcome — a
 * capability the legacy shape allows because `message` is optional on both
 * success and failure. Any replacement type must preserve this behaviour.
 */
export function renderOutcome<T>(outcome: ValidationOutcome<T>): string {
  if (!outcome.valid) return `✗ ${outcome.message ?? 'invalid'}`;
  if (outcome.message) return `✓ ok (⚠ ${outcome.message})`;
  return '✓ ok';
}

/** Summarize a batch of outcomes as "<n> ok, <m> failed". */
export function summarize(outcomes: ValidationOutcome<unknown>[]): string {
  const ok = outcomes.filter((o) => o.valid).length;
  return `${ok} ok, ${outcomes.length - ok} failed`;
}
