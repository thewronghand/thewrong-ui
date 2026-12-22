import { CheckboxGroup } from "@thewrong/ui/checkbox-group";

/** 받을 알림 */
export default function Example() {
  return (
    <CheckboxGroup
      label="알림"
      defaultValue={["order"]}
      options={[
        { value: "order", label: "새 주문" },
        { value: "stock", label: "재고 부족" },
        { value: "review", label: "새 후기" },
      ]}
    />
  );
}
