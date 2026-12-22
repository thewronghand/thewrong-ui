import { SideNav } from "@thewrong/ui/side-nav";
import { Home, Inbox, Package } from "lucide-react";

/** 앱 메뉴 */
export default function Example() {
  return (
    <SideNav
      aria-label="앱 메뉴"
      value="orders"
      sections={[
        {
          items: [
            { value: "home", label: "홈", icon: <Home /> },
            { value: "orders", label: "주문", icon: <Inbox /> },
            { value: "goods", label: "상품", icon: <Package /> },
          ],
        },
      ]}
    />
  );
}
