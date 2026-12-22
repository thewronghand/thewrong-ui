<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# TypingDots

답변 작성 중을 나타내는 점 세 개.

```tsx
import { TypingDots } from "@thewrong/ui/typing-dots";
```

함께 설치할 패키지: `motion`

## 언제 어떻게 쓰나

- 글자 크기와 색은 부모를 따른다.

## TypingDots

값이 아직 없는 자리에 놓는 점 3개 인디케이터입니다. 채팅의 "입력 중"과
값 로딩("잔고를 불러오는 중")에 모두 씁니다.

**색과 크기를 스스로 정하지 않습니다.** 점은 `currentColor`를 쓰고 지름은
`em`이라 놓인 자리의 글자색·글자크기를 그대로 따릅니다.
색을 바꾸려면 부모의 text 색을 바꿉니다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `label` (필수) | `string` |  | 스크린리더에 읽히는 상태 문구. 점 자체는 aria-hidden이다. |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `typing-dots` |  |
