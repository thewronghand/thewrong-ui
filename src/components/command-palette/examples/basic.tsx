import { Button } from "@thewrong/ui/button";
import { CommandPalette } from "@thewrong/ui/command-palette";
import { FilePlus, Home, Settings } from "lucide-react";
import { useState } from "react";

const GROUPS = [
  { label: "이동", items: [{ value: "home", label: "홈", icon: <Home />, onSelect: () => {} }, { value: "settings", label: "설정", icon: <Settings />, onSelect: () => {} }] },
  { label: "만들기", items: [{ value: "new", label: "새 문서", icon: <FilePlus />, onSelect: () => {} }] },
];

/** 명령 찾기 */
export default function Example() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button size="small" variant="tertiary" onClick={() => setIsOpen(true)}>명령 찾기</Button>
      <CommandPalette open={isOpen} onOpenChange={setIsOpen} groups={GROUPS} />
    </>
  );
}
