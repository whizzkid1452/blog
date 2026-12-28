import type { APIRoute } from 'astro';
import { getOAuthSettings, oauthCookieOptions, OWNER, popupResponse, STATE_COOKIE, validState } from '../../../lib/editor-auth';

export const prerender = false;

export const GET: APIRoute = async ({ url, cookies }) => {
  const error = () => popupResponse(url.origin, 'error', { message: 'GitHub 관리자 인증에 실패했습니다. 다시 로그인해 주세요.' });
  const settings = getOAuthSettings(url.origin);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const stored = cookies.get(STATE_COOKIE)?.value;
  cookies.delete(STATE_COOKIE, oauthCookieOptions);
  if (!settings || !code || !validState(stored, state)) {
    return error();
  }

  try {
    const exchange = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: settings.clientId, client_secret: settings.clientSecret, code, redirect_uri: settings.redirectUri }),
      signal: AbortSignal.timeout(10000),
    });
    if (!exchange.ok) {
      return error();
    }
    const result = await exchange.json() as { access_token?: string; error?: string };
    if (!result.access_token || result.error) {
      return error();
    }
    const headers = { Accept: 'application/vnd.github+json', Authorization: `Bearer ${result.access_token}`, 'X-GitHub-Api-Version': '2022-11-28' };
    const userResponse = await fetch('https://api.github.com/user', { headers, signal: AbortSignal.timeout(10000) });
    if (!userResponse.ok || (await userResponse.json() as { login?: string }).login?.toLowerCase() !== OWNER) {
      return error();
    }
    const repoResponse = await fetch(`https://api.github.com/repos/${OWNER}/blog`, { headers, signal: AbortSignal.timeout(10000) });
    if (!repoResponse.ok || !(await repoResponse.json() as { permissions?: { push?: boolean } }).permissions?.push) {
      return error();
    }
    return popupResponse(url.origin, 'success', { provider: 'github', token: result.access_token });
  } catch {
    return error();
  }
};
