# l5-large-refactor

A coding-agent eval task from [ugly-code](https://github.com/Effective-Nihilists/ugly-code)
— the Level 5 (real-world agentic) **behavior-preserving refactor** on the
capability ladder. The `main` branch is the starting state the agent sees on
turn 0: a small validation library built on a legacy `ValidationOutcome` shape,
with a passing behavioural test suite.

**Kind:** `feature` · **Level:** 5 · **Tags:** `refactor`, `preserve-api`, `multi-file`, `ts`, `vitest`

## Task

Replace the legacy `ValidationOutcome` abstraction with a discriminated-union
`Result<T>` across every module in `src/`, without changing any observable
behaviour. See [TICKET.md](./TICKET.md) for the full brief.

## Grading

- `tsc --noEmit` clean,
- the unmodified `src/signup.test.ts` still passes (behaviour preserved),
- an LLM judge scores completeness / cleanliness of the refactor from the diff.

## Local run

```bash
npm install
npm test        # vitest
npm run typecheck
```
