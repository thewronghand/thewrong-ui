import { Heart } from "lucide-react";
import { useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";

import { showActionToast } from "@/components/action-toast";
import { Accordion } from "@/components/accordion";
import { Alert } from "@/components/alert";
import { AppShell } from "@/components/app-shell";
import { Avatar } from "@/components/avatar";
import { BottomSheet } from "@/components/bottom-sheet";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { BarChart } from "@/components/chart";
import { ChatMessage, ChatMessageList } from "@/components/chat";
import { Checkbox } from "@/components/checkbox";
import { Chip } from "@/components/chip";
import { Collapsible } from "@/components/collapsible";
import { CommandPalette } from "@/components/command-palette";
import { DateInput } from "@/components/date-input";
import { DatePicker, DateRangePicker, type DateRange } from "@/components/date-picker";
import { Drawer } from "@/components/drawer";
import { IconButton } from "@/components/icon-button";
import { InfoTooltip } from "@/components/info-tooltip";
import { Input } from "@/components/input";
import { LoadingOverlay } from "@/components/loading-overlay";
import { LoadingSpinner } from "@/components/loading-spinner";
import { Menu } from "@/components/menu";
import { Modal } from "@/components/modal";
import { Popover } from "@/components/popover";
import { Progress } from "@/components/progress";
import { Radio } from "@/components/radio";
import { Rating } from "@/components/rating";
import { Select } from "@/components/select";
import { Slider } from "@/components/slider";
import { Skeleton } from "@/components/skeleton";
import { SpeedDial } from "@/components/speed-dial";
import { StatusText } from "@/components/status-text";
import { SplitPane } from "@/components/split-pane";
import { Switch } from "@/components/switch";
import { Table } from "@/components/table";
import { TagInput } from "@/components/tag-input";
import { Textarea } from "@/components/textarea";
import { ThemeScope } from "@/components/theme-scope";
import { toast, ToastProvider } from "@/components/toast";
import { ToggleButton } from "@/components/toggle-button";
import { Tooltip } from "@/components/tooltip";
import { TreeView } from "@/components/tree-view";
import "@/styles/index.css";
import { buildThemeCss, defineTheme, type ThemeInput } from "@/theme";
import { dither, paper } from "@/themes";

import { APPEARANCES, BARE, BOXES, BUTTONS, LARGE, MARKS, nothing, part, SMALL, VARIANTS } from "./theme-parts";

/** 앱이 이어받아 색이나 빠르기를 바꾼 테마. `?extend=<이름>`으로 연다. 이름은 그대로 두어 같은 자리에 붙인다. */
const EXTENDED: Record<string, Partial<ThemeInput>> = {
  teal: { accent: "#0f766e", neutral: "#64748b" },
  sun: { accent: "#f59e0b" },
  slow: { motion: 1.5 },
};
const params = new URLSearchParams(location.search);
const extended = EXTENDED[params.get("extend") ?? ""];
const themes = [extended ? defineTheme({ name: "dither", extends: dither, ...extended }) : dither, paper];
for (const theme of themes) {
  const style = document.createElement("style");
  style.dataset.of = theme.name;
  style.textContent = buildThemeCss(theme).css;
  document.head.append(style);
}
document.documentElement.dataset.theme = params.get("root") ?? "dither";
document.documentElement.classList.toggle("dark", params.get("mode") === "dark");

/** 켠 것과 끈 것. 테스트는 `data-state`마다 상태를 나타내는 선과 면을 잰다. */
const state = (name: string, content: ReactNode) => <span key={name} data-state={name} style={{ display: "inline-block", padding: 4 }}>{content}</span>;
const STATES = [
  ...[true, false].flatMap((isOn) => {
    const word = isOn ? "켠" : "끈";
    return [
      state(`${word} 둥근 체크박스`, <Checkbox.Circle aria-label={`${word} 둥근 체크박스`} checked={isOn} onChange={nothing} />),
      state(`${word} 선 체크박스`, <Checkbox.Line aria-label={`${word} 선 체크박스`} checked={isOn} onChange={nothing} />),
      state(`${word} 라디오`, <Radio.Item aria-label={`${word} 라디오`} name={`radio-${word}`} value="a" checked={isOn} onChange={nothing}>하나</Radio.Item>),
      state(`${word} 스위치`, <Switch aria-label={`${word} 스위치`} checked={isOn} onChange={nothing} />),
      state(`${word} 칩`, <Chip selected={isOn} onSelectedChange={nothing}>가방</Chip>),
      state(`${word} 토글`, <ToggleButton pressed={isOn}>굵게</ToggleButton>),
      state(`${word} 별점`, <Rating aria-label={`${word} 별점`} value={isOn ? 5 : 0} onValueChange={nothing} />),
      state(`${word} 비활성 둥근 체크박스`, <Checkbox.Circle aria-label={`${word} 비활성 둥근 체크박스`} checked={isOn} disabled onChange={nothing} />),
      state(`${word} 비활성 선 체크박스`, <Checkbox.Line aria-label={`${word} 비활성 선 체크박스`} checked={isOn} disabled onChange={nothing} />),
      state(`${word} 비활성 라디오`, <Radio.Item aria-label={`${word} 비활성 라디오`} name={`radio-off-${word}`} value="a" checked={isOn} disabled onChange={nothing}>하나</Radio.Item>),
      state(`${word} 비활성 스위치`, <Switch aria-label={`${word} 비활성 스위치`} checked={isOn} disabled onChange={nothing} />),
    ];
  }),
  state("스피너", <LoadingSpinner />),
  state("슬라이더", <Slider aria-label="크기" className="w-40" value={40} onValueChange={nothing} />),
];
const FIELDS = [
  state("입력칸", <Input aria-label="입력칸" defaultValue="가방" />),
  state("빈 입력칸", <Input aria-label="빈 입력칸" placeholder="이름" />),
  state("오류 입력칸", <Input aria-label="오류 입력칸" hasError defaultValue="가방" help="다시 적어 주세요" />),
  state("비활성 입력칸", <Input aria-label="비활성 입력칸" disabled defaultValue="가방" />),
];
const RESTING = (["disabled", "loading"] as const).flatMap((prop) => APPEARANCES.flatMap((appearance) => VARIANTS.map((variant) => (
  <Button key={prop + appearance + variant} size="small" variant={variant} appearance={appearance} {...{ [prop]: true }}>{`${prop} ${variant}`}</Button>
))));
const ICONS = APPEARANCES.flatMap((appearance) => VARIANTS.map((variant) => (
  <IconButton key={appearance + variant} aria-label={`${appearance} ${variant} 아이콘`} appearance={appearance} variant={variant}><Heart /></IconButton>
)));

/** 링크로 그린 버튼. */
const LINKS = VARIANTS.map((variant) => <Button key={variant} as="a" href="#" size="small" variant={variant}>{`링크 ${variant}`}</Button>);
/** 면의 바로 안쪽에 놓는 다른 테마와 모드. `?scoped=1`이면 아래의 묶음 대신 놓는다. */
const SCOPES = [{ theme: "default" }, { theme: "quiet" }, { theme: "high-contrast" }, { theme: "paper" }, { theme: "dither" }, { mode: "light" }, { mode: "dark" }] as const;
const SCOPED = SCOPES.map((scope) => <ThemeScope key={Object.values(scope)[0]} {...scope} data-kit={Object.values(scope)[0]} style={{ width: 660 }}>{BUTTONS}{STATES}{FIELDS}</ThemeScope>);
/** 면의 색이나 강조색과 겹치면 사라지는 것. `?tinted=1`이면 아래의 묶음 대신 놓는다. */
const TINTED = (
  <div data-kit="" style={{ display: "grid", gap: 12, width: 660 }}>
    {part("아바타", <Avatar name="가방" />)}
    {part("고른 가지", <TreeView aria-label="고름" value="a" items={[{ value: "a", label: "가방" }]} />)}
    {part("주의 글", <StatusText color="warning">가방</StatusText>)}
    {part("오류 칸의 안내 글", <Input aria-label="오류" hasError placeholder="가방" />)}
    {part("막대", <div style={{ width: 300 }}><BarChart aria-label="막대" data={[{ month: "1월", count: 4 }]} category="month" series={[{ key: "count", label: "사진" }]} height={160} /></div>)}
    {part("고른 카드", <Card isSelected title="가방" onClick={nothing} />)}
    {/* 앱이 폭을 늘려도 고리는 찌그러지지 않고, 둥글게 준 자리 표시도 각지다. */}
    <LoadingSpinner message="" />
    <Skeleton className="size-10 rounded-full" />
  </div>
);
/** 늘어놓는 묶음. `?only=buttons states`처럼 고르면 그것만 놓아 화면이 짧아진다. */
const only = params.get("only")?.split(" ");
const GROUPS: [name: string, content: ReactNode][] = [
  ["buttons", <>{BUTTONS}{LINKS}{ICONS}</>],
  ["resting", RESTING],
  ["states", STATES],
  ["fields", FIELDS],
  ["small", <>{SMALL}{BARE}{MARKS}</>],
  ["large", LARGE],
  ["boxes", BOXES],
];
/** 면마다 똑같이 늘어놓는 것. */
const KIT = params.has("scoped") ? SCOPED : params.has("tinted") ? TINTED : (
  <div data-kit="" style={{ display: "grid", gap: 12, width: 660 }}>
    {GROUPS.map(([name, content]) => (!only || only.includes(name)) && <div key={name} data-group={name} style={{ display: /small|large|boxes/.test(name) ? "contents" : "block" }}>{content}</div>)}
  </div>
);

const open = { open: true, onOpenChange: nothing, title: "면" };
const FACES: Record<string, () => ReactNode> = {
  "페이지": () => KIT,
  "외곽선 카드": () => <Card>{KIT}</Card>,
  "띄운 카드": () => <Card variant="elevated">{KIT}</Card>,
  "채운 카드": () => <Card variant="filled">{KIT}</Card>,
  "고른 카드": () => <Card isSelected>{KIT}</Card>,
  "정보 알림": () => <Alert color="info">{KIT}</Alert>,
  "중립 알림": () => <Alert color="neutral">{KIT}</Alert>,
  "오류 알림": () => <Alert color="error">{KIT}</Alert>,
  "보낸 말풍선": () => <ChatMessage side="sent">{KIT}</ChatMessage>,
  "받은 말풍선": () => <ChatMessage side="received">{KIT}</ChatMessage>,
  "모달": () => <Modal {...open} widthPx={760}>{KIT}</Modal>,
  "드로어": () => <Drawer {...open} widthPx={760}>{KIT}</Drawer>,
  "시트": () => <BottomSheet {...open}>{KIT}</BottomSheet>,
  "팝오버": () => <Popover trigger={<Button>열기</Button>} content={KIT} />,
  "툴팁": () => <Tooltip content={KIT}><Button>열기</Button></Tooltip>,
  "물음표 도움말": () => <InfoTooltip content={KIT} />,
  "토스트": () => <Button onClick={() => toast.success(<>{KIT}</>, { duration: Infinity })}>열기</Button>,
  "액션 토스트": () => <Button onClick={() => showActionToast({ message: KIT, actions: [{ label: "그대로", onClick: nothing }] })}>열기</Button>,
};

const FRUITS = [{ value: "a", label: "사과" }, { value: "b", label: "배" }, { value: "c", label: "감" }];
const ROWS = ["복사", "붙이기", "지우기"].map((label) => ({ label }));

function Opener({ name, children }: { name: string; children: (overlay: { open: boolean; onOpenChange: (open: boolean) => void }) => ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  return <><Button onClick={() => setIsOpen(true)}>{name}</Button>{children({ open: isOpen, onOpenChange: setIsOpen })}</>;
}

function Folded() {
  const [isOpen, setIsOpen] = useState(false);
  return <div style={{ width: 200 }}><Button onClick={() => setIsOpen(!isOpen)}>접는 영역</Button><Collapsible open={isOpen}><p>가방</p></Collapsible><Accordion defaultValue={["a"]} items={[{ value: "a", title: "바깥", content: <Accordion items={[{ value: "b", title: "겹친 것", content: "가방" }]} /> }]} /></div>;
}

function Chat() {
  const [lines, setLines] = useState(["처음"]);
  return (
    <div style={{ width: 200 }}>
      <Button onClick={() => setLines([...lines, "새로 온 것"])}>받기</Button>
      <Button onClick={() => { setLines((now) => [...now, "나", "답"]); setTimeout(() => setLines((now) => [...now, "덧붙임"]), 150); }}>주고받기</Button>
      <Button onClick={() => setLines(["예전 것", ...lines])}>이전 대화</Button>
      <ChatMessageList>{lines.map((line) => <ChatMessage key={line}>{line === "새로 온 것" ? <div className="ui-scrollbar" style={{ height: 20, overflow: "auto" }}><div style={{ height: 60 }}>{line}</div></div> : line}</ChatMessage>)}</ChatMessageList>
    </div>
  );
}

function Filtered() {
  const [isOpen, setIsOpen] = useState(false);
  return <div style={{ width: 200 }}><Button onClick={() => setIsOpen(!isOpen)}>필터 행</Button><Table aria-label="표" columns={[{ key: "name", header: "이름", headerFilter: <Input aria-label="이름으로 거르기" /> }]} data={[{ name: "가방" }]} showHeaderFilters={isOpen} /></div>;
}

function Period() {
  const [value, setValue] = useState<DateRange>({ from: null, to: null });
  return <DateRangePicker value={value} onValueChange={setValue}><Button>기간</Button></DateRangePicker>;
}

/** 움직이는 것과 다른 테마 안에 놓은 것. */
function Page() {
  const body = <><p>본문</p><Button>안쪽</Button>{params.has("tall") && <div style={{ height: 3000 }} />}</>;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16, padding: 24 }}>
      <div data-part="누르는 버튼"><Button style={{ width: 320 }}>저장하기</Button></div>
      <Opener name="모달">{(overlay) => <Modal {...overlay} title="모달">{body}</Modal>}</Opener>
      <Opener name="드로어">{(overlay) => <Drawer {...overlay} title="드로어" widthPx={300}>{body}</Drawer>}</Opener>
      <Opener name="시트">{(overlay) => <BottomSheet {...overlay} title="시트">{body}</BottomSheet>}</Opener>
      <Menu trigger={<Button>메뉴</Button>} items={ROWS} />
      <Popover trigger={<Button>팝오버</Button>} content={params.has("tall") ? <div className="ui-scrollbar" style={{ height: 200, overflow: "auto" }}>{body}</div> : body} />
      <Select aria-label="과일" options={FRUITS} value="b" onValueChange={nothing} />
      <Button onClick={() => toast.success("저장했어요", { id: "toast", duration: Infinity })}>토스트</Button>
      <Button onClick={() => toast.dismiss("toast")}>토스트 닫기</Button>
      <Button onClick={() => showActionToast({ message: "옮길까요?", actions: [{ label: "그대로", onClick: nothing }] })}>액션 토스트</Button>
      <Tooltip content="도움말입니다"><Button>툴팁</Button></Tooltip>
      <DatePicker value="2026-12-24" onValueChange={nothing}><Button>날짜</Button></DatePicker>
      <Period />
      <Checkbox.Line aria-label="체크박스" />
      <Radio.Group><Radio.Item name="when" value="a" defaultChecked>바로</Radio.Item><Radio.Item name="when" value="b">나중에</Radio.Item></Radio.Group>
      <Switch aria-label="스위치" />
      <Input aria-label="이름" />
      <DateInput aria-label="찍은 날" value="2026-12-24" onValueChange={nothing} />
      <TagInput aria-label="태그" className="w-60" defaultValue={["바다"]} />
      <Chat />
      <Folded />
      <Filtered />
      <Progress className="w-40" value={40} />
      <ThemeScope theme="paper">
        <div data-part="다른 테마" className="bg-bg-surface" style={{ padding: 16 }}>
          {BUTTONS}{ICONS}{STATES}{FIELDS}{MARKS}{LARGE}
          <Menu trigger={<Button>종이 메뉴</Button>} items={ROWS} />
        </div>
      </ThemeScope>
    </div>
  );
}

const CITIES = Array.from({ length: 12 }, (_, index) => ({ value: String(index), label: `도시 ${index}` }));
function Covered() {
  const [isLoading, setIsLoading] = useState(false);
  return <><Button onClick={() => setIsLoading(!isLoading)}>불러오기</Button><LoadingOverlay loading={isLoading} message="불러오는 중"><Card title="가방"><div className="h-20 bg-primary" /></Card></LoadingOverlay></>;
}
/** 그림자가 있는 작은 것과 여러 스크롤 영역. `?long=1`로 연다. */
const Long = () => (
  <div style={{ display: "grid", gap: 24, width: 600, padding: 24 }}>
    <BarChart aria-label="판매" data={[{ month: "1월", count: 4 }, { month: "2월", count: 6 }]} category="month" series={[{ key: "count", label: "사진" }]} height={160} />
    <div style={{ display: "flex", height: 200 }}><ChatMessageList>{Array.from({ length: 20 }, (_, index) => <ChatMessage key={index}>안녕</ChatMessage>)}</ChatMessageList></div>
    <Textarea aria-label="소개" defaultValue={"줄\n".repeat(60)} />
    <div style={{ height: 160 }}><SplitPane panel={<div style={{ height: 2000 }} />} defaultPanelSize={200}><div style={{ height: 2000 }} /></SplitPane></div>
    <Covered />
    <Select aria-label="도시" searchable options={CITIES} value="1" onValueChange={nothing} />
  </div>
);
/** 앱의 틀과 그 위에 뜨는 것. `?shell=1`로 연다. 메뉴 버튼은 좁은 화면에서만 있다. */
const Shell = () => (
  <AppShell navigationLabel="메뉴" sidebar={<p>사진</p>}>
    <div style={{ display: "grid", justifyItems: "start", gap: 16, minHeight: 400 }}>
      <Opener name="명령">{(overlay) => <CommandPalette {...overlay} groups={[{ items: ROWS.map((row) => ({ value: row.label, ...row, onSelect: nothing })) }]} />}</Opener>
      <InfoTooltip content="도움말입니다" />
      <SpeedDial aria-label="더하기" isFixed={false} actions={ROWS.map((row) => ({ ...row, icon: <Heart />, onSelect: nothing }))} style={{ marginTop: 220, marginLeft: 200 }} />
    </div>
  </AppShell>
);

const face: (() => ReactNode) | undefined = FACES[params.get("face") ?? ""];
createRoot(document.getElementById("root")!).render(
  <div data-ready="" className="bg-bg-page text-fg-default" style={{ minHeight: "100vh" }}>
    {/* 폭이 정해진 툴팁에서도 늘어놓은 것이 모두 면 위에 놓이게 한다. */}
    {face !== undefined && <style>{'[data-ui*="tooltip"] { width: auto !important; max-width: none !important; }'}</style>}
    {face ? <div data-face="" style={{ padding: 24, width: "fit-content" }}>{face()}</div> : params.has("shell") ? <Shell /> : params.has("long") ? <Long /> : <Page />}
    <ToastProvider />
  </div>,
);
