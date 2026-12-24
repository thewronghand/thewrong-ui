import { Button } from "@thewrong/ui/button";
import { Input } from "@thewrong/ui/input";
import { LoadingOverlay } from "@thewrong/ui/loading-overlay";
import { Stack } from "@thewrong/ui/stack";
import { useEffect, useState } from "react";

const EMPTY = { name: "", street: "" };
const ADDRESS = { name: "Jamie Park", street: "12 Harbor Lane" };

/**
 * Form being filled in
 *
 * The empty form stays in place, so nothing moves when the values arrive.
 */
export default function Example() {
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    if (!isLoading) return;
    const timer = setTimeout(() => setIsLoading(false), 2500);
    return () => clearTimeout(timer);
  }, [isLoading]);
  const address = isLoading ? EMPTY : ADDRESS;
  return (
    <Stack gap="medium">
      <LoadingOverlay loading={isLoading} message="Loading address">
        <Stack gap="medium">
          <Input variant="box" label="Name" labelOption="sustain" value={address.name} readOnly />
          <Input variant="box" label="Street" labelOption="sustain" value={address.street} readOnly />
        </Stack>
      </LoadingOverlay>
      <Button size="small" variant="tertiary" disabled={isLoading} onClick={() => setIsLoading(true)}>Reload</Button>
    </Stack>
  );
}
