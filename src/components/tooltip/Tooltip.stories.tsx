import type { Meta, StoryObj } from "@storybook/react";
import { Tooltip } from "./Tooltip";
import { Button } from "@/components/button";
import BasicExample from "./examples/basic";
import DisabledReasonExample from "./examples/disabled-reason";

const meta = {
  title: "Components/Tooltip",
  component: Tooltip,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    position: {
      control: "select",
      options: ["top", "bottom", "left", "right"],
    },
    content: { control: "text" },
  },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    content: "floating-ui 기반 툴팁이에요",
    position: "top",
    children: <Button>마우스를 올려보세요</Button>,
  },
};

export const Positions: Story = {
  args: { content: "", children: null },
  render: () => (
    <div className="flex gap-6">
      {(["top", "bottom", "left", "right"] as const).map((p) => (
        <Tooltip key={p} content={`position: ${p}`} position={p}>
          <Button variant="secondary">{p}</Button>
        </Tooltip>
      ))}
    </div>
  ),
};

export const 여러_줄: Story = {
  name: "여러 줄(불릿 목록)",
  parameters: {
    docs: {
      description: {
        story: [
          "`content`에 불릿 목록 같은 ReactNode를 넘기면 최대 폭 20rem(`max-w-xs`) 안에서 여러 줄로 그린다. 별도 prop 없이 내용의 타입으로 정한다.",
          "",
          "**문자열** — 기존처럼 한 줄(`whitespace-nowrap`). 문자열 안 `\\n`은 줄바꿈하지 않으므로 여러 줄이 필요하면 ReactNode로 넘긴다.",
          "**빈 내용** — 공백뿐인 문자열·`null`·`false` 등이면 열리지 않고 트리거에 aria 연결도 붙지 않는다(조건부 툴팁을 감싸는 코드가 필요 없다).",
          "**제약** — 툴팁은 포인터를 받지 않는 설명 전용이다. 안에 버튼·링크를 넣지 않는다. 열어야 읽히므로 꼭 읽혀야 하는 정보는 화면 텍스트에 둔다.",
          "**권장** — 서너 줄 이하의 보충 설명. **대안** — 클릭·선택이 필요하거나 긴 내용이면 `Popover`.",
        ].join("\n"),
      },
    },
  },
  args: { content: "", children: null },
  render: () => (
    <div className="flex gap-6">
      <Tooltip
        content={
          <ul className="list-disc pl-4">
            <li>보컬 제거 품질이 가장 높다</li>
            <li>약 900MB를 내려받는다</li>
            <li>GPU가 없으면 처리 시간이 길다</li>
          </ul>
        }
      >
        <Button variant="secondary">불릿 목록</Button>
      </Tooltip>
      <Tooltip content="문자열은 길어도 한 줄로 그린다">
        <Button variant="secondary">문자열</Button>
      </Tooltip>
      <Tooltip content="   ">
        <Button variant="secondary">빈 내용(열리지 않음)</Button>
      </Tooltip>
    </div>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
export const 예제_disabled_reason: StoryObj = { parameters: { layout: "padded" }, render: () => <DisabledReasonExample /> };
