import { AppShell } from "@thewrong/ui/app-shell";
import { SideNav } from "@thewrong/ui/side-nav";
import { Text } from "@thewrong/ui/text";
import { Home, Inbox } from "lucide-react";

const SECTIONS = [{ items: [{ value: "home", label: "홈", icon: <Home /> }, { value: "orders", label: "주문", icon: <Inbox /> }] }];

/** 머리글과 옆 메뉴 */
export default function Example() {
  return (
    <AppShell header={<Text weight="semibold">내 작업실</Text>} sidebar={<SideNav aria-label="메뉴" sections={SECTIONS} value="home" />}>
      <Text>본문</Text>
    </AppShell>
  );
}
