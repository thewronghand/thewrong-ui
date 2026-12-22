<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# TagInput

글자를 쳐서 태그 여러 개를 만드는 입력칸.

```tsx
import { TagInput } from "@thewrong/ui/tag-input";
```

함께 설치할 패키지: `@floating-ui/react`

## 언제 어떻게 쓰나

- 정해진 목록에서만 고르면 `MultiSelect`를 쓴다.
- Enter, 쉼표, 포커스 이탈로 넣고 빈 칸의 Backspace로 마지막 태그를 지운다.
- `validate`나 `maxTags`에 걸린 글자는 입력칸에 남는다. 이유는 `onReject`를 받아 화면에 알린다.

## TagInput

글자를 쳐서 태그 여러 개를 만드는 입력칸. 키워드·받는 사람에 쓴다.

- Enter나 쉼표로 넣고, 포커스를 벗어나도 치던 글자를 넣는다. 붙여 넣은 글자는 쉼표와 줄바꿈으로 나눈다.
- 빈 칸에서 Backspace를 누르면 마지막 태그를 지운다.
- 정해진 목록에서만 고르면 `MultiSelect`를 쓴다.

```tsx
<TagInput aria-label="키워드" value={tags} onValueChange={setTags} options={["신상", "할인"]} maxTags={5} />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` | `string[]` |  | 태그 목록(제어). |
| `defaultValue` | `string[]` | `[]` |  |
| `onValueChange` | `(value: string[]) => void` |  |  |
| `options` | `readonly (string \| SuggestionOption)[]` |  | 제안 목록. 이미 넣은 태그는 빼고 보인다. |
| `maxTags` | `number` |  | 최대 개수. |
| `validate` | `(tag: string) => boolean` |  | false를 반환한 글자는 태그로 만들지 않고 입력칸에 남긴다. |
| `onReject` | `(rejected: string[]) => void` |  | 태그로 만들지 못했을 때 부른다. 이유는 호출부가 안내한다. |
| `name` | `string` |  | 폼 제출용 이름. 태그마다 같은 이름의 값을 하나씩 보낸다. |
| `size` | `"mini" \| "small" \| "medium" \| "large"` | `"medium"` |  |
| `hasError` | `boolean` | `false` |  |
| `className` | `string` |  | 바깥 상자에 병합하는 클래스. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `tag-input` | `size:mini \| small \| medium \| large`, `invalid`, `disabled` |
