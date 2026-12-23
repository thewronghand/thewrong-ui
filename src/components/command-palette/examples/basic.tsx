import { Button } from "@thewrong/ui/button";
import { CommandPalette } from "@thewrong/ui/command-palette";
import { FilePlus, Home, Settings } from "lucide-react";
import { useState } from "react";

const GROUPS = [
  { label: "Go to", items: [{ value: "home", label: "Home", icon: <Home />, onSelect: () => {} }, { value: "settings", label: "Settings", icon: <Settings />, onSelect: () => {} }] },
  { label: "Create", items: [{ value: "new", label: "New document", icon: <FilePlus />, onSelect: () => {} }] },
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
