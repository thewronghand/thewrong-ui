import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

import { TableCheckbox } from "./TableCheckbox";

/** 표의 행 선택에 쓰는 체크박스. `PaginatedTable`에서 `enableRowSelection`을 켜면 알아서 붙는다. */
const meta: Meta<typeof TableCheckbox> = {
  title: "Components/TableCheckbox",
  component: TableCheckbox,
  tags: ["autodocs"],
  args: { checked: true, ariaLabel: "행 선택" },
};

export default meta;
type Story = StoryObj<typeof TableCheckbox>;

export const Default: Story = {
  render: function Render(args) {
    const [checked, setChecked] = useState(args.checked);
    return <TableCheckbox {...args} checked={checked} onCheckedChange={setChecked} />;
  },
};

export const 상태: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <TableCheckbox checked={false} ariaLabel="선택 안 함" />
      <TableCheckbox checked ariaLabel="선택함" />
      <TableCheckbox checked={false} indeterminate ariaLabel="일부 선택" />
      <TableCheckbox checked disabled ariaLabel="선택함, 비활성" />
    </div>
  ),
};
