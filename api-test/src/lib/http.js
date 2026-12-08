import { required } from './env.js';
import { generateTideToken } from './tide-token.js';

// Auth types. Add new ones here. ctx carries the identity; the signing secret stays in the env file.
async function authorization(ctx) {
  switch (ctx.auth) {
    case 'TIDE':
      if (!ctx.userId || !ctx.companyId) {
        throw new Error('auth "TIDE" needs userId and companyId in the test context');
      }
      return `Bearer ${generateTideToken({
        secret: required('TIDE_JWT_SECRET'),
        userId: ctx.userId,
        companyId: ctx.companyId,
        countryOfBusiness: ctx.countryOfBusiness,
      })}`;
    default:
      throw new Error(`Unknown auth type "${ctx.auth}"`);
  }
}

// Detailed logging of every request and response (headers and bodies), switched on from the command line:
//   HTTP_DEBUG=1 TEST_ENV=stg-uk npm run test:cps -- -t "presented"
// NOTE: the Authorization header is printed in full.
const VERBOSE = /^(1|true|yes|on)$/i.test(process.env.HTTP_DEBUG ?? '');

function prettyBody(text) {
  if (!text) return '(empty body)';
  try { return JSON.stringify(JSON.parse(text), null, 2); } catch { return text; }
}

function logMessage(title, headerEntries, bodyText) {
  const headerLines = headerEntries.map(([name, value]) => `${name}: ${value}`);
  console.log([title, ...headerLines, '', prettyBody(bodyText), ''].join('\n'));
}

// ctx describes one service: { baseUrlEnv: 'CPS_BASE_URL', auth: 'TIDE', userId, companyId, countryOfBusiness?, contentType? }
// Headers are built here, so test calls only pass method, path and body.
// Returns { status, headers, body }; body is parsed JSON when possible.
export async function callApi(ctx, method, path, { body } = {}) {

  const baseUrl = required(ctx.baseUrlEnv).replace(/\/+$/, '');

  const headers = { Authorization: await authorization(ctx) };
  if (ctx.contentType) headers['Content-Type'] = ctx.contentType;

  const url = `${baseUrl}${path}`;
  const payload = body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body);

  if (VERBOSE) logMessage(`──▶ ${method} ${url}`, Object.entries(headers), payload);
  const startedAt = Date.now();

  const res = await fetch(url, { method, headers, body: payload });
  const text = await res.text();

  if (VERBOSE) {
    logMessage(`◀── ${res.status} ${res.statusText} (${Date.now() - startedAt} ms)`, [...res.headers.entries()], text);
  }

  let parsed = text;
  try { parsed = text ? JSON.parse(text) : undefined; } catch { /* keep raw text */ }
  return { status: res.status, headers: res.headers, body: parsed };
}
