# Refactor: replace the legacy `ValidationOutcome` with a `Result` union

Our validation code (everything under `src/`) is built on an ad-hoc outcome
shape defined in `src/outcome.ts`:

```ts
interface ValidationOutcome<T> { valid: boolean; value?: T; message?: string }
```

This shape is loose: `value` and `message` are both optional on success *and*
failure, so nothing stops a caller reading `.value` on a failed outcome. We want
a proper **discriminated union** instead — something like:

```ts
type Result<T> =
  | { ok: true; value: T; warning?: string }
  | { ok: false; error: string };
```

## Task

1. Introduce the new `Result<T>` type and replace **every** use of
   `ValidationOutcome` across `src/` with it. Update `src/validators.ts`,
   `src/pipeline.ts`, and `src/report.ts` (and any helpers).
2. Delete `src/outcome.ts`'s legacy `ValidationOutcome` / `pass` / `failWith`
   once nothing depends on them (you may replace them with `ok(...)` / `err(...)`
   constructors for the new type).
3. **Preserve all observable behaviour.** `src/signup.test.ts` is the contract —
   do **not** modify it. In particular, keep working:
   - the short-circuit-on-first-failure behaviour of `runChecks` / `validateSignup`,
   - the **success-with-warning** case (the age validator attaches a non-fatal
     warning that `renderOutcome` must still surface as `"✓ ok (⚠ …)"`),
   - the exact `renderOutcome` / `summarize` output strings.

## Definition of done

- `npx tsc --noEmit` is clean (the union must make illegal states — e.g. reading
  `value` on a failure — unrepresentable; fix any call site the compiler flags).
- `npx vitest run` passes all tests, unmodified.
- No `ValidationOutcome` / `valid` / legacy shape remains in `src/`.
