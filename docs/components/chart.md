<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Chart

막대, 선, 원 차트.

```tsx
import { BarChart, LineChart, PieChart } from "@thewrong/ui/chart";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 항목끼리 견주면 `BarChart`, 시간에 따른 흐름이면 `LineChart`, 전체에서 차지하는 몫이면 `PieChart`를 쓴다. 숫자 하나면 `Stat`이 낫다.
- `aria-label`에 무엇을 나타낸 차트인지 적는다. 화면의 제목은 `Card`나 `Heading`으로 따로 둔다.
- 계열과 조각은 6개까지 색으로 구분한다. 일곱째부터는 회색이므로 작은 것을 "기타"로 묶는다. 묶은 것은 `color: "neutral"`로 둔다.
- 필터로 계열을 뺄 수 있는 화면에서는 `color`를 직접 정한다. 정하지 않으면 남은 계열의 색이 앞으로 당겨진다.
- `success`나 `error` 같은 상태 색은 완료, 실패처럼 뜻이 있는 계열에만 쓴다.
- 이름이 길거나 순위를 보이면 `orientation="horizontal"`을 쓴다. 이 방향에서는 `height`를 비우면 줄 수에 맞춰 높아진다.
- 단위는 `formatValue`로 붙인다. 축의 글자를 더 짧게 쓰려면 `formatTick`을 따로 준다.
- `BarChart`의 축은 늘 0에서 시작한다. `LineChart`는 값에 맞춘 자리에서 시작하므로 0부터 보이려면 `min={0}`이나 `hasArea`를 준다.
- 값이 없는 날은 0이 아니라 `null`로 준다. 선이 그 자리에서 끊긴다.
- 단위가 다른 두 값을 한 차트에 겹치지 않는다. 차트를 둘로 나눈다.

## BarChart

항목마다의 크기를 견주는 막대 차트. 축은 늘 0에서 시작한다.

짚거나 방향키로 옮기면 그 칸의 값을 보인다. 스크린리더에는 같은 값을 표로 읽어 준다.

```tsx
<BarChart
  aria-label="월별 매출"
  data={[{ month: "1월", sales: 120 }, { month: "2월", sales: 180 }]}
  category="month"
  series={[{ key: "sales", label: "매출" }]}
/>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `data` (필수) | `readonly T[]` |  | 한 항목이 가로축의 한 칸이다. |
| `category` (필수) | `keyof T & string` |  | 칸 이름을 읽을 필드. |
| `series` (필수) | `readonly ChartSeries<T>[]` |  | 그릴 값들. 6개까지 색으로 구분하고, 그보다 많으면 나머지를 회색으로 그린다. |
| `aria-label` (필수) | `string` |  | 무엇을 나타낸 차트인지. 스크린리더가 읽는다. |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | `horizontal`은 이름이 길거나 순위를 보일 때 쓴다. |
| `isStacked` | `boolean` | `false` | 계열을 한 막대에 쌓는다. 더한 값에 뜻이 있을 때만 쓴다. |
| `hasValues` | `boolean` | `false` | 막대 끝에 값을 적는다. 쌓은 막대에는 합을 적는다. 나란히 놓은 여러 계열, 자리가 모자란 때, 양수와 음수가 섞여 끝이 둘인 막대에는 적지 않으므로 툴팁에서 읽는다. |
| `max` | `number` |  | 축이 적어도 여기까지 이어진다. 여러 차트의 눈금을 맞출 때 쓴다. |
| `height` | `string \| number` | `세로는 240, 가로는 막대 수에 맞춘 높이` | 범례와 축을 포함한 높이. |
| `formatValue` | `(value: number) => string` | `천 단위 구분` | 툴팁, 막대 위의 값, 스크린리더에 쓰는 글자. |
| `formatTick` | `(value: number) => string` | `formatValue` | 축 눈금의 글자. "12만"처럼 줄여 쓸 때 준다. |
| `emptyMessage` | `ReactNode` |  | 보일 값이 없을 때의 글자. |
| `ref` | `ForwardedRef<HTMLDivElement>` |  |  |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## LineChart

시간에 따라 바뀌는 값을 잇는 선 차트. 빈 값에서는 선을 끊는다.

짚거나 방향키로 옮기면 그 자리의 모든 계열을 함께 보인다. 스크린리더에는 같은 값을 표로 읽어 준다.

```tsx
<LineChart
  aria-label="주간 방문자"
  data={visits}
  category="date"
  series={[{ key: "web", label: "웹" }, { key: "app", label: "앱" }]}
/>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `data` (필수) | `readonly T[]` |  | 한 항목이 가로축의 한 칸이다. |
| `category` (필수) | `keyof T & string` |  | 칸 이름을 읽을 필드. |
| `series` (필수) | `readonly ChartSeries<T>[]` |  | 그릴 값들. 6개까지 색으로 구분하고, 그보다 많으면 나머지를 회색으로 그린다. |
| `aria-label` (필수) | `string` |  | 무엇을 나타낸 차트인지. 스크린리더가 읽는다. |
| `hasArea` | `boolean` | `false` | 선 아래를 옅게 칠하고 축을 0에서 시작한다. |
| `min` | `number` | `값에 맞춘 자리` | 축이 적어도 여기서 시작한다. 0부터 보이려면 0을 준다. |
| `max` | `number` |  | 축이 적어도 여기까지 이어진다. |
| `height` | `string \| number` | `240` | 범례와 축을 포함한 높이. |
| `formatValue` | `(value: number) => string` | `천 단위 구분` | 툴팁, 막대 위의 값, 스크린리더에 쓰는 글자. |
| `formatTick` | `(value: number) => string` | `formatValue` | 축 눈금의 글자. "12만"처럼 줄여 쓸 때 준다. |
| `emptyMessage` | `ReactNode` |  | 보일 값이 없을 때의 글자. |
| `ref` | `ForwardedRef<HTMLDivElement>` |  |  |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## PieChart

전체에서 차지하는 몫을 보이는 원 차트. 값과 비율은 옆의 목록에 늘 적혀 있다.

```tsx
<PieChart aria-label="유입 경로" data={[{ label: "검색", value: 620 }, { label: "직접", value: 240 }]} />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `data` (필수) | `readonly PieChartItem[]` |  | 12시부터 시계 방향으로 놓는다. 6개까지 색으로 구분하므로 작은 것은 "기타"로 묶는다. |
| `aria-label` (필수) | `string` |  | 무엇을 나타낸 차트인지. 스크린리더가 읽는다. |
| `variant` | `"pie" \| "donut"` | `"pie"` | `donut`은 가운데를 비워 `center`를 놓을 수 있다. |
| `center` | `ReactNode` |  | 도넛 가운데의 내용. 합계처럼 짧은 것을 둔다. |
| `diameter` | `number` | `180` | 원의 지름(px). |
| `formatValue` | `(value: number) => string` | `천 단위 구분` |  |
| `emptyMessage` | `ReactNode` |  | 보일 값이 없을 때의 글자. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `chart` | `type:bar \| line \| pie` |
| `chart-marks` | `type:bar \| line \| pie` |
| `chart-legend` |  |
| `chart-swatch` | `color:1 \| 2 \| 3 \| 4 \| 5 \| 6 \| neutral \| success \| warning \| error \| info`, `shape:square \| line` |
| `chart-axis` |  |
| `chart-grid` | `zero` |
| `chart-cursor` | `shape:band \| line` |
| `chart-tooltip` |  |
| `chart-bar` | `color:1 \| 2 \| 3 \| 4 \| 5 \| 6 \| neutral \| success \| warning \| error \| info`, `orientation:horizontal \| vertical` |
| `chart-value` |  |
| `chart-lines` |  |
| `chart-line` | `color:1 \| 2 \| 3 \| 4 \| 5 \| 6 \| neutral \| success \| warning \| error \| info` |
| `chart-area` | `color:1 \| 2 \| 3 \| 4 \| 5 \| 6 \| neutral \| success \| warning \| error \| info` |
| `chart-point` | `color:1 \| 2 \| 3 \| 4 \| 5 \| 6 \| neutral \| success \| warning \| error \| info`, `active` |
| `chart-slice` | `color:1 \| 2 \| 3 \| 4 \| 5 \| 6 \| neutral \| success \| warning \| error \| info`, `active` |
| `chart-center` |  |

## 타입

### PieChartItem

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `label` (필수) | `string` |  |  |
| `value` (필수) | `number` |  | 0보다 작은 값은 0으로 본다. |
| `color` | `2 \| 3 \| 4 \| 5 \| 6 \| 1 \| "neutral" \| "success" \| "warning" \| "error" \| "info"` |  | 정하지 않으면 순서대로 1~6번 색을 쓴다. |

### ChartColor

계열의 색. 숫자는 테마가 정한 차트 색이고, 이름은 상태의 색이다.
상태 색은 실패나 경고처럼 뜻이 있는 계열에만 쓴다.

```ts
type ChartColor = 2 | 3 | 4 | 5 | 6 | 1 | "neutral" | "success" | "warning" | "error" | "info"
```

### ChartSeries

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `key` (필수) | `keyof T & string` |  | 값을 읽을 필드. 숫자가 아니면 빈 값으로 본다. |
| `label` (필수) | `string` |  | 범례, 툴팁, 스크린리더에 쓰는 이름. |
| `color` | `2 \| 3 \| 4 \| 5 \| 6 \| 1 \| "neutral" \| "success" \| "warning" \| "error" \| "info"` |  | 정하지 않으면 순서대로 1~6번 색을 쓴다. 계열을 걸러 내는 화면에서는 직접 정해야 색이 옮겨 다니지 않는다. |
