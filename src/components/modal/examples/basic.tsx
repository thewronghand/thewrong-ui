import { Button } from "@thewrong/ui/button";
import { StandardModal } from "@thewrong/ui/modal";
import { Textarea } from "@thewrong/ui/textarea";
import { useState } from "react";

/** Form dialog */
export default function Example() {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);
  return (
    <>
      <Button size="small" variant="tertiary" onClick={() => setIsOpen(true)}>Open</Button>
      <StandardModal
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Order note"
        primaryAction={{ label: "Save", onClick: close }}
        secondaryAction={{ label: "Cancel", onClick: close }}
      >
        <Textarea label="Note" placeholder="Anything the courier should know" />
      </StandardModal>
    </>
  );
}
