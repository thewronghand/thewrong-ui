import { AnimatedHeight } from "@thewrong/ui/animated-height";
import { Button } from "@thewrong/ui/button";
import { Stack } from "@thewrong/ui/stack";
import { Text } from "@thewrong/ui/text";
import { useState } from "react";

/** Follow the number of lines */
export default function Example() {
  const [count, setCount] = useState(1);
  return (
    <Stack gap="small">
      <Button size="mini" variant="tertiary" onClick={() => setCount((count % 3) + 1)}>Change lines</Button>
      <AnimatedHeight>
        {Array.from({ length: count }, (_, index) => <Text key={index} size="small">Line {index + 1}</Text>)}
      </AnimatedHeight>
    </Stack>
  );
}
