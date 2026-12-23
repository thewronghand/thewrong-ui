import { AppShell } from "@thewrong/ui/app-shell";
import { SideNav } from "@thewrong/ui/side-nav";
import { Text } from "@thewrong/ui/text";
import { Home, Inbox } from "lucide-react";

const SECTIONS = [{ items: [{ value: "home", label: "Home", icon: <Home /> }, { value: "orders", label: "Orders", icon: <Inbox /> }] }];

/** Header and side menu */
export default function Example() {
  return (
    <AppShell header={<Text weight="semibold">My workspace</Text>} sidebar={<SideNav aria-label="Menu" sections={SECTIONS} value="home" />}>
      <Text>Content</Text>
    </AppShell>
  );
}
