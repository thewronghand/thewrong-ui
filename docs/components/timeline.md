<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Timeline

일어난 일을 시간 순서로 보이기.

```tsx
import { Timeline } from "@thewrong/ui/timeline";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 앞으로 거칠 단계를 보이면 `Stepper`를 쓴다.
- 순서는 넘긴 대로다. 최근 일이 위에 오게 하려면 호출부가 정렬한다.

## Timeline

일어난 일을 시간순으로 잇는 기록. 처리 이력·배송 추적·변경 내역에 쓴다.
사용자가 밟아 나가는 단계는 `Stepper`를 쓴다.

```tsx
<Timeline items={[{ title: "결제 완료", time: "14:02", color: "success" }, { title: "주문 접수", time: "14:00" }]} />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `items` (필수) | `readonly TimelineItem[]` |  | 보일 순서대로 넘긴다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `timeline` |  |
| `timeline-item` |  |
| `timeline-marker` | `color:neutral \| primary \| success \| warning \| error \| info`, `icon` |

## 타입

### TimelineItem

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `title` (필수) | `ReactNode` |  |  |
| `key` | `string` |  | React key. 생략하면 순서를 쓴다. |
| `time` | `ReactNode` |  | 시각 글자. |
| `description` | `ReactNode` |  |  |
| `icon` | `ReactNode` |  | 점 대신 보일 아이콘. |
| `color` | `"neutral" \| "primary" \| "success" \| "warning" \| "error" \| "info"` | `"neutral"` |  |
