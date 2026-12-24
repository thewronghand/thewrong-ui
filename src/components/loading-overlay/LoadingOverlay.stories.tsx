import type { Meta, StoryObj } from "@storybook/react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { Input } from "@/components/input";
import { ResponsiveOverlay } from "@/components/responsive-overlay";
import { Textarea } from "@/components/textarea";
import { LoadingOverlay } from "./LoadingOverlay";
import BasicExample from "./examples/basic";

/** 내용을 그대로 둔 채 그 위를 덮는 로딩 표시. 대화상자에서는 감싸지 않고 `loading`을 준다. */
const meta = {
  title: "Components/LoadingOverlay",
  component: LoadingOverlay,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  args: { loading: true, children: null },
} satisfies Meta<typeof LoadingOverlay>;

export default meta;
type Story = StoryObj<typeof meta>;

const story = (text: string) => ({ docs: { description: { story: text } } });

const fields = (value: string) => (
  <div className="flex w-72 flex-col gap-4">
    <Input variant="box" label="이름" labelOption="sustain" value={value && "김하늘"} readOnly />
    <Input variant="box" label="연락처" labelOption="sustain" value={value && "010-1234-5678"} readOnly />
  </div>
);

export const 기본: Story = {
  render: ({ loading, message }) => <LoadingOverlay loading={loading} message={message}>{fields("")}</LoadingOverlay>,
};

export const 문구_없이: Story = {
  parameters: story('`message=""`이면 스피너만 보인다. 스크린리더는 "불러오는 중"으로 읽는다.'),
  render: () => <LoadingOverlay loading message="">{fields("")}</LoadingOverlay>,
};

export const 둥근_카드: Story = {
  parameters: story("덮개의 모서리는 감싸는 상자의 둥글기를 따른다."),
  render: () => (
    <LoadingOverlay loading className="rounded-surface">
      <Card>{fields("")}</Card>
    </LoadingOverlay>
  ),
};

export const 긴_내용: Story = {
  parameters: story("내용이 화면보다 길어도 스피너는 보이는 곳에 머문다."),
  render: () => (
    <LoadingOverlay loading>
      <div className="flex flex-col gap-4">{Array.from({ length: 12 }, (_, index) => <div key={index}>{fields("")}</div>)}</div>
    </LoadingOverlay>
  ),
};

export const 대화상자: Story = {
  parameters: story("2초 뒤에 값이 온다. 기다리는 동안에도 닫기와 취소는 누를 수 있고, 끝나면 `initialFocus`로 포커스가 간다. 640px보다 좁으면 바텀시트에서 같은 모양이다."),
  render: () => {
    const [open, setOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const memo = useRef<HTMLTextAreaElement>(null);
    useEffect(() => {
      if (!open) return;
      setIsLoading(true);
      const timer = setTimeout(() => setIsLoading(false), 2000);
      return () => clearTimeout(timer);
    }, [open]);
    const close = () => setOpen(false);
    return (
      <>
        <Button onClick={() => { setIsLoading(true); setOpen(true); }}>고객 정보 열기</Button>
        <ResponsiveOverlay
          variant="standard-modal"
          open={open}
          onOpenChange={setOpen}
          title="고객 정보 수정"
          widthPx={400}
          loading={isLoading}
          initialFocus={memo}
          primaryAction={{ label: "저장", onClick: close }}
          secondaryAction={{ label: "취소", onClick: close }}
        >
          <div className="flex flex-col gap-4">
            {fields(isLoading ? "" : "값")}
            <Textarea ref={memo} label="메모" />
          </div>
        </ResponsiveOverlay>
      </>
    );
  },
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
