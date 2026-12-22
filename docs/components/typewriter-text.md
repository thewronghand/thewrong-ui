<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# TypewriterText

글자나 단어 단위로 나타나는 텍스트.

```tsx
import { TypewriterText } from "@thewrong/ui/typewriter-text";
```

함께 설치할 패키지: `motion`

## 언제 어떻게 쓰나

- 짧은 강조 문구에 쓴다. 길거나 바로 읽어야 하는 글에는 쓰지 않는다.

## TypewriterText

값이 로드된 직후에만 짧게 사용하는 텍스트 표시 효과입니다.
보조기기에는 전체 문자열을 즉시 제공하고, 모션 감소 환경 또는 `animate={false}`에서는
애니메이션 없이 표시합니다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `text` (필수) | `string` |  | 표시할 전체 문자열. |
| `delay` | `number` | `0` | 시작 전 대기 시간(ms). 기본 0. |
| `animate` | `boolean` | `true` | false면 즉시 표시한다. 재방문 시 효과를 생략하려면 상위에서 이 값을 관리한다. |
| `onComplete` | `() => void` |  | 타이핑 또는 즉시 표시가 끝나면 호출된다. |
| `unit` | `"character" \| "word"` | `"character"` | 글자 또는 공백을 포함한 단어 단위로 표시한다. 기본 character. |
