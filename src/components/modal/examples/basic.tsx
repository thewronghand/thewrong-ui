import { Button } from "@thewrong/ui/button";
import { Grid } from "@thewrong/ui/grid";
import { StandardModal, type ModalSize } from "@thewrong/ui/modal";
import { Radio } from "@thewrong/ui/radio";
import { Stack } from "@thewrong/ui/stack";
import { Textarea } from "@thewrong/ui/textarea";
import { useState } from "react";

const SIZES: ModalSize[] = ["small", "medium", "large", "xlarge"];

/**
 * Form dialog
 *
 * Pick a size inside the dialog to see how wide each one is. In an app, keep one size while the dialog is open.
 */
export default function Example() {
  const [isOpen, setIsOpen] = useState(false);
  const [size, setSize] = useState<ModalSize>("medium");
  const close = () => setIsOpen(false);
  return (
    <>
      <Button size="small" variant="tertiary" onClick={() => setIsOpen(true)}>Open</Button>
      <StandardModal
        open={isOpen}
        onOpenChange={setIsOpen}
        size={size}
        title="Order note"
        primaryAction={{ label: "Save", onClick: close }}
        secondaryAction={{ label: "Cancel", onClick: close }}
      >
        <Stack gap="large">
          <Textarea label="Note" placeholder="Anything the courier should know" />
          <Radio.Group aria-label="Dialog size">
            <Grid columns={2} gap="small">
              {SIZES.map((name) => (
                <Radio.Item key={name} name="dialog-size" value={name} checked={size === name} onChange={() => setSize(name)}>{name}</Radio.Item>
              ))}
            </Grid>
          </Radio.Group>
        </Stack>
      </StandardModal>
    </>
  );
}
