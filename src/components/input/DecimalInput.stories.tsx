import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { DecimalInput } from "./DecimalInput";
import { Input } from "./Input";
import StepButtonsExample from "./examples/step-buttons";
import { inputFormats } from "./format";

const meta = {
  title: "Components/DecimalInput",
  component: DecimalInput,
  args: { variant: "box" },
  parameters: {
    docs: {
      description: {
        component:
          "범위에 도달할 수 있는 접두사는 임시 입력으로 보관하며 blur 시 마지막 유효 값으로 복원합니다. 빈 값을 전달하려면 emitEmpty를 켭니다. ↑·↓ 키는 값을 step(기본 1)만큼, Shift와 함께 누르면 그 10배만큼 바꾸고 min·max에서 멈춥니다.",
      },
    },
  },
} satisfies Meta<typeof DecimalInput>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
  render: () => {
    const [value, setValue] = useState("12.5");
    return (
      <div className="grid w-80 gap-4">
        <DecimalInput
          variant="box"
          label="비율"
          labelOption="sustain"
          aria-label="비율"
          value={value}
          onValueChange={setValue}
          min={0}
          max={100}
          decimalPlaces={2}
          suffix="%"
        />
        <p className="text-sm text-fg-muted">전달 값: {value}</p>
      </div>
    );
  },
};
/** 칸을 누르고 ↑·↓(Shift는 10배)를 눌러 본다. 경계에서는 멈추고, 읽기 전용과 비활성은 바뀌지 않는다. */
export const ArrowKeyStep: Story = {
  name: "화살표 키 조절",
  render: () => {
    const [integer, setInteger] = useState("60");
    const [half, setHalf] = useState("5");
    const [negative, setNegative] = useState("-0.5");
    const [empty, setEmpty] = useState("");
    return (
      <div className="grid w-80 gap-4">
        <DecimalInput
          variant="box"
          label="정수 (step 1, 10~100)"
          labelOption="sustain"
          aria-label="정수"
          value={integer}
          onValueChange={setInteger}
          decimalPlaces={0}
          min={10}
          max={100}
          suffix="%"
        />
        <DecimalInput
          variant="box"
          label="소수 (step 0.5, 3~60)"
          labelOption="sustain"
          aria-label="소수"
          value={half}
          onValueChange={setHalf}
          step={0.5}
          min={3}
          max={60}
          suffix="초"
        />
        <DecimalInput
          variant="box"
          label="음수 (step 0.5, -30~6)"
          labelOption="sustain"
          aria-label="음수"
          value={negative}
          onValueChange={setNegative}
          allowNegative
          decimalPlaces={1}
          step={0.5}
          min={-30}
          max={6}
          suffix="dB"
        />
        <DecimalInput
          variant="box"
          aria-label="빈 값"
          placeholder="빈 값은 0에서 시작"
          value={empty}
          onValueChange={setEmpty}
        />
        <DecimalInput
          variant="box"
          label="읽기 전용"
          labelOption="sustain"
          aria-label="읽기 전용"
          defaultValue="5"
          readOnly
        />
        <DecimalInput
          variant="box"
          label="비활성"
          labelOption="sustain"
          aria-label="비활성"
          defaultValue="5"
          disabled
        />
      </div>
    );
  },
};
/** 버튼을 누르거나 누르고 있어 본다. 끝에 닿은 쪽, 읽기 전용, 비활성에서는 꺼진다. */
export const StepButtons: Story = {
  name: "위아래 버튼",
  render: () => (
    <div className="grid w-60 gap-4">
      {(["mini", "small", "medium", "large"] as const).map((size) => (
        <DecimalInput key={size} showStepButtons size={size} aria-label={size} defaultValue="12.5" step={0.5} suffix="%" />
      ))}
      <DecimalInput showStepButtons label="음량" labelMode="floating" defaultValue="-6" allowNegative min={-30} max={6} />
      <DecimalInput showStepButtons aria-label="가장 작은 값" defaultValue="0" min={0} />
      <DecimalInput showStepButtons aria-label="가장 큰 값" defaultValue="100" max={100} />
      <DecimalInput showStepButtons aria-label="오류" defaultValue="5" hasError />
      <DecimalInput showStepButtons aria-label="읽기 전용" defaultValue="5" readOnly />
      <DecimalInput showStepButtons aria-label="비활성" defaultValue="5" disabled />
    </div>
  ),
};
// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 위아래_버튼_예제: Story = { render: () => <StepButtonsExample /> };
export const Formats: Story = {
  render: () => {
    const [phoneResult, setPhoneResult] = useState("");
    return (
      <div className="grid w-80 gap-4">
        <Input
          variant="box"
          name="phone"
          aria-label="전화번호"
          placeholder="전화번호"
          format={inputFormats.phoneNumber}
          onChange={(event) =>
            setPhoneResult(`${event.target.name}: ${event.target.value}`)
          }
        />
        <p className="text-sm text-fg-muted" aria-live="polite">
          {phoneResult || "전화번호 원본 대기"}
        </p>
        <Input
          variant="box"
          aria-label="사업자등록번호"
          placeholder="사업자등록번호"
          format={inputFormats.businessNumber}
        />
        <Input
          variant="box"
          aria-label="금액"
          placeholder="금액"
          format={inputFormats.price}
        />
      </div>
    );
  },
};
