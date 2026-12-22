<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Field

라벨과 입력, 오류 메시지를 묶는 폼 필드.

```tsx
import { Field, FieldMessage } from "@thewrong/ui/field";
```

함께 설치할 패키지: `motion`

## 언제 어떻게 쓰나

- 안에 둔 첫 컨트롤과 라벨을 자동으로 잇는다. `id`와 `htmlFor`를 줄 필요가 없다.
- 자동으로 이어지는 컨트롤: `Input`, `PasswordInput`, `DecimalInput`, `Textarea`, `Select`, `MultiSelect`, `DateInput`, `TimeInput`, `SegmentedCodeInput`.
- 네이티브 `<input>`이나 직접 만든 컨트롤에는 `htmlFor`와 `id`를 준다.
- `FieldMessage`를 안에 두면 컨트롤의 설명으로 연결된다. 오류일 때는 컨트롤에도 `hasError`를 준다.

```tsx
<Field label="이메일" required>
  <Input value={email} onValueChange={setEmail} hasError={Boolean(error)} required />
  <FieldMessage animated className="text-xs text-fg-danger">{error}</FieldMessage>
</Field>
```

## Field

라벨 + 우측 보조 텍스트 + 컨트롤을 묶는 폼 필드 래퍼.
모달 폼 및 일반 폼에서 공통 사용.

안에 든 `Input`·`Textarea`·`Select`·`MultiSelect`·`DateInput`·`TimeInput`·`SegmentedCodeInput` 중 첫 컨트롤과
라벨을 자동으로 잇고, 안에 든 `FieldMessage`를 그 컨트롤의 설명으로 연결한다.
네이티브 `<input>`이나 직접 만든 컨트롤에는 `htmlFor`와 `id`를 준다.

```tsx
<Field label="이름" required>
  <Input placeholder="이름을 입력하세요" />
</Field>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `label` (필수) | `string` |  | 라벨 텍스트. |
| `children` (필수) | `ReactNode` |  |  |
| `htmlFor` | `string` |  | 연결할 폼 컨트롤 id. 라이브러리 컨트롤은 자동으로 연결되므로 네이티브 요소나 직접 만든 컨트롤에만 준다. |
| `rightLabel` | `ReactNode` |  | 라벨 우측 보조 텍스트 또는 노드(버튼·뱃지 등). string이면 자동으로 옅은 보조 스타일(fg-subtle) 적용. |
| `className` | `string` |  | 외부 그리드에서 필드 셀의 배치를 조정할 때 사용하는 추가 className. |
| `required` | `boolean` |  | 필수 표시를 라벨 뒤에 추가한다. 접근성을 위해 실제 입력에도 required를 지정한다. `optional`과 동시 사용 시 `required`가 우선한다. |
| `optional` | `boolean` |  | 선택 필드 — 라벨 뒤에 `(선택)` 표시. `required`와 동시 사용 시 `required` 우선. |

## FieldMessage

폼 컨트롤 아래의 도움말·검증 메시지 영역.

`Field` 안에 두면 첫 컨트롤의 `aria-describedby`로 자동 연결된다.
조건부 메시지를 애니메이션하려면 컴포넌트 자체는 유지하고 children만 바꾼다.

```tsx
<FieldMessage animated className="mt-1 text-xs text-fg-danger">
  {errorMessage}
</FieldMessage>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` | `ReactNode` |  |  |
| `animated` | `boolean` | `false` | 메시지가 나타나고 사라질 때 높이를 부드럽게 전환한다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `field` |  |
| `field-label` |  |
| `field-message` |  |
