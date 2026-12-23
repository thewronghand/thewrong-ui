import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { DatePicker } from "./date-picker";
import { DateRangePicker, type DateRange } from "./date-range-picker";
import { MonthPicker } from "./month-picker";
import { DateInput } from "@/components/date-input";
import { Button } from "@/components/button";
import BasicExample from "./examples/basic";

/**
 * - `DatePicker`: 하루. 값은 `yyyy-MM-dd`.
 * - `DateRangePicker`: 기간. 값은 `{ from, to }`.
 * - `MonthPicker`: 한 달. 값은 `{ year, month }`.
 *
 * 모두 같은 달력을 쓰고 화살표 키로 움직인다. 모바일에서는 바텀시트로 열린다.
 */
const meta = {
  title: "Components/DatePicker",
  component: DatePicker,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "달력에서 하루, 기간, 월을 고른다. 화살표 키로 움직이고 모바일에서는 바텀시트로 열린다.",
      },
    },
  },
  tags: ["autodocs"],
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj;

const story = (text: string) => ({ docs: { description: { story: text } } });

export const 단일날짜: Story = {
  parameters: story("버튼을 누르면 달력이 열리고, 적용을 누르면 값이 바뀐다. 가운데 제목을 누르면 월을 고른다."),
  render: () => {
    const [date, setDate] = useState("");
    return (
      <DatePicker value={date} onValueChange={setDate}>
        <Button variant="secondary" size="small">
          {date || "날짜 선택"}
        </Button>
      </DatePicker>
    );
  },
};

export const 기간선택: Story = {
  parameters: story("시작하는 날과 끝나는 날을 고른다. 하루만 고르고 적용하면 시작과 끝이 같다."),
  render: () => {
    const [range, setRange] = useState<DateRange>({ from: null, to: null });
    const label = range.from && range.to ? `${range.from} ~ ${range.to}` : "기간 선택";
    return (
      <DateRangePicker value={range} onValueChange={setRange}>
        <Button variant="secondary" size="small">{label}</Button>
      </DateRangePicker>
    );
  },
};

export const 날짜제한: Story = {
  parameters: story("min과 max 밖의 날과 isDateDisabled가 true인 날은 고를 수 없다. 여기서는 일요일을 막았다."),
  render: () => {
    const [date, setDate] = useState("2026-12-24");
    return (
      <DatePicker value={date} onValueChange={setDate} min="2026-12-10" max="2027-01-20" isDateDisabled={(day) => new Date(day).getUTCDay() === 0}>
        <Button variant="secondary" size="small">{date}</Button>
      </DatePicker>
    );
  },
};

export const 월선택: Story = {
  parameters: story("연/월 단위 선택. 통계·정산 월 화면에 적합."),
  render: () => {
    const [month, setMonth] = useState<{ year: number; month: number } | null>(null);
    const label = month ? `${month.year}. ${String(month.month).padStart(2, "0")}.` : "월 선택";
    return (
      <MonthPicker value={month ?? undefined} onValueChange={setMonth}>
        <Button variant="secondary" size="small">{label}</Button>
      </MonthPicker>
    );
  },
};

export const 인라인_DateInput: Story = {
  parameters: story("직접 치거나 오른쪽 버튼으로 달력을 여는 폼 칸."),
  render: () => {
    const [value, setValue] = useState("");
    return (
      <div className="w-60">
        <DateInput aria-label="날짜" value={value} onValueChange={setValue} />
      </div>
    );
  },
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
