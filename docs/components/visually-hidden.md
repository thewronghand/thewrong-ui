<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# VisuallyHidden

화면에는 숨기고 스크린리더에만 읽히는 글자.

```tsx
import { VisuallyHidden } from "@thewrong/ui/visually-hidden";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 버튼 이름은 `aria-label`이 더 간단하다. 문장 사이에 끼는 설명이나 표 제목에 쓴다.
- `isShownOnFocus`는 본문으로 건너뛰는 링크처럼 포커스를 받는 요소를 감쌀 때 쓴다.

## VisuallyHidden

화면에는 숨기고 스크린리더에만 읽히는 글자.

```tsx
<button><TrashIcon /><VisuallyHidden>삭제</VisuallyHidden></button>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `isShownOnFocus` | `boolean` | `false` | 안쪽에 포커스가 오면 보인다. 본문 바로가기 링크에 쓴다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.
