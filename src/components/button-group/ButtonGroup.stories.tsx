import type { Meta, StoryObj } from "@storybook/react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/button";
import { IconButton } from "@/components/icon-button";
import { Menu } from "@/components/menu";
import { ButtonGroup } from "./ButtonGroup";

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

/** 주 동작 옆에 나머지 동작을 메뉴로 붙인다. */
export const 분할버튼: Story = {
  render: () => (
    <ButtonGroup aria-label="게시">
      <Button>게시</Button>
      <Menu
        placement="bottom-end"
        trigger={<IconButton aria-label="다른 게시 방법" variant="primary" appearance="filled"><ChevronDown /></IconButton>}
        items={[{ label: "예약 게시" }, { label: "초안으로 저장" }]}
      />
    </ButtonGroup>
  ),
};
