import { useState, type CSSProperties } from "react";
import { createRoot } from "react-dom/client";

import { showActionToast } from "@/components/action-toast";
import { Autocomplete } from "@/components/autocomplete";
import { BottomSheet } from "@/components/bottom-sheet";
import { Button } from "@/components/button";
import { ContextMenu } from "@/components/context-menu";
import { DatePicker } from "@/components/date-picker";
import { IconButton } from "@/components/icon-button";
import { LevelMeter } from "@/components/level-meter";
import { LocaleProvider, ko } from "@/components/locale-provider";
import { Menu } from "@/components/menu";
import { Popover } from "@/components/popover";
import { Progress } from "@/components/progress";
import { Radio } from "@/components/radio";
import { RangeSlider } from "@/components/range-slider";
import { Rating } from "@/components/rating";
import { ResponsiveOverlay } from "@/components/responsive-overlay";
import { SearchBox } from "@/components/search-box";
import { SegmentedControl } from "@/components/segmented-control";
import { MultiSelect, Select } from "@/components/select";
import { Slider } from "@/components/slider";
import { SplitPane } from "@/components/split-pane";
import { Tabs } from "@/components/tabs";
import { ToastProvider } from "@/components/toast";
import { Tooltip } from "@/components/tooltip";
import "@/styles/index.css";
import { buildThemeCss, defineTheme } from "@/theme";

const LEAVE = { animation: "ui-fade-out 400ms forwards" };
const mark = (start: string) => ({ position: "absolute", width: "4px", height: "4px", content: '""', [start]: "var(--glide-start)", background: "red" });
const glide = (start: string) => ({ base: { "::after": mark(start) }, gliding: { "::after": { transition: `${start} 300ms linear` } } });

/** 고른 칸을 따라다니는 표시와 닫히는 애니메이션이 있는 테마. 기본 테마에는 둘 다 없다. */
const moving = defineTheme({
  name: "moving",
  tokens: { "--motion-track": "1" },
  components: {
    "tabs-list": glide("left"),
    menu: glide("top"),
    "select-list": glide("top"),
    "select-panel": { closing: LEAVE },
    tooltip: { closing: LEAVE },
    "icon-button": { base: { "--track-pointer": "1" } },
  },
});

/** 닫히는 움직임을 전환과 가상 요소로 넣고, 다시 흐르는 진행률에도 움직임을 건 테마. */
const FADE = { base: { transition: "opacity 400ms linear" }, closing: { opacity: "0", "::after": { content: '""', ...LEAVE } } };
const fading = defineTheme({
  name: "fading",
  components: { "select-panel": FADE, tooltip: FADE, progress: { base: LEAVE } },
});

/** 떠 있는 것이 모두 CSS로 열리는 테마. 기본 테마의 셀렉트와 툴팁은 여는 움직임이 없다. */
const ENTER = { base: { animation: "ui-fade-in 400ms" } };
const entering = defineTheme({ name: "entering", components: { menu: ENTER, "select-panel": ENTER, popover: ENTER, tooltip: ENTER, "picker-panel": ENTER, "suggestion-panel": ENTER, "search-box-panel": ENTER, "action-toast": ENTER, "action-toast-backdrop": { ...ENTER, closing: { animation: "ui-fade-out 200ms" } } } });

/** 소비자의 style이 남는지 본다. */
const OWN = { "--own": "1", opacity: 0.99 } as CSSProperties;
const FRUITS = ["사과", "바나나", "포도", "배", "감"].map((label, index) => ({ value: String(index), label }));

function Picks() {
  const [isLong, setIsLong] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [period, setPeriod] = useState("a");
  const first = isLong ? "훨씬 길어진 첫째 칸" : "첫째";
  return (
    <section>
      <button type="button" onClick={() => setIsLong((value) => !value)}>첫 칸 늘이기</button>
      <button type="button" onClick={() => setIsHidden((value) => !value)}>탭 접기</button>
      <SegmentedControl aria-label="주기" value={period} onValueChange={setPeriod} options={[{ value: "a", label: first }, { value: "b", label: "둘째" }, { value: "c", label: "셋째" }]} />
      <div style={{ display: isHidden ? "none" : undefined }}>
        <Tabs aria-label="탭" defaultValue="b" items={["a", "b", "c"].map((value) => ({ value, label: value === "a" ? first : `탭 ${value}`, content: value }))} />
      </div>
    </section>
  );
}

function Lists() {
  const [fruit, setFruit] = useState("1");
  const [searched, setSearched] = useState("");
  const [many, setMany] = useState<string[]>([]);
  const items = ["복사", "붙이기", "지우기"].map((label) => ({ label }));
  return (
    <section style={{ display: "flex", gap: 24 }}>
      <Menu trigger={<Button>메뉴</Button>} items={[...items, { label: "더 보기", children: items }]} />
      <ContextMenu items={items}><div style={{ padding: 8 }}>오른쪽 클릭</div></ContextMenu>
      <form aria-label="폼" style={{ display: "flex", gap: 24, width: 600 }}>
        <Select aria-label="과일" name="fruit" options={FRUITS} value={fruit} onValueChange={setFruit} />
        <Select aria-label="검색" searchable options={FRUITS} value={searched} onValueChange={setSearched} />
        <MultiSelect aria-label="여럿" searchable options={FRUITS} value={many} onValueChange={setMany} />
      </form>
    </section>
  );
}

function Presses() {
  return (
    <section>
      <Button>누르기</Button>
      <IconButton aria-label="아이콘 누르기">+</IconButton>
      <Button onClick={() => showActionToast({ message: "지울까요?", actions: [{ label: "취소", onClick() {} }] })}>묻기</Button>
    </section>
  );
}

function Values() {
  const [progress, setProgress] = useState<number | undefined>(0);
  const [level, setLevel] = useState(50);
  const [score, setScore] = useState(2);
  Object.assign(window, { setProgress, setLevel });
  return (
    <section style={{ width: 400 }}>
      <Slider aria-label="음량" min={-10} max={10} defaultValue={0} style={OWN} />
      <button type="button">구간 앞</button>
      <RangeSlider aria-label="구간" defaultValue={[20, 80]} style={OWN} />
      <Progress aria-label="진행" value={progress} style={OWN} />
      <LevelMeter aria-label="소리" value={level} segments={20} style={OWN} />
      <Rating aria-label="별점" value={score} onValueChange={setScore} style={OWN} />
      <Rating readOnly value={4.3} />
      <div style={{ height: 60 }}><SplitPane panel="칸" defaultPanelSize={180} minPanelSize={100} minMainSize={100}>본문</SplitPane></div>
      <Radio.Group style={{ display: "flex" }}>
        <Radio.Item name="way" value="1">방식 하나</Radio.Item>
        <Radio.Item name="way" value="2">방식 둘</Radio.Item>
      </Radio.Group>
    </section>
  );
}

/** 화면의 위아래 끝에 붙어 있어 고른 방향의 반대로 뜬다. */
function Edges() {
  const [reason, setReason] = useState<string | null>("이유");
  const [isWordy, setIsWordy] = useState(false);
  return (
    <>
      <div style={{ position: "fixed", top: 0, right: 0 }}>
        <Tooltip content="위에 자리가 없다"><button type="button">위 끝</button></Tooltip>
        <Tooltip content={reason}><button type="button" onClick={() => setReason(null)}>이유 비우기</button></Tooltip>
        <Tooltip position="bottom" content={<b>{isWordy ? "오른쪽 끝에서도 줄이지 않고 같은 폭으로 보이는 긴 설명이다. 두 줄이 넘게 적는다." : "짧다"}</b>}><button type="button" onClick={() => setIsWordy(true)}>설명 늘이기</button></Tooltip>
      </div>
      <div style={{ position: "fixed", bottom: 0, right: 0, display: "flex", width: 500 }}>
        <Popover trigger={<Button>아래 팝오버</Button>} content="내용" />
        <Menu trigger={<Button>아래 메뉴</Button>} items={[{ label: "하나" }]} />
        <Select aria-label="아래 과일" options={FRUITS} value="" />
      </div>
      <div style={{ position: "fixed", bottom: 0, left: 0, display: "flex", width: 480 }}>
        <DatePicker value="2026-12-24"><Button>아래 날짜</Button></DatePicker>
        <Autocomplete aria-label="아래 도시" options={["서울", "부산", "울산"]} />
        <SearchBox fields={[{ key: "kind", label: "아래 종류", type: "select", options: FRUITS }]} values={{}} onSearch={() => {}} />
      </div>
    </>
  );
}

function Sheets() {
  const [open, setOpen] = useState<string | null>(null);
  const props = (name: string) => ({ open: open === name, onOpenChange: (next: boolean) => setOpen(next ? name : null), title: name });
  const body = <div style={{ height: 300 }}>본문</div>;
  return (
    <>
      <Button onClick={() => setOpen("시트")}>시트 열기</Button>
      <Button onClick={() => setOpen("반응형")}>반응형 열기</Button>
      <BottomSheet {...props("시트")}>{body}</BottomSheet>
      <ResponsiveOverlay {...props("반응형")}>{body}</ResponsiveOverlay>
    </>
  );
}

const style = document.createElement("style");
style.textContent = buildThemeCss(moving).css + buildThemeCss(fading).css + buildThemeCss(entering).css;
document.head.append(style);
const theme = new URLSearchParams(location.search).get("theme");
if (theme) document.documentElement.dataset.theme = theme;
createRoot(document.getElementById("root")!).render(
  <LocaleProvider messages={ko}>
    <div data-ready="" style={{ display: "grid", gap: 16, padding: 24 }}>
      <Picks />
      <Lists />
      <Values />
      <Presses />
      <Edges />
      <Sheets />
    </div>
    <ToastProvider />
  </LocaleProvider>,
);
