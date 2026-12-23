import { Accordion } from "@thewrong/ui/accordion";

/** FAQ */
export default function Example() {
  return (
    <Accordion
      defaultValue={["ship"]}
      items={[
        { value: "ship", title: "When will it arrive?", content: "Usually within two days." },
        { value: "back", title: "Can I return it?", content: "Yes, within 7 days." },
      ]}
    />
  );
}
