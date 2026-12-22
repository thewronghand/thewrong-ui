import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Input } from "./Input";
import { PasswordInput } from "./PasswordInput";
import { inputFormats } from "./format";
import BasicExample from "./examples/basic";
import NumberExample from "./examples/number";
import ValidationExample from "./examples/validation";

/**
 * Input — variant=box 기준의 텍스트 입력. height·rounded·padding은 size 토큰으로
 * Button/Select/Textarea와 정합한다.
 *
 * prefix/suffix 슬롯, clearable, 내장 format(전화번호·금액), PasswordInput(가시성 토글)을 갖춘다.
 * label은 appear(값 있을 때만) / sustain(항상) 중 고르거나, labelMode="floating"으로 필드 안에 띄운다.
 */
const meta = {
  title: "Components/Input",
  component: Input,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "box variant 텍스트 입력. size 토큰 정합, prefix/suffix·clearable·format·PasswordInput 지원.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["box", "line", "big", "hero"],
    },
    inputSize: {
      control: "select",
      options: ["mini", "small", "medium", "large"],
    },
    labelOption: {
      control: "radio",
      options: ["appear", "sustain"],
    },
    labelMode: {
      control: "radio",
      options: [undefined, "floating"],
    },
    hasError: { control: "boolean" },
    disabled: { control: "boolean" },
    clearable: { control: "boolean" },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    variant: "box",
    label: "이름",
    placeholder: "이름을 입력하세요",
    inputSize: "medium",
  },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
};

export const Sizes: Story = {
  args: { variant: "box" },
  render: () => (
    <div className="flex w-80 flex-col gap-3">
      {(["mini", "small", "medium", "large"] as const).map((s) => (
        <Input
          key={s}
          variant="box"
          inputSize={s}
          placeholder={s}
          labelOption="sustain"
          label={s}
        />
      ))}
    </div>
  ),
};

export const States: Story = {
  args: { variant: "box" },
  render: () => (
    <div className="flex w-80 flex-col gap-3">
      <Input variant="box" label="기본" labelOption="sustain" placeholder="입력" />
      <Input
        variant="box"
        label="에러"
        labelOption="sustain"
        hasError
        defaultValue="잘못된 값"
        help="에러 메시지입니다"
      />
      <Input
        variant="box"
        label="비활성"
        labelOption="sustain"
        disabled
        placeholder="비활성"
      />
    </div>
  ),
};

export const WithSlots: Story = {
  args: { variant: "box" },
  render: () => {
    const [amount, setAmount] = useState("");
    return (
      <div className="flex w-80 flex-col gap-3">
        <Input
          variant="box"
          label="금액"
          labelOption="sustain"
          suffix="원"
          format={inputFormats.price}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          clearable
        />
        <Input
          variant="box"
          label="전화번호"
          labelOption="sustain"
          format={inputFormats.phoneNumber}
          placeholder="010-0000-0000"
        />
        <PasswordInput variant="box" label="비밀번호" labelOption="sustain" />
      </div>
    );
  },
};

/** prefix / suffix — 입력값 앞뒤에 고정 텍스트. 단위·도메인·통화 기호 등. */
export const PrefixSuffix: Story = {
  args: { variant: "box" },
  parameters: {
    docs: { description: { story: "prefix는 입력 앞, suffix는 뒤(clearable·아이콘보다 앞)에 고정 표시된다." } },
  },
  render: () => (
    <div className="flex w-80 flex-col gap-3">
      <Input variant="box" label="사이트" labelOption="sustain" prefix="https://" placeholder="example.com" />
      <Input variant="box" label="금액" labelOption="sustain" suffix="원" placeholder="0" />
      <Input variant="box" label="할인율" labelOption="sustain" prefix="-" suffix="%" placeholder="0" />
    </div>
  ),
};

/** 실시간 검증 — onChange에서 값을 검사해 hasError·help를 갱신하는 패턴. */
export const 실시간검증: Story = {
  args: { variant: "box" },
  parameters: {
    docs: { description: { story: "이메일 형식을 입력 즉시 검사. 라이브러리는 상태만 받고, 검증 로직은 호출부가 쥔다." } },
  },
  render: () => {
    const [email, setEmail] = useState("");
    const touched = email.length > 0;
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    return (
      <div className="w-80">
        <Input
          variant="box"
          label="이메일"
          labelOption="sustain"
          type="email"
          inputMode="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          hasError={touched && !valid}
          help={touched && !valid ? "이메일 형식이 올바르지 않아요" : "예: you@example.com"}
          clearable
        />
      </div>
    );
  },
};

/** 플로팅 라벨 — 라벨이 입력 칸 안에 있다가 포커스·값이 있으면 위 테두리 노치로 떠오른다. */
export const 플로팅라벨: Story = {
  args: { variant: "box" },
  parameters: {
    docs: {
      description: {
        story: [
          '`labelMode="floating"` — 필드 위 라벨 줄 없이 라벨을 필드 안(placeholder 자리)에 두고, 포커스되거나 값이 있으면 위 테두리의 노치로 작게 띄운다. `Select`·`MultiSelect`와 같은 계약이다.',
          "",
          "**제약** — box variant 전용(다른 variant는 무시하고 `labelOption`대로). 이 모드에서는 `labelOption`을 보지 않는다. placeholder는 포커스됐고 값이 없을 때만 보인다. 쉬는 라벨은 입력 칸 안에 있어 prefix 뒤에서 시작하고 오른쪽 슬롯과 겹치지 않는다. `id`가 없으면 라벨 연결용 id를 만든다. 떠오른 라벨은 노치가 위 테두리에 걸쳐 필드 위로 약 7px 나온다 — `overflow-hidden` 부모 안에서는 필드 위 여백(예: `pt-2`)을 둔다.",
          "**권장** — 세로 공간이 빠듯한 폼. **대안** — 라벨을 늘 보여야 하면 `labelOption=\"sustain\"`.",
        ].join("\n"),
      },
    },
  },
  render: () => {
    const [name, setName] = useState("");
    return (
      <div className="flex w-80 flex-col gap-5 pt-2">
        {(["mini", "small", "medium", "large"] as const).map((size) => (
          <Input
            key={size}
            variant="box"
            inputSize={size}
            label={`이름 (${size})`}
            labelMode="floating"
            placeholder="이름을 입력하세요"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        ))}
        <Input variant="box" label="금액" labelMode="floating" prefix="₩" suffix="원" placeholder="0" />
        <Input variant="box" label="오류" labelMode="floating" hasError help="필수 항목이에요" />
        <Input variant="box" label="비활성(채움)" labelMode="floating" floatingLabelFilled disabled defaultValue="값 있음" />
      </div>
    );
  },
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
export const 예제_number: StoryObj = { parameters: { layout: "padded" }, render: () => <NumberExample /> };
export const 예제_validation: StoryObj = { parameters: { layout: "padded" }, render: () => <ValidationExample /> };
