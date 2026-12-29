<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# ActionToast

사용자의 결정을 받는 토스트. 함수로 호출.

```tsx
import { showActionToast, dismissActionToast, isActionToastActive } from "@thewrong/ui/action-toast";
```

함께 설치할 패키지: `motion`, `react-hot-toast`

## 언제 어떻게 쓰나

- 잃는 것이 없는 짧은 질문과 실행 취소에 쓴다. 지우거나 버리는 확인은 모달 위라도 `useConfirm`으로 묻는다.
- 모달 위에서도 뜨며 한 번에 하나만 보인다.
- 앱 루트에 `ToastProvider`가 있어야 한다.
- 안에 `Select`, `Popover`, `DatePicker` 같은 떠 있는 패널을 넣지 않는다. 시트 아래로 깔린다.
- 열리면 포커스가 입력칸이나 첫 버튼으로 가고, 닫히면 원래 자리로 돌아온다. 바로 Enter를 눌러도 하던 일이 바뀌지 않도록 첫 버튼에 취소를 둔다.
- 떠 있는 토스트를 다시 불러 글을 바꾸면 포커스는 누른 버튼의 자리에 남는다. 다른 질문으로 이어 갈 때는 `closeOnClick`을 끄지 않는다. 앞 토스트가 닫히고 새 질문의 첫 버튼으로 포커스가 간다.
- `backdrop: false`는 하던 일을 막지 않는 알림이라, 입력칸이 있을 때만 포커스를 옮기고 가두지 않는다. 사용자가 들어와 닫으면 들어오기 전 자리로 돌아간다.
- `Popover` 안에서 열면 팝오버가 닫힐 때 돌아갈 자리도 사라진다. `Menu`에서 열면 메뉴 버튼으로 돌아간다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `action-toast` | `tone:warning \| info \| danger`, `closing` |
| `action-toast-backdrop` | `closing` |
| `action-toast-close` |  |

## 함수와 값

### showActionToast

사용자 결정이 필요한 액션 토스트. 기본적으로 자동 닫힘이 없으며, `duration`을 지정하면 해당 시간이 지난 뒤 닫힌다.
위치는 전역 Toaster를 따름(데스크탑=bottom-center, 모바일=top-center).
한 번에 최대 1개만 노출(같은 id로 덮어쓰기).

컨벤션: 다크 시트 위에서 outlined 버튼은 border가 묻혀 가독성이 떨어진다.
액션 버튼은 `appearance: "filled"`로 통일할 것.

사용 전 앱 루트에 `react-hot-toast`의 `<Toaster />`가 마운트돼 있어야 한다.

```ts
showActionToast({ message, actions, tone, icon, input, duration, widthPx, backdrop, className, }: ShowActionToastArgs): string
```

### dismissActionToast

열려 있는 액션 토스트를 닫는다.

```ts
dismissActionToast(): void
```

### isActionToastActive

액션 토스트가 지금 떠 있는지.

```ts
isActionToastActive(): boolean
```

## 타입

### ActionToastButton

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `label` (필수) | `ReactNode` |  |  |
| `onClick` (필수) | `(inputValue: string) => void` |  | 클릭 시 호출. 호출 후 토스트는 자동으로 닫힌다. 닫지 않고 유지하려면 `closeOnClick: false`. 콜백이 입력값(prompt/textarea)을 인자로 받음. input이 없으면 빈 문자열. |
| `ariaLabel` | `string` |  | 화면에 보이는 라벨 대신 스크린 리더에 전달할 버튼 이름. |
| `closeOnClick` | `boolean` |  |  |
| `disabled` | `boolean` |  |  |
| `variant` | `"primary" \| "secondary" \| "tertiary" \| "danger"` | `"primary"` | 색 역할. 되돌릴 수 없는 작업은 danger. |
| `appearance` | `"link" \| "filled" \| "outlined" \| "transparent"` | `"filled"` | 채움 정도. |
| `size` | `"small" \| "mini" \| "medium" \| "large"` | `"medium"` | link 모양에서는 크기 대신 부모의 글자 크기·줄높이·글꼴을 상속한다. 굵기는 기본 CSS의 폼 컨트롤 상속 규칙을 따른다. |
| `leadingIcon` | `ReactNode` |  | 글자 앞 아이콘. 로딩 중에는 스피너로 바뀐다. |
| `trailingIcon` | `ReactNode` |  | 글자 뒤 아이콘. 로딩 중에는 숨긴다. |

### ActionToastInput

```ts
type ActionToastInput = { type: "text"; placeholder?: string; defaultValue?: string; } | { type: "textarea"; placeholder?: string; defaultValue?: string; rows?: number; }
```
