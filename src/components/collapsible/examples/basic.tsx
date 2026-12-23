import { Button } from "@thewrong/ui/button";
import { Collapsible } from "@thewrong/ui/collapsible";
import { Stack } from "@thewrong/ui/stack";
import { Text } from "@thewrong/ui/text";
import { useState } from "react";

/** Show and hide */
export default function Example() {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <Stack gap="small">
      <Button size="mini" variant="tertiary" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>{isOpen ? "Hide" : "Show"}</Button>
      <Collapsible open={isOpen}><Text size="small">Now you see it</Text></Collapsible>
    </Stack>
  );
}
