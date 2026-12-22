import { Card } from "@thewrong/ui/card";
import { Carousel } from "@thewrong/ui/carousel";

/** 넘겨 보는 소식 */
export default function Example() {
  return (
    <Carousel aria-label="소식">
      {["겨울 할인", "새 매장", "휴무 안내"].map((title) => <Card key={title} variant="filled">{title}</Card>)}
    </Carousel>
  );
}
