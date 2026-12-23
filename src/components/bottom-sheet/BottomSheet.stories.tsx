import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

import { Button } from "@/components/button";
import { DatePicker } from "@/components/date-picker";
import { ModalActions, ModalSubView } from "@/components/modal";
import { BottomSheet } from "./BottomSheet";
import BasicExample from "./examples/basic";

/** 화면 아래에서 올라오는 시트. 화면 폭에 따라 바뀌는 대화상자는 ResponsiveOverlay다. */
const meta = {
  title: "Components/BottomSheet",
  component: BottomSheet,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  args: { children: null },
} satisfies Meta<typeof BottomSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

const story = (text: string) => ({ docs: { description: { story: text } } });
const mobile = { viewport: { value: "mobile", isRotated: false } };

export const 기본: Story = {
  globals: mobile,
  parameters: story("손잡이를 100px 넘게 끌어내리거나 빠르게 튕기면 닫힌다. 덜 끌고 놓으면 제자리로 돌아간다."),
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>시트 열기</Button>
        <BottomSheet
          open={open}
          onOpenChange={setOpen}
          title="필터"
          padding="medium"
          footer={<ModalActions primaryAction={{ label: "적용", onClick: () => setOpen(false) }} secondaryAction={{ label: "닫기", onClick: () => setOpen(false) }} />}
        >
          <DatePicker value="2026-11-10" onValueChange={() => {}}><Button variant="tertiary">날짜 고르기</Button></DatePicker>
        </BottomSheet>
      </>
    );
  },
};

export const 넓은_화면: Story = {
  parameters: story("넓은 화면에서도 시트로 뜨고 폭은 640px까지만 넓어진다."),
  render: 기본.render,
};

export const 긴_내용과_서브뷰: Story = {
  globals: mobile,
  parameters: story("본문만 스크롤되고 서브뷰는 스크롤 위치와 상관없이 본문을 덮는다."),
  render: () => {
    const [open, setOpen] = useState(false);
    const [subOpen, setSubOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>긴 시트 열기</Button>
        <BottomSheet
          open={open}
          onOpenChange={setOpen}
          title="이용 안내"
          padding="medium"
          subView={<ModalSubView open={subOpen} onOpenChange={setSubOpen} title="자세히">서브뷰 내용</ModalSubView>}
        >
          <div className="flex flex-col gap-3 text-sm text-fg-default">
            {Array.from({ length: 30 }, (_, index) => <p key={index}>{index + 1}. 안내 문장이 이어진다.</p>)}
            <Button onClick={() => setSubOpen(true)}>자세히 보기</Button>
          </div>
        </BottomSheet>
      </>
    );
  },
};

export const 닫기_제한: Story = {
  globals: mobile,
  parameters: story("dismissible=false면 ESC, 백드롭, 끌기로 닫히지 않고 손잡이도 숨는다."),
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>닫기 제한 시트 열기</Button>
        <BottomSheet open={open} onOpenChange={setOpen} dismissible={false} title="약관 동의" padding="medium">
          <Button onClick={() => setOpen(false)}>동의하고 닫기</Button>
        </BottomSheet>
      </>
    );
  },
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
