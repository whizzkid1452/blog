import { randomBytes, timingSafeEqual } from 'node:crypto';

export const STATE_COOKIE = 'blog_oauth_state';
export const OWNER = 'whizzkid1452';
export const oauthCookieOptions = { httpOnly: true, secure: true, sameSite: 'lax' as const, path: '/api/admin', maxAge: 600 };

export function getOAuthSettings(origin: string, env: Record<string, string | undefined> = process.env) {
  const { GITHUB_OAUTH_CLIENT_ID: clientId, GITHUB_OAUTH_CLIENT_SECRET: clientSecret, GITHUB_OAUTH_ORIGIN: allowed } = env;
  if (!clientId || !clientSecret || !allowed || origin !== allowed || !origin.startsWith('https://')) {
    return null;
  }
  return { clientId, clientSecret, origin, redirectUri: origin + '/api/admin/callback' };
}

export function newState() {
  return randomBytes(32).toString('hex');
}

export function validState(cookie: string | undefined, state: string | null): boolean {
  if (!cookie || !state || !/^[a-f0-9]{64}$/.test(cookie) || !/^[a-f0-9]{64}$/.test(state)) {
    return false;
  }
  return timingSafeEqual(Buffer.from(cookie), Buffer.from(state));
}

export function popupResponse(origin: string, outcome: 'success' | 'error', data: { token: string; provider: string } | { message: string }) {
  const nonce = randomBytes(24).toString('base64');
  const literal = (value: string) => JSON.stringify(value).replace(/</g, '\\u003c');
  const payload = 'authorization:github:' + outcome + ':' + JSON.stringify(data);
  return new Response(`<!doctype html><html lang="ko"><meta charset="utf-8"><title>관리자 인증</title><p>관리자 인증을 처리했습니다. 창을 닫아도 됩니다.</p><script nonce="${nonce}">
const target = ${literal(origin)};
const opener = window.opener;
if (opener) {
  window.addEventListener('message', event => {
    if (event.origin === target && event.source === opener && event.data === 'authorizing:github') {
      opener.postMessage(${literal(payload)}, target);
    }
  });
  opener.postMessage('authorizing:github', target);
}
</script></html>`, { headers: {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Robots-Tag': 'noindex',
    'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; frame-ancestors 'none'; base-uri 'none'`,
  } });
}
