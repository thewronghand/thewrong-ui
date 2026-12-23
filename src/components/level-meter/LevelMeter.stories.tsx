import type { Meta, StoryObj } from "@storybook/react";
import { useEffect, useState, type CSSProperties } from "react";
import { LevelMeter } from "./LevelMeter";
import BasicExample from "./examples/basic";

const meta = {
  title: "Components/LevelMeter",
  component: LevelMeter,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "마이크 입력처럼 계속 오르내리는 크기에 씁니다. 끝이 있는 작업은 Progress를 쓰세요. value는 0~100이며 dB 변환은 호출부에서 합니다. 색 구간(80%·95%)은 고정입니다 — 쓰는 곳마다 색의 뜻이 달라지지 않게 하기 위함이며, 구간을 옮기려면 value 변환을 바꾸세요.",
      },
    },
  },
  tags: ["autodocs"],
  args: { value: 60, "aria-label": "입력 크기", className: "w-80" },
} satisfies Meta<typeof LevelMeter>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Levels: Story = {
  render: () => (
    <div className="grid w-80 gap-4">
      <LevelMeter value={0} aria-label="무음" />
      <LevelMeter value={50} aria-label="보통" />
      <LevelMeter value={90} aria-label="큼" />
      <LevelMeter value={100} aria-label="너무 큼" />
    </div>
  ),
};
export const Segments: Story = {
  args: { segments: 12, className: "h-2 w-80" },
};

export const Radius: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "칸 모서리는 --radius-level-meter 토큰을 따릅니다. 테마에서 바꾸면 전체가, style로 이 변수를 넘기면 그 미터만 바뀝니다.",
      },
    },
  },
  render: () => (
    <div className="grid w-80 gap-4">
      <LevelMeter value={70} aria-label="기본 모서리" />
      <LevelMeter
        value={70}
        aria-label="2px 모서리"
        style={{ "--radius-level-meter": "2px" } as CSSProperties}
      />
      <LevelMeter
        value={70}
        aria-label="각진 모서리"
        style={{ "--radius-level-meter": "0px" } as CSSProperties}
      />
    </div>
  ),
};

function MovingMeter() {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let step = 0;
    const timer = setInterval(() => {
      step += 1;
      setValue(50 + 35 * Math.sin(step / 4) + 15 * Math.sin(step * 1.7));
    }, 50);
    return () => clearInterval(timer);
  }, []);
  return (
    <LevelMeter
      value={value}
      aria-label="움직이는 입력 크기"
      className="w-80"
    />
  );
}
export const Moving: Story = { render: () => <MovingMeter /> };

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
