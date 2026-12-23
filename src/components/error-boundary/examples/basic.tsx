import { Button } from "@thewrong/ui/button";
import { ErrorBoundary } from "@thewrong/ui/error-boundary";
import { Stack } from "@thewrong/ui/stack";
import { Text } from "@thewrong/ui/text";
import { useState } from "react";

function Price() {
  const [isBroken, setIsBroken] = useState(false);
  if (isBroken) throw new Error("Could not read the price.");
  return (
    <Stack direction="row" gap="small">
      <Text size="small">$48.00</Text>
      <Button size="mini" variant="tertiary" onClick={() => setIsBroken(true)}>Break it</Button>
    </Stack>
  );
}

/** Replace only what broke */
export default function Example() {
  return (
    <ErrorBoundary
      fallbackRender={({ reset }) => <Button size="mini" variant="danger" onClick={reset}>Reload price</Button>}
    >
      <Price />
    </ErrorBoundary>
  );
}
