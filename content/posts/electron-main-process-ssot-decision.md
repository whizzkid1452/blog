---
title: 'Electron에서는 공유 데이터를 어디에 둬야 할까?'
description: '여러 Renderer가 가진 오래된 상태가 최신 SRT 자막을 덮어쓴 원인을 추적하고, Main Process의 ProjectSession을 공유 데이터의 SSOT로 재설계한 과정이에요.'
date: '2026-07-15'
publishedAt: '2026-07-15T09:00:00+09:00'
tags: ['electron', 'state-management', 'zustand', 'ssot', 'autosave']
draft: false
visibility: public
featured: true
coverImage: '/images/electron-multi-window-shared-data-ssot/to-be-project-document-service.png'
coverAlt: 'Main Process의 ProjectSession이 최신 Snapshot을 확정하는 구조 (TO-BE)'
---

> 2026-10-28 보완: 이 글은 공유 프로젝트 문서의 확정 권한을 Main에 둔 배경을 다뤄요. 현재 Editor에는 로컬 Store와 문서 투영 경로가 남아 있어요.

> "SRT 자막을 한참 수정하고 점심을 먹고 왔는데, 수정한 내용이 다 날아갔어요!"

모든 것은 이 아찔한 제보에서 시작됐어요. 자동 저장(Auto-save)은 정상적으로 돌고 있었고 파일 쓰기 에러 로그도 없었거든요. 그런데 왜 사용자가 방금 입력한 최신 자막이 과거 데이터로 덮어써지는 기현상이 생겼을까요?

로그를 추적하며 마주한 원인은 의외였어요. 저장이 실패한 게 아니라, 다른 창(Window)에 남아 있던 오래된 상태 스냅샷이 최신 파일 위에 그대로 저장되고 있었거든요.

<p style="width: 100%; max-width: 400px; margin-inline: auto;"><img src="/images/electron-multi-window-shared-data-ssot/self-gaslighting-hardship-meme.jpg" alt="거울을 보며 힘든 상황을 이겨내기 위해 스스로를 가스라이팅하는 모습을 표현한 밈" /></p>

*문제가 반복될 때마다 이번 디버깅이 나를 더 강하게 만들 거라고 되뇌었어요.*

이 글에서는 Electron 멀티 윈도우 환경에서 왜 창 간 동기화만으로는 데이터 유실을 막을 수 없었는지, 그리고 공유 데이터의 단일 진실 공급원(SSOT)을 Main Process로 옮기며 내린 설계 선택들을 정리해 볼게요.

## [sort1] 1. 문제의 본질은 동기화 누락이 아니라 소유권 부재였어요

처음에는 단순히 여러 창(Renderer) 사이의 상태 동기화가 한 군데 빠진 버그라고 생각했어요. SRT 자막 패널, 에디터, 어드민 화면이 각자 Zustand Store를 들고 있다가, 한쪽에서 변경이 생기면 다른 창으로 이벤트를 쏘아 맞추는 구조였죠.

![오래된 Renderer Snapshot이 최신 SRT 자막을 덮어쓰는 순서](/images/electron-multi-window-shared-data-ssot/stale-snapshot-overwrite-sequence.png)

*오래된 Renderer Snapshot이 로컬 프로젝트 파일에 기록되는 흐름 (AS-IS)*

하지만 조금만 깊이 들여다보니 창끼리 상태를 동기화하는 방식 자체에 구조적 한계가 있었어요.

- 확장성의 한계: 새 창이 하나 늘 때마다 기존 창들과의 IPC 동기화 경로를 전부 새로 이어야 해요.
- 판사의 부재: 여러 창에서 동시에 수정이 일어나거나 메시지 도착 순서가 엇갈리면, 어느 창의 Store가 진짜 최신인지 확정할 기준점이 없어요.

<p style="width: 100%; max-width: 400px; margin-inline: auto;"><img src="/images/electron-multi-window-shared-data-ssot/temporary-fix-meme.jpg" alt="코드의 오류를 손바닥으로 막고 있는 임시방편을 표현한 밈" /></p>

*동기화가 빠질 때마다 IPC를 하나씩 덧붙이는 방식으로는 문제에서 벗어날 수 없었어요.*

결국 풀어야 할 질문은 "어떻게 동기화할까?"가 아니라 "누가 최종 상태를 확정할 권한을 가질 것인가?"였어요.

## [sort1] 2. 로컬 파일은 왜 기준점이 될 수 없었을까요?

가장 먼저 떠오르는 대안은 로컬 프로젝트 파일을 공통 기준점으로 삼는 거예요. 창에서 변경이 생기면 파일에 바로 쓰고, 다른 창은 파일을 다시 읽어 화면을 그리는 방식이죠. 하지만 이 선택지는 빠르게 접었어요.

- 역할의 혼재: 파일 시스템의 본질은 앱이 꺼져도 데이터가 남게 하는 영속성이에요. 초당 수차례 바뀌는 실시간 편집 상태를 매번 파일 I/O에 태우기에는 비용이 너무 커요.
- 타이밍 어긋남: 파일 쓰기가 끝나기 전에 다른 창이 읽으면 여전히 과거 상태를 보게 되고, 화면 반응 속도까지 디스크 I/O에 묶여 버려요.

실행 중인 찰나의 메모리 상태와 디스크의 영속 파일 상태는 역할이 다르니 분리해야 했어요.

## [sort1] 3. 핵심 결정: Main Process를 단일 진실 공급원으로

결국 공유 프로젝트 문서의 최종 변경을 Main Process의 `ProjectSession`에서 승인하고 확정하는 구조로 재설계했어요.

```mermaid
flowchart LR
    Renderer["SRT 명령, Editor 문서 투영"] --> Session["Main ProjectSession<br/>프로젝트 문서 확정"]
    Session --> Snapshot["ProjectSnapshotClient<br/>확정 상태 구독"]
    Snapshot --> UI["화면 표시"]
    Preparation["Renderer 저장 준비"] -->|"문서, 미디어 목록 승인 요청"| Session
    Session -->|"저장용 문서 투영"| Save["Main 저장 서비스"]
    Preparation -->|"승인된 버전, 세션으로 저장 요청"| Save
    Save --> File[("project.json, history, assets")]
```

*프로젝트 문서의 확정 권한과 저장 요청 경로를 구분한 현재 구조*

Main Process를 기준점으로 고른 이유는 세 가지예요.

1. 창과 분리된 수명: 특정 Renderer 창이 닫히거나 다시 열려도, Main Process는 앱이 실행되는 동안 프로젝트 문서를 일관되게 유지할 수 있어요.
2. 명확한 변경 승인 경로: 공유 문서 변경은 Main이 세션과 기준 revision을 검사해 확정해요. Main의 상태 승인, 화면 갱신, 디스크 저장을 서로 다른 단계로 분리했죠.
3. 저장 버전 고정: 저장 준비 단계에서 Main이 승인한 버전의 문서와 미디어 목록을 고정해 기록해요. 저장하는 동안 추가 편집이 들어오면 화면은 더 새로운 상태를 보여 주되, 그 변경은 다음 미저장 버전으로 깔끔하게 구분돼요.

## [sort1] 4. 구조에 맞춰 도구들의 역할도 다시 정했어요

아키텍처의 기준이 서고 나니, 각 계층에 어떤 도구를 쓸지도 자연스럽게 정해졌어요.

### [sort2] 4-1. Main Process에는 왜 Vanilla Zustand 대신 Class를 썼을까요?

Main Process에 복잡한 React 구독 모델이나 미들웨어는 필요하지 않았어요. 대신 외부에서 상태를 함부로 만지지 못하게 캡슐화하고, 정해진 공개 메서드로만 변경과 승인 이벤트를 통과시키는 엄격한 경계가 필요했어요. 그래서 Class와 private 필드로 경계를 잠그고, 확정 이벤트 발행과 Undo/Redo 관리까지 이 안으로 연결했어요.

### [sort2] 4-2. Renderer 화면에는 왜 새 Store 대신 TanStack Query를 썼을까요?

Main이 원본을 소유하더라도 화면에는 표시용 복사본이 필요해요. 이때 전역 Store를 하나 더 늘리는 대신, Main에서 확정한 공유 문서를 화면에 투영하는 계층에는 기존 TanStack Query 캐시를 그대로 활용했어요. 확정 이벤트의 순서 보장과 누락 복구는 `ProjectSnapshotClient`가 맡고, Editor 로컬 편집 상태나 입력 중인 값, 재생 객체처럼 화면에 밀착된 상태는 기존 경계를 유지했어요.

### [sort2] 4-3. 스크롤이나 하이라이트 같은 UI 이벤트는 왜 뺐을까요?

자막을 클릭해 화면을 스크롤하거나 강조 표시하는 일시적인 상호작용은 프로젝트 문서 변경이나 디스크 저장으로 이어질 필요가 없어요. 이런 이벤트는 `ProjectSession`을 태우지 않고 UI 전용 경로로 분리해 불필요한 저장과 상태 충돌을 줄였어요.

### [sort2] 4-4. 자동 저장과 Editor 문서 투영은 어떻게 구분할까요?

수동 저장, 자동 저장, 종료 전 저장은 모두 Renderer의 공통 저장 조정기를 거쳐요. 자동 저장은 고정 3초 타이머 대신 입력, 드래그, 비동기 작업의 완료 신호를 기준으로 요청해요. Editor 문서를 Main 메모리에 투영하는 짧은 대기 주기와 실제 디스크 저장 간격을 분리해, 저장 준비 시점에 승인받은 버전과 프로젝트 식별자로만 디스크 쓰기를 시작해요.

## [sort1] 5. 마치며

이번 트러블슈팅에서 가장 크게 얻은 깨달음은 단순해요. 상태 관리 라이브러리가 데이터의 소유권까지 대신 정해 주지는 않는다는 점이에요.

Zustand를 쓸지 TanStack Query를 쓸지 고르기 전에, "이 데이터는 진짜 누구의 것인가?", "값이 충돌할 때 무엇을 기준으로 삼을 것인가?"라는 아키텍처 질문에 먼저 답해야 했어요.

<p style="width: 100%; max-width: 400px; margin-inline: auto;"><img src="/images/electron-multi-window-shared-data-ssot/hate-love-programming-meme.png" alt="프로그래밍을 싫어하다가 코드가 작동하면 다시 좋아하는 개발자 티셔츠 밈" /></p>

*문서의 변경 승인과 저장 완료는 서로 다른 경계로 다뤄야 했어요.*

공유 문서의 확정 권한을 하나로 모은 덕분에, 이제는 저장이 어느 버전을 읽고 완료 응답이 어느 변경까지 반영하는지 추적할 수 있게 됐어요. 물론 구조 하나 바꿨다고 모든 데이터 유실 가능성이 저절로 사라지지는 않아요. 다중 창 충돌, 저장 중 추가 편집, 실제 파일 복구처럼 까다로운 조건은 앞으로도 각각의 시나리오로 꾸준히 검증해 나가야 해요.
