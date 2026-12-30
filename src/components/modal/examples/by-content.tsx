import { Button } from "@thewrong/ui/button";
import { DescriptionList } from "@thewrong/ui/description-list";
import { Grid } from "@thewrong/ui/grid";
import { Input } from "@thewrong/ui/input";
import { StandardModal, type ModalSize } from "@thewrong/ui/modal";
import { Stack } from "@thewrong/ui/stack";
import { MiniTable, type TableColumn } from "@thewrong/ui/table";
import { Textarea } from "@thewrong/ui/textarea";
import { useState, type ReactNode } from "react";

interface Item {
  name: string;
  count: number;
  price: string;
}
const ITEMS: Item[] = [
  { name: "Canvas bag", count: 2, price: "$36.00" },
  { name: "Enamel mug", count: 1, price: "$12.00" },
];
const COLUMNS: TableColumn<Item>[] = [
  { key: "name", header: "Item", accessor: (row) => row.name },
  { key: "count", header: "Qty", accessor: (row) => row.count, align: "right" },
  { key: "price", header: "Price", accessor: (row) => row.price, align: "right" },
];

// A value that needs the whole row.
const WIDE = { gridColumn: "1 / -1" };

const DIALOGS: Record<ModalSize, { title: string; action: string; body: ReactNode }> = {
  small: {
    title: "Rename board",
    action: "Rename",
    body: <Input label="Name" labelOption="sustain" placeholder="Spring launch" />,
  },
  medium: {
    title: "New address",
    action: "Add address",
    body: (
      <Stack>
        <Input label="Recipient" labelOption="sustain" />
        <Input label="Phone" labelOption="sustain" />
        <Input label="Address" labelOption="sustain" />
        <Input label="Delivery note" labelOption="sustain" />
      </Stack>
    ),
  },
  large: {
    title: "New product",
    action: "Create product",
    body: (
      <Grid minItemWidth={240}>
        <div style={WIDE}><Input label="Name" labelOption="sustain" /></div>
        <Input label="Price" labelOption="sustain" />
        <Input label="Stock" labelOption="sustain" />
        <Input label="Brand" labelOption="sustain" />
        <Input label="SKU" labelOption="sustain" />
        <Input label="Weight" labelOption="sustain" />
        <Input label="Package" labelOption="sustain" />
        <div style={WIDE}><Textarea label="Description" /></div>
      </Grid>
    ),
  },
  xlarge: {
    title: "Order A-1222",
    action: "Approve",
    body: (
      <Grid minItemWidth={320} gap="large">
        <DescriptionList
          labelWidth={90}
          isDivided
          items={[
            { label: "Customer", value: "Maya Chen" },
            { label: "Payment", value: "$48.00" },
            { label: "Ship to", value: "12 Harbor St, Portland" },
          ]}
        />
        <MiniTable data={ITEMS} columns={COLUMNS} />
      </Grid>
    ),
  },
};
const SIZES = Object.keys(DIALOGS) as ModalSize[];

/**
 * Size by content
 *
 * One question or field fits small, a single column of fields fits medium, two columns fit large, and two panes side by side fit xlarge.
 */
export default function Example() {
  const [isOpen, setIsOpen] = useState(false);
  const [size, setSize] = useState<ModalSize>("small");
  const { title, action, body } = DIALOGS[size];
  const close = () => setIsOpen(false);
  const show = (next: ModalSize) => {
    setSize(next);
    setIsOpen(true);
  };
  return (
    <>
      <Stack direction="row" gap="small" wrap="wrap">
        {SIZES.map((name) => (
          <Button key={name} size="small" variant="tertiary" onClick={() => show(name)}>{name}</Button>
        ))}
      </Stack>
      <StandardModal
        open={isOpen}
        onOpenChange={setIsOpen}
        size={size}
        title={title}
        primaryAction={{ label: action, onClick: close }}
        secondaryAction={{ label: "Cancel", onClick: close }}
      >
        {body}
      </StandardModal>
    </>
  );
}
