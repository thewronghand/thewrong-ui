<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# EditableText

누르면 입력칸으로 바뀌는 한 줄 글자. 제목·이름 수정에 사용.

```tsx
import { EditableText } from "@thewrong/ui/editable-text";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 평소에는 읽고 가끔 고치는 제목·이름에 쓴다. 항상 고치는 칸에는 `Input`을 쓴다.
- Enter와 포커스 이탈은 확정, Escape는 취소다. 한글 조합 중에는 무시한다.
- `onCommit`이 Promise를 반환하면 끝날 때까지 기다린다. `false`를 반환하거나 reject하면 고친 글자를 둔 채 편집을 유지한다. 오류 안내는 호출부가 띄운다.
- 옆에 둔 취소 버튼은 `onMouseDown`에서 `preventDefault()`한다. 그러지 않으면 포커스가 먼저 떠나 확정된다.
- 글자와 입력칸의 폭이 다르면 닫힐 때 옆 버튼이 움직인다. 고정 폭 부모로 감싼다.
- 툴팁은 `<Tooltip content={editing ? null : "클릭하여 편집"}>`처럼 편집 중에 비운다.

## EditableText

누르면 입력칸이 되는 글자. 제목·이름처럼 평소에는 읽고 가끔 고치는 한 줄 글자에 쓴다.
늘 입력받는 폼 필드에는 `Input`을 쓴다.

- Enter와 포커스 이탈은 확정, Escape는 취소다. 한글 조합 중의 Enter·Escape는 무시한다. 창을 전환해도 포커스가 떠나 확정된다.
- 모달·드로어 안에서 Escape는 편집만 취소하고 바깥 오버레이는 닫지 않는다.
- 키보드로 확정하거나 취소하면 포커스가 글자로 돌아온다. 다른 곳을 눌러 확정하면 포커스를 옮기지 않는다.
- 저장이 실패하면(`onCommit`이 `false`를 반환하거나 reject) 고친 글자를 둔 채 편집 상태를 유지한다.
- 저장을 기다리는 동안은 읽기 전용이고 Escape로 취소할 수 없다. 끝나지 않을 수 있는 요청에는 호출부가 시간 제한을 둔다.
- 옆에 "취소" 버튼을 둘 때는 `onMouseDown={(event) => event.preventDefault()}`를 준다. 없으면 버튼을 누르는 순간 포커스가 떠나
  click보다 먼저 확정된다.
- 글자는 넘치면 말줄임한다. 폭을 정하지 않으면 부모 폭까지 늘어나므로 `className="max-w-48"`처럼 상한을 준다.
- 입력칸은 부모 폭을 채운다(`Input`과 같다). 글자와 입력칸의 폭이 다르면 편집을 닫을 때 옆 요소가 움직여, 옆 버튼을 누른 클릭이
  빗나갈 수 있다. 옆에 누를 것이 있으면 고정 폭 부모로 감싼다.
- 툴팁을 붙일 때는 `editing`을 제어해 편집 중에는 내용을 비운다: `<Tooltip content={editing ? null : "클릭하여 편집"}>`.

```tsx
<EditableText
  aria-label="곡 제목"
  value={song.title}
  maxLength={200}
  className="max-w-48 font-bold"
  containerProps={{ className: "w-48" }}
  onCommit={async (title) => { await api.updateSong(song.id, { title }); }}
/>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` (필수) | `string` |  | 확정된 값. 빈 문자열이면 `placeholder`를 보인다. |
| `onCommit` (필수) | `(value: string) => void \| boolean \| Promise<void \| boolean>` |  | Enter나 포커스 이탈로 확정할 때 고친 글자를 그대로(공백 정리 없이) 받는다. 편집을 시작한 뒤 글자가 그대로면 부르지 않고 닫는다. Promise를 반환하면 끝날 때까지 입력칸을 읽기 전용으로 두고 기다린 뒤 닫는다. `false`를 반환하거나 reject하면 고친 글자를 그대로 둔 채 편집 상태를 유지한다. 기다리는 동안은 Escape도 듣지 않는다. reject된 오류는 삼키지 않으므로(처리되지 않은 rejection으로 남는다) 사용자에게 보일 안내는 호출부가 잡아서 띄운다. |
| `aria-label` (필수) | `string` |  | 입력칸의 접근성 이름(예: "곡 제목"). 화면에 라벨이 보이지 않으므로 필수다. |
| `viewLabel` | `string` | `${aria-label}: ${value 또는 placeholder}, edit` | 보기 상태 버튼의 접근성 이름. 보이는 글자를 포함해야 한다(WCAG 2.5.3). |
| `placeholder` | `string` |  | 값이 비었을 때 보이는 글자(예: "가수 추가"). 편집 중 빈 입력칸에도 보인다. 값이 빌 수 있으면 꼭 준다 — 없으면 누를 글자가 없다. |
| `maxLength` | `number` |  | 입력할 수 있는 최대 글자 수. |
| `disabled` | `boolean` | `false` | 저장하는 동안의 잠금은 컴포넌트가 하므로 저장 상태를 여기에 묶지 않는다. `onCommit`보다 늦게 풀리면 글자로 돌아올 포커스를 잃는다. |
| `editing` | `boolean` |  | 편집 중 여부를 바깥에서 제어한다. 생략하면 스스로 관리한다. 편집 중 `false`로 바꾸면 고친 글자는 확정하지 않고 버린다. 마우스로 누르는 취소 버튼이라면 포커스가 먼저 떠나 확정되지 않게 `onMouseDown`에서 `preventDefault()`한다. |
| `onEditingChange` | `(editing: boolean) => void` |  | 편집이 시작되거나 끝날 때 새 상태로 호출한다. |
| `onDraftChange` | `(draft: string) => void` |  | 편집 중 글자가 바뀔 때마다 부른다. 저장하지 않은 변경이 있는지 바깥에서 알아야 할 때 쓴다. 취소하면 `onEditingChange(false)`만 부른다. |
| `hasError` | `boolean` |  | 입력칸을 오류 모양으로 보인다. 오류 글은 호출부가 따로 보인다. |
| `size` | `"mini" \| "small" \| "medium" \| "large"` | `"small"` | 입력칸 크기. |
| `containerProps` | `Omit<DetailedHTMLProps<HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref">` |  | 입력칸 바깥 컨테이너. `Input`과 같이 폭을 `containerProps={{ className: "w-48" }}`로 정한다. |
| `className` | `string` |  | 보기 상태 글자(버튼)에 병합한다. 최대 폭·글자 크기·굵기를 정한다(예: `max-w-48 font-bold`). |

이전 이름(동작하지만 새 코드에는 쓰지 않는다): `inputSize` — `size`를 쓴다. 둘 다 주면 `size`가 우선한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `editable-text` | `empty` |
