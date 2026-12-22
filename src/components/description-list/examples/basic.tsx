import { DescriptionList } from "@thewrong/ui/description-list";

/** 주문 한 건 */
export default function Example() {
  return (
    <DescriptionList
      labelWidth={70}
      isDivided
      items={[
        { label: "번호", value: "A-1222" },
        { label: "결제", value: "48,000원" },
        { label: "메모", value: "" },
      ]}
    />
  );
}
