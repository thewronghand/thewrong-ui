import { DescriptionList } from "@thewrong/ui/description-list";

/** One order */
export default function Example() {
  return (
    <DescriptionList
      labelWidth={70}
      isDivided
      items={[
        { label: "No.", value: "A-1222" },
        { label: "Payment", value: "$48.00" },
        { label: "Note", value: "" },
      ]}
    />
  );
}
