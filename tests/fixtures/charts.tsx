import { useState } from "react";
import { createRoot } from "react-dom/client";

import { BarChart, LineChart, PieChart } from "@/components/chart";
import { Modal } from "@/components/modal";
import "@/styles/index.css";
import { buildThemeCss } from "@/theme";
import * as themes from "@/themes";

const style = document.createElement("style");
style.textContent = Object.values(themes).map((theme) => buildThemeCss(theme).css).join("\n");
document.head.append(style);

const DATA = [
  { month: "1월", sales: 1240, cost: 890, profit: 350 },
  { month: "2월", sales: 1380, cost: 940, profit: 440 },
  { month: "3월", sales: 1120, cost: 1210, profit: -90 },
  { month: "4월", sales: 1590, cost: null, profit: 510 },
];
const SERIES = [{ key: "sales", label: "매출" }, { key: "cost", label: "비용" }] as const;

function Growing() {
  const [count, setCount] = useState(0);
  return (
    <section aria-label="늦게 오는 값">
      <button type="button" onClick={() => setCount(count === 0 ? 4 : 2)}>바꾸기</button>
      <LineChart aria-label="늦은 값" data={DATA.slice(0, count)} category="month" series={SERIES} />
    </section>
  );
}

function InModal() {
  const [open, setOpen] = useState(false);
  return (
    <section aria-label="대화상자">
      <button type="button" onClick={() => setOpen(true)}>열기</button>
      <Modal open={open} onOpenChange={setOpen} title="매출">
        <LineChart aria-label="대화상자 안 매출" data={DATA} category="month" series={SERIES} />
        <BarChart aria-label="대화상자 안 구성" data={sixOf(2)} category="name" series={SIX} orientation="horizontal" isStacked />
      </Modal>
    </section>
  );
}

/** 폭을 바꿔 가며 볼 차트. */
const NARROW = [{ name: "처음 시작하기", value: 312000 }, { name: "테마 만들기", value: -241000 }, { name: "표에서 여러 행 고르기", value: 118000 }, { name: "버전 올리기", value: 64000 }];
const SIX = ["검색", "직접 방문", "소셜", "이메일", "광고", "제휴"].map((label) => ({ key: label, label }));
const sixOf = (count: number) => Array.from({ length: count }, (_, index) => ({ name: `${index + 1}번째`, ...Object.fromEntries(SIX.map(({ key }) => [key, 1000 + index])) })) as Record<string, string | number>[];

createRoot(document.getElementById("root")!).render(
  <main style={{ width: 480, padding: 40 }}>
    <section aria-label="막대"><BarChart aria-label="월별 매출과 비용" data={DATA} category="month" series={SERIES} /></section>
    <section aria-label="쌓은 막대"><BarChart aria-label="쌓은 매출과 비용" data={DATA} category="month" series={SERIES} isStacked hasValues /></section>
    <section aria-label="음수"><BarChart aria-label="월별 이익" data={DATA} category="month" series={[{ key: "profit", label: "이익" }]} hasValues /></section>
    <section aria-label="가로 막대"><BarChart aria-label="가로 이익" data={DATA} category="month" series={[{ key: "profit", label: "이익" }]} orientation="horizontal" hasValues /></section>
    <section aria-label="좁은 막대" style={{ width: 150 }}><BarChart aria-label="좁은 매출" data={DATA} category="month" series={[{ key: "sales", label: "매출" }]} hasValues /></section>
    <section aria-label="선"><LineChart aria-label="매출 흐름" data={DATA} category="month" series={SERIES} hasArea /></section>
    <section aria-label="원"><PieChart aria-label="비중" data={[{ label: "검색", value: 3 }, { label: "직접", value: 1 }, { label: "없음", value: 0 }]} /></section>
    <section aria-label="폭이 바뀌는 가로 막대"><BarChart aria-label="값" data={NARROW} category="name" series={[{ key: "value", label: "값" }]} orientation="horizontal" hasValues formatValue={(value) => `${value.toLocaleString("en")}원`} /></section>
    <section aria-label="한 칸" style={{ width: 240 }}><BarChart aria-label="한 칸" data={sixOf(1)} category="name" series={SIX} /></section>
    <section aria-label="세 칸" style={{ width: 240 }}><BarChart aria-label="세 칸" data={sixOf(3)} category="name" series={SIX} /></section>
    <section aria-label="한 줄" style={{ width: 240 }}><BarChart aria-label="한 줄" data={sixOf(1)} category="name" series={SIX} orientation="horizontal" isStacked /></section>
    <section aria-label="소수의 합"><BarChart aria-label="소수의 합" data={[{ name: "가", a: 0.1, b: 0.2 }, { name: "나", a: 1.1, b: 2.2 }]} category="name" series={[{ key: "a", label: "A" }, { key: "b", label: "B" }]} isStacked hasValues /></section>
    <section aria-label="긴 이름" style={{ width: 200, marginLeft: -24 }}><BarChart aria-label="긴 이름" data={sixOf(1).map((row): Record<string, string | number> => ({ ...row, name: "이번 분기에 새로 들어온 고객이 처음으로 남긴 문의" }))} category="name" series={SIX} orientation="horizontal" isStacked /></section>
    <section aria-label="큰 수"><BarChart aria-label="큰 수" data={[{ name: "2025", a: 1234567890123, b: 0 }, { name: "2026", a: 2345678901239, b: 1 }, { name: "2027", a: 0, b: 0 }]} category="name" series={[{ key: "a", label: "A" }, { key: "b", label: "B" }]} orientation="horizontal" isStacked hasValues /></section>
    <section aria-label="거의 같은 값"><LineChart aria-label="거의 같은 값" data={[{ name: "가", a: 0.1 + 0.2 }, { name: "나", a: 0.3 }, { name: "다", a: 0.3 }]} category="name" series={[{ key: "a", label: "A" }]} /></section>
    <section aria-label="접힌 범례" style={{ width: 280 }}><BarChart aria-label="접힌 범례" data={sixOf(1)} category="name" series={SIX.map((item) => ({ ...item, label: `${item.label}으로 끝낸 작업` }))} orientation="horizontal" isStacked /></section>
    <section aria-label="낮은 가로 막대"><BarChart aria-label="낮은 가로 막대" data={sixOf(20)} category="name" series={SIX.slice(0, 1)} orientation="horizontal" height={200} /></section>
    <Growing />
    <InModal />
  </main>,
);
