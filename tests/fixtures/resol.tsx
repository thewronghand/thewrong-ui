import { Heart } from "lucide-react";
import { useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";

import { showActionToast } from "@/components/action-toast";
import { BottomSheet } from "@/components/bottom-sheet";
import { Button } from "@/components/button";
import { Carousel } from "@/components/carousel";
import { ChatMessage } from "@/components/chat";
import { BarChart } from "@/components/chart";
import { Checkbox } from "@/components/checkbox";
import { Drawer } from "@/components/drawer";
import { Input } from "@/components/input";
import { Menu } from "@/components/menu";
import { Modal } from "@/components/modal";
import { NumberInput } from "@/components/number-input";
import { Popover } from "@/components/popover";
import { Progress } from "@/components/progress";
import { RangeSlider } from "@/components/range-slider";
import { Rating } from "@/components/rating";
import { SegmentedControl } from "@/components/segmented-control";
import { Select } from "@/components/select";
import { Slider } from "@/components/slider";
import { SpeedDial } from "@/components/speed-dial";
import { SplitPane } from "@/components/split-pane";
import { Switch } from "@/components/switch";
import { Tabs } from "@/components/tabs";
import { Textarea } from "@/components/textarea";
import { ThemeScope } from "@/components/theme-scope";
import { toast, ToastProvider } from "@/components/toast";
import "@/styles/index.css";
import { buildThemeCss, defineTheme } from "@/theme";
import { paper, resol } from "@/themes";

import { BARE, BUTTONS, LARGE, MARKS, nothing, PAIR, part, SMALL } from "./theme-parts";

const params = new URLSearchParams(location.search);
const accent = params.get("accent");
for (const theme of [accent ? defineTheme({ name: "resol", extends: resol, accent }) : resol, paper]) {
  const style = document.createElement("style");
  style.dataset.of = theme.name;
  style.textContent = buildThemeCss(theme).css;
  document.head.append(style);
}
if (params.has("rtl")) document.documentElement.dir = "rtl";
const mode = params.get("mode") === "dark" ? "dark" : "light";
/** `?part=1`이면 화면 전체가 아니라 일부에만 테마를 입힌다. */
if (!params.has("part")) {
  document.documentElement.dataset.theme = "resol";
  document.documentElement.classList.toggle("dark", mode === "dark");
}

function Opener({ name, children }: { name: string; children: (overlay: { open: boolean; onOpenChange: (open: boolean) => void }) => ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  return <><Button onClick={() => setIsOpen(true)}>{name}</Button>{children({ open: isOpen, onOpenChange: setIsOpen })}</>;
}

function Values() {
  const [score, setScore] = useState(3);
  const [volume, setVolume] = useState(40);
  const [range, setRange] = useState<[number, number]>([30, 70]);
  const [done, setDone] = useState(40);
  const [size, setSize] = useState("a");
  const [count, setCount] = useState(2);
  return (
    <div className="flex flex-wrap items-start gap-4" style={{ width: 700 }}>
      <div data-part="별점"><Rating aria-label="별점" value={score} onValueChange={setScore} /></div>
      <div data-part="슬라이더" style={{ width: 240 }}><Slider aria-label="소리" className="w-full" value={volume} onValueChange={setVolume} /></div>
      <div data-part="범위" style={{ width: 240 }}><RangeSlider aria-label="범위" value={range} onValueChange={setRange} /></div>
      <div data-part="진행률" style={{ width: 240 }}><Progress aria-label="받는 중" value={done} /></div>
      <Button onClick={() => { setDone(80); setVolume(80); setRange([10, 90]); setScore(5); }}>늘리기</Button>
      <SegmentedControl aria-label="크기" options={PAIR} value={size} onValueChange={setSize} />
      <div style={{ width: 200 }}><Tabs aria-label="탭" defaultValue="a" items={PAIR.map((item) => ({ ...item, content: item.label }))} /></div>
      <NumberInput aria-label="개수" value={count} onValueChange={(next) => setCount(next ?? 0)} className="w-40" />
      <Checkbox.Line aria-label="체크박스" />
      <Switch aria-label="스위치" />
    </div>
  );
}

/** 여러 스크롤 영역. `?long=1`로 더한다. */
const Long = () => (
  <div style={{ width: 600 }}>
    <Textarea aria-label="소개" defaultValue={"줄\n".repeat(60)} />
    <div style={{ height: 160 }}><SplitPane panel={<div style={{ height: 2000 }} />} defaultPanelSize={200}><div style={{ height: 2000 }} /></SplitPane></div>
  </div>
);

/** 모달 위에 여는 모달. */
const Nested = () => <Opener name="겹친 모달">{(overlay) => <Modal {...overlay} title="바깥" widthPx={500}><Opener name="하나 더">{(inner) => <Modal {...inner} title="안" widthPx={340}>안쪽</Modal>}</Opener></Modal>}</Opener>;
const TONES = ["info", "warning", "danger"] as const;
const askWith = (tone: (typeof TONES)[number]) => showActionToast({ message: "지울까요?", tone, backdrop: false, actions: [{ label: "답하기", onClick: nothing }] });
/** `?more=1`로 더한다. */
const More = () => <>
  <Nested />
  <Button onClick={() => toast("알림", { id: "toast", duration: Infinity })}>새 알림</Button>
  <Button onClick={() => toast.error("알림", { id: "toast", duration: Infinity })}>실패</Button>
  {TONES.map((tone) => <Button key={tone} onClick={() => askWith(tone)}>{`${tone} 물음`}</Button>)}
  <div data-part="채운 면" style={{ width: 640 }}><ChatMessage side="sent"><div className="flex items-center gap-6 p-3"><Button variant="secondary">답하기</Button><Checkbox.Line aria-label="면 안의 체크" /><Switch aria-label="면 안의 스위치" /></div></ChatMessage></div>
  <ThemeScope mode={mode === "dark" ? "light" : "dark"}><div data-part="반대 구역" className="flex items-center gap-6 p-6"><Button variant="secondary" className="shrink-0">구역 안</Button><Checkbox.Line aria-label="구역의 체크" /><Switch aria-label="구역의 스위치" /><Input aria-label="구역의 이름" hasError className="w-40" /></div></ThemeScope>
  <div style={{ width: 320 }}><Carousel aria-label="사진">{["하나", "둘", "셋"].map((name) => <div key={name} data-slide={name} className="bg-bg-muted" style={{ height: 120 }}>{name}</div>)}</Carousel></div>
</>;

const CHART = <BarChart aria-label="차트" height={150} category="day" data={[{ day: "월", a: 6, b: 5 }, { day: "화", a: 6, b: 5 }]} series={[{ key: "a", label: "a" }, { key: "b", label: "b" }]} />;
const body = <><p>본문</p><Button>안쪽</Button>{params.has("tall") && <div style={{ height: 3000 }} />}</>;
const App = () => (
  <div className="flex flex-wrap items-start gap-5 p-6">
    <Button style={{ width: 160 }}>저장하기</Button>
    <Button variant="secondary" style={{ width: 160 }}>미루기</Button>
    <Button disabled>끈 버튼</Button>
    <Opener name="모달">{(overlay) => <Modal {...overlay} title="모달">{body}</Modal>}</Opener>
    <Opener name="드로어">{(overlay) => <Drawer {...overlay} title="드로어" widthPx={300}>{body}</Drawer>}</Opener>
    <Opener name="시트">{(overlay) => <BottomSheet {...overlay} title="시트">{body}</BottomSheet>}</Opener>
    <Menu trigger={<Button>메뉴</Button>} items={["복사", "붙이기", "지우기"].map((label) => ({ label, isDanger: label === "지우기", onSelect: nothing }))} />
    <Popover trigger={<Button>팝오버</Button>} content={params.has("tall") ? <div className="ui-scrollbar" style={{ height: 200, overflow: "auto" }}>{body}</div> : body} />
    <Select aria-label="과일" options={PAIR} value="b" onValueChange={nothing} />
    <Select aria-label="오류" options={PAIR} value="" hasError onValueChange={nothing} />
    <Button onClick={() => toast.success(<span>저장했어요</span>, { id: "toast", duration: Infinity })}>토스트</Button>
    <Values />
    {params.has("more") && <More />}
    <Input aria-label="이름" className="w-60" />
    <Input aria-label="잠긴 이름" readOnly defaultValue="값" className="w-60" />
    <div data-part="기다리는 막대" style={{ width: 240 }}><Progress aria-label="찾는 중" /></div>
    <div data-part="차트" style={{ width: 300 }}>{CHART}</div>
    <div data-part="말풍선" style={{ width: 640 }}><ChatMessage side="sent">{BARE}</ChatMessage></div>
    <SpeedDial aria-label="더하기" actions={["사진", "글"].map((label) => ({ label, icon: <Heart />, onSelect: nothing }))} />
    <ThemeScope theme="paper">
      <div data-part="다른 테마" className="bg-bg-surface" style={{ padding: 16 }}>{BUTTONS}{SMALL}{MARKS}{LARGE}<Input aria-label="종이 이름" />{part("보낸 말", <ChatMessage side="sent">안쪽</ChatMessage>)}</div>
    </ThemeScope>
  </div>
);
const page = <div data-ready="" className="bg-bg-page text-fg-default" style={{ minHeight: "100vh" }}>{params.has("long") && <Long />}<App /><ToastProvider /></div>;
createRoot(document.getElementById("root")!).render(params.has("part") ? <ThemeScope theme="resol" mode={mode}>{page}</ThemeScope> : page);
