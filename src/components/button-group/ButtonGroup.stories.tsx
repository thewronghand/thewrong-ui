import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "@/components/button";
import { ButtonGroup } from "./ButtonGroup";
import BasicExample from "./examples/basic";
import SplitExample from "./examples/split";

/** 관련된 버튼을 묶는다. 기본은 테두리를 이어 붙이고, `isAttached={false}`면 띄운다. */
const meta: Meta<typeof ButtonGroup> = {
  title: "Components/ButtonGroup",
  component: ButtonGroup,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof ButtonGroup>;

export const 띄우기: Story = {
  render: () => (
    <ButtonGroup aria-label="저장" isAttached={false}>
      <Button variant="tertiary" appearance="outlined">취소</Button>
      <Button>저장</Button>
    </ButtonGroup>
  ),
};

export const Default: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-4">
      <ButtonGroup aria-label="기간">
        <Button variant="tertiary" appearance="outlined">일</Button>
        <Button variant="tertiary" appearance="outlined">주</Button>
        <Button variant="tertiary" appearance="outlined">월</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="정렬" orientation="vertical">
        <Button variant="tertiary" appearance="outlined">위로</Button>
        <Button variant="tertiary" appearance="outlined">아래로</Button>
      </ButtonGroup>
    </div>
  ),
};

export const 분할버튼: StoryObj = { render: () => <SplitExample /> };

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
