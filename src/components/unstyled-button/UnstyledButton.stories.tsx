import type { Meta, StoryObj } from "@storybook/react";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { FileAudio } from "lucide-react";

import { UnstyledButton } from "./UnstyledButton";
import BasicExample from "./examples/basic";

const meta = {
  title: "Components/UnstyledButton",
  component: UnstyledButton,
  tags: ["autodocs"],
  args: { children: "모양 없는 버튼" },
  argTypes: {
    focusRing: { control: "radio", options: ["outside", "inset"] },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof UnstyledButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = {
  parameters: {
    docs: { description: { story: "비활성 커서만 바뀐다. 흐린 색 같은 모양은 호출부가 `disabled:` 클래스로 준다." } },
  },
  args: { disabled: true, className: "disabled:text-fg-disabled" },
};

export const TimelineBlocks: Story = {
  name: "타임라인 블록과 늘이기 손잡이",
  parameters: {
    docs: {
      description: {
        story:
          "`className`으로 배치·크기·커서를 정하고 포인터 처리기를 그대로 넘긴다. 블록을 끌면 움직이고 양 끝 손잡이를 끌면 길이가 바뀐다(방향키도 된다). " +
          "블록은 가장자리에 손잡이가 겹쳐 안쪽 링이 가려지므로 바깥 링을 쓴다(트랙 안 여백이 4px이라 잘리지 않는다). " +
          "손잡이는 블록 글자를 덮지 않게 `focusRing=\"inset\"`을 쓴다.",
      },
    },
  },
  render: () => {
    const [blocks, setBlocks] = useState([
      { id: 1, text: "첫 소절", start: 16, end: 176 },
      { id: 2, text: "길어서 말줄임되는 둘째 소절", start: 192, end: 320 },
    ]);
    const [selected, setSelected] = useState(1);
    const drag = useRef<{ x: number; start: number; end: number } | null>(null);
    type Edge = "move" | "start" | "end";
    const change = (id: number, edge: Edge, from: { start: number; end: number }, delta: number) =>
      setBlocks((old) => old.map((block) => block.id !== id ? block : {
        ...block,
        ...(edge === "move"
          ? { start: from.start + delta, end: from.end + delta }
          : edge === "start"
            ? { start: Math.min(from.start + delta, from.end - 24) }
            : { end: Math.max(from.end + delta, from.start + 24) }),
      }));
    const handlers = (block: (typeof blocks)[number], edge: Edge) => ({
      onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { x: event.clientX, start: block.start, end: block.end };
        setSelected(block.id);
      },
      onPointerMove: (event: PointerEvent<HTMLButtonElement>) => {
        if (drag.current) change(block.id, edge, drag.current, event.clientX - drag.current.x);
      },
      onPointerUp: () => { drag.current = null; },
      onPointerCancel: () => { drag.current = null; },
      onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        change(block.id, edge, block, event.key === "ArrowLeft" ? -8 : 8);
      },
    });
    return (
      <div className="relative h-12 w-96 max-w-full overflow-hidden rounded-control-small bg-bg-subtle">
        {blocks.map((block) => (
          <div key={block.id} className="absolute inset-y-1" style={{ left: block.start, width: block.end - block.start }}>
            <UnstyledButton
              aria-pressed={selected === block.id}
              className="h-full w-full touch-none cursor-grab truncate rounded-control-mini bg-bg-surface px-3 text-left text-sm text-fg-default hover:bg-bg-muted aria-pressed:bg-primary-subtle aria-pressed:text-primary-fg"
              {...handlers(block, "move")}
            >
              {block.id}. {block.text}
            </UnstyledButton>
            {(["start", "end"] as const).map((edge) => (
              <UnstyledButton
                key={edge}
                focusRing="inset"
                aria-label={`${block.id}번째 블록 ${edge === "start" ? "시작" : "끝"} 늘이기`}
                className={`absolute inset-y-0 w-2 touch-none cursor-ew-resize bg-primary-border ${edge === "start" ? "left-0 rounded-l-control-mini" : "right-0 rounded-r-control-mini"}`}
                {...handlers(block, edge)}
              />
            ))}
          </div>
        ))}
      </div>
    );
  },
};

export const ListRow: Story = {
  name: "목록 행",
  parameters: {
    docs: { description: { story: "행 전체가 버튼이다. 목록이 `overflow-hidden`이므로 안쪽 링을 쓰고 글자는 `text-left`로 맞춘다." } },
  },
  render: () => (
    <ul className="w-96 max-w-full overflow-hidden rounded-surface border border-border-subtle bg-bg-surface text-fg-default">
      {[
        { name: "여름밤.booth", detail: "오늘 수정", missing: false },
        { name: "겨울 노래.booth", detail: "어제 수정", missing: false },
        { name: "옮긴 파일.booth", detail: "파일을 찾을 수 없음", missing: true },
      ].map((item) => (
        <li key={item.name} className="border-b border-border-faint last:border-b-0">
          <UnstyledButton
            focusRing="inset"
            disabled={item.missing}
            className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm enabled:hover:bg-bg-subtle disabled:text-fg-disabled"
          >
            <FileAudio aria-hidden="true" className="size-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate">{item.name}</span>
            <span className="text-xs">{item.detail}</span>
          </UnstyledButton>
        </li>
      ))}
    </ul>
  ),
};

export const InlineToggle: Story = {
  name: "글자 속 토글",
  parameters: {
    docs: { description: { story: "루비(`rt`)처럼 글자 흐름 안에 넣어도 부모의 작은 글자 크기와 색을 그대로 쓴다." } },
  },
  render: () => {
    const [count, setCount] = useState(2);
    return (
      <p className="text-2xl text-fg-default">
        <ruby>
          夜空
          <rt className="text-sm text-fg-muted">
            {[..."よぞら"].map((char, index) => (
              <UnstyledButton
                key={index}
                aria-label={`루비 경계 ${index + 1} ${char}`}
                aria-pressed={index < count}
                className="rounded-control-mini px-0.5 hover:bg-bg-subtle aria-pressed:text-primary-fg aria-pressed:underline"
                onClick={() => setCount(index + 1 === count ? index : index + 1)}
              >
                {char}
              </UnstyledButton>
            ))}
          </rt>
        </ruby>
        の星
      </p>
    );
  },
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
