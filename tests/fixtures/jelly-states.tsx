import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";

import { Alert } from "@/components/alert";
import { Badge } from "@/components/badge";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { ChatMessage } from "@/components/chat";
import { Chip } from "@/components/chip";
import { CodeBlock } from "@/components/code-block";
import { DatePicker } from "@/components/date-picker";
import { Divider } from "@/components/divider";
import { Input } from "@/components/input";
import { Kbd } from "@/components/kbd";
import { LevelMeter } from "@/components/level-meter";
import { List, ListItem } from "@/components/list";
import { Menu } from "@/components/menu";
import { NumberInput } from "@/components/number-input";
import { Popover } from "@/components/popover";
import { Progress } from "@/components/progress";
import { Radio } from "@/components/radio";
import { RangeSlider } from "@/components/range-slider";
import { SegmentedControl } from "@/components/segmented-control";
import { MultiSelect, Select } from "@/components/select";
import { Skeleton } from "@/components/skeleton";
import { Slider } from "@/components/slider";
import { Pagination } from "@/components/table";
import { Stepper } from "@/components/stepper";
import { Tabs } from "@/components/tabs";
import { ToggleButton } from "@/components/toggle-button";
import { Tooltip } from "@/components/tooltip";
import "@/styles/index.css";
import { buildThemeCss } from "@/theme";
import { jelly } from "@/themes";

const root = document.documentElement;
root.dataset.theme = "jelly";
/** 테마의 CSS는 첫 화면보다 늦게 올 수 있다. `?late`로 열면 테스트가 넣을 때까지 없다. */
const addTheme = () => {
  const style = document.createElement("style");
  style.textContent = buildThemeCss(jelly).css;
  document.head.append(style);
};
if (location.search === "?late") Object.assign(window, { addTheme });
else addTheme();

const nothing = () => {};
const PAIR = [{ value: "a", label: "하나" }, { value: "b", label: "둘" }];
const FRUITS = [{ value: "a", label: "사과", description: "아삭하다" }, { value: "b", label: "배", disabled: true }];

const APPEARANCES = ["filled", "outlined", "transparent"] as const;
const VARIANTS = ["primary", "secondary", "tertiary", "danger"] as const;
/** 버튼은 색이 다른 면에 놓여도 호버와 누름이 보여야 한다. */
const BOXES = (
  <div style={{ display: "grid", gap: 14, justifyItems: "start" }}>
    <Chip>가방</Chip>
    <Chip onSelectedChange={nothing}>가방</Chip>
    <Badge color="neutral" variant="weak">가방</Badge>
    <Alert color="neutral" className="w-full">가방</Alert>
    <CodeBlock className="w-full" code="npm install" />
    <Stepper orientation="vertical" steps={["1", "2", "3"].map((id) => ({ id, label: "단계" }))} currentStep={0} />
    <ToggleButton>굵게</ToggleButton>
    <Select aria-label="상자" options={PAIR} value="a" onValueChange={nothing} />
    <SegmentedControl aria-label="상자" options={PAIR} value="a" onValueChange={nothing} />
    <Slider aria-label="상자" className="w-full" value={40} onValueChange={nothing} />
    <Progress className="w-full" value={40} />
    <LevelMeter className="w-full" aria-label="상자" value={40} />
    <Skeleton className="h-6 w-full" />
    <Divider className="w-full" />
  </div>
);
const BUTTONS = APPEARANCES.flatMap((appearance) => VARIANTS.map((variant) => (
  <Button key={appearance + variant} size="small" variant={variant} appearance={appearance}>{`${appearance} ${variant}`}</Button>
)));

/** 분홍 면에 놓는 작은 것들. 면이 두 모드 모두 밝아 어두운 화면의 밝은 글자를 쓰면 묻힌다. */
const SMALL = <><Kbd keys="K" /><Chip>칩</Chip><Badge color="neutral" variant="weak">배지</Badge></>;

function Case({ name, children }: { name: string; children: ReactNode }) {
  return <div data-case={name} style={{ padding: 6, width: 220 }}>{children}</div>;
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
    <Case name="분홍 버튼"><Button trailingIcon={SMALL}>저장</Button></Case>
    <Case name="분홍 토글"><ToggleButton pressed>{SMALL}</ToggleButton></Case>
    <Case name="보낸 말풍선"><ChatMessage side="sent">{SMALL}<Button variant="secondary">답장</Button><Card title="파일">설명</Card></ChatMessage></Case>
    <Case name="툴팁"><Tooltip content={SMALL}><Button variant="tertiary">도움말</Button></Tooltip></Case>
    <Case name="여는 것">
      <Menu trigger={<Button>메뉴</Button>} items={[{ label: "복사" }, { label: "못 고름", disabled: true }, { label: "더", children: [{ label: "안쪽" }] }]} />
      <Menu trigger={<Button>링크</Button>} items={[{ label: "열기", description: "새 창", href: "#open" }, { label: "지우기", description: "되돌릴 수 없음", href: "#remove", isDanger: true }]} />
      <Select aria-label="과일" options={FRUITS} value="" onValueChange={nothing} />
      <MultiSelect aria-label="여럿" showSelectAll options={FRUITS} value={[]} onValueChange={nothing} />
      <DatePicker value="2026-12-24" onValueChange={nothing}><Button>날짜</Button></DatePicker>
      <Popover trigger={<Button>팝오버</Button>} content={<><List><ListItem onClick={nothing}>줄</ListItem></List>{BUTTONS}</>} />
    </Case>
  </div>,
);
