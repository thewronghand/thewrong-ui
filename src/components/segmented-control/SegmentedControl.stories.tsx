import type { Meta, StoryObj } from "@storybook/react";
import { CalendarDays, List } from "lucide-react";
import { useState } from "react";
import { SegmentedControl } from "./SegmentedControl";
import BasicExample from "./examples/basic";

const meta = {
  title: "Components/SegmentedControl",
  component: SegmentedControl,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "짧은 선택지 2~3개에 적합합니다. aria-label 또는 aria-labelledby로 그룹 이름을 제공하세요.",
      },
    },
  },
  tags: ["autodocs"],
  args: {
    "aria-label": "기간",
    value: "month",
    onValueChange: () => {},
    options: [
      { value: "month", label: "월간" },
      { value: "year", label: "연간" },
    ],
  },
} satisfies Meta<typeof SegmentedControl>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
  render: () => {
    const [value, setValue] = useState("month");
    return (
      <SegmentedControl
        aria-label="기간"
        value={value}
        onValueChange={setValue}
        options={[
          { value: "month", label: "월간" },
          { value: "year", label: "연간" },
        ]}
      />
    );
  },
};
export const WithIcons: Story = {
  render: () => {
    const [value, setValue] = useState("list");
    return (
      <SegmentedControl
        aria-label="보기"
        value={value}
        onValueChange={setValue}
        options={[
          { value: "list", label: "목록", icon: <List /> },
          { value: "calendar", label: "달력", icon: <CalendarDays /> },
          { value: "other", label: "비활성", disabled: true },
        ]}
      />
    );
  },
};
export const Disabled: Story = { args: { disabled: true } };

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
