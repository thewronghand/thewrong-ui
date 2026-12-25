import { Button } from "@thewrong/ui/button";
import { Tooltip } from "@thewrong/ui/tooltip";

/**
 * Why a button is disabled
 *
 * Wrap the disabled button. The reason opens on hover, keyboard focus and tap.
 */
export default function Example() {
  return (
    <Tooltip content="Pick a song first">
      <Button size="small" disabled>Export</Button>
    </Tooltip>
  );
}
