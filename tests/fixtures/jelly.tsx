import { useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";

import { Autocomplete } from "@/components/autocomplete";
import { showActionToast } from "@/components/action-toast";
import { Button } from "@/components/button";
import { Carousel } from "@/components/carousel";
import { ChatMessage, ChatMessageList } from "@/components/chat";
import { Checkbox } from "@/components/checkbox";
import { CheckboxGroup } from "@/components/checkbox-group";
import { Chip } from "@/components/chip";
import { DateInput } from "@/components/date-input";
import { IconButton } from "@/components/icon-button";
import { InfoTooltip } from "@/components/info-tooltip";
import { Input } from "@/components/input";
import { MonthRangePicker } from "@/components/month-range-picker";
import { NumberInput } from "@/components/number-input";
import { Radio } from "@/components/radio";
import { SearchBox } from "@/components/search-box";
import { Rating } from "@/components/rating";
import { SegmentedControl } from "@/components/segmented-control";
import { Slider } from "@/components/slider";
import { SplitPane } from "@/components/split-pane";
import { Stepper } from "@/components/stepper";
import { Switch } from "@/components/switch";
import { Table } from "@/components/table";
import { Tabs } from "@/components/tabs";
import { Textarea } from "@/components/textarea";
import { ToastProvider } from "@/components/toast";
import { ToggleButton } from "@/components/toggle-button";
import "@/styles/index.css";
import { buildThemeCss } from "@/theme";
import { jelly } from "@/themes";

const style = document.createElement("style");
style.textContent = buildThemeCss(jelly).css;
document.head.append(style);
document.documentElement.dataset.theme = "jelly";

const PAIR = [{ value: "a", label: "하나" }, { value: "b", label: "둘" }];
const ROWS = ["가방", "머그", "공책", "펜"].map((name) => ({ name }));

/** 스크롤되는 상자의 끝에 딱 붙인다. 안쪽 여백은 누를 때 몸통이 늘어나는 만큼이다. */
function Edge({ name, children }: { name: string; children: ReactNode }) {
  return <div data-edge={name} style={{ overflow: "auto", width: 260, height: 90, padding: 4, display: "flex", justifyContent: "flex-end", alignItems: "flex-end" }}>{children}</div>;
}

const PAIR_STEPS = PAIR.map(({ value, label }) => ({ id: value, label }));

function App() {
  const [step, setStep] = useState(1);
  const [messages, setMessages] = useState<readonly { id: number; side: "sent" | "received" }[]>([{ id: 0, side: "sent" }, { id: 1, side: "received" }]);
  const [choice, setChoice] = useState("a");
  const [option, setOption] = useState("a");
  const [amount, setAmount] = useState<number | null>(2);
  return (
    <main data-ready="" className="flex flex-wrap gap-4 p-6">
      <Edge name="button"><Button>저장</Button></Edge>
      <Edge name="chip"><Chip onSelectedChange={() => {}}>가방</Chip></Edge>
      <Edge name="toggle"><ToggleButton>굵게</ToggleButton></Edge>
      <Edge name="tabs"><Tabs defaultValue="a" items={PAIR.map((item) => ({ ...item, content: null }))} /></Edge>
      <Edge name="segmented"><SegmentedControl aria-label="칸" value={choice} onValueChange={setChoice} options={PAIR} /></Edge>
      <Edge name="checkbox"><Checkbox.Circle aria-label="체크" /></Edge>
      <Edge name="checkbox-group"><CheckboxGroup aria-label="묶음" options={[PAIR[0]!]} defaultValue={[]} /></Edge>
      <Edge name="radio"><Radio.Group>{PAIR.map(({ value, label }) => <Radio.Item key={value} name="radio" value={value} checked={option === value} onChange={() => setOption(value)}>{label}</Radio.Item>)}</Radio.Group></Edge>
      <Edge name="rating"><Rating defaultValue={2} /></Edge>
      <Edge name="switch"><Switch aria-label="켜기" /></Edge>
      <Edge name="slider"><div style={{ width: 240 }}><Slider aria-label="크기" defaultValue={5} max={10} /></div></Edge>
      <Edge name="number-input"><NumberInput aria-label="수량" value={amount} onValueChange={setAmount} /></Edge>
      <Edge name="icon-button"><IconButton aria-label="고치기">+</IconButton></Edge>
      <Edge name="stepper"><Stepper className="w-60" steps={PAIR_STEPS} currentStep={step} allowNonLinear onStepChange={setStep} /></Edge>
      <Carousel className="w-60" aria-label="사진">{[1, 2, 3].map((page) => <div key={page}>{page}</div>)}</Carousel>
      <div style={{ width: 260, height: 260 }}><ChatMessageList>{messages.map(({ id, side }) => <ChatMessage key={id} side={side}>안녕하세요</ChatMessage>)}</ChatMessageList></div>
      <Button onClick={() => setMessages([...messages, { id: Date.now(), side: "sent" }])}>보내기</Button>
      <Button onClick={() => setMessages([...messages, { id: Date.now(), side: "received" }])}>받기</Button>
      <Button onClick={() => setMessages(messages.slice(0, -1))}>되돌리기</Button>
      <Button onClick={() => setMessages([{ id: Date.now(), side: "received" }, ...messages])}>이전 대화</Button>
      <Button onClick={() => showActionToast({ message: "나갈까요?", actions: [] })}>묻기</Button>
      <MonthRangePicker value={{ from: { year: 2026, month: 3 }, to: { year: 2026, month: 6 } }} onValueChange={() => {}}><Button>기간</Button></MonthRangePicker>
      <IconButton aria-label="올리는 중" loading>+</IconButton>
      <section className="flex w-96 flex-col gap-3" style={{ background: "var(--color-bg-surface)" }}>
        <Input aria-label="평소" defaultValue="값" />
        <Input aria-label="오류" defaultValue="값" hasError />
        <Input aria-label="비활성" defaultValue="값" disabled />
        <Textarea aria-label="여러 줄" defaultValue="값" />
        <Button variant="danger" appearance="outlined">지우기</Button>
      </section>
      <section style={{ width: 400, height: 260 }}>
        <Table data={ROWS} columns={[{ key: "name", header: "이름", accessor: (row) => row.name }]} variant="striped" enableRowSelection selectedRows={[ROWS[2]!]} onRowSelect={() => {}} onRowClick={() => {}} />
      </section>
      <section style={{ width: 600, paddingLeft: 200 }}>
        <DateInput aria-label="날짜" value="2026-12-24" onValueChange={() => {}} />
        <SearchBox fields={[{ key: "kind", label: "종류", type: "select", options: PAIR }]} values={{ kind: "a" }} onSearch={() => {}} />
        <Autocomplete aria-label="도시" options={["서울", "부산", "울산"]} />
        <InfoTooltip content="따로 저장하지 않아요" aria-label="도움말" />
      </section>
      <section style={{ width: 600, height: 200 }}>
        <SplitPane panel={<div style={{ height: 2000 }} />} defaultPanelSize={200}><div style={{ height: 2000 }} /></SplitPane>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<ToastProvider><App /></ToastProvider>);
