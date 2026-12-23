import { Button } from "@thewrong/ui/button";
import { Lightbox } from "@thewrong/ui/lightbox";
import { useState } from "react";

const draw = (color: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600"><rect width="900" height="600" fill="${color}"/></svg>`)}`;
const PHOTOS = [
  { src: draw("#0f766e"), alt: "Green background", caption: "First photo" },
  { src: draw("#b45309"), alt: "Brown background", caption: "Second photo" },
];

/** View photos full size */
export default function Example() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button size="small" variant="tertiary" onClick={() => setIsOpen(true)}>View photos</Button>
      <Lightbox images={PHOTOS} open={isOpen} onOpenChange={setIsOpen} />
    </>
  );
}
