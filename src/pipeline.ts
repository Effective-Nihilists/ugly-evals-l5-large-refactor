import { pass, failWith, type ValidationOutcome } from './outcome.js';

export interface Signup {
  email: string;
  age: number;
  password: string;
}

export interface ValidatedSignup {
  email: string;
  age: number;
  password: string;
}

/** Run a list of field checks; short-circuit on the FIRST failure and return
 *  it verbatim (same message the field validator produced). */
export function runChecks<T>(checks: ValidationOutcome<T>[]): ValidationOutcome<T[]> {
  const values: T[] = [];
  for (const outcome of checks) {
    if (!outcome.valid) return failWith(outcome.message ?? 'validation failed');
    // NOTE: relies on `value` being present whenever `valid` is true — an
    // invariant the legacy shape does not enforce at the type level.
    values.push(outcome.value as T);
  }
  return pass(values);
}

/** Validate a full signup, collecting any non-fatal warning from the age check. */
export function validateSignup(
  input: Signup,
  validators: {
    email: (r: string) => ValidationOutcome<string>;
    age: (r: number) => ValidationOutcome<number>;
    password: (r: string) => ValidationOutcome<string>;
  },
): ValidationOutcome<ValidatedSignup> {
  const email = validators.email(input.email);
  if (!email.valid) return failWith(email.message ?? 'invalid email');
  const age = validators.age(input.age);
  if (!age.valid) return failWith(age.message ?? 'invalid age');
  const password = validators.password(input.password);
  if (!password.valid) return failWith(password.message ?? 'invalid password');

  const validated: ValidatedSignup = {
    email: email.value as string,
    age: age.value as number,
    password: password.value as string,
  };
  // Propagate a success-with-warning outcome (the age validator may attach one).
  return pass(validated, age.message);
}
