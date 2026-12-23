import { CheckboxGroup } from "@thewrong/ui/checkbox-group";

/** Notifications to receive */
export default function Example() {
  return (
    <CheckboxGroup
      label="Notifications"
      defaultValue={["order"]}
      options={[
        { value: "order", label: "New orders" },
        { value: "stock", label: "Low stock" },
        { value: "review", label: "New reviews" },
      ]}
    />
  );
}
