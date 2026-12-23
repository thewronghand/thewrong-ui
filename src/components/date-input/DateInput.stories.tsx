import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Button } from "@/components/button";
import { DateInput } from "./DateInput";
import BasicExample from "./examples/basic";

/**
 * DateInput — 네이티브 `<input type="date">` + 우측 캘린더 버튼(DatePicker popover).
 *
 * 직접 타이핑(브라우저가 yyyy-MM-dd 형식 강제) 또는 캘린더 버튼으로 선택. 트리거 없이 폼 필드처럼 인라인 배치.
 * `label`을 주면 SearchBox와 같은 플로팅 라벨(값 없을 땐 중앙 placeholder, 포커스/값 있으면 상단으로 부유)이 적용된다.
 */
const meta = {
  title: "Components/DateInput",
  component: DateInput,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "네이티브 date input + 캘린더 popover. 인라인 폼 필드. label 지정 시 SearchBox 플로팅 라벨. mini/small 두 사이즈.",
      },
    },
  },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="w-60">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DateInput>;

export default meta;
type Story = StoryObj<typeof meta>;

const story = (text: string) => ({ docs: { description: { story: text } } });

export const 기본: Story = {
  args: { value: "", "aria-label": "날짜" },
  parameters: story("값 없으면 '연도-월-일' placeholder. 직접 입력하거나 우측 캘린더 버튼으로 선택."),
  render: () => {
    const [value, setValue] = useState("");
    return <DateInput value={value} onValueChange={setValue} aria-label="날짜" />;
  },
};

export const 플로팅라벨: Story = {
  args: { value: "", label: "기준일" },
  parameters: story("label을 주면 SearchBox 톤의 플로팅 라벨. 값/포커스 시 라벨이 상단 보더 위로 떠오른다."),
  render: () => {
    const [value, setValue] = useState("");
    return <DateInput value={value} onValueChange={setValue} label="기준일" />;
  },
};

export const 사이즈: Story = {
  args: { value: "" },
  parameters: story("mini(협소 영역) / small(데스크톱 폼, 기본)."),
  render: () => {
    const [a, setA] = useState("");
    const [b, setB] = useState("");
    return (
      <div className="flex flex-col gap-3">
        <DateInput value={a} onValueChange={setA} size="mini" aria-label="mini" />
        <DateInput value={b} onValueChange={setB} size="small" aria-label="small" />
      </div>
    );
  },
};

export const 상태: Story = {
  args: { value: "2026-12-24" },
  parameters: story("disabled는 폼을 제출할 때 값도 빠지고, readOnly는 값을 보낸다."),
  render: () => (
    <div className="flex flex-col gap-3">
      <DateInput value="2026-12-24" aria-label="비활성" disabled />
      <DateInput value="2026-12-24" aria-label="읽기 전용" readOnly />
      <DateInput value="2026-12-24" aria-label="오류" hasError />
    </div>
  ),
};

export const 날짜제한: Story = {
  args: { value: "" },
  parameters: story("달력에서는 범위 밖과 일요일을 고를 수 없다. 직접 친 날짜는 제출할 때 브라우저가 오류로 알린다."),
  render: () => {
    const [value, setValue] = useState("2026-12-24");
    return (
      <form className="flex items-center gap-2" onSubmit={(event) => event.preventDefault()}>
        <DateInput
          name="visit"
          aria-label="방문일"
          value={value}
          onValueChange={setValue}
          min="2026-12-10"
          max="2027-01-20"
          isDateDisabled={(date) => new Date(date).getUTCDay() === 0}
          required
        />
        <Button type="submit" size="small">확인</Button>
      </form>
    );
  },
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
