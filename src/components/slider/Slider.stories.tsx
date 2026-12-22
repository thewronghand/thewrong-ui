import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { DecimalInput, Input } from "@/components/input";
import { Slider } from "./Slider";
import { normalizeSliderValue } from "./utils";
import BasicExample from "./examples/basic";

const meta = { title: "Components/Slider", component: Slider, args: { "aria-label": "크기", defaultValue: 45 } } satisfies Meta<typeof Slider>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
export const NormalizedChange: Story = {
  render: () => {
    const [changed, setChanged] = useState<number | null>(null);
    return (
      <div className="grid w-72 gap-3">
        <Slider aria-label="정규화 확인" min={0} max={1} step={0.1} defaultValue={0.2} onValueChange={setChanged} />
        <output aria-label="변경 값">{changed === null ? "변경 전" : String(changed)}</output>
      </div>
    );
  },
};
export const OpacityWithInput: Story = {
  render: () => {
    const [opacity, setOpacity] = useState(70);
    return (
      <div className="grid w-72 gap-3">
        <label htmlFor="opacity-slider">불투명도 {opacity}%</label>
        <Slider id="opacity-slider" min={10} max={100} value={opacity} onValueChange={setOpacity} formatValue={(value) => `${value}%`} />
        <Input variant="box" type="number" min={10} max={100} value={opacity} aria-label="불투명도 숫자 입력" onChange={(event) => setOpacity(normalizeSliderValue(Number(event.target.value), 10, 100, 1))} />
      </div>
    );
  },
};
export const SnapPoint: Story = {
  name: "스냅 지점 (권장: 기준값이 있는 조절)",
  parameters: {
    docs: {
      description: {
        story:
          "포인터로 끌거나 누르면 `snapPoints`의 값에 5px 이내에서 달라붙는다. 키보드는 붙지 않아 한 칸씩 정밀하게 조절할 수 있다. " +
          "폭이 좁으면 기준값 바로 옆 값은 포인터로 고를 수 없으니, 세밀한 값이 자주 필요하면 폭을 넓히거나 숫자 입력을 함께 둔다.",
      },
    },
  },
  render: () => {
    const [volume, setVolume] = useState(-6);
    return (
      <div className="flex w-72 items-center gap-3">
        <Slider aria-label="음량" className="w-40" min={-30} max={6} step={0.5} value={volume} onValueChange={setVolume} snapPoints={[0]} formatValue={(value) => `${value} dB`} />
        <output aria-label="음량 값">{volume} dB</output>
      </div>
    );
  },
};
export const ValueTooltip: Story = {
  name: "값 툴팁",
  parameters: {
    docs: {
      description: {
        story: "올려 두면 포인터가 가리키는 값을, 끄는 동안과 키보드 포커스 중에는 현재 값을 보인다. 값을 바꾸지 않는 다른 키를 누르면 닫힌다. 긴 범위에서 누르기 전에 위치를 확인할 때 쓴다.",
      },
    },
  },
  render: () => {
    const [time, setTime] = useState(42);
    const clock = (value: number) => `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, "0")}`;
    return <Slider aria-label="재생 위치" className="mt-10 w-96 max-w-full" min={0} max={234} step={0.01} value={time} onValueChange={setTime} valueTooltip formatValue={clock} />;
  },
};
export const VolumeWithDecimalInput: Story = {
  render: () => {
    const [volume, setVolume] = useState(-12);
    return (
      <div className="grid w-72 gap-3">
        <label htmlFor="volume-slider">음량 {volume} dB</label>
        <Slider id="volume-slider" min={-30} max={6} step={0.5} value={volume} onValueChange={setVolume} formatValue={(value) => `${value} 데시벨`} />
        <DecimalInput variant="box" value={volume} min={-30} max={6} decimalPlaces={1} allowNegative aria-label="음량 숫자 입력" onChange={(value) => setVolume(normalizeSliderValue(Number(value), -30, 6, 0.5))} />
      </div>
    );
  },
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
