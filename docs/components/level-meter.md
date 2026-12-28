<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# LevelMeter

소리 크기처럼 오르내리는 값을 칸으로 보이는 미터.

```tsx
import { LevelMeter } from "@thewrong/ui/level-meter";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 마이크 입력처럼 계속 변하는 크기에 쓴다. 작업의 진행률에는 `Progress`를 쓴다.
- 칸 모서리는 `--radius-level-meter`로 바꾼다.

## LevelMeter

LevelMeter — 마이크 입력처럼 계속 오르내리는 크기를 칸으로 보여 주는 미터.

끝이 있는 작업의 진행률은 `Progress`를 쓴다 — 이 컴포넌트는 지금 크기만
나타내고 완료를 뜻하지 않는다.

색 구간은 고정한다(80%까지 보통, 95%까지 주의, 그 위는 위험) — 쓰는 곳마다
색의 뜻이 달라지지 않게 하기 위함이다. 구간을 옮기려면 `value` 변환을 바꾼다.

칸 모서리는 `--radius-level-meter` 토큰을 따른다. 전체는 테마에서, 한 곳만은
`style`에 이 변수를 넘겨 바꾼다.

접근성: `role="meter"`로 값과 범위를 알린다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` (필수) | `number` |  | 지금 크기. **0~100 스케일이다.** dB 같은 단위는 소비처에서 변환해 넘긴다. |
| `segments` | `number` | `24` | 칸 수. 기본 24. |
| `aria-label` | `string` |  | 접근성 이름. 값이 매우 자주 바뀌고 소리로도 알 수 있으면 `aria-hidden`을 넘긴다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `level-meter` |  |
| `level-meter-segment` | `tone:normal \| warning \| danger`, `lit` |
