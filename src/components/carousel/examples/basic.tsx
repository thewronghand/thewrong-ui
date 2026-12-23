import { Card } from "@thewrong/ui/card";
import { Carousel } from "@thewrong/ui/carousel";

/** News carousel */
export default function Example() {
  return (
    <Carousel aria-label="News">
      {["Winter sale", "New store", "Holiday hours"].map((title) => <Card key={title} variant="filled">{title}</Card>)}
    </Carousel>
  );
}
