<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Carousel

옆으로 넘겨 보는 묶음.

```tsx
import { Carousel } from "@thewrong/ui/carousel";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 뒤쪽 슬라이드는 잘 보지 않는다. 꼭 봐야 하는 내용은 `Grid`로 펼친다.
- `autoPlayMs`를 주면 정지 버튼이 함께 나오고, 움직임 감소 설정에서는 넘기지 않는다.
- 화면 밖 슬라이드는 포커스를 받지 않고 스크린리더에도 읽히지 않는다.

## Carousel

옆으로 넘겨 보는 묶음. 손가락·트랙패드로 밀거나 버튼과 점으로 옮긴다.

- 뒤쪽 슬라이드는 잘 보지 않는다. 꼭 봐야 하는 내용은 `Grid`로 펼쳐 둔다.
- 자동으로 넘기면 정지 버튼이 함께 나온다.

```tsx
<Carousel aria-label="추천 상품" slidesPerView={3}>
  {products.map((product) => <Card key={product.id} title={product.name} />)}
</Carousel>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `aria-label` (필수) | `string` |  | 무엇의 모음인지. 예: "추천 상품". |
| `children` (필수) | `ReactNode` |  | 슬라이드 하나가 자식 하나다. |
| `value` | `number` |  | 맨 앞에 보이는 슬라이드의 위치(0부터, 제어). |
| `defaultValue` | `number` | `0` |  |
| `onValueChange` | `(index: number) => void` |  |  |
| `slidesPerView` | `2 \| 3 \| 4 \| 1` | `1` | 한 번에 보일 개수. 모바일은 항상 1개다. |
| `autoPlayMs` | `number` |  | 지정하면 이 간격(ms)으로 넘긴다. 포인터나 포커스가 안에 있으면 멈추고, 움직임 감소 설정에서는 넘기지 않는다. |
| `hasIndicators` | `boolean` | `true` | 아래쪽 점. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `carousel` |  |
| `carousel-slide` |  |
| `carousel-indicator` | `current` |
