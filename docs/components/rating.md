<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Rating

별점 입력과 평균 점수 표시.

```tsx
import { Rating } from "@thewrong/ui/rating";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 입력은 1점 단위다. 소수는 `readOnly`에서만 비율대로 보인다.
- 입력이면 `aria-label`로 무엇의 점수인지 알린다.
- 읽기 전용 옆에는 점수와 평가 수를 글자로도 보인다.

## Rating

별점. 입력은 1점 단위이고, 읽기 전용은 평균 점수(4.3)를 비율대로 채워 보인다.

- 입력일 때는 `aria-label`로 무엇의 점수인지 알린다. 키보드는 라디오처럼 화살표로 바꾼다.

```tsx
<Rating aria-label="배송 만족도" value={score} onValueChange={setScore} />
<Rating readOnly value={4.3} />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` | `number` |  | 점수(제어). 0은 고르지 않음. 읽기 전용에서는 소수도 보인다. |
| `defaultValue` | `number` | `0` |  |
| `onValueChange` | `(value: number) => void` |  |  |
| `max` | `number` | `5` |  |
| `readOnly` | `boolean` | `false` | 보이기만 한다. |
| `disabled` | `boolean` | `false` |  |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` |  |
| `name` | `string` |  | 폼 제출용 이름. |
| `icon` | `ReactNode` |  | 별 대신 쓸 아이콘. 채운 모양은 fill로 만든다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `rating` | `size:small \| medium \| large`, `readonly`, `disabled` |
| `rating-star` |  |
| `rating-star-fill` |  |
