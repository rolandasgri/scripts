// Minimal fetch wrapper. Returns { status, headers, body } where body is parsed JSON when possible.
export function createClient({ baseUrl, token }) {
  const root = baseUrl.replace(/\/+$/, '');

  async function request(method, path, { headers = {}, body, auth = true } = {}) {
    const finalHeaders = { ...headers };
    if (auth && token) {
      finalHeaders.Authorization = /^bearer /i.test(token) ? token : `Bearer ${token}`;
    }
    const res = await fetch(`${root}${path}`, {
      method,
      headers: finalHeaders,
      body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
    });
    const text = await res.text();
    let parsed = text;
    try { parsed = text ? JSON.parse(text) : undefined; } catch { /* keep raw text */ }
    return { status: res.status, headers: res.headers, body: parsed };
  }

  return { request };
}
