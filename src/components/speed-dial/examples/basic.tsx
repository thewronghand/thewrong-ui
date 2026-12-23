import { SpeedDial } from "@thewrong/ui/speed-dial";
import { FileText, Image, Plus } from "lucide-react";

/**
 * Create new
 *
 * Drop `isFixed` to pin it to the corner of the screen.
 */
export default function Example() {
  return (
    <SpeedDial
      isFixed={false}
      aria-label="Create new"
      icon={<Plus />}
      actions={[
        { label: "Document", icon: <FileText />, onSelect: () => {} },
        { label: "Photo", icon: <Image />, onSelect: () => {} },
      ]}
    />
  );
}
