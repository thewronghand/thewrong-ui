import { Button } from "@thewrong/ui/button";
import { DescriptionList } from "@thewrong/ui/description-list";
import { Drawer } from "@thewrong/ui/drawer";
import { useState } from "react";

/** 옆에서 나오는 상세 */
export default function Example() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button size="small" variant="tertiary" onClick={() => setIsOpen(true)}>열기</Button>
      <Drawer open={isOpen} onOpenChange={setIsOpen} title="주문 상세">
        <DescriptionList items={[{ label: "주문 번호", value: "A-1222" }, { label: "결제", value: "48,000원" }]} />
      </Drawer>
    </>
  );
}
