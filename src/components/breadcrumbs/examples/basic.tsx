import { Breadcrumbs } from "@thewrong/ui/breadcrumbs";

/** Where you are */
export default function Example() {
  return <Breadcrumbs items={[{ label: "Home", href: "#" }, { label: "Products", href: "#" }, { label: "Bags" }]} />;
}
