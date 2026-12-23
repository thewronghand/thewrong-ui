import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { Menu } from "@/components/menu";

import { ThemeScope } from "./ThemeScope";
import BasicExample from "./examples/basic";

/** 화면의 한 부분에만 다른 테마나 모드를 쓴다. */
const meta: Meta<typeof ThemeScope> = {
  title: "Components/ThemeScope",
  component: ThemeScope,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof ThemeScope>;

const noop = () => {};

function Sample({ title }: { title: string }) {
  return (
    <Card title={title} description="안에서 여는 메뉴도 같은 테마를 쓴다." className="max-w-xs">
      <div className="flex gap-2">
        <Button size="small">저장</Button>
        <Menu trigger={<Button size="small" variant="secondary">더 보기</Button>} items={[{ label: "이름 바꾸기", onSelect: noop }, { label: "삭제", isDanger: true, onSelect: noop }]} />
      </div>
    </Card>
  );
}

export const Default: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <Sample title="바깥 테마" />
      <ThemeScope theme="carrot" className="rounded-surface p-4">
        <Sample title="Honey" />
      </ThemeScope>
      <ThemeScope mode="dark" className="rounded-surface p-4">
        <Sample title="다크" />
      </ThemeScope>
    </div>
  ),
};

/** 안쪽 테마가 정하지 않은 값은 바깥 테마가 아니라 기본값을 쓴다. */
export const 테마안의테마: Story = {
  render: () => (
    <ThemeScope theme="carrot" mode="dark" className="flex flex-col gap-4 rounded-surface p-6">
      <Sample title="Honey 다크" />
      <ThemeScope theme="high-contrast" mode="light" className="flex flex-col gap-4 rounded-surface p-6">
        <Sample title="High contrast 라이트" />
        <ThemeScope theme="carrot" className="rounded-surface p-6">
          <Sample title="다시 Honey" />
        </ThemeScope>
      </ThemeScope>
    </ThemeScope>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
