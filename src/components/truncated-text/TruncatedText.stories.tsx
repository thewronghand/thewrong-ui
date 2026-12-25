import type { Meta, StoryObj } from "@storybook/react";
import { TruncatedText } from "./TruncatedText";
import BasicExample from "./examples/basic";

/** 자리가 모자라면 말줄임하고, 잘렸을 때만 툴팁으로 전체를 보이는 글자. */
const meta: Meta<typeof TruncatedText> = {
  title: "Components/TruncatedText",
  component: TruncatedText,
  tags: ["autodocs"],
  decorators: [(Story) => <div className="w-56 text-sm"><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof TruncatedText>;

const LONG = "강변 공연장 둘째 날 앙코르까지 모두 담은 실황 녹음 최종본 진짜 최종.wav";

export const Default: Story = { args: { children: LONG } };
export const 잘리지않음: Story = { args: { children: "데모.wav" } };
export const 두줄: Story = { args: { children: LONG, maxLines: 2 } };
export const 키보드로도: Story = { args: { children: LONG, tabIndex: 0 } };

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
