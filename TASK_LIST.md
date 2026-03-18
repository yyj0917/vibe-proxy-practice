# TASK_LIST: VibeChatbot 구현 계획

## 아키텍처 결정 사항

| 결정 항목 | 선택 | 근거 |
|-----------|------|------|
| 프레임워크 | Next.js 15 (App Router) | PRD 명시, SSR + API Route 통합 |
| 스타일링 | Tailwind CSS v4 | `@import "tailwindcss"` 방식, 빠른 UI 구현 |
| AI 통신 | Vercel AI SDK (`ai` + `@ai-sdk/openai`) | OpenAI 호환 프록시와 직접 연동, 스트리밍 내장 |
| 마크다운 | `react-markdown` + `remark-gfm` + `rehype-highlight` | GFM 지원 + 코드 하이라이팅 |
| 상태 관리 | Vercel AI SDK `useChat` 훅 | 별도 상태 라이브러리 불필요, 메시지/스트리밍/에러 내장 |
| 서버→프록시 | `@ai-sdk/openai`의 `createOpenAI` with custom baseURL | OpenAI 호환 엔드포인트 그대로 사용 |
| 배포 | Vercel (프론트) + Oracle VPS (프록시) + Cloudflare Tunnel (HTTPS) | 전부 무료 티어 |

---

## 폴더 구조

```
vibe-proxy-practice/
├── src/
│   ├── app/
│   │   ├── layout.tsx                # 루트 레이아웃 (메타데이터, 폰트, 글로벌 스타일)
│   │   ├── page.tsx                  # 메인 페이지 → ChatContainer 렌더링
│   │   ├── globals.css               # @import "tailwindcss" + 커스텀 스타일
│   │   └── api/
│   │       └── chat/
│   │           └── route.ts          # POST 핸들러: 프록시 호출 + 스트리밍 응답
│   ├── components/
│   │   ├── chat-container.tsx        # "use client" - useChat 훅 관리, 전체 레이아웃
│   │   ├── chat-messages.tsx         # 메시지 리스트 + 자동 스크롤
│   │   ├── chat-bubble.tsx           # 개별 메시지 버블 (user/assistant 분기)
│   │   ├── chat-input.tsx            # textarea + 전송 버튼 (Enter/Shift+Enter)
│   │   ├── model-selector.tsx        # 모델 드롭다운 선택기
│   │   └── markdown-renderer.tsx     # react-markdown 래퍼 (코드 하이라이팅)
│   ├── lib/
│   │   ├── constants.ts              # MODELS 배열, DEFAULT_MODEL
│   │   └── utils.ts                  # cn() 등 유틸리티
│   └── types/
│       └── chat.ts                   # ChatMessage, Model 타입 정의
├── public/                           # 정적 파일 (favicon 등)
├── .env.local                        # 로컬 환경변수 (git ignore)
├── .gitignore
├── next.config.ts
├── tailwind.config.ts                # Tailwind v4에서는 불필요할 수 있음
├── tsconfig.json
├── package.json
├── PRD.md
└── TASK_LIST.md
```

---

## Phase 0: 프로젝트 초기 설정

### Task 0-1: Next.js 프로젝트 생성
```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --turbopack
```
> 현재 디렉토리(`.`)에 생성. 이미 파일이 있으면 `--no-git` 추가.

### Task 0-2: 의존성 설치
```bash
# AI SDK (Vercel AI + OpenAI 호환 provider)
npm install ai @ai-sdk/openai

# 마크다운 렌더링
npm install react-markdown remark-gfm rehype-highlight highlight.js
```

### Task 0-3: 환경변수 파일 생성
`.env.local` 파일 생성:
```env
PROXY_BASE_URL=https://proxy.mydomain.com/v1
PROXY_API_KEY=sk-your-secure-proxy-key
DEFAULT_MODEL=claude-sonnet-4
```

### Task 0-4: TypeScript strict 모드 확인
`tsconfig.json`에서 `"strict": true` 확인 (create-next-app 기본값).

---

## Phase 1: 핵심 백엔드 — API Route (F-01, F-02, NF-05)

### Task 1-1: 타입 정의 (`src/types/chat.ts`)
- `Model` 타입: `{ id: string; name: string; provider: string }`
- 필요한 공용 타입 정의

### Task 1-2: 상수 정의 (`src/lib/constants.ts`)
- `MODELS` 배열: 사용 가능한 모델 목록 (claude-sonnet-4, gpt-4o 등)
- `DEFAULT_MODEL`: 환경변수에서 읽거나 폴백

### Task 1-3: API Route 구현 (`src/app/api/chat/route.ts`)
- `createOpenAI`로 커스텀 baseURL + apiKey 설정
- `streamText`로 프록시에 요청 → `toDataStreamResponse()`로 SSE 응답 반환
- 요청 body에서 `messages`, `model` 추출
- 에러 핸들링: 프록시 연결 실패 시 적절한 HTTP 상태 코드 반환

---

## Phase 2: 프론트엔드 기본 구조 (F-01, F-02, F-03)

### Task 2-1: 글로벌 스타일 (`src/app/globals.css`)
- `@import "tailwindcss"` (Tailwind v4)
- 기본 다크/라이트 스타일 변수
- highlight.js 테마 임포트

### Task 2-2: 루트 레이아웃 (`src/app/layout.tsx`)
- 메타데이터 설정 (title, description)
- 폰트 설정 (Geist 또는 Inter)
- body에 기본 스타일 적용

### Task 2-3: 메인 페이지 (`src/app/page.tsx`)
- `ChatContainer` 컴포넌트 렌더링
- 서버 컴포넌트로 유지

### Task 2-4: ChatContainer (`src/components/chat-container.tsx`)
- `"use client"` 선언
- `useChat` 훅 사용 (`api: '/api/chat'`)
- 모델 상태 관리 (`useState`)
- `ChatMessages`, `ChatInput`, `ModelSelector` 조합
- "새 대화" 버튼 (F-06)

---

## Phase 3: 채팅 UI 컴포넌트 (F-03, F-07, NF-01, NF-03)

### Task 3-1: ChatMessages (`src/components/chat-messages.tsx`)
- 메시지 배열을 순회하며 `ChatBubble` 렌더링
- `useRef` + `useEffect`로 자동 스크롤
- 빈 상태 안내 메시지

### Task 3-2: ChatBubble (`src/components/chat-bubble.tsx`)
- `role`에 따라 좌/우 정렬 (user: 우측, assistant: 좌측)
- assistant 메시지는 `MarkdownRenderer`로 렌더링
- user 메시지는 plain text

### Task 3-3: ChatInput (`src/components/chat-input.tsx`)
- `<textarea>`로 여러 줄 입력 지원
- Enter → 전송, Shift+Enter → 줄바꿈 (NF-03)
- 전송 버튼 (아이콘)
- 로딩 중 비활성화
- 반응형 높이 조절 (auto-resize)

### Task 3-4: 로딩 인디케이터 (F-07)
- `useChat`의 `isLoading` 상태 활용
- 타이핑 애니메이션 (점 세 개 깜빡임 등)
- assistant 버블 위치에 표시

---

## Phase 4: 마크다운 & 모델 선택 (F-04, F-05)

### Task 4-1: MarkdownRenderer (`src/components/markdown-renderer.tsx`)
- `react-markdown` + `remark-gfm` + `rehype-highlight`
- 코드블록: 언어 표시 + 복사 버튼
- 테이블, 리스트, 인라인 코드 스타일링
- 링크: `target="_blank"` + `rel="noopener"`

### Task 4-2: ModelSelector (`src/components/model-selector.tsx`)
- `MODELS` 상수에서 목록 렌더링
- 현재 선택된 모델 표시
- 변경 시 `useChat`의 `body`에 model 전달

### Task 4-3: 유틸리티 (`src/lib/utils.ts`)
- `cn()`: clsx + tailwind-merge (필요 시)
- 기타 공통 함수

---

## Phase 5: 에러 처리 & 폴리싱 (NF-02, NF-04)

### Task 5-1: 에러 UI
- `useChat`의 `error` 상태 활용
- 프록시 연결 실패, 모델 오류 등 분기 메시지
- 재시도 버튼

### Task 5-2: 반응형 레이아웃 (NF-01)
- 모바일: 전체 너비, 하단 고정 입력
- 데스크톱: 중앙 정렬 max-width 컨테이너
- 채팅 영역 스크롤 (전체 높이 활용)

### Task 5-3: 최종 점검
- Tailwind 스타일 정리
- 콘솔 에러 제거
- TypeScript 타입 에러 해결
- `npm run build` 통과 확인

---

## Phase 6: 배포

### Task 6-1: Vercel 배포
- GitHub 레포 연결
- 환경변수 설정 (`PROXY_BASE_URL`, `PROXY_API_KEY`, `DEFAULT_MODEL`)
- 배포 확인

### Task 6-2: Oracle VPS 세팅 (PRD Section 8 참조)
- Phase 0: Oracle Cloud VM 프로비저닝
- Phase 1: Docker + CLIProxyAPI 배포
- Phase 2: OAuth 로그인
- Phase 3: Cloudflare Tunnel HTTPS 설정
- 보안 체크리스트 점검 (PRD Section 9)

---

## 구현 순서 요약

| 순서 | Phase | 핵심 산출물 | 검증 기준 |
|------|-------|------------|-----------|
| 1 | Phase 0 | 프로젝트 스캐폴딩 | `npm run dev` 정상 실행 |
| 2 | Phase 1 | API Route | `curl POST /api/chat` 응답 확인 (로컬 프록시 필요) |
| 3 | Phase 2 | 기본 채팅 UI | 메시지 입력→전송→응답 표시 흐름 |
| 4 | Phase 3 | 완성된 채팅 컴포넌트 | 자동 스크롤, 키보드 지원, 로딩 표시 |
| 5 | Phase 4 | 마크다운 + 모델 선택 | 코드블록 렌더링, 모델 변경 동작 |
| 6 | Phase 5 | 에러 처리 + 반응형 | 모바일 레이아웃, 에러 메시지 표시 |
| 7 | Phase 6 | 배포 완료 | Vercel 앱에서 E2E 스트리밍 동작 |
