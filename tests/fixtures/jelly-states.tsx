import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";

import { Alert } from "@/components/alert";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { ChatMessage } from "@/components/chat";
import { Chip } from "@/components/chip";
import { DatePicker } from "@/components/date-picker";
import { InfoTooltip } from "@/components/info-tooltip";
import { Input } from "@/components/input";
import { List, ListItem } from "@/components/list";
import { Menu } from "@/components/menu";
import { NumberInput } from "@/components/number-input";
import { Popover } from "@/components/popover";
import { Progress } from "@/components/progress";
import { Radio } from "@/components/radio";
import { RangeSlider } from "@/components/range-slider";
import { Rating } from "@/components/rating";
import { SegmentedControl } from "@/components/segmented-control";
import { MultiSelect, Select } from "@/components/select";
import { Pagination } from "@/components/table";
import { Tabs } from "@/components/tabs";
import { toast, ToastProvider } from "@/components/toast";
import { ToggleButton } from "@/components/toggle-button";
import { Tooltip } from "@/components/tooltip";
import "@/styles/index.css";
import { buildThemeCss, defineTheme, type ThemeInput } from "@/theme";
import { jelly, paper } from "@/themes";

import { APPEARANCES, BARE, BOXES, BUTTONS, LARGE, MARKS, nothing, PAIR, part, SMALL, VARIANTS } from "./theme-parts";

const root = document.documentElement;
/** 글을 담는 면은 종이 테마에서도 잰다. `?theme=paper`로 연다. */
const base = new URLSearchParams(location.search).get("theme") === "paper" ? paper : jelly;
root.dataset.theme = base.name;
/** 앱이 테마를 이어받아 색을 바꾼 것. `?extend=<이름>`으로 연다. 이름은 원본과 같게 두어 같은 자리에 붙인다. */
const EXTENDED: Record<string, Partial<ThemeInput>> = {
  light: { accent: "#8ecae6" },
  middle: { accent: "#0ea5e9" },
  warm: { accent: "#f97316" },
  deep: { accent: "#2563eb" },
  violet: { accent: "#7c3aed" },
  neutral: { neutral: "#7a8b99" },
  both: { accent: "#8ecae6", neutral: "#7a8b99", tokens: { "--color-bg-tooltip": ["var(--jelly-speech, var(--color-primary))", "#23485a"] } },
  tooltip: { tokens: { "--color-bg-tooltip": "#1f2937", "--color-fg-tooltip": "#ffffff" } },
  face: { accent: "#2563eb", tokens: { "--color-bg-tooltip": ["var(--color-primary)", "#23485a"] } },
  text: { accent: "#2563eb", tokens: { "--color-fg-tooltip": "#ffffff" } },
};
const extended = EXTENDED[new URLSearchParams(location.search).get("extend") ?? ""];
/** 테마의 CSS는 첫 화면보다 늦게 올 수 있다. `?late`로 열면 테스트가 넣을 때까지 없다. */
const addTheme = () => {
  const style = document.createElement("style");
  style.textContent = buildThemeCss(extended ? defineTheme({ name: base.name, extends: base, ...extended }) : base).css;
  document.head.append(style);
};
if (location.search === "?late") Object.assign(window, { addTheme });
else addTheme();

const FRUITS = [{ value: "a", label: "사과", description: "아삭하다" }, { value: "b", label: "배", disabled: true }];

function Case({ name, width = 220, children }: { name: string; width?: number; children: ReactNode }) {
  return <div data-case={name} style={{ padding: 6, width }}>{children}</div>;
}

createRoot(document.getElementById("root")!).render(
  <div data-ready="" className="bg-bg-surface text-fg-default" style={{ display: "flex", flexWrap: "wrap", padding: 8 }}>
    <Case name="토글 버튼"><ToggleButton pressed>굵게</ToggleButton></Case>
    <Case name="칩"><Chip selected onSelectedChange={nothing}>가방</Chip></Case>
    <Case name="범위"><RangeSlider value={[20, 60]} onValueChange={nothing} /></Case>
    <Case name="쪽 번호"><Pagination currentPage={1} totalPages={5} onPageChange={nothing} /></Case>
    <Case name="검색하는 선택칸"><Select aria-label="검색" searchable options={PAIR} value="a" onValueChange={nothing} /></Case>
    {APPEARANCES.flatMap((appearance) => VARIANTS.map((variant) => (
      <Case key={appearance + variant} name={`${appearance} ${variant} 버튼`}><Button variant={variant} appearance={appearance}>저장</Button></Case>
    )))}
    <Case name="채운 카드"><Card variant="filled" title="가방" onClick={nothing} /></Case>
    <Case name="채운 카드 안의 줄"><Card variant="filled"><List><ListItem onClick={nothing}>줄</ListItem></List></Card></Case>
    <Case name="채운 카드 안의 버튼"><Card variant="filled">{BUTTONS}</Card></Case>
    <Case name="고른 카드 안의 버튼"><Card isSelected>{BUTTONS}</Card></Case>
    <Case name="채운 카드 안의 입력칸"><Card variant="filled"><Input aria-label="비활성" disabled /></Card></Case>
    <Case name="채운 카드 안의 상자"><Card variant="filled">{BOXES}</Card></Case>
    <Case name="고른 카드 안의 상자"><Card isSelected>{BOXES}</Card></Case>
    <Case name="비활성 숫자칸"><NumberInput aria-label="수량" value={3} disabled /></Case>
    <Case name="고른 카드"><Card title="가방" onClick={nothing} isSelected /></Case>
    <Case name="고른 라디오"><Radio.Group><Radio.Item name="radio" value="a" checked onChange={nothing}>하나</Radio.Item></Radio.Group></Case>
    <Case name="칸 고름"><SegmentedControl aria-label="칸" options={PAIR} value="a" onValueChange={nothing} /></Case>
    <Case name="칸 고름 비활성"><SegmentedControl aria-label="비활성 칸" options={[{ ...PAIR[0]!, disabled: true }, PAIR[1]!]} value="a" onValueChange={nothing} /></Case>
    <Case name="탭"><Tabs defaultValue="b" items={PAIR.map((item) => ({ ...item, content: null }))} /></Case>
    <Case name="분홍 버튼" width={320}><Button trailingIcon={SMALL} style={{ height: "auto" }}>저장</Button></Case>
    <Case name="분홍 토글" width={320}><ToggleButton pressed style={{ height: "auto" }}>{SMALL}</ToggleButton></Case>
    <Case name="물음표"><InfoTooltip content={<>{SMALL}{BARE}{MARKS}</>} /></Case>
    <Case name="토스트"><Button onClick={() => toast.success(<>{SMALL}{BARE}{MARKS}</>, { duration: Infinity })}>알리기</Button></Case>
    <Case name="오류 토스트"><Button onClick={() => toast.error(<>{BARE}{MARKS}</>, { duration: Infinity })}>망치기</Button></Case>
    <Case name="말풍선 버튼"><ChatMessage side="sent">{part("글", "가방")}{part("버튼", <Button>가방</Button>)}{part("줄", <Progress aria-label="참" value={100} style={{ width: 120 }} />)}{part("투명 버튼", <Button appearance="transparent">가방</Button>)}{part("고른 줄", <List><ListItem isSelected onClick={nothing}>가방</ListItem></List>)}</ChatMessage></Case>
    <Case name="빈 선택칸"><Select aria-label="빈 선택칸" options={PAIR} value="" onValueChange={nothing} /></Case>
    <Case name="비활성 선택칸"><Select aria-label="비활성 선택칸" options={PAIR} value="" disabled onValueChange={nothing} /></Case>
    <Case name="카드 안의 보낸 말풍선"><Card><ChatMessage side="sent"><span style={{ zoom: 1.6 }}>{part("별", <Rating aria-label="별" value={5} readOnly />)}{part("버튼", <Button variant="danger" appearance="transparent">가방</Button>)}</span></ChatMessage></Card></Case>
    <Case name="보낸 말풍선" width={640}><ChatMessage side="sent">{SMALL}{BARE}{MARKS}{LARGE}{BUTTONS}</ChatMessage></Case>
    <Case name="중립 알림 안의 상자"><Alert color="neutral">{BOXES}</Alert></Case>
    <Case name="오류 알림 안의 상자"><Alert color="error">{BOXES}</Alert></Case>
    <Case name="툴팁"><Tooltip content={<>{SMALL}{BARE}{MARKS}</>}><Button variant="tertiary">도움말</Button></Tooltip></Case>
    <Case name="여는 것">
      <Menu trigger={<Button>메뉴</Button>} items={[{ label: "복사" }, { label: "못 고름", disabled: true }, { label: "더", children: [{ label: "안쪽" }] }]} />
      <Menu trigger={<Button>링크</Button>} items={[{ label: "열기", description: "새 창", href: "#open" }, { label: "지우기", description: "되돌릴 수 없음", href: "#remove", isDanger: true }]} />
      <Select aria-label="과일" options={FRUITS} value="" onValueChange={nothing} />
      <MultiSelect aria-label="여럿" showSelectAll options={FRUITS} value={[]} onValueChange={nothing} />
      <DatePicker value="2026-12-24" onValueChange={nothing}><Button>날짜</Button></DatePicker>
      <Popover trigger={<Button>팝오버</Button>} content={<><List><ListItem onClick={nothing}>줄</ListItem></List><Card variant="filled" title="가방" onClick={nothing} />{BUTTONS}</>} />
    </Case>
    <ToastProvider />
  </div>,
);
