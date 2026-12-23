import { Button } from "@thewrong/ui/button";
import { ButtonGroup } from "@thewrong/ui/button-group";

/** Joined buttons */
export default function Example() {
  return (
    <ButtonGroup aria-label="View">
      <Button size="small" appearance="outlined">Day</Button>
      <Button size="small" appearance="outlined">Week</Button>
      <Button size="small" appearance="outlined">Month</Button>
    </ButtonGroup>
  );
}
