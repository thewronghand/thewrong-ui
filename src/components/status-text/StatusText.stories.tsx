import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "@/components/button";
import { StatusText, type StatusTextProps } from "./StatusText";
import BasicExample from "./examples/basic";

/** 방금 한 일의 결과나 진행을 알리는 한 줄. */
const meta: Meta<typeof StatusText> = {
  title: "Components/StatusText",
  component: StatusText,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof StatusText>;

export const Default: Story = { args: { color: "success", children: "저장됨" } };

export const 전체: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      <StatusText>변경한 것이 없습니다.</StatusText>
      <StatusText loading>저장하는 중…</StatusText>
      <StatusText color="success">저장됨</StatusText>
      <StatusText color="info">다른 창에서 편집하고 있습니다.</StatusText>
      <StatusText color="warning">인터넷에 연결되지 않아 이 기기에만 저장합니다.</StatusText>
      <StatusText color="error">연결이 끊겼습니다.</StatusText>
      <StatusText size="mini" color="success">저장됨</StatusText>
    </div>
  ),
};

/** 같은 자리에서 진행과 결과가 바뀐다. */
export const 바뀌는상태: Story = {
  render: function Render() {
    const steps: StatusTextProps[] = [{}, { loading: true, children: "저장하는 중…" }, { color: "success", children: "저장됨" }, { color: "error", children: "저장하지 못했습니다." }];
    const [step, setStep] = useState(0);
    return (
      <div className="flex items-center gap-3">
        <Button size="small" onClick={() => setStep((step + 1) % steps.length)}>다음</Button>
        <StatusText {...steps[step]} />
      </div>
    );
  },
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
