<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Grid

같은 폭의 칸으로 나누기.

```tsx
import { Grid } from "@thewrong/ui/grid";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 카드처럼 개수가 바뀌는 목록은 `minItemWidth`로 두면 폭에 맞춰 열이 정해진다.
- 열 개수를 화면 폭마다 정하려면 `columns={{ base: 1, sm: 2, lg: 3 }}`로 쓴다. `minItemWidth`와 함께 쓰지 않는다.

## Grid

같은 폭의 칸으로 나누는 격자. 카드 목록이나 지표 묶음에 쓴다.

```tsx
<Grid columns={{ base: 1, sm: 2, lg: 4 }}>{stats.map((stat) => <Card key={stat.id}>…</Card>)}</Grid>
<Grid minItemWidth={220}>{products}</Grid>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `columns` | `2 \| 3 \| 4 \| 5 \| 6 \| 1 \| Partial<Record<Breakpoint, GridColumnCount>>` | `1` | 열 수. 객체로 주면 폭마다 바꾼다(base부터, sm 640px, md 768px, lg 1024px 이상). `minItemWidth`를 주면 무시한다. |
| `minItemWidth` | `number` |  | 항목의 최소 폭(px). 들어가는 만큼 열을 자동으로 채운다. |
| `gap` | `"none" \| "xsmall" \| "small" \| "medium" \| "large" \| "xlarge"` | `"medium"` |  |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `grid` | `gap:none \| xsmall \| small \| medium \| large \| xlarge` |

## 타입

### GridColumnCount

```ts
type GridColumnCount = 2 | 3 | 4 | 5 | 6 | 1
```
