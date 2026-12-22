import { Button } from "@thewrong/ui/button";
import { Collapsible } from "@thewrong/ui/collapsible";
import { Stack } from "@thewrong/ui/stack";
import { Text } from "@thewrong/ui/text";
import { useState } from "react";

/** 접었다 펴기 */
export default function Example() {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <Stack gap="small">
      <Button size="mini" variant="tertiary" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>{isOpen ? "접기" : "펼치기"}</Button>
      <Collapsible open={isOpen}><Text size="small">접었다 펴는 내용</Text></Collapsible>
    </Stack>
  );
}
