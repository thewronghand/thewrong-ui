import { Icon } from "@thewrong/ui/icon";
import { Stack } from "@thewrong/ui/stack";

/** Icons that follow the theme */
export default function Example() {
  return (
    <Stack direction="row" gap="small">
      <Icon name="play" />
      <Icon name="search" />
      <Icon name="calendar" />
      <Icon name="settings" />
    </Stack>
  );
}
