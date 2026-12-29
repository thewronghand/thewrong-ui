<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Toast

자동으로 사라지는 알림.

```tsx
import { ToastProvider, toast } from "@thewrong/ui/toast";
```

함께 설치할 패키지: `react-hot-toast`

## 언제 어떻게 쓰나

- 앱 루트에 `ToastProvider`를 한 번 두고 `toast.success(글)`, `toast.error(글)`을 부른다.
- 두 문장 이상이면 뜻이 끊기는 곳에 `\n`을 넣는다. 첫 줄에 결과, 다음 줄에 이유나 할 일을 적는다.
- 저절로 사라지므로 입력칸이나 선택칸을 넣지 않는다. 그런 내용에는 `Modal`이나 `Popover`를 쓴다.
- 입력이 잘못된 것은 토스트가 아니라 그 칸에 `FieldMessage`로 알린다.
- 답이 필요한 짧은 질문에는 `ActionToast`, 지우거나 버리는 확인에는 `useConfirm`을 쓴다.
- `toast`는 이 패키지에서 가져온다. `react-hot-toast`에서 직접 가져오면 인스턴스가 갈려 보이지 않을 수 있다.

## ToastProvider

ToastProvider — 토스트 디자인이 적용된 react-hot-toast Toaster 래퍼.

앱 루트(또는 Storybook preview)에 한 번 마운트하면, 이후 `toast.success()` / `toast.error()` /
`toast.loading()` / `toast()`(blank=info) 호출이 이 디자인으로 렌더된다.
ActionToast(`showActionToast`)도 같은 Toaster를 공유한다.

- 데스크탑: bottom-center / 모바일: top-center (safe-area-inset-top 반영)
- 다크 그레이 배경 + lucide 아이콘 + 닫기 버튼
- 쌓임: 컨테이너가 `z-toast`(150)라 모달(50)·부유 패널(100) 위에 뜬다. 그래서 토스트 내용에
  Select·Popover·Tooltip 같은 부유 패널을 넣으면 패널이 토스트 아래로 깔린다 — 넣지 않는다.
  react-hot-toast의 `<Toaster />`를 직접 마운트하면 이 계층이 적용되지 않는다(기본 9999).

```tsx
// 앱 루트
<ToastProvider>
  <App />
</ToastProvider>

// 어디서든
import toast from "react-hot-toast";
toast.success("저장됐어요");
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` | `ReactNode` |  |  |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `toast` | `type:success \| error \| loading \| blank`, `closing` |
| `toast-icon` | `type:success \| error \| loading \| blank` |
| `toast-message` | `type:success \| error \| loading \| blank` |
| `toast-close` |  |

## 함수와 값

### toast

```ts
toast(message: Message, opts?: ToastOptions): string
```
