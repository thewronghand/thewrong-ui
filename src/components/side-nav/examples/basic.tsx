import { Icon } from "@thewrong/ui/icon";
import { SideNav } from "@thewrong/ui/side-nav";

/** App menu */
export default function Example() {
  return (
    <SideNav
      aria-label="App menu"
      value="orders"
      sections={[
        {
          items: [
            { value: "home", label: "Home", icon: <Icon name="house" /> },
            { value: "orders", label: "Orders", icon: <Icon name="inbox" /> },
            { value: "goods", label: "Products", icon: <Icon name="package" /> },
          ],
        },
      ]}
    />
  );
}
