import { BottomSheet } from "@thewrong/ui/bottom-sheet";
import { Button } from "@thewrong/ui/button";
import { Radio } from "@thewrong/ui/radio";
import { useState } from "react";

const ORDERS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "price", label: "Lowest price" },
];

/** Options from the bottom */
export default function Example() {
  const [isOpen, setIsOpen] = useState(false);
  const [order, setOrder] = useState("newest");
  return (
    <>
      <Button size="small" variant="tertiary" onClick={() => setIsOpen(true)}>Open</Button>
      <BottomSheet open={isOpen} onOpenChange={setIsOpen} title="Sort by" padding="medium">
        <Radio.Group aria-label="Sort by">
          {ORDERS.map(({ value, label }) => (
            <Radio.Item key={value} name="order" value={value} checked={order === value} onChange={() => setOrder(value)}>{label}</Radio.Item>
          ))}
        </Radio.Group>
      </BottomSheet>
    </>
  );
}
