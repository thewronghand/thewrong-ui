import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { Text } from "@/components/text";

import { BarChart } from "./BarChart";
import { LineChart } from "./LineChart";
import { PieChart } from "./PieChart";
import BasicExample from "./examples/basic";
import LineExample from "./examples/line";
import PieExample from "./examples/pie";
import StackedExample from "./examples/stacked";

/** 막대, 선, 원 차트. 색은 테마의 차트 색 6개를 따른다. */
const meta: Meta = {
  title: "Components/Chart",
  tags: ["autodocs"],
  decorators: [(Story) => <div className="max-w-2xl"><Story /></div>],
};
export default meta;
type Story = StoryObj;

const MONTHS = [
  { month: "1월", 매출: 1240, 비용: 890, 이익: 350, 문의: 41 },
  { month: "2월", 매출: 1380, 비용: 940, 이익: 440, 문의: 38 },
  { month: "3월", 매출: 1120, 비용: 1210, 이익: -90, 문의: 52 },
  { month: "4월", 매출: 1590, 비용: 1080, 이익: 510, 문의: 47 },
  { month: "5월", 매출: 1720, 비용: 1130, 이익: 590, 문의: 33 },
  { month: "6월", 매출: 1650, 비용: 1290, 이익: 360, 문의: 45 },
];
const CHANNELS = ["검색", "직접 방문", "소셜", "이메일", "광고", "제휴"].map((label, index) => ({ key: `c${index + 1}` as const, label }));
const SIX = Array.from({ length: 8 }, (_, row) => ({
  week: `${row + 1}주`,
  ...Object.fromEntries(CHANNELS.map(({ key }, index) => [key, Math.round(60 + 40 * Math.sin(row / 1.6 + index * 1.3) + index * 14)])),
})) as ({ week: string } & Record<`c${number}`, number>)[];

export const 막대: Story = {
  render: () => <BarChart aria-label="월별 매출" data={MONTHS} category="month" series={[{ key: "매출", label: "매출" }]} hasValues />,
};
export const 나란한막대: Story = {
  render: () => <BarChart aria-label="월별 매출과 비용" data={MONTHS} category="month" series={[{ key: "매출", label: "매출" }, { key: "비용", label: "비용" }]} />,
};
export const 쌓은막대: Story = {
  render: () => <BarChart aria-label="채널별 가입" data={SIX} category="week" series={CHANNELS} isStacked hasValues />,
};
export const 음수: Story = {
  render: () => <BarChart aria-label="월별 이익" data={MONTHS} category="month" series={[{ key: "이익", label: "이익" }]} hasValues />,
};
export const 가로막대: Story = {
  render: () => (
    <BarChart
      aria-label="많이 본 문서"
      orientation="horizontal"
      hasValues
      data={[{ name: "처음 시작하기", views: 3120 }, { name: "테마 만들기", views: 2410 }, { name: "표에서 여러 행 고르기", views: 1180 }, { name: "버전 올리기", views: 640 }]}
      category="name"
      series={[{ key: "views", label: "조회" }]}
    />
  ),
};
export const 선: Story = {
  render: () => <LineChart aria-label="월별 매출과 비용" data={MONTHS} category="month" series={[{ key: "매출", label: "매출" }, { key: "비용", label: "비용" }]} />,
};
export const 여섯계열: Story = { render: () => <LineChart aria-label="채널별 가입" data={SIX} category="week" series={CHANNELS} /> };
export const 면: Story = { render: () => <LineChart aria-label="월별 문의" data={MONTHS} category="month" series={[{ key: "문의", label: "문의" }]} hasArea /> };
export const 빈값: Story = {
  render: () => (
    <LineChart
      aria-label="체온"
      data={[36.5, 36.8, null, 37.9, null, 38.2, 37.4, 36.9].map((value, index) => ({ day: `${index + 1}일`, value }))}
      category="day"
      series={[{ key: "value", label: "체온" }]}
      formatValue={(value) => `${value}°`}
    />
  ),
};
export const 날짜가많을때: Story = {
  render: () => (
    <LineChart
      aria-label="일별 방문자"
      data={Array.from({ length: 120 }, (_, index) => ({ date: `${Math.floor(index / 30) + 1}월 ${(index % 30) + 1}일`, visits: Math.round(900 + index * 6 + 180 * Math.sin(index / 5) + 60 * Math.sin(index * 2.1)) }))}
      category="date"
      series={[{ key: "visits", label: "방문자" }]}
      min={0}
    />
  ),
};
const SOURCES = [{ label: "검색", value: 1240 }, { label: "직접 방문", value: 760 }, { label: "소셜", value: 430 }, { label: "이메일", value: 210 }, { label: "광고", value: 160 }, { label: "기타", value: 9, color: "neutral" as const }];
export const 원: Story = { render: () => <PieChart aria-label="유입 경로" data={SOURCES} /> };
export const 도넛: Story = {
  render: () => <PieChart aria-label="유입 경로" variant="donut" data={SOURCES} center={<><Text size="small" color="muted">전체</Text><Text weight="semibold">2,809</Text></>} />,
};
export const 값이없을때: Story = {
  render: () => (
    <div className="grid gap-4 sm:grid-cols-2">
      <Card><BarChart aria-label="월별 매출" data={MONTHS.slice(0, 0)} category="month" series={[{ key: "매출", label: "매출" }]} height={160} /></Card>
      <Card><PieChart aria-label="유입 경로" data={[]} diameter={160} emptyMessage="아직 방문이 없습니다" /></Card>
    </div>
  ),
};
function Changing() {
  const [seed, setSeed] = useState(0);
  const data = MONTHS.map((row, index) => ({ month: row.month, value: Math.round(80 + 60 * Math.sin(seed * 2 + index)) }));
  return (
    <div className="grid justify-items-start gap-4">
      <BarChart aria-label="월별 가입" data={data} category="month" series={[{ key: "value", label: "가입" }]} max={150} />
      <Button size="small" onClick={() => setSeed(seed + 1)}>값 바꾸기</Button>
    </div>
  );
}
export const 값이바뀔때: Story = { render: () => <Changing /> };

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: Story = {
  render: () => <div className="grid gap-10"><BasicExample /><LineExample /><PieExample /><StackedExample /></div>,
};
