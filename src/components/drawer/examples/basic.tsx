import { Button } from "@thewrong/ui/button";
import { DescriptionList } from "@thewrong/ui/description-list";
import { Drawer } from "@thewrong/ui/drawer";
import { useState } from "react";

/** Details from the side */
export default function Example() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button size="small" variant="tertiary" onClick={() => setIsOpen(true)}>Open</Button>
      <Drawer open={isOpen} onOpenChange={setIsOpen} title="Order details" padding="medium">
        <DescriptionList items={[{ label: "Order", value: "A-1222" }, { label: "Payment", value: "$48.00" }]} />
      </Drawer>
    </>
  );
}
