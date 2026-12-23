import { Button } from "@thewrong/ui/button";
import { CommandPalette } from "@thewrong/ui/command-palette";
import { Icon } from "@thewrong/ui/icon";
import { useState } from "react";

const GROUPS = [
  { label: "Go to", items: [{ value: "home", label: "Home", icon: <Icon name="house" />, onSelect: () => {} }, { value: "settings", label: "Settings", icon: <Icon name="settings" />, onSelect: () => {} }] },
  { label: "Create", items: [{ value: "new", label: "New document", icon: <Icon name="file-plus" />, onSelect: () => {} }] },
];

/** Find a command */
export default function Example() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button size="small" variant="tertiary" onClick={() => setIsOpen(true)}>Find a command</Button>
      <CommandPalette open={isOpen} onOpenChange={setIsOpen} groups={GROUPS} />
    </>
  );
}
