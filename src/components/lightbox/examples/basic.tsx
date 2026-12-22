import { Button } from "@thewrong/ui/button";
import { Lightbox } from "@thewrong/ui/lightbox";
import { useState } from "react";

const draw = (color: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600"><rect width="900" height="600" fill="${color}"/></svg>`)}`;
const PHOTOS = [
  { src: draw("#0f766e"), alt: "초록 바탕", caption: "첫 번째 사진" },
  { src: draw("#b45309"), alt: "갈색 바탕", caption: "두 번째 사진" },
];

/** 사진 크게 보기 */
export default function Example() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button size="small" variant="tertiary" onClick={() => setIsOpen(true)}>사진 보기</Button>
      <Lightbox images={PHOTOS} open={isOpen} onOpenChange={setIsOpen} />
    </>
  );
}
