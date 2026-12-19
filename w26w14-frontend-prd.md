# React 취미 관리 앱 (Hobby List) PRD

## 1. 프로젝트 개요 및 기술 스택

- 목표: Spring Boot 백엔드 API(/api/v1/...)와 통신하여 로그인한 사용자별 취미 목록을 조회, 등록, 수정, 삭제하고 관련 유튜브 영상을 검색하는 CSR 웹 애플리케이션을 구축한다.
- 프로젝트명: w26w14-frontend
- 패키지 매니저 규칙(필수): 패키지 설치, CLI 실행, 빌드 스크립트는 pnpm과 pnpm dlx만 사용한다. npm, npx, yarn 사용 금지.
- 루트에 저장된 Scalar OpenAPI JSON을 먼저 읽고 실제 API 경로, HTTP 메서드, 요청 및 응답 스키마를 확인한다. 특히 인증 DTO의 JSON 필드명과 응답 형식은 해당 명세를 우선한다. 불일치 시 백엔드를 임의 수정하지 말고 차이를 보고한다.

| 영역 | 기술 스택 | 비고 |
|---|---|---|
| 패키지 매니저 | pnpm, pnpm dlx | pnpm install, pnpm add, pnpm dlx |
| 빌드 / 렌더링 | Vite + React (TypeScript) | 순수 CSR |
| 라우팅 | React Router v8 (react-router) | 강의 요구 버전, ProtectedRoute 적용 |
| HTTP 클라이언트 | Axios | Bearer 토큰 요청 인터셉터, 401 자동 재발급 응답 인터셉터 |
| 서버 상태 관리 | TanStack Query | 취미 목록·상세 캐싱, 변경 후 캐시 무효화 |
| 클라이언트 상태 | Zustand | 인증 토큰과 사용자 이메일 |
| UI | shadcn/ui + Tailwind CSS | 라이트 모드, 반응형 |
| 배포 | Vercel (프론트) / Render (백엔드) | SPA 리라이트, 환경 변수 분리 |

React Router v8 등 강의 요구 버전을 설치할 수 없는 경우 대체 버전을 무단 선택하지 말고 사유를 보고한다.

## 2. 화면 구성 (Routes)

미인증 사용자가 / 또는 /hobbies/* 경로에 접근하면 /login으로 리다이렉트한다.

| 경로 | 화면 | 권한 | 기능 |
|---|---|---|---|
| /login | 로그인 | 비회원 | 이메일·비밀번호 로그인, 회원가입 이동 |
| /signup | 회원가입 | 비회원 | 이메일·비밀번호(최소 6자), 가입 후 로그인 이동 |
| / | 취미 목록 | 회원 전용 | 취미 카드, 등록 버튼, 로그아웃 |
| /hobbies/new | 취미 등록 | 회원 전용 | 취미 이름, 분류, 평점(1~5), 설명 입력 |
| /hobbies/:id | 취미 상세 및 수정 | 회원 전용 | 상세 조회, 관련 영상 검색, 수정, 삭제 |

## 3. 핵심 유즈케이스

### UC-01. 회원가입 및 로그인
1. /signup에서 이메일과 비밀번호를 입력하고 POST /api/v1/auth/signup을 호출한다.
2. 가입 성공 시 토스트를 표시하고 /login으로 이동한다.
3. /login에서 POST /api/v1/auth/login을 호출하고 응답 토큰을 Zustand에 저장한 뒤 /로 이동한다.
4. 유효성 실패, 400 또는 401 응답은 폼 또는 토스트로 알린다.

### UC-02. 토큰 자동 재발급 및 로그아웃
1. 인증이 필요한 요청에 Authorization: Bearer {accessToken} 헤더를 Axios 인터셉터로 자동 주입한다.
2. 인증 API가 아닌 보호 API에서 401이 발생하면 POST /api/v1/auth/refresh로 토큰을 재발급하고 원래 요청을 한 번만 재시도한다.
3. 여러 요청에서 동시에 401이 발생하면 하나의 재발급 요청을 공유한다. login/signup/refresh 요청은 재발급 재귀 호출에서 제외한다.
4. 로그아웃 버튼은 POST /api/v1/auth/logout을 호출하고 인증 상태와 사용자별 TanStack Query 캐시를 초기화한 뒤 /login으로 이동한다.
5. 재발급 실패 시 인증 상태와 캐시를 비우고 /login으로 이동한다.

### UC-03. 취미 목록 조회
1. / 진입 시 useQuery와 Axios(GET /api/v1/hobbies)로 본인 취미 목록을 조회한다.
2. 로딩 중 Skeleton을 표시하고 요청 실패 시 오류 및 재시도 기능을 제공한다.
3. 카드에 취미 이름(name), 분류(category), 평점(rating), 설명(description) 미리보기를 렌더링한다.
4. 데이터가 없으면 안내 문구와 첫 취미 등록 버튼을 제공한다.

### UC-04. 취미 등록
1. /hobbies/new에서 name, category, rating, description을 모두 입력한다.
2. name, category, description은 공백만 허용하지 않고 rating은 1~5 정수로 검증한다.
3. useMutation으로 POST /api/v1/hobbies를 호출한다.
4. 성공 시 ['hobbies'] 캐시를 무효화하고 /로 이동한다.

### UC-05. 취미 상세 조회, 관련 영상 검색, 수정 및 삭제
1. /hobbies/:id에서 GET /api/v1/hobbies/{id}로 상세 정보를 조회한다.
2. '관련 영상 검색' 버튼은 https://www.youtube.com/results?search_query=${encodeURIComponent(hobby.name + " " + hobby.category)} 주소를 새 탭으로 연다. rel="noopener noreferrer"를 적용한다.
3. 수정 버튼은 입력 폼으로 전환하고 PUT /api/v1/hobbies/{id} 호출 후 목록 및 상세 캐시를 무효화한다.
4. 삭제 버튼은 AlertDialog로 재확인한 뒤 DELETE /api/v1/hobbies/{id}를 호출하고 상세 캐시를 삭제, 목록 캐시를 무효화한 뒤 /로 이동한다.
5. 404와 기타 오류는 사용자에게 안내한다.

## 4. 백엔드 API 및 TypeScript 모델

Base URL: import.meta.env.VITE_API_BASE_URL (로컬: http://localhost:8080)

| Method | Path | 인증 | 기능 |
|---|---|---|---|
| POST | /api/v1/auth/signup | 없음 | 회원가입 |
| POST | /api/v1/auth/login | 없음 | 로그인 |
| POST | /api/v1/auth/refresh | refresh token | 토큰 재발급 |
| POST | /api/v1/auth/logout | Bearer access token | 로그아웃 |
| GET | /api/v1/hobbies | Bearer access token | 전체 조회 |
| GET | /api/v1/hobbies/{id} | Bearer access token | 개별 조회 |
| POST | /api/v1/hobbies | Bearer access token | 등록(201) |
| PUT | /api/v1/hobbies/{id} | Bearer access token | 수정 |
| DELETE | /api/v1/hobbies/{id} | Bearer access token | 삭제(204) |

인증 DTO는 강의 예시를 아래에 제시하되 실제 OpenAPI의 JSON 속성명을 우선한다.

```typescript
export interface AuthRequest {
  email: string;
  password: string;
}

export interface SupabaseTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface HobbyResponse {
  id: string;
  createdAt: string;
  userId: string;
  name: string;
  category: string;
  rating: number;
  description: string;
}

export interface CreateHobbyRequest {
  name: string;
  category: string;
  rating: number;
  description: string;
}

export interface UpdateHobbyRequest {
  name: string;
  category: string;
  rating: number;
  description: string;
}
```

DB hobbies 컬럼은 id, created_at, user_id, name, category, rating, description이다. API에서는 createdAt 및 userId 표현을 사용하되 OpenAPI 확인을 우선한다. title, artist, lyrics 및 /songs 경로를 사용하지 않는다. userId는 서버가 JWT에서 추출하므로 생성/수정 요청에 보내지 않는다.

## 5. 권장 디렉터리 구조

```text
w26w14-frontend/
├── vercel.json
├── .env.example
├── .env.local
├── src/
│   ├── api/
│   │   ├── axiosInstance.ts
│   │   ├── authApi.ts
│   │   └── hobbyApi.ts
│   ├── components/
│   │   ├── ui/
│   │   ├── Layout.tsx
│   │   └── ProtectedRoute.tsx
│   ├── hooks/
│   │   └── useHobbies.ts
│   ├── pages/
│   │   ├── LoginPage.tsx
│   │   ├── SignupPage.tsx
│   │   ├── HobbyListPage.tsx
│   │   ├── HobbyCreatePage.tsx
│   │   └── HobbyDetailPage.tsx
│   ├── store/
│   │   └── useAuthStore.ts
│   ├── types/
│   │   └── api.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
└── package.json
```

## 6. 환경 및 배포

- .env.example: VITE_API_BASE_URL=http://localhost:8080
- .env.local: VITE_API_BASE_URL=http://localhost:8080 (Git 제외)
- Vercel 환경변수에는 Render 백엔드 URL을 설정한다.
- Spring Boot CORS의 허용 출처에 로컬 http://localhost:5173 및 실제 배포 프론트 URL이 있어야 한다.
- vercel.json:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/" }
  ]
}
```

- Axios timeout: 60000ms. 첫 요청이 3초 이상 지연될 때 백엔드 대기 안내를 표시할 수 있다.
- 인증 토큰은 Zustand와 메모리 또는 sessionStorage로 관리한다. XSS 노출 위험이 있으므로 토큰을 로그에 쓰거나 Git에 넣지 않는다. 실제 서비스에서는 HttpOnly 쿠키 기반 설계 등 별도 보안 개선을 검토한다.
- Supabase DB 비밀번호, Supabase secret/service role key는 프론트에서 사용하지 않는다. 백엔드 REST API에만 접근한다.

## 7. 완료 조건 및 테스트

- pnpm install, pnpm build 성공
- pnpm dev로 http://localhost:5173에서 실행
- 회원가입, 로그인, 로그아웃, 토큰 재발급
- 미인증 접근 차단
- 로그인 후 취미 전체 조회, 등록, 개별 조회, 수정, 삭제
- 사용자 A와 B의 취미 목록이 분리되는지 확인
- 등록/수정/삭제 후 목록 갱신 및 오류 처리
- 브라우저 새로고침 및 SPA 경로 진입 확인
- 실제 백엔드가 실행되어 있지 않거나 접근 불가능하면 통합 테스트 성공을 단정하지 말고 실행 가능한 검증과 미검증 항목을 명시한다.
