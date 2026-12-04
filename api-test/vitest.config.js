import { readFileSync, existsSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

// Check if '-t' or '--testNamePattern' was provided in the CLI command
const hasTestNameFilter = process.argv.some(
  (arg) => arg === '-t' || arg === '--testNamePattern' || arg.startsWith('-t=') || arg.startsWith('--testNamePattern=')
);

// Optional: Allow bypassing this check in CI/CD if needed
const isCI = process.env.CI === 'true';

if (!hasTestNameFilter && !isCI) {
  throw new Error(
    '\n❌ Error: You must specify a test name pattern to run tests.\n' +
    '   Example: npx vitest run -t "login"\n'
  );
}

// Environment selection: TEST_ENV=stg-uk loads ./stg-uk.env (gitignored via *.env)
const testEnv = process.env.TEST_ENV;
if (!testEnv) {
  throw new Error('\n❌ TEST_ENV is not set. Example: TEST_ENV=stg-uk npx vitest run -t "presented"\n');
}
if (!/^[a-z0-9-]+$/.test(testEnv)) {
  throw new Error(`\n❌ Invalid TEST_ENV "${testEnv}" (use lowercase letters, digits, dashes)\n`);
}
const envFile = resolve(import.meta.dirname, `${testEnv}.env`);
if (!existsSync(envFile)) {
  throw new Error(`\n❌ Env file not found: ${envFile}\n   See env.example for the variables needed.\n`);
}

export default defineConfig({
  test: {
    include: ['src/**/*.test.js'],
    env: { ...parseEnv(readFileSync(envFile, 'utf8')), TEST_ENV: testEnv },
    testTimeout: 30_000,
  },
});
