import { Heart } from "lucide-react";
import { createElement, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";

import { showActionToast } from "@/components/action-toast";
import { Badge } from "@/components/badge";
import { BottomSheet } from "@/components/bottom-sheet";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { ChatMessage } from "@/components/chat";
import { BarChart, LineChart, PieChart } from "@/components/chart";
import { Checkbox } from "@/components/checkbox";
import { CheckboxGroup } from "@/components/checkbox-group";
import { Chip } from "@/components/chip";
import { DateInput } from "@/components/date-input";
import { DatePickerBody, MonthPicker } from "@/components/date-picker";
import { Drawer } from "@/components/drawer";
import { IconButton } from "@/components/icon-button";
import { Input } from "@/components/input";
import { LoadingSpinner } from "@/components/loading-spinner";
import { Menu } from "@/components/menu";
import { Modal } from "@/components/modal";
import { NumberInput } from "@/components/number-input";
import { Popover } from "@/components/popover";
import { Progress } from "@/components/progress";
import { Radio } from "@/components/radio";
import { RangeSlider } from "@/components/range-slider";
import { Rating } from "@/components/rating";
import { SegmentedControl } from "@/components/segmented-control";
import { Select } from "@/components/select";
import { Skeleton } from "@/components/skeleton";
import { Slider } from "@/components/slider";
import { SpeedDial } from "@/components/speed-dial";
import { SplitPane } from "@/components/split-pane";
import { Stepper } from "@/components/stepper";
import { Switch } from "@/components/switch";
import { TableCheckbox } from "@/components/table-checkbox";
import { Tabs } from "@/components/tabs";
import { Text } from "@/components/text";
import { Textarea } from "@/components/textarea";
import { ThemeScope } from "@/components/theme-scope";
import { toast, ToastProvider } from "@/components/toast";
import { TimeInput } from "@/components/time-picker";
import { ToggleButton } from "@/components/toggle-button";
import { Tooltip } from "@/components/tooltip";
import { TypingDots } from "@/components/typing-dots";
import "@/styles/index.css";
import { buildThemeCss, defineTheme } from "@/theme";
import { paper, synth } from "@/themes";

import { BARE, BUTTONS, LARGE, MARKS, nothing, PAIR, part, SMALL, VARIANTS } from "./theme-parts";

const params = new URLSearchParams(location.search);
const accent = params.get("accent");
for (const theme of [accent ? defineTheme({ name: "synth", extends: synth, accent }) : synth, paper]) {
  const style = document.createElement("style");
  style.dataset.of = theme.name;
  style.textContent = buildThemeCss(theme).css;
  document.head.append(style);
}
document.documentElement.dataset.theme = "synth";
document.documentElement.classList.toggle("dark", params.get("mode") === "dark");

function Opener({ name, children }: { name: string; children: (overlay: { open: boolean; onOpenChange: (open: boolean) => void }) => ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  return <><Button onClick={() => setIsOpen(true)}>{name}</Button>{children({ open: isOpen, onOpenChange: setIsOpen })}</>;
}

function Picks() {
  const [size, setSize] = useState("a");
  const [count, setCount] = useState(2);
  const [volume, setVolume] = useState(20);
  return (
    <div className="flex flex-wrap items-start gap-4" style={{ width: 700 }}>
      <Checkbox.Line aria-label="체크박스" />
      <Radio.Group><Radio.Item name="when" value="a" defaultChecked>바로</Radio.Item><Radio.Item name="when" value="b">나중에</Radio.Item></Radio.Group>
      <Switch aria-label="스위치" />
      <SegmentedControl aria-label="크기" options={PAIR} value={size} onValueChange={setSize} />
      <div style={{ width: 200 }}><Tabs aria-label="탭" defaultValue="a" items={PAIR.map((item) => ({ ...item, content: item.value === "a" ? item.label : <Skeleton style={{ height: 20 }} /> }))} /></div>
      <NumberInput aria-label="개수" value={count} onValueChange={(next) => setCount(next ?? 0)} className="w-40" />
      <Slider aria-label="소리" className="w-40" value={volume} onValueChange={setVolume} />
    </div>
  );
}

const COLORS = ["neutral", "primary", "success", "warning", "error", "info"] as const;
const STATES = ["neutral", "success", "warning", "error", "info"] as const;
const kind = (name: string, of: string, content: ReactNode) => <div key={`${name} ${of}`} data-kind={name} data-of={of} style={{ padding: 10 }}>{content}</div>;
/** 갈래와 상태마다 다르게 보여야 하는 것. `?kinds=1`이면 이것만 그린다. */
const Kinds = () => (
  <div className="p-6">
    <div className="flex">{COLORS.map((color) => kind("칩", color, <Chip color={color}>가방</Chip>))}</div>
    <div className="flex">{STATES.map((color) => kind("고르는 칩", color, <Chip color={color} onSelectedChange={nothing}>가방</Chip>))}</div>
    <div className="flex">{STATES.map((color) => kind("고른 칩", color, <Chip color={color} selected onSelectedChange={nothing}>가방</Chip>))}</div>
    {[["날짜 칸", DateInput, "2026-12-17"], ["시각 칸", TimeInput, "14:30"]].map(([name, Field, value]) => <div key={name as string} className="flex">{[["평소", {}], ["읽기 전용", { readOnly: true }], ["비활성", { disabled: true }]].map(([of, state]) => kind(name as string, of as string, createElement(Field as typeof DateInput, { "aria-label": `${name as string} ${of as string}`, value: value as string, onValueChange: nothing, ...(state as object) })))}</div>)}
    <div className="flex">{(["fill", "weak"] as const).flatMap((variant) => COLORS.map((color) => kind("배지", `${variant} ${color}`, <Badge color={color} variant={variant}>가방</Badge>)))}</div>
    {(["filled", "outlined", "transparent"] as const).map((appearance) => <div key={appearance} className="flex">{VARIANTS.map((variant) => kind(`버튼 ${appearance}`, variant, <Button appearance={appearance} variant={variant}>가방</Button>))}</div>)}
    {(["filled", "outlined"] as const).map((appearance) => <div key={appearance} className="flex">{[["평소", {}], ["비활성", { disabled: true }]].map(([name, state]) => kind(`상태 ${appearance}`, name as string, <Button appearance={appearance} variant="secondary" {...(state as object)}>가방</Button>))}</div>)}
    <div className="flex">{[["끔", {}], ["켬", { selected: true }], ["비활성", { disabled: true }], ["켜진 채 비활성", { selected: true, disabled: true }]].map(([name, state]) => kind("칩 상태", name as string, <Chip onSelectedChange={nothing} {...(state as object)}>가방</Chip>))}</div>
    {(["filled", "outlined"] as const).map((appearance) => <div key={appearance} className="flex">{VARIANTS.map((variant) => kind(`아이콘 버튼 ${appearance}`, variant, <IconButton aria-label={variant} appearance={appearance} variant={variant}><Heart /></IconButton>))}</div>)}
    <div className="flex">{(["outlined", "elevated", "filled"] as const).map((variant) => kind("카드", variant, <Card variant={variant} style={{ width: 160 }}>가방</Card>))}</div>
    <div className="flex">{[["끔", {}], ["켬", { checked: true }], ["일부", { indeterminate: true }], ["꺼진 채 비활성", { disabled: true }], ["켜진 채 비활성", { checked: true, disabled: true }]].map(([name, state]) => kind("표 체크", name as string, <TableCheckbox checked={false} {...(state as object)} ariaLabel={name as string} />))}</div>
    <div className="flex">{[["끔", {}], ["켬", { defaultChecked: true }], ["꺼진 채 비활성", { disabled: true }], ["켜진 채 비활성", { defaultChecked: true, disabled: true }]].map(([name, state]) => kind("스위치", name as string, <Switch aria-label={name as string} {...(state as object)} />))}</div>
    <div className="flex">{[["끔", {}], ["켬", { defaultPressed: true }], ["비활성", { disabled: true }], ["켜진 채 비활성", { defaultPressed: true, disabled: true }]].map(([name, state]) => kind("토글", name as string, <ToggleButton {...(state as object)}>굵게</ToggleButton>))}</div>
    <div className="flex">{(["하나", "둘", "셋"]).map((label, index) => kind("고르기", label, <CheckboxGroup label="가방" options={PAIR} value={["a", "b"].slice(0, index)} onValueChange={nothing} />))}</div>
  </div>
);

const TWO = [{ name: "하나", value: 10 }, { name: "둘", value: 4 }];
/** 면과 방향이 달라도 보여야 하는 것. `?marks=1`이면 이것만 그린다. */
const Marks = () => (
  <div className="p-6" style={{ width: 700 }}>
    {(["ltr", "rtl"] as const).map((dir) => <div key={dir} dir={dir} data-part={`진행률 ${dir}`} style={{ width: 200, padding: 8 }}><Progress aria-label={dir} value={30} /></div>)}
    <div data-part="별점"><ChatMessage side="sent"><Rating aria-label="별점" value={3} /></ChatMessage></div>
    <div data-part="말풍선의 칸" style={{ width: 640 }}><ChatMessage side="sent">
      {[{}, { readOnly: true }, { disabled: true }].map((state, index) => (
        <div key={index} data-state={["쓰는 칸", "읽기 전용", "비활성"][index]} style={{ display: "inline-grid", gap: 8, width: 180, padding: 4 }}>
          <Input aria-label="글" defaultValue="값" {...state} />
          <Textarea aria-label="긴 글" defaultValue="값" {...state} />
          <DateInput aria-label="날짜" value="2026-01-02" onValueChange={() => undefined} {...state} />
          <TimeInput aria-label="시각" precision="minute" value="14:30" onValueChange={() => undefined} {...state} />
          <NumberInput aria-label="수" value={1} onValueChange={() => undefined} {...state} />
          {index === 2 && <Rating aria-label="꺼진 별점" value={3} disabled />}
        </div>
      ))}
    </ChatMessage></div>
    <div data-part="표 체크"><ChatMessage side="sent"><TableCheckbox checked ariaLabel="켬" /><TableCheckbox checked={false} indeterminate ariaLabel="일부" /></ChatMessage><TableCheckbox checked ariaLabel="밖" /></div>
    <div data-part="기간" className="flex"><DatePickerBody initialValue="2026-10-15" onApply={nothing} onClose={nothing} /><MonthPicker value={{ year: 2026, month: 3 }}><Button>달</Button></MonthPicker></div>
    <BarChart aria-label="가로 막대" orientation="horizontal" data={TWO} category="name" series={[{ key: "value", label: "값" }]} />
    <div className="flex">{["odd", "selected"].map((row) => <div key={row} data-part={`줄 ${row}`} style={{ width: 40, height: 40, background: `var(--color-bg-table-row-${row})` }} />)}</div>
    <Button onClick={() => { toast("첫째", { id: "one", duration: Infinity }); }}>첫 토스트</Button>
    <Button onClick={() => { toast("둘째", { id: "two", duration: Infinity }); }}>둘째 토스트</Button>
  </div>
);

const SERIES = { "aria-label": "차트", data: [{ day: "월", a: 6, b: 5, c: 4, d: 3, e: 2, f: 5 }, { day: "화", a: 6, b: 5, c: 4, d: 3, e: 2, f: 5 }], category: "day" as const, height: 150, series: (["a", "b", "c", "d", "e", "f"] as const).map((key) => ({ key, label: key })) };
const STATES_SERIES = { ...SERIES, series: (["success", "warning", "error", "info"] as const).map((color, index) => ({ key: (["a", "b", "c", "d"] as const)[index]!, label: color, color })) };
const CHARTS = <div style={{ width: 460 }}><BarChart {...SERIES} /><LineChart {...SERIES} /><BarChart {...STATES_SERIES} /></div>;
/** 차트에 앱이 넣은 내용. */
const CONTENT = <div style={{ width: 300 }}>
  <PieChart aria-label="원" variant="donut" diameter={130} data={[{ label: "검색", value: 6 }, { label: "직접", value: 3 }]} center={<><Text color="subtle">합계</Text><Text color="accent">아홉</Text></>} />
  <BarChart aria-label="빈 차트" data={[]} category={"day" as never} series={[]} height={100} emptyMessage={<Button variant="secondary">다시</Button>} />
</div>;
/** 계열이 여섯인 차트. `?charts=1`이면 이것만 그린다. */
const Charts = () => (
  <div className="flex flex-wrap gap-4 p-6">
    <div data-part="페이지">{CHARTS}</div>
    <div data-part="보낸 말" style={{ width: 560 }}><ChatMessage side="sent">{CHARTS}</ChatMessage></div>
    <Button onClick={() => { toast(CHARTS, { id: "chart", duration: Infinity }); }}>차트 토스트</Button>
    <div data-part="내용 페이지">{CONTENT}</div>
    <div data-part="내용 보낸 말" style={{ width: 560 }}><ChatMessage side="sent">{CONTENT}</ChatMessage></div>
    <Button onClick={() => { toast(CONTENT, { id: "content", duration: Infinity }); }}>내용 토스트</Button>
    <div data-part="하나" style={{ width: 300 }}><BarChart {...SERIES} height={420} series={[{ key: "a", label: "값" }]} /></div>
  </div>
);

/** 여러 스크롤 영역. `?long=1`로 더한다. */
const Long = () => (
  <div style={{ width: 600 }}>
    <Textarea aria-label="소개" defaultValue={"줄\n".repeat(60)} />
    <div style={{ height: 160 }}><SplitPane panel={<div style={{ height: 2000 }} />} defaultPanelSize={200}><div style={{ height: 2000 }} /></SplitPane></div>
  </div>
);

const body = <><p>본문</p><Button>안쪽</Button>{params.has("tall") && <div style={{ height: 3000 }} />}</>;
const App = () => (
  <div className="flex flex-wrap items-start gap-5 p-6">
    <Button style={{ width: 320 }}>저장하기</Button>
    <Button variant="secondary">미루기</Button>
    <Button disabled>끈 버튼</Button>
    <Opener name="모달">{(overlay) => <Modal {...overlay} title="모달">{body}</Modal>}</Opener>
    <Opener name="드로어">{(overlay) => <Drawer {...overlay} title="드로어" widthPx={300}>{body}</Drawer>}</Opener>
    <Opener name="시트">{(overlay) => <BottomSheet {...overlay} title="시트">{body}</BottomSheet>}</Opener>
    <Menu trigger={<Button>메뉴</Button>} items={["복사", "붙이기", "지우기"].map((label) => ({ label, isDanger: label === "지우기", onSelect: nothing }))} />
    <Popover trigger={<Button>팝오버</Button>} content={params.has("tall") ? <div className="ui-scrollbar" style={{ height: 200, overflow: "auto" }}>{body}</div> : body} />
    <Select aria-label="과일" options={PAIR} value="b" onValueChange={nothing} />
    <Select aria-label="오류" options={PAIR} value="" hasError onValueChange={nothing} />
    <Button onClick={() => toast.success(<span>저장했어요</span>, { id: "toast", duration: Infinity })}>토스트</Button>
    <Button onClick={() => showActionToast({ message: "옮길까요?", actions: [{ label: "그대로", onClick: nothing }, { label: "옮기기", onClick: nothing }] })}>액션 토스트</Button>
    <Tooltip content="도움말"><Button>툴팁</Button></Tooltip>
    <Picks />
    <Input aria-label="이름" className="w-60" />
    <div data-part="값 막대" style={{ width: 240 }}><Progress aria-label="받는 중" value={50} /></div>
    <div data-part="기다리는 막대" style={{ width: 240 }}><Progress aria-label="찾는 중" /></div>
    <div data-part="범위" style={{ width: 240 }}><RangeSlider aria-label="범위" value={[30, 70]} onValueChange={nothing} /></div>
    <LoadingSpinner message="" />
    <TypingDots label="쓰는 중" />
    <div style={{ width: 400 }}><Stepper currentStep={1} steps={["하나", "둘", "셋"].map((label) => ({ id: label, label }))} /></div>
    <div style={{ width: 300 }}><DatePickerBody initialValue="2026-10-15" onApply={nothing} onClose={nothing} /></div>
    <div data-part="말풍선" style={{ width: 640 }}><ChatMessage side="sent">{BARE}</ChatMessage></div>
    <SpeedDial aria-label="더하기" actions={[{ label: "사진", icon: <Heart />, onSelect: nothing }]} />
    <ThemeScope theme="paper">
      <div data-part="다른 테마" className="bg-bg-surface" style={{ padding: 16 }}>{BUTTONS}{SMALL}{MARKS}{LARGE}<Input aria-label="종이 이름" />{part("보낸 말", <ChatMessage side="sent">안쪽</ChatMessage>)}</div>
    </ThemeScope>
  </div>
);
createRoot(document.getElementById("root")!).render(
  <div data-ready="" className="bg-bg-page text-fg-default" style={{ minHeight: "100vh" }}>
    {params.has("long") && <Long />}
    {params.has("kinds") ? <Kinds /> : params.has("charts") ? <Charts /> : params.has("marks") ? <Marks /> : <App />}
    <ToastProvider />
  </div>,
);
