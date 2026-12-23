import type { Meta, StoryObj } from "@storybook/react";
import { Wallet } from "lucide-react";
import { Card } from "@/components/card";
import { Grid } from "@/components/grid";
import { Stat } from "./Stat";
import BasicExample from "./examples/basic";

/** 숫자 하나를 크게 보인다. 이전 기간과의 차이를 함께 보일 수 있다. */
const meta: Meta<typeof Stat> = {
  title: "Components/Stat",
  component: Stat,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Stat>;

export const Default: Story = {
  args: { label: "이번 달 매출", value: "12,480", unit: "만원", change: "8.2%", trend: "up", description: "지난달보다" },
};

export const 대시보드: Story = {
  render: () => (
    <Grid minItemWidth={200}>
      <Card><Stat label="잔고" value="3,204,000" unit="원" icon={<Wallet />} /></Card>
      <Card><Stat label="신규 가입" value="128" unit="명" change="12%" trend="up" /></Card>
      <Card><Stat label="이탈률" value="2.4" unit="%" change="0.6%p" trend="up" changeColor="error" /></Card>
      <Card><Stat label="평균 응답" value="320" unit="ms" change="변화 없음" trend="flat" /></Card>
    </Grid>
  ),
};

export const 크기: Story = {
  render: () => (
    <div className="flex flex-wrap items-end gap-8">
      {(["small", "medium", "large"] as const).map((size) => <Stat key={size} size={size} label={size} value="1,234" unit="건" />)}
    </div>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
