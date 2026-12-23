import type { Meta, StoryObj } from "@storybook/react";
import { Field } from "@/components/field";
import { Autocomplete } from "./Autocomplete";
import BasicExample from "./examples/basic";

/** 자유롭게 쓰면서 추천을 고를 수 있는 입력. 목록에서만 골라야 하면 `Select`를 쓴다. */
const meta: Meta<typeof Autocomplete> = {
  title: "Components/Autocomplete",
  component: Autocomplete,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Autocomplete>;

const CITIES = ["서울", "부산", "대구", "인천", "광주", "대전", "울산", "세종"];

export const Default: Story = { args: { "aria-label": "도시", options: CITIES, placeholder: "도시", clearable: true } };

export const 설명이있는추천: Story = {
  render: () => (
    <div className="max-w-xs">
      <Field label="담당자">
        <Autocomplete
          options={[{ value: "홍길동", description: "디자인" }, { value: "김서연", description: "개발" }, { value: "박민수", description: "휴직", disabled: true }]}
          emptyMessage="일치하는 사람이 없습니다"
        />
      </Field>
    </div>
  ),
};

export const 상태: Story = {
  render: () => (
    <div className="flex max-w-xs flex-col gap-3">
      {(["mini", "small", "medium", "large"] as const).map((size) => <Autocomplete key={size} aria-label={size} size={size} options={CITIES} placeholder={size} />)}
      <Autocomplete aria-label="오류" options={CITIES} hasError defaultValue="없는 도시" />
      <Autocomplete aria-label="비활성" options={CITIES} disabled defaultValue="서울" />
    </div>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
