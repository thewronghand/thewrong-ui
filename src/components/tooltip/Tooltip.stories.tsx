import type { Meta, StoryObj } from "@storybook/react";
import { Tooltip } from "./Tooltip";
import { Button } from "@/components/button";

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
    multiline: { control: "boolean" },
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
          "`multiline`을 켜면 최대 폭 20rem 안에서 줄바꿈하고, `content`에 불릿 목록 같은 ReactNode를 넣을 수 있다. 문자열의 `\\n`도 줄바꿈된다.",
          "",
          "**제약** — 툴팁은 포인터를 받지 않는 설명 전용이다. 안에 버튼·링크를 넣지 않는다. 내용 텍스트는 children을 감싼 span의 설명(aria-describedby)으로 연결되며, 포커스를 받는 children(버튼)에서 낭독된다는 보장은 없다 — 꼭 읽혀야 하는 정보는 화면 텍스트에 둔다.",
          "**권장** — 서너 줄 이하의 보충 설명. **대안** — 클릭·선택이 필요하거나 긴 내용이면 `Popover`.",
          "**기본(multiline 없음)** — 기존처럼 한 줄(`whitespace-nowrap`).",
        ].join("\n"),
      },
    },
  },
  args: { content: "", children: null },
  render: () => (
    <div className="flex gap-6">
      <Tooltip
        multiline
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
      <Tooltip multiline content={"첫째 줄 설명\n둘째 줄 설명"}>
        <Button variant="secondary">줄바꿈 문자열</Button>
      </Tooltip>
    </div>
  ),
};
