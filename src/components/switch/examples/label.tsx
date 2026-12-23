import { Stack } from "@thewrong/ui/stack";
import { Switch } from "@thewrong/ui/switch";
import { useState } from "react";

/**
 * Label and value
 *
 * With `label`, clicking the text works too.
 */
export default function Example() {
  const [isOn, setIsOn] = useState(true);
  return (
    <Stack gap="small">
      <Switch checked={isOn} onCheckedChange={setIsOn} label={isOn ? "Notifications on" : "Notifications off"} />
      <Switch size="small" label="Small switch" />
      <Switch disabled label="Locked" />
    </Stack>
  );
}
