import { describe, expect, it } from 'vitest';
import { validateEmail, validateAge, validatePassword } from './validators.js';
import { runChecks, validateSignup } from './pipeline.js';
import { renderOutcome, summarize } from './report.js';

// These tests are the BEHAVIOURAL CONTRACT for the refactor. Do not modify
// them — the task is to swap the underlying ValidationOutcome abstraction for
// a discriminated-union Result while keeping every assertion below green.

describe('validators', () => {
  it('normalizes and accepts a good email', () => {
    const r = validateEmail('  Alice@Example.COM ');
    expect(r.valid).toBe(true);
    expect(r.value).toBe('alice@example.com');
  });

  it('rejects a malformed email with a message', () => {
    const r = validateEmail('nope');
    expect(r.valid).toBe(false);
    expect(r.message).toContain('not a valid email');
  });

  it('accepts a normal age with no warning', () => {
    const r = validateAge(30);
    expect(r.valid).toBe(true);
    expect(r.value).toBe(30);
    expect(r.message).toBeUndefined();
  });

  it('accepts a high age but attaches a warning', () => {
    const r = validateAge(130);
    expect(r.valid).toBe(true);
    expect(r.value).toBe(130);
    expect(r.message).toBe('age is unusually high');
  });

  it('rejects an out-of-range age', () => {
    expect(validateAge(200).valid).toBe(false);
    expect(validateAge(-1).message).toContain('negative');
  });

  it('enforces password rules', () => {
    expect(validatePassword('short1').valid).toBe(false);
    expect(validatePassword('longenough').valid).toBe(false); // no digit
    expect(validatePassword('longenough1').valid).toBe(true);
  });
});

describe('runChecks', () => {
  it('collects values when all pass', () => {
    const r = runChecks([validateEmail('a@b.co'), validateEmail('c@d.co')]);
    expect(r.valid).toBe(true);
    expect(r.value).toEqual(['a@b.co', 'c@d.co']);
  });

  it('short-circuits on the first failure and returns its message', () => {
    const r = runChecks([validateEmail('a@b.co'), validateEmail('bad'), validateEmail('c@d.co')]);
    expect(r.valid).toBe(false);
    expect(r.message).toContain('not a valid email');
  });
});

describe('validateSignup', () => {
  const validators = { email: validateEmail, age: validateAge, password: validatePassword };

  it('validates a full signup and carries the age warning through', () => {
    const r = validateSignup({ email: 'a@b.co', age: 130, password: 'password1' }, validators);
    expect(r.valid).toBe(true);
    expect(r.value).toEqual({ email: 'a@b.co', age: 130, password: 'password1' });
    expect(r.message).toBe('age is unusually high');
  });

  it('fails on the first invalid field', () => {
    const r = validateSignup({ email: 'bad', age: 30, password: 'password1' }, validators);
    expect(r.valid).toBe(false);
    expect(r.message).toContain('not a valid email');
  });
});

describe('renderOutcome / summarize', () => {
  it('renders failure, success, and success-with-warning distinctly', () => {
    expect(renderOutcome(validateEmail('bad'))).toMatch(/^✗ /);
    expect(renderOutcome(validateAge(30))).toBe('✓ ok');
    expect(renderOutcome(validateAge(130))).toBe('✓ ok (⚠ age is unusually high)');
  });

  it('summarizes a batch', () => {
    expect(summarize([validateAge(30), validateEmail('bad'), validateAge(200)])).toBe('1 ok, 2 failed');
  });
});
