import { AppShell } from "@thewrong/ui/app-shell";
import { Icon } from "@thewrong/ui/icon";
import { SideNav } from "@thewrong/ui/side-nav";
import { Text } from "@thewrong/ui/text";

const SECTIONS = [{ items: [{ value: "home", label: "Home", icon: <Icon name="house" /> }, { value: "orders", label: "Orders", icon: <Icon name="inbox" /> }] }];

/** Header and side menu */
export default function Example() {
  return (
    <AppShell header={<Text weight="semibold">My workspace</Text>} sidebar={<SideNav aria-label="Menu" sections={SECTIONS} value="home" />}>
      <Text>Content</Text>
    </AppShell>
  );
}
