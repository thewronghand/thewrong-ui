import { Button } from "@thewrong/ui/button";
import { Input } from "@thewrong/ui/input";
import { ResponsiveOverlay } from "@thewrong/ui/responsive-overlay";
import { useState } from "react";

/**
 * Dialog on desktop, sheet on mobile
 *
 * Below 640px the same content slides up from the bottom.
 */
export default function Example() {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);
  return (
    <>
      <Button size="small" variant="tertiary" onClick={() => setIsOpen(true)}>Open</Button>
      <ResponsiveOverlay
        variant="standard-modal"
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Edit role"
        primaryAction={{ label: "Save", onClick: close }}
        secondaryAction={{ label: "Cancel", onClick: close }}
      >
        <Input label="Name" labelOption="sustain" placeholder="Courier manager" />
      </ResponsiveOverlay>
    </>
  );
}
