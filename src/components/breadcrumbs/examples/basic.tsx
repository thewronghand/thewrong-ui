import { Breadcrumbs } from "@thewrong/ui/breadcrumbs";

/** 지금 위치 */
export default function Example() {
  return <Breadcrumbs items={[{ label: "홈", href: "#" }, { label: "상품", href: "#" }, { label: "가방" }]} />;
}
