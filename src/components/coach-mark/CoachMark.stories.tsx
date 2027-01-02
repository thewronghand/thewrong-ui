import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

import { Button } from "@/components/button";
import { Checkbox } from "@/components/checkbox";
import { StandardModal } from "@/components/modal";
import { Progress } from "@/components/progress";
import { Textarea } from "@/components/textarea";
import { CoachMark, type CoachMarkProps } from "./CoachMark";
import BasicExample from "./examples/basic";

/** 화면에 있는 요소를 강조하고 그 옆에 안내를 띄운다. 단계의 순서는 앱이 정한다. */
const meta: Meta<typeof CoachMark> = {
  title: "Components/CoachMark",
  component: CoachMark,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CoachMark>;

function OnButton(props: Partial<CoachMarkProps>) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(true);
  return (
    <div style={{ display: "grid", placeItems: "center", minHeight: 320 }}>
      <Button ref={setTarget} onClick={() => setOpen(true)}>내보내기</Button>
      <CoachMark open={open} onOpenChange={setOpen} target={target} title="파일로 저장" {...props}>만든 것을 파일로 받아요.</CoachMark>
    </div>
  );
}

const inFrame = { docs: { story: { inline: false, iframeHeight: 360 } } };

export const Default: Story = {
  parameters: inFrame,
  render: () => <OnButton step={1} stepCount={3} actions={<Button size="small">다음</Button>} />,
};

/** 제목과 버튼 없이 짧은 글만 띄운다. */
export const 글만: Story = {
  parameters: inFrame,
  render: () => <OnButton title={undefined} placement="right" />,
};

/** 기다리는 단계에는 `Progress`를 그대로 넣는다. 값이 바뀌어도 스크린 리더가 처음부터 다시 읽지 않는다. */
export const 진행률: Story = {
  parameters: inFrame,
  render: () => <OnButton title="파일을 만드는 중"><Progress value={38} aria-label="파일 만들기" /></OnButton>,
};

/** 대상이 커서 바깥에 자리가 없으면 대상 안에 꼬리 없이 뜬다. */
export const 큰대상: Story = {
  parameters: inFrame,
  render: () => {
    const [target, setTarget] = useState<HTMLElement | null>(null);
    return (
      <>
        <div ref={setTarget} className="h-[calc(100vh-48px)]"><Textarea aria-label="본문" placeholder="본문" className="h-full" /></div>
        <CoachMark open onOpenChange={() => {}} target={target} title="본문 붙여넣기">복사해 둔 글을 여기에 붙여 넣으세요.</CoachMark>
      </>
    );
  },
};

/** 모달 안에 그리고, 콜백 ref로 받은 요소를 넘긴다. */
export const 모달안: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => {
    const [open, setOpen] = useState(true);
    const [step, setStep] = useState(1);
    const [format, setFormat] = useState<HTMLElement | null>(null);
    const [memo, setMemo] = useState<HTMLElement | null>(null);
    return (
      <>
        <Button onClick={() => { setOpen(true); setStep(1); }}>모달 열기</Button>
        <StandardModal open={open} onOpenChange={setOpen} title="내보내기" size="medium" primaryAction={{ label: "저장", onClick: () => setOpen(false) }}>
          <div className="grid gap-4">
            <div ref={setFormat} className="flex gap-4"><Checkbox.Line label="그림" defaultChecked /><Checkbox.Line label="글" /></div>
            <div ref={setMemo}><Textarea aria-label="메모" rows={3} placeholder="메모" /></div>
          </div>
          <CoachMark
            open={step > 0}
            onOpenChange={() => setStep(0)}
            target={step === 1 ? format : memo}
            step={step}
            stepCount={2}
            title={step === 1 ? "파일 형식" : "메모"}
            actions={<Button size="small" onClick={() => setStep(step === 1 ? 2 : 0)}>{step === 1 ? "다음" : "끝내기"}</Button>}
          >
            {step === 1 ? "여러 개를 고를 수 있어요." : "받는 사람이 함께 읽어요."}
          </CoachMark>
        </StandardModal>
      </>
    );
  },
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
