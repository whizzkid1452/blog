import { describe, expect, it } from 'vitest';
import { createEditorConfig } from './editor-config';
import { getOAuthSettings, newState, popupResponse, validState } from './editor-auth';

describe('editor access and configuration', () => {
  const origin = 'https://preview.example.com';
  const env = { GITHUB_OAUTH_CLIENT_ID: 'id', GITHUB_OAUTH_CLIENT_SECRET: 'secret', GITHUB_OAUTH_ORIGIN: origin };

  it('requires an exact configured HTTPS origin', () => {
    expect(getOAuthSettings(origin, env)?.redirectUri).toBe(origin + '/api/admin/callback');
    expect(getOAuthSettings('https://other.example.com', env)).toBeNull();
    expect(getOAuthSettings(origin, {})).toBeNull();
    expect(getOAuthSettings('http://preview.example.com', env)).toBeNull();
  });

  it('requires a matching, unpredictable OAuth state', () => {
    const state = newState();
    expect(validState(state, state)).toBe(true);
    expect(validState(state, newState())).toBe(false);
    expect(validState(state, null)).toBe(false);
    expect(validState(undefined, state)).toBe(false);
    expect(validState('bad', 'bad')).toBe(false);
  });

  it('escapes script-breaking characters and keeps credentials out of caches', async () => {
    const response = popupResponse(origin, 'success', { token: '</script>', provider: 'github' });
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(response.headers.get('content-security-policy')).toContain("frame-ancestors 'none'");
    const body = await response.text();
    expect(body).toContain('event.source === opener');
    expect(body).toContain('event.origin === target');
    expect(body).not.toContain('"</script>"');
  });

  it('targets existing content and defaults to draft mode', () => {
    const config = createEditorConfig(origin, 'feature/astro-devlog', false);
    expect(config.backend.branch).toBe('feature/astro-devlog');
    expect(config.local_backend).toBe(false);
    expect(config.collections.map(collection => collection.folder)).toEqual(['content/posts', 'content/til']);
    for (const collection of config.collections) {
      expect(collection.fields.find(field => field.name === 'draft')).toMatchObject({ default: true });
      expect(collection.fields.find(field => field.name === 'body')).toMatchObject({ widget: 'markdown' });
    }
  });
});
