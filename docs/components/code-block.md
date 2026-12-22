<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# CodeBlock

여러 줄 코드와 복사 버튼.

```tsx
import { CodeBlock } from "@thewrong/ui/code-block";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 문법 강조는 없다. 필요하면 `renderLine`에서 강조 라이브러리를 부른다.
- 짧은 값 하나를 복사하면 `CopyableText`, 두 버전의 차이는 `CodeDiff`를 쓴다.

## CodeBlock

여러 줄 코드. 문법 강조는 넣지 않았으며 `renderLine`으로 연결한다.
두 버전의 차이는 `CodeDiff`를 쓴다.

```tsx
<CodeBlock title="설치" code="npm install

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `code` (필수) | `string` |  |  |
| `title` | `ReactNode` |  | 위쪽 막대의 글자. 파일 이름이나 언어. |
| `hasLineNumbers` | `boolean` | `false` |  |
| `hasCopyButton` | `boolean` | `true` |  |
| `highlightedLines` | `readonly number[]` |  | 강조할 줄 번호(1부터). |
| `isWrapped` | `boolean` | `false` | 긴 줄을 스크롤하지 않고 줄바꿈한다. |
| `maxHeight` | `number` |  | 이 높이(px)를 넘으면 안에서 스크롤한다. |
| `renderLine` | `(line: string, lineNumber: number) => ReactNode` |  | 한 줄을 직접 그린다. 문법 강조 라이브러리를 연결할 때 쓴다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `code-block` |  |
| `code-block-title` |  |
| `code-block-line` | `highlighted` |
