import { Button } from "@thewrong/ui/button";
import { ButtonGroup } from "@thewrong/ui/button-group";
import { IconButton } from "@thewrong/ui/icon-button";
import { Menu } from "@thewrong/ui/menu";
import { ChevronDown } from "lucide-react";

/**
 * Split button
 *
 * One click for the usual action, a menu for the rest.
 */
export default function Example() {
  return (
    <ButtonGroup aria-label="Save">
      <Button>Save</Button>
      <Menu
        trigger={<IconButton aria-label="More ways to save" variant="primary" appearance="filled"><ChevronDown /></IconButton>}
        items={[
          { label: "Save as", onSelect: () => {} },
          { label: "Save and close", onSelect: () => {} },
        ]}
      />
    </ButtonGroup>
  );
}
