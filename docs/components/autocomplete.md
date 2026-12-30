<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Autocomplete

직접 치면서 제안도 고르는 입력칸.

```tsx
import { Autocomplete } from "@thewrong/ui/autocomplete";
```

함께 설치할 패키지: `@floating-ui/react`

## 언제 어떻게 쓰나

- 목록에 있는 값만 받으면 `Select searchable`, 여러 개를 받으면 `TagInput`을 쓴다.
- 값은 항상 글자다. 고른 항목의 id가 필요하면 `onOptionSelect`에서 받고, 글자가 바뀌면 비운다.
- 서버에서 거른 목록을 넘기면 `isFiltered={false}`로 끈다.

## Autocomplete

직접 치면서 제안도 고를 수 있는 입력칸. 주소·상품명처럼 목록에 없는 값도 받아야 할 때 쓴다.

- 목록에 있는 값만 받아야 하면 `Select searchable`, 여러 개를 받으면 `TagInput`을 쓴다.
- 값은 항상 글자다. 고른 항목의 id가 필요하면 `onOptionSelect`에서 받고, 글자가 바뀌면 비운다.
- 활성 항목이 없을 때 Enter는 폼을 제출한다.

```tsx
<Autocomplete aria-label="도시" options={["서울", "부산"]} value={city} onValueChange={setCity} />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `options` (필수) | `readonly (string \| SuggestionOption)[]` |  | 제안 목록. 글자만 넘겨도 된다. |
| `value` | `string` |  | 입력한 글자(제어). 목록에 없는 값도 그대로 받는다. |
| `defaultValue` | `string` | `""` |  |
| `onValueChange` | `(value: string) => void` |  | 치거나 고를 때마다 글자를 전달한다. |
| `onOptionSelect` | `(option: AutocompleteOption) => void` |  | 목록에서 고를 때 부른다. 이어서 `onValueChange`도 고른 라벨로 부른다. |
| `isFiltered` | `boolean` | `true` | 입력에 맞는 것만 보인다. 서버에서 거른 목록을 넘기면 끈다. |
| `loading` | `boolean` | `false` | 제안을 불러오는 중. |
| `emptyMessage` | `ReactNode` |  | 맞는 제안이 없을 때 보일 내용. 생략하면 목록을 닫는다. |
| `size` | `"mini" \| "small" \| "medium" \| "large"` | `"medium"` |  |
| `hasError` | `boolean` | `false` |  |
| `clearable` | `boolean` | `false` | 값이 있을 때 지우기 버튼을 보인다. |
| `className` | `string` |  | 바깥 상자에 병합하는 클래스. 폭을 정한다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `autocomplete` | `size:mini \| small \| medium \| large`, `invalid`, `disabled` |
| `suggestion-panel` | `side:top \| right \| bottom \| left` |
| `suggestion-option` | `active`, `disabled` |

## 타입

### AutocompleteOption

```ts
type AutocompleteOption = SuggestionOption
```
