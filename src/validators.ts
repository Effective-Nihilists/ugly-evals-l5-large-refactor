import { pass, failWith, type ValidationOutcome } from './outcome.js';

/** A normalized, trimmed email. */
export function validateEmail(raw: string): ValidationOutcome<string> {
  const email = raw.trim().toLowerCase();
  if (email.length === 0) return failWith('email is required');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return failWith(`"${raw}" is not a valid email`);
  return pass(email);
}

/** An age in [0, 150]. Warns (but still passes) for suspiciously high ages. */
export function validateAge(raw: number): ValidationOutcome<number> {
  if (!Number.isFinite(raw)) return failWith('age must be a number');
  if (raw < 0) return failWith('age cannot be negative');
  if (raw > 150) return failWith('age is out of range');
  if (raw > 120) return pass(raw, 'age is unusually high');
  return pass(raw);
}

/** A password of length >= 8 with at least one digit. */
export function validatePassword(raw: string): ValidationOutcome<string> {
  if (raw.length < 8) return failWith('password must be at least 8 characters');
  if (!/[0-9]/.test(raw)) return failWith('password must contain a digit');
  return pass(raw);
}
