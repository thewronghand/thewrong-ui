import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "@/components/button";
import { Alert } from "./Alert";
import BasicExample from "./examples/basic";
import ColorsExample from "./examples/colors";

/** 화면에 계속 남는 안내. 잠깐 보이고 사라지면 Toast를 쓴다. */
const meta: Meta<typeof Alert> = {
  title: "Components/Alert",
  component: Alert,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Alert>;

export const Default: Story = {
  args: { color: "info", title: "점검 예정", children: "12월 24일 새벽 2시부터 30분 동안 이용할 수 없습니다." },
};

export const 색: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Alert color="neutral">읽기 전용으로 보고 있습니다.</Alert>
      <Alert color="info" title="새 버전이 있습니다">새로고침하면 적용됩니다.</Alert>
      <Alert color="success" title="연결했습니다" onClose={() => {}} />
      <Alert color="warning" title="저장 공간이 부족합니다" actions={<Button size="mini" variant="tertiary" appearance="outlined">정리하기</Button>}>
        남은 공간이 5%입니다.
      </Alert>
      <Alert color="error" title="결제하지 못했습니다" onClose={() => {}}>카드 유효 기간을 확인하세요.</Alert>
    </div>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
export const 예제_colors: StoryObj = { parameters: { layout: "padded" }, render: () => <ColorsExample /> };
