import { SideNav } from "@thewrong/ui/side-nav";
import { Home, Inbox, Package } from "lucide-react";

/** App menu */
export default function Example() {
  return (
    <SideNav
      aria-label="App menu"
      value="orders"
      sections={[
        {
          items: [
            { value: "home", label: "Home", icon: <Home /> },
            { value: "orders", label: "Orders", icon: <Inbox /> },
            { value: "goods", label: "Products", icon: <Package /> },
          ],
        },
      ]}
    />
  );
}
