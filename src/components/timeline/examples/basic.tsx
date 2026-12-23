import { Timeline } from "@thewrong/ui/timeline";

/** Delivery */
export default function Example() {
  return (
    <Timeline
      items={[
        { title: "Shipped", time: "09:20", color: "primary" },
        { title: "Packed", time: "Yesterday", color: "success" },
        { title: "Ordered", time: "Yesterday" },
      ]}
    />
  );
}
