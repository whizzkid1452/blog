import type { APIRoute } from 'astro';
import { getOAuthSettings, newState, oauthCookieOptions, popupResponse, STATE_COOKIE } from '../../../lib/editor-auth';

export const prerender = false;

export const GET: APIRoute = ({ url, cookies }) => {
  const settings = getOAuthSettings(url.origin);
  if (!settings || url.searchParams.get('provider') !== 'github') {
    return popupResponse(url.origin, 'error', { message: 'GitHub OAuth가 연결되지 않았습니다. 관리자 배포 설정을 확인해 주세요.' });
  }
  const state = newState();
  cookies.set(STATE_COOKIE, state, oauthCookieOptions);
  const authorize = new URL('https://github.com/login/oauth/authorize');
  authorize.search = new URLSearchParams({
    client_id: settings.clientId,
    redirect_uri: settings.redirectUri,
    scope: 'public_repo',
    state,
  }).toString();
  return new Response(null, { status: 302, headers: { Location: authorize.href, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
};
