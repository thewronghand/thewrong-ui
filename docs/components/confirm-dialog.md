<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# ConfirmDialog

지우거나 버리기 전에 한 줄로 묻는 대화상자.

```tsx
import { ConfirmDialog, useConfirm } from "@thewrong/ui/confirm-dialog";
```

함께 설치할 패키지: `motion`

## 언제 어떻게 쓰나

- 보통은 `useConfirm`을 쓴다. `dialog`를 한 번 그려 두고 `await confirm({ … })`의 답을 기다린다. 열림 상태를 앱이 관리해야 하면 `ConfirmDialog`를 쓴다.
- 잃는 것이 있을 때만 묻는다. 되돌릴 수 있으면 묻지 않고 실행한 뒤 실행 취소를 준다. 잃는 것이 없는 짧은 질문에는 `ActionToast`를 쓴다.
- `title`과 `confirmLabel`에는 하는 일을, `description`에는 그 결과를 적는다. 여러 개를 지우면 몇 개인지 적는다.
- 처음 포커스는 취소에 있다. 다른 모달이 열려 있어도 그 위에 뜬다.
- 시간이 걸리는 일은 `onConfirm`에 넘긴다. 끝날 때까지 창이 닫히지 않고, 실패하면 그 안에서 알리고 다시 누를 수 있다.
- 한 번에 하나만 묻는다. 묻는 동안 `confirm()`을 또 부르면 묻지 않고 `false`를 돌려준다.
- `dialog`는 누를 수 있는 행이나 카드의 바깥에 둔다. 안에 두면 창을 누른 것이 그 행에도 전해진다.

## ConfirmDialog

지우거나 버리기 전에 묻는 대화상자. 열림 상태를 직접 관리할 때 쓰고, 보통은 한 줄로 부르는 `useConfirm`을 쓴다.

- 처음 포커스는 취소에 있다. Enter를 이어서 눌러도 실행되지 않는다.
- 다른 모달 위에도 띄울 수 있다.
- 폼이나 선택지가 필요하면 `StandardModal`, 잃는 것이 없는 짧은 질문이면 `ActionToast`를 쓴다.

```tsx
<ConfirmDialog open={isAsking} onOpenChange={setIsAsking} title="곡 삭제" description="녹음 3개도 함께 지워집니다." confirmLabel="삭제" onConfirm={() => removeSong(id)} />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `open` (필수) | `boolean` |  | 열림 상태. |
| `onOpenChange` (필수) | `(open: boolean) => void` |  | 취소, ESC, 백드롭, 닫기 버튼으로 닫거나 `onConfirm`이 끝나면 `false`로 부른다. 처리하는 동안에는 부르지 않는다. |
| `title` (필수) | `string` |  | 하는 일. "프로젝트 삭제"처럼 적는다. |
| `description` (필수) | `ReactNode` |  | 누르면 어떻게 되는지. 글 안의 `\n`에서 줄을 바꾼다. |
| `confirmLabel` (필수) | `string` |  | 실행 버튼의 글. "확인"보다 "삭제"나 "버리고 닫기"처럼 하는 일을 적는다. |
| `cancelLabel` | `string` | `"Cancel"` | 그만두는 버튼의 글. |
| `variant` | `"danger" \| "primary"` | `"danger"` | 실행 버튼의 색. 잃는 것이 없으면 `primary`를 준다. |
| `onConfirm` | `() => void \| Promise<unknown>` |  | 실행 버튼을 누르면 할 일. Promise를 돌려주면 끝날 때까지 버튼이 로딩으로 바뀌고 창을 닫을 수 없다. 실패하면 닫지 않고 `errorMessage`를 보인다. |
| `errorMessage` | `string \| ((error: unknown) => string)` | `"That didn't work. Please try again."` | `onConfirm`이 실패했을 때 보일 글. 오류마다 다르게 하려면 함수를 준다. |

## 함수와 값

### useConfirm

지우거나 버리기 전에 한 줄로 묻는다. `dialog`를 한 번 그려 두고 `confirm()`의 답을 기다린다.
이 훅을 쓰는 컴포넌트가 사라지면 묻던 것은 `false`로 끝난다. 이미 `onConfirm`을 처리하던 중이면 그 결과를 따른다.

```ts
useConfirm(): ConfirmHandle
```

```tsx
const { confirm, dialog } = useConfirm();
const close = async () => {
  if (isDirty && !(await confirm({ title: "편집기 닫기", description: "저장하지 않은 가사가 사라집니다.", confirmLabel: "버리고 닫기" }))) return;
  onClose();
};
return <>{dialog}<Button onClick={close}>닫기</Button></>;
```

## 타입

### ConfirmOptions

`useConfirm`의 `confirm()`에 넘기는 것.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `title` (필수) | `string` |  | 하는 일. "프로젝트 삭제"처럼 적는다. |
| `description` (필수) | `ReactNode` |  | 누르면 어떻게 되는지. 글 안의 `\n`에서 줄을 바꾼다. |
| `confirmLabel` (필수) | `string` |  | 실행 버튼의 글. "확인"보다 "삭제"나 "버리고 닫기"처럼 하는 일을 적는다. |
| `cancelLabel` | `string` | `"Cancel"` | 그만두는 버튼의 글. |
| `variant` | `"danger" \| "primary"` | `"danger"` | 실행 버튼의 색. 잃는 것이 없으면 `primary`를 준다. |
| `onConfirm` | `() => void \| Promise<unknown>` |  | 실행 버튼을 누르면 할 일. Promise를 돌려주면 끝날 때까지 버튼이 로딩으로 바뀌고 창을 닫을 수 없다. 실패하면 닫지 않고 `errorMessage`를 보인다. |
| `errorMessage` | `string \| ((error: unknown) => string)` | `"That didn't work. Please try again."` | `onConfirm`이 실패했을 때 보일 글. 오류마다 다르게 하려면 함수를 준다. |

### ConfirmHandle

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `confirm` (필수) | `(options: ConfirmOptions) => Promise<boolean>` |  | 묻고 답을 기다린다. 실행하면 `true`, 그만두면 `false`다. `onConfirm`을 주면 그 일이 끝난 뒤에 `true`가 된다. 이미 묻고 있거나 이 훅을 쓰는 컴포넌트가 사라졌으면 묻지 않고 바로 `false`를 돌려준다. |
| `cancel` (필수) | `() => void` |  | 묻던 것을 거둔다. 물을 이유가 사라졌을 때 부르며 답은 `false`가 된다. `onConfirm`을 처리하는 동안에는 아무 일도 하지 않는다. |
| `isOpen` (필수) | `boolean` |  | 지금 묻고 있는지. |
| `dialog` (필수) | `ReactNode` |  | 화면 어딘가에 그려 둔다. 누를 수 있는 행이나 카드 안에 두면 창을 누른 것이 그 행에도 전해지므로 바깥에 둔다. |
