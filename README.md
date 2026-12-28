# 기술 블로그

## Goal

Markdown 글은 Astro Content Collections로 정적 생성하고, Vercel에서 페이지와 API를 배포한다.

이 문서에서 **정적 생성**은 Astro가 빌드 시점에 HTML을 미리 생성하는 Static Site Generation(SSG)을 뜻한다. 공개 글 페이지의 기본 렌더링 전략은 배포 환경에서도 SSG로 유지된다.

화면은 [AstroPaper](https://github.com/satnaing/astro-paper) 7.2.1을 바탕으로 만들었다. 템플릿 라이선스(MIT)는 `src/LICENSE-astro-paper.txt`에 보존한다. 글꼴은 템플릿과 같은 Google Sans Code를 쓰고, 이 글꼴에 없는 한글만 Pretendard로 표시한다.

- 메뉴: Post, TIL, Series, Tags, Archives, Search, 테마 버튼, GitHub 아이콘. 768px보다 좁으면 메뉴 버튼으로 접는다.
- 홈: 큰 제목과 대표글(frontmatter의 `featured: true`)을 보여 주고, 나머지 글은 `All Posts` 링크로 연결한다.
- TIL: 월별 달력 아래에 손글씨 노트 썸네일이 붙은 목록을 보여 준다.
- 사이트 이름, 설명, GitHub 주소는 `shared/config/site-config.ts`, 색상은 `src/styles/theme.css`에서 바꾼다.

## Prerequisites

- Node.js 24 계열
- pnpm
- GitHub 저장소와 연결된 Vercel 프로젝트
- 배포 도메인을 나타내는 `NEXT_PUBLIC_SITE_URL`

로컬 개발에서는 `NEXT_PUBLIC_SITE_URL`이 없어도 `http://localhost:4321`을 사용한다. 배포 환경에서는 canonical URL, sitemap, RSS, Open Graph URL이 실제 도메인을 가리키도록 반드시 설정한다.

```bash
NEXT_PUBLIC_SITE_URL=https://example.com
```

## Step-by-Step Guide

### 1. 의존성 설치

```bash
pnpm install
```

### 2. 개발 서버 실행

```bash
pnpm dev
```

브라우저에서 `http://localhost:4321`을 연다.

### 3. 글 작성

글의 문체, 문제의 이유와 선택 근거, 공개 범위는 [글쓰기 컨벤션](docs/writing-convention.md)을 따릅니다.
시리즈 목차는 [블로그 목차 컨벤션](docs/blog-outline-convention.md)을 함께 참고합니다.

`content/posts` 디렉터리에 Markdown 파일을 추가한다.

```md
---
title: 'Next.js 정적 생성 적용기'
description: '정적 생성이 블로그 SEO에 주는 이점을 정리합니다.'
date: '2026-07-06'
tags:
  - nextjs
  - seo
visibility: public
---

본문을 작성합니다.
```

공개 글은 `description`과 최소 1개 이상의 `tags`가 필요하다. `draft: true` 또는 `visibility: private`인 글은
목록, 상세 페이지, 검색, sitemap, RSS와 미리보기 이미지에 노출되지 않는다. 글을 공개하려면
`draft: false`와 `visibility: public`을 사용한다.

작성 후 `pnpm lint:content`로 본문에 `**`, `##` 같은 마크다운 기호가 그대로 표시되는지 확인한다.
검사는 `content/posts`와 `content/til`의 모든 Markdown 파일에 적용하며 초안과 비공개 글도 포함한다.
정상적인 제목·강조와 인라인 코드·코드 블록은 허용한다. 기호 자체를 설명할 때는 코드로 감싼다.
가운뎃점(`·`)은 제목, 요약, 본문, 이미지 설명, 코드 예제와 구조도 라벨을 포함한 파일 전체에서 금지한다.
나열할 때는 쉼표를 쓰거나 `와`, `과`, `및`처럼 문맥에 맞는 표현으로 바꾼다.
긴 대시(U+2014)도 파일 전체에서 금지하며 하이픈(`-`)으로 바꾼다.
오류가 있으면 파일·줄·열을 출력하고 종료 코드 1로 실패한다. `pnpm lint`, `pnpm lint:fix`, `pnpm build`에서도
같은 검사를 실행하므로 노출된 기호가 남아 있으면 검증과 빌드를 통과할 수 없다.

### 3-1. TIL / 개발 공부 일지

TIL 메뉴, 목록, 상세는 로컬과 배포 환경 모두에서 사용할 수 있습니다.

대화에서 사고 흐름을 재구성하는 방법과 달력·게시판의 표시 기준은
[TIL 작성·표시 컨벤션](docs/til-convention.md)을 따릅니다.

`/til` 게시판과 달력은 `content/til/YYYY-MM-DD.md`의 공개 일지를 최신순으로 읽습니다.
날짜는 한국 시간(Asia/Seoul) 기준이며 파일명과 `date`가 같아야 합니다.

```md
---
date: '2026-10-29'
title: '그날 고민한 핵심 질문'
description: '확인된 요구사항과 선택을 요약합니다.'
topics:
  - FFmpeg
  - Blob URL
draft: false
visibility: public
---

그날 실제로 한 질문과 답변에서 고른 방법 및 이유를 작성합니다. 측정 기록이 있다면 측정 조건과 결과를 함께 기록합니다.
```

운영과 로컬 개발 미리보기에서 기록이 있는 날짜를 누르면 `/til/YYYY-MM-DD`의 해당 일지로 이동합니다. 본문의 첫 이미지는 목록 썸네일로 쓰고, 이미지가 없으면 제목과 날짜만 표시합니다.
초안과 비공개 일지는 달력·게시판·상세 경로·sitemap에서 제외합니다.
현재는 파일 기반 예시만 제공하며 대화 수집이나 매일 자동 작성·푸시 작업은 설정하지 않습니다.

### 4. 정적 생성 결과 확인

```bash
pnpm build
```

빌드 결과에서 공개 글, 태그, TIL 상세 경로가 생성되는지 확인한다. 관리자와 댓글 API만 서버에서 처리한다. 검색 색인도 이때 만들어지므로, 개발 서버에서 검색하려면 한 번 빌드해야 한다.

### 5. production 서버 실행

빌드가 끝난 후 production 서버를 실행한다.

```bash
pnpm start
```

브라우저에서 `http://localhost:4321`을 열고 글 목록, 글 상세, 태그 페이지를 확인한다.

### 6. Vercel 배포

1. Vercel Dashboard에서 GitHub 저장소를 가져온다.
2. Framework Preset이 `Astro`인지 확인한다.
3. Production Branch를 `main`으로 설정한다.
4. Production 환경 변수에 실제 운영 주소를 등록한다.

```dotenv
NEXT_PUBLIC_SITE_URL=https://example.com
```

5. 첫 배포를 실행한다.

연결 후 Pull Request에는 Preview Deployment가 생성되고, `main` 갱신에는 Production Deployment가 생성된다. Preview 환경에 `NEXT_PUBLIC_SITE_URL`이 없으면 애플리케이션은 Vercel이 제공하는 `VERCEL_URL`을 사용한다.

## SEO 구조

글 상세와 태그 페이지는 Astro의 `getStaticPaths()`를 사용해 공개 콘텐츠에 대해서만 생성된다.

검색엔진 관점에서 이 구조가 유리한 이유는 다음과 같다.

- 글 본문이 초기 HTML에 포함되어 JavaScript 실행 전에도 내용을 읽을 수 있다.
- 페이지별 `title`, `description`, canonical URL이 생성된다.
- sitemap이 공개 URL 발견을 돕는다.
- RSS feed가 최신 글 구독과 외부 수집 경로를 제공한다.
- 공개 글은 날짜, 태그 및 관련 글 링크를 포함한다.

정적 생성은 검색 순위 상승의 충분조건이 아니다. 다만 크롤링 안정성, 색인 가능성, 메타데이터 전달, 초기 응답 성능 측면에서 SEO에 필요한 조건을 더 안정적으로 만족하게 한다.

## 관리자 편집기

`/admin`은 방문자 메뉴에 표시하지 않는 Decap CMS 편집기다. 개발 로그와 TIL의 기존 Markdown 파일을 직접 편집하며 작성, 이미지 첨부, 미리보기, 임시글을 지원한다. 별도의 DB는 필요하지 않다. 초안은 사이트에서 제외되지만 Git 저장소의 접근 권한과는 별개다.

### 로컬

두 터미널에서 각각 `pnpm dev`와 `pnpm cms:local`을 실행한 다음 `http://localhost:4321/admin`을 연다. 로컬 편집은 작업 트리의 Markdown 파일을 수정하므로 Git 변경사항을 확인하고 직접 커밋한다. TIL 날짜는 파일명과 일치해야 한다.

### 배포

GitHub OAuth App을 생성하고, Authorization callback URL을 해당 배포의 정확한 HTTPS origin 뒤에 `/api/admin/callback`을 붙여 설정한다. Vercel 환경 변수에 `GITHUB_OAUTH_CLIENT_ID`, `GITHUB_OAUTH_CLIENT_SECRET`, `GITHUB_OAUTH_ORIGIN` (슬래시 없는 HTTPS origin)을 서버 전용으로 등록한 후 배포한다. 설정되지 않은 배포는 편집기 저장 기능을 잠근다. OAuth 로그인은 저장소 소유자만 허용하며 GitHub에서 공개 저장소 쓰기 권한 승인(`public_repo`)이 필요하다.

Preview의 저장 대상은 해당 배포의 브랜치, Production은 `main`이다. 저장한 Markdown은 GitHub 커밋으로 남고 Vercel 빌드 성공 후 사이트에 반영된다.

## Verification

작업 전후에는 다음 명령을 실행한다.

```bash
pnpm test
pnpm typecheck
pnpm lint
pnpm build
```
