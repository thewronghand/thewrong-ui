<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Accordion

제목을 눌러 내용을 펼치는 묶음.

```tsx
import { Accordion } from "@thewrong/ui/accordion";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 대부분의 사람이 읽어야 하는 내용은 접지 않는다.
- 하나만 접고 펼치면 `Collapsible`을 쓴다.
- `headingLevel`은 앞에 나온 제목보다 한 단계 아래로 맞춘다.

## Accordion

제목을 눌러 내용을 펼치는 목록. 자주 묻는 질문이나 선택 설정에 쓴다.

- 하나만 펼치고 접으면 `Collapsible`, 표의 행을 펼치면 `AccordionTable`을 쓴다.
- 모두 읽어야 하는 내용은 접지 않는다.
- 접힌 내용도 DOM에 남아 입력 상태가 유지된다.

```tsx
<Accordion mode="single" items={[{ value: "refund", title: "환불은 어떻게 하나요?", content: "…" }]} />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `items` (필수) | `readonly AccordionItem[]` |  |  |
| `value` | `string[]` |  | 펼친 항목의 value 목록(제어). |
| `defaultValue` | `string[]` | `[]` | 처음 펼칠 항목(비제어). |
| `onValueChange` | `(value: string[]) => void` |  |  |
| `mode` | `"single" \| "multiple"` | `"multiple"` | single은 하나를 펼치면 나머지를 접는다. |
| `headingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | 제목의 단계(h2~h6). 문서 구조에 맞춘다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `accordion` |  |
| `accordion-item` | `expanded` |
| `accordion-trigger` | `expanded` |
| `accordion-content` |  |

## 타입

### AccordionItem

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` (필수) | `string` |  |  |
| `title` (필수) | `ReactNode` |  |  |
| `content` (필수) | `ReactNode` |  |  |
| `icon` | `ReactNode` |  | 제목 앞 아이콘. |
| `disabled` | `boolean` |  |  |
