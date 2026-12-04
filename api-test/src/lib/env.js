// Reads a required variable from the env file loaded by vitest.config.js.
export function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing ${name} in ${process.env.TEST_ENV}.env (see env.example)`);
  }
  return value;
}

export function optional(name, fallback) {
  return process.env[name] || fallback;
}
