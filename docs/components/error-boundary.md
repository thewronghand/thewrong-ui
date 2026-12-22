<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# ErrorBoundary

렌더 오류를 잡아 대체 화면과 재시도를 보임.

```tsx
import { ErrorBoundary, CHUNK_RELOAD_TTL_MS, isChunkLoadError, tryAcquireChunkReloadGuard } from "@thewrong/ui/error-boundary";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 배포 뒤 사라진 청크를 자동으로 복구하려면 저장·보고·새로고침을 담은 `chunkReloadPort`를 준다.
- 이벤트 처리나 비동기 코드의 오류는 잡지 않는다.

## ErrorBoundary

자손의 렌더 오류를 포착하고 다시 시도할 수 있는 경계.

청크 오류의 자동 새로고침에는 영속 가드가 필요하다. 저장소 접근이 막히거나
chunkReloadPort가 없으면 반복 새로고침을 피하기 위해 폴백을 유지한다.
포트와 fallbackRender를 주입하면 복구·안내 방식을 직접 지정할 수 있다.
이벤트 핸들러나 비동기 콜백의 오류는 React 경계가 포착하지 않으므로 호출부에서 처리한다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  |  |
| `chunkReloadPort` | `ChunkReloadPort` |  | 영속 가드와 보고·새로고침 구현. 없으면 청크 자동 새로고침을 시도하지 않는다. |
| `fallbackRender` | `(props: ErrorBoundaryFallbackProps) => ReactNode` |  | 기본 안내 대신 표시할 폴백. reset과 reload를 직접 연결할 수 있다. |
| `message` | `string` |  | 기본 폴백의 안내 문구. |
| `retryLabel` | `string` |  | 일반 오류에서 다시 렌더할 버튼의 문구. |
| `reloadLabel` | `string` |  | 청크 오류에서 페이지를 새로고침할 버튼의 문구. |
| `onError` | `(error: Error, errorInfo: ErrorInfo, isChunkError: boolean) => void` |  | 청크 오류를 포함한 렌더 오류마다 호출된다. |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `error-boundary` |  |
| `error-boundary-button` |  |

## 함수와 값

### CHUNK_RELOAD_TTL_MS

청크 오류로 자동 새로고침한 뒤 다시 자동으로 하지 않는 시간(ms).

```ts
CHUNK_RELOAD_TTL_MS: 30000
```

### isChunkLoadError

브라우저와 번들러마다 다른 dynamic import 실패 형태를 판별한다.

```ts
isChunkLoadError(error: unknown): boolean
```

### tryAcquireChunkReloadGuard

TTL 가드를 판정하고 통과하면 가드 상태를 영속한다. 이 함수는 보고나 reload를
실행하지 않는다. `reloadOnceForChunkError`는 가드 통과 뒤 reload까지 잇는 래퍼다.

```ts
tryAcquireChunkReloadGuard(port: ChunkReloadPort, options?: ReloadOnceOptions): boolean
```

### reloadOnceForChunkError

청크 실패를 한 번만 자동 새로고침한다.

hard reload 뒤에도 가드가 남는다는 것을 쓰기 후 재조회로 확인한 경우에만
reload한다. 스토리지가 차단되거나 가득 찬 환경에서는 자동 복구를 포기하고
앱 fallback에 머문다. 메모리 가드는 영속에 성공한 같은 페이지 생명주기의
중복 호출만 보조한다. TTL 뒤에는 다음 배포의 복구를 허용한다.

`port.reload()`를 즉시 호출한다. 가드 통과 여부만 알고 reload는 직접 제어하려는
호출자는 `tryAcquireChunkReloadGuard`를 쓴다.

```ts
reloadOnceForChunkError(port: ChunkReloadPort, options?: ReloadOnceOptions): boolean
```

### clearChunkReloadGuard

사용자가 명시적으로 reload를 선택했을 때 다음 복구 사이클을 연다.

```ts
clearChunkReloadGuard(port: ChunkReloadPort): void
```

### reloadAfterClearingChunkGuard

재시도 버튼용. 자동 새로고침 제한을 풀고 새로고침한다.

```ts
reloadAfterClearingChunkGuard(port: ChunkReloadPort): void
```

### listenForChunkPreloadError

Vite의 `vite:preloadError` payload를 보고한 뒤, 허용된 경우 1회 reload한다.
기본 보고는 동기이며, import catch의 식별이 필요하면 기존 다음 task에서 보고한다.
`preventDefault()`를 호출하지 않아 Vite가 원래 실패를 다시 throw하게 둔다.

동적 import 실패에서 `preventDefault()`로 Vite의 throw를 막으면 import promise가
`undefined`로 완료된다. TanStack `lazyRouteComponent`가 그 값을 `res[exportName]`에서
읽다가 원래 오류 대신 TypeError를 만들기 때문에, 원래 오류가 그대로 전파되도록 둔다.

TanStack `lazyRouteComponent`는 세션의 `tanstack_router_reload:<message>` 표식이 없는
첫 인식 실패를 컴포넌트 렌더 중 reload한다. 이때 pending promise를 던져 route boundary를
건너뛸 수 있다. 실패한 import를 캐시해 후속 클릭에서 다시 import하거나 Vite 이벤트를
내지 않고, 캐시된 실패를 렌더에서 처리한다: 표식이 없으면 TanStack이 자체 reload하고,
표식이 있으면 같은 Error를 던진다. 앱의 `reportError`는 같은 Error 객체를 중복 제거한다.

Vite 이벤트는 TanStack의 동작보다 먼저 발생한다. `shouldReload`는 이벤트 시점에
한 번 평가해 네비게이션 상태와 보고용 trigger를 보존한다. 결과가 false인 intent
preload 실패도 보고하되 TTL 가드를 소모하거나 자체 reload를 예약하지 않는다.
다음 task에서 평가하는 `shouldIgnoreAfterImport`와 평가 시점이 다르다.

이동 보존: 네비게이션 발 이벤트 시점에는 주소창이 이미 목표 URL이다.
같은 URL을 reload하면 목표 화면에 착지하므로 별도 경로 저장은 필요 없다.
실측: Vite 8.1.3 +

```ts
listenForChunkPreloadError(port: ChunkReloadPort, target?: Pick<Window, "addEventListener" | "removeEventListener">, shouldReload?: (event: Event) => boolean, shouldIgnoreAfterImport?: (event: Event) => boolean, shouldReport?: (event: Event) => boolean | (() => boolean)): () => void
```

## 타입

### ChunkReloadPort

저장·보고·새로고침을 소비자가 제공하는 청크 복구 포트.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `get` (필수) | `() => number \| null` |  |  |
| `set` (필수) | `(reloadedAt: number) => void` |  |  |
| `remove` (필수) | `() => void` |  |  |
| `report` (필수) | `(error: Error, trigger: "navigation" \| "preload") => void` |  |  |
| `reload` (필수) | `() => Promise<void>` |  | 새로고침 전 필요한 대기를 마친 뒤 reload한다. |
