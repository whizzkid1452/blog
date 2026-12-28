export const SITE_NAME = '앨리스의 토끼굴';
/** 홈의 큰 제목. 브라우저 탭과 RSS에는 SITE_NAME을 쓴다. */
export const SITE_HOME_TITLE = 'Devlog';
export const SITE_AUTHOR_NAME = 'whizzkid1452';
export const SITE_AUTHOR_URL = 'https://github.com/whizzkid1452';
export const SITE_DESCRIPTION =
  '빠르게 훑고 지나가기보다, 앨리스가 흰 토끼를 따라 토끼굴로 들어가듯 끝까지 파고드는 개발을 지향합니다.';

const LOCAL_SITE_URL = 'http://localhost:4321';
const PRODUCTION_NODE_ENV = 'production';
const PRODUCTION_VERCEL_ENV = 'production';
const WEB_URL_PROTOCOLS = new Set(['http:', 'https:']);
const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '0.0.0.0', '[::1]']);

export function getSiteUrl(): URL {
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (configuredSiteUrl != null && configuredSiteUrl.trim() !== '') {
    return parsePublicSiteUrl({ sourceName: 'NEXT_PUBLIC_SITE_URL', value: configuredSiteUrl });
  }

  const vercelUrl = process.env.VERCEL_URL;

  if (vercelUrl != null && vercelUrl.trim() !== '') {
    return parsePublicSiteUrl({ sourceName: 'VERCEL_URL', value: `https://${vercelUrl}` });
  }

  if (isProductionDeployment()) {
    throw new Error('NEXT_PUBLIC_SITE_URL or VERCEL_URL is required to create production SEO URLs');
  }

  return new URL(LOCAL_SITE_URL);
}

function parsePublicSiteUrl({ sourceName, value }: { sourceName: string; value: string }): URL {
  const url = new URL(value.trim());

  if (!WEB_URL_PROTOCOLS.has(url.protocol)) {
    throw new Error(`${sourceName} must use an HTTP or HTTPS URL`);
  }

  if (isProductionDeployment() && LOCAL_HOSTNAMES.has(url.hostname)) {
    throw new Error(`${sourceName} must not point to a local host in production`);
  }

  return url;
}

function isProductionDeployment(): boolean {
  return process.env.NODE_ENV === PRODUCTION_NODE_ENV && process.env.VERCEL_ENV === PRODUCTION_VERCEL_ENV;
}
