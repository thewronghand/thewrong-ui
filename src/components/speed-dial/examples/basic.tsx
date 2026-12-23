import { Icon } from "@thewrong/ui/icon";
import { SpeedDial } from "@thewrong/ui/speed-dial";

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
      icon={<Icon name="plus" />}
      actions={[
        { label: "Document", icon: <Icon name="file-text" />, onSelect: () => {} },
        { label: "Photo", icon: <Icon name="image" />, onSelect: () => {} },
      ]}
    />
  );
}
