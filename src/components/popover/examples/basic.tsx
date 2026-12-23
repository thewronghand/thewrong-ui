import { Button } from "@thewrong/ui/button";
import { Popover } from "@thewrong/ui/popover";
import { Stack } from "@thewrong/ui/stack";
import { Switch } from "@thewrong/ui/switch";

/** Quick settings */
export default function Example() {
  return (
    <Popover
      trigger={<Button size="small" variant="tertiary">View options</Button>}
      content={
        <Stack gap="small" style={{ padding: 16 }}>
          <Switch size="small" defaultChecked label="Show completed" />
          <Switch size="small" label="Compact" />
        </Stack>
      }
    />
  );
}
