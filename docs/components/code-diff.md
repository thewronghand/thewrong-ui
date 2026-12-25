<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# CodeDiff

두 글의 차이를 줄 단위로 비교.

```tsx
import { CodeDiff } from "@thewrong/ui/code-diff";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 두 버전의 원문을 넘긴다. git diff 형식의 글은 받지 않는다.
- `view="split"`은 넓은 화면에서만 쓴다.
- 파일 하나에 하나씩 쓴다. 바뀐 줄을 모두 그리므로 수천 줄이 바뀐 파일은 접어 두고 필요할 때 그린다.

## CodeDiff

두 글의 차이를 줄 단위로 보인다. 설정 변경 확인이나 코드 검토에 쓴다.

- 추가·삭제는 색과 함께 +·- 기호와 스크린리더용 글자로도 알린다.
- 문법 강조와 가상화는 없다. 수천 줄이 바뀐 파일은 접어 두고 필요할 때 그린다.
- 파일 하나에 하나씩 쓴다. git diff 글은 받지 않으며 두 버전의 원문을 넘긴다.

```tsx
<CodeDiff title="src/app.ts" before={previous} after={next} view="split" />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `before` (필수) | `string` |  | 바뀌기 전 글. 새 파일이면 빈 글. |
| `after` (필수) | `string` |  | 바뀐 뒤 글. 지운 파일이면 빈 글. |
| `title` | `ReactNode` |  | 위쪽 막대의 글자. 보통 파일 경로. |
| `headerAction` | `ReactNode` |  | 위쪽 막대 오른쪽 동작. |
| `view` | `"unified" \| "split"` | `"unified"` | unified는 한 줄로, split은 좌우로 나란히 보인다. 좁은 화면에서는 unified가 읽기 쉽다. |
| `contextLines` | `number` | `3` | 바뀐 줄 앞뒤로 남길 줄 수. 나머지는 접는다. `Infinity`면 전부 보인다. |
| `hasWordHighlight` | `boolean` | `true` | 같은 자리의 줄에서 바뀐 낱말을 진하게 보인다. |
| `maxHeight` | `number` |  | 이 높이(px)를 넘으면 안에서 스크롤한다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `code-diff` |  |
| `code-diff-header` |  |
| `code-diff-lines` |  |
