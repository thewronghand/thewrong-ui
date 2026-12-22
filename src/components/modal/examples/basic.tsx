import { Button } from "@thewrong/ui/button";
import { StandardModal } from "@thewrong/ui/modal";
import { Textarea } from "@thewrong/ui/textarea";
import { useState } from "react";

/** 폼 대화상자 */
export default function Example() {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);
  return (
    <>
      <Button size="small" variant="tertiary" onClick={() => setIsOpen(true)}>열기</Button>
      <StandardModal
        open={isOpen}
        onOpenChange={setIsOpen}
        title="주문 메모"
        primaryAction={{ label: "저장", onClick: close }}
        secondaryAction={{ label: "취소", onClick: close }}
      >
        <Textarea label="메모" placeholder="배송할 때 알아야 할 것" />
      </StandardModal>
    </>
  );
}
