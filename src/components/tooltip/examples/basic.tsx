import { Button } from "@thewrong/ui/button";
import { Tooltip } from "@thewrong/ui/tooltip";

/** Short hint */
export default function Example() {
  return (
    <Tooltip content="Copies the link">
      <Button size="small" variant="tertiary">Hover me</Button>
    </Tooltip>
  );
}
