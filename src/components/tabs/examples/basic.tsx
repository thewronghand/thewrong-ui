import { Tabs } from "@thewrong/ui/tabs";

/** Switch content */
export default function Example() {
  return (
    <Tabs
      aria-label="Notifications"
      items={[
        { value: "all", label: "All", content: "12 notifications" },
        { value: "mail", label: "Email", content: "3 notifications" },
      ]}
    />
  );
}
