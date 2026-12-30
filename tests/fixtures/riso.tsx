import { Heart } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";

import { Accordion } from "@/components/accordion";
import { showActionToast } from "@/components/action-toast";
import { Autocomplete } from "@/components/autocomplete";
import { Badge } from "@/components/badge";
import { BottomSheet } from "@/components/bottom-sheet";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { ChatMessage } from "@/components/chat";
import { Checkbox } from "@/components/checkbox";
import { Chip } from "@/components/chip";
import { CommandPalette } from "@/components/command-palette";
import { CopyableText } from "@/components/copyable-text";
import { DatePickerBody } from "@/components/date-picker";
import { Drawer } from "@/components/drawer";
import { EditableText } from "@/components/editable-text";
import { FileInput } from "@/components/file-input";
import { IconButton } from "@/components/icon-button";
import { InfoTooltip } from "@/components/info-tooltip";
import { Input } from "@/components/input";
import { List, ListItem } from "@/components/list";
import { LoadingSpinner } from "@/components/loading-spinner";
import { Menu } from "@/components/menu";
import { Modal } from "@/components/modal";
import { MonthRangePicker } from "@/components/month-range-picker";
import { NumberInput } from "@/components/number-input";
import { Popover } from "@/components/popover";
import { Radio } from "@/components/radio";
import { Rating } from "@/components/rating";
import { SearchBox } from "@/components/search-box";
import { SegmentedControl } from "@/components/segmented-control";
import { Select } from "@/components/select";
import { SideNav } from "@/components/side-nav";
import { Slider } from "@/components/slider";
import { SpeedDial } from "@/components/speed-dial";
import { SplitPane } from "@/components/split-pane";
import { Stepper } from "@/components/stepper";
import { Switch } from "@/components/switch";
import { Pagination, Table } from "@/components/table";
import { Tabs } from "@/components/tabs";
import { Textarea } from "@/components/textarea";
import { ThemeScope } from "@/components/theme-scope";
import { toast, ToastProvider } from "@/components/toast";
import { ToggleButton } from "@/components/toggle-button";
import { Tooltip } from "@/components/tooltip";
import { TreeView } from "@/components/tree-view";
import { TypingDots } from "@/components/typing-dots";
import "@/styles/index.css";
import { buildThemeCss, defineTheme, type ThemeInput } from "@/theme";
import { paper, riso } from "@/themes";

import { BUTTONS, LARGE, MARKS, nothing, PAIR, part, SMALL, VARIANTS } from "./theme-parts";

/** 앱이 이어받아 강조색이나 빠르기를 바꾼 테마. `?extend=<이름>`으로 연다. 이름은 그대로 두어 같은 자리에 붙인다. */
const EXTENDED: Record<string, Partial<ThemeInput>> = {
  light: { accent: "#8ecae6" },
  middle: { accent: "#f97316" },
  deep: { accent: "#2563eb" },
  slow: { motion: 1.5 },
};
const params = new URLSearchParams(location.search);
const extended = EXTENDED[params.get("extend") ?? ""];
for (const theme of [extended ? defineTheme({ name: "riso", extends: riso, ...extended }) : riso, paper]) {
  const style = document.createElement("style");
  style.dataset.of = theme.name;
  const { css } = buildThemeCss(theme);
  // 점을 그리지 못하는 브라우저에서의 모양. 조건을 늘 거짓인 것으로 바꾼다.
  style.textContent = params.has("dotless") ? css.split("(corner-shape: round) or (app-region: drag) or (-moz-orient: inline)").join("(no-such-thing: 1)") : css;
  document.head.append(style);
}
document.documentElement.dataset.theme = "riso";
document.documentElement.classList.toggle("dark", params.get("mode") === "dark");

const ROWS = ["복사", "붙이기", "지우기"].map((label) => ({ label }));
/** 두 잉크가 겹친 면에 놓는 글과 버튼. */
const INSIDE = <>
  {part("글", <span>가방을 챙기세요</span>)}
  {VARIANTS.map((variant) => part(`${variant} 버튼`, <Button size="small" variant={variant} appearance="outlined">챙기기</Button>))}
  {part("채운 버튼", <Button size="small">챙기기</Button>)}
</>;

function Opener({ name, children }: { name: string; children: (overlay: { open: boolean; onOpenChange: (open: boolean) => void }) => ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  return <><Button onClick={() => setIsOpen(true)}>{name}</Button>{children({ open: isOpen, onOpenChange: setIsOpen })}</>;
}

function Picks() {
  const [size, setSize] = useState("a");
  const [isOn, setIsOn] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [volume, setVolume] = useState(20);
  const name = useId();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16, width: 700 }}>
      <Checkbox.Line aria-label="체크박스" />
      <Radio.Group><Radio.Item name={name} value="a" defaultChecked>바로</Radio.Item><Radio.Item name={name} value="b">나중에</Radio.Item></Radio.Group>
      <Switch aria-label="스위치" />
      <Chip selected={isOn} onSelectedChange={setIsOn}>가방</Chip>
      <ToggleButton pressed={isPressed} onPressedChange={setIsPressed}>굵게</ToggleButton>
      <SegmentedControl aria-label="크기" options={PAIR} value={size} onValueChange={setSize} />
      <Slider aria-label="소리" className="w-40" value={volume} onValueChange={setVolume} />
      <Rating aria-label="별점" value={3} readOnly />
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

const COLORS = ["neutral", "primary", "success", "warning", "error", "info"] as const;
const LINES = Array.from({ length: 30 }, (_, id) => ({ id, ...Object.fromEntries(["a", "b", "c", "d"].map((key) => [key, `████ ${key}${id}`])) }));
const Columns = () => <Table className="w-full min-w-0" data={LINES} getRowId={(row) => row.id} columns={["a", "b", "c", "d"].map((key) => ({ key, header: key, accessor: (row: Record<string, unknown>) => String(row[key]), width: 200, sticky: key === "a" }))} />;
/** 상태의 색으로 칠한 면과 그 위의 글자색. */
const FILLS = [
  ["primary", "bg-primary text-fg-on-primary"], ["success", "bg-success text-fg-on-success"], ["warning", "bg-warning text-fg-on-warning"],
  ["error", "bg-error text-fg-on-error"], ["info", "bg-info text-fg-on-info"],
] as const;
/** 갈래마다 다르게 보여야 하는 것과, 겹쳐 놓이는 것. `?parts=1`이면 이것만 그린다. */
const Parts = () => (
  <div style={{ display: "grid", gap: 20, padding: 24, justifyItems: "start" }}>
    <div className="flex gap-2">{COLORS.map((color) => part(`칩 ${color}`, <Chip color={color}>가방</Chip>))}</div>
    <div className="flex gap-2">{(["neutral", "success", "warning", "error"] as const).map((color) => part(`고른 칩 ${color}`, <Chip color={color} selected onSelectedChange={nothing}>가방</Chip>))}</div>
    {(["fill", "weak"] as const).map((variant) => <div key={variant} className="flex gap-2">{COLORS.map((color) => part(`배지 ${variant} ${color}`, <Badge color={color} variant={variant}>가방</Badge>))}</div>)}
    {(["filled", "outlined"] as const).map((appearance) => <div key={appearance} className="flex gap-2">{VARIANTS.map((variant) => part(`버튼 ${appearance} ${variant}`, <Button appearance={appearance} variant={variant}>가방</Button>))}</div>)}
    <div className="flex gap-10">{(["outlined", "elevated", "filled"] as const).map((variant) => part(`카드 ${variant}`, <Card variant={variant} style={{ width: 160 }}>가방</Card>))}</div>
    <div className="flex gap-10">
      <Card data-part="누르는 카드" title="누르는 카드" headerAction={<button type="button">맨 버튼</button>} footer={<span>바닥글</span>} style={{ width: 420 }} onClick={nothing}>
        <div style={{ display: "flex", gap: 12, position: "relative", zIndex: 1 }}>
          <Button variant="tertiary" appearance="transparent">투명</Button><Button disabled>꺼짐</Button><Button appearance="link">링크</Button><Checkbox.Line aria-label="체크" /><Switch aria-label="스위치" /><Input aria-label="입력" className="w-20" />
        </div>
      </Card>
      <Card data-part="링크 카드" title="링크 카드" href="#card" style={{ width: 200 }}>본문</Card>
    </div>
    <SearchBox fields={[{ key: "name", label: "이름", type: "text" }, { key: "kind", label: "종류", type: "select", options: PAIR }]} values={{}} onSearch={nothing} />
    <div className="flex gap-10">
      <Stepper orientation="vertical" currentStep={1} steps={[{ id: "1", label: "하나" }, { id: "2", label: "둘" }, { id: "3", label: "셋" }, { id: "4", label: "넷", skipped: true }]} />
      <div className="grid gap-3" style={{ fontSize: 40 }}>
        {part("종이의 점", <TypingDots label="쓰는 중" />)}
        {FILLS.map(([name, className]) => part(`${name} 면의 점`, <span className={className}><TypingDots label="쓰는 중" /></span>))}
        <ChatMessage side="sent">{part("보낸 말풍선의 점", <TypingDots label="쓰는 중" />)}</ChatMessage>
        <ChatMessage side="received">{part("받은 말풍선의 점", <TypingDots label="쓰는 중" />)}</ChatMessage>
      </div>
      <div className="grid gap-3">
        <div data-part="켠 고르기"><SegmentedControl aria-label="켬" options={PAIR} value="a" onValueChange={nothing} /></div>
        <div data-part="끈 고르기"><SegmentedControl aria-label="끔" disabled options={PAIR} value="a" onValueChange={nothing} /></div>
        <fieldset data-part="묶어 끈 고르기" disabled><SegmentedControl aria-label="묶어 끔" options={PAIR} value="a" onValueChange={nothing} /></fieldset>
      </div>
      <Button onClick={() => showActionToast({ message: "새 버전이 있어요", backdrop: false, actions: [{ label: "새로 고치기", onClick: nothing }] })}>알림</Button>
    </div>
    <div data-part="표" style={{ width: 480, height: 260, display: "flex" }}><Columns /></div>
  </div>
);
/** 커서를 올리면 점이 돋는 것 전부와, 그 안의 글과 아이콘. 화면과 보낸 말풍선 안에 같은 것을 놓는다. `?hover=1`이면 이것만 그린다. */
const HOVERED = (
  <div style={{ display: "grid", gap: 10, width: 800, justifyItems: "start" }}>
    {(["filled", "outlined", "transparent"] as const).map((appearance) => <div key={appearance} className="flex gap-2">{VARIANTS.map((variant) => <Button key={variant} appearance={appearance} variant={variant}>가방</Button>)}{VARIANTS.map((variant) => <IconButton key={variant} aria-label={variant} appearance={appearance} variant={variant}><Heart /></IconButton>)}</div>)}
    <div className="flex gap-2">{(["neutral", "success", "warning", "error"] as const).map((color) => <Chip key={color} color={color} selected={false} onSelectedChange={nothing}>가방</Chip>)}<ToggleButton>굵게</ToggleButton><EditableText aria-label="제목" value="제목" onCommit={nothing} /><CopyableText value="A-1222" /><Pagination currentPage={1} totalPages={3} onPageChange={nothing} /></div>
    <div className="flex gap-4">{(["outlined", "elevated", "filled"] as const).map((variant) => <Card key={variant} variant={variant} title="제목" description="설명" headerAction={<span>옆글</span>} footer={<span>바닥글</span>} style={{ width: 170 }} onClick={nothing}>본문 <span className="text-fg-accent">강조</span></Card>)}<div style={{ width: 220 }}><FileInput label="파일" description="5MB까지" /></div></div>
    <div className="flex gap-4">
      <div style={{ width: 180 }}><Tabs aria-label="탭" items={PAIR.map((item) => ({ ...item, content: "" }))} /><SegmentedControl aria-label="크기" options={PAIR} value="a" onValueChange={nothing} /></div>
      <div style={{ width: 180 }}><Accordion items={[{ value: "a", title: "언제 와요", content: "이틀" }]} /><List><ListItem description="설명" onClick={nothing}>줄</ListItem><ListItem isSelected onClick={nothing}>고른 줄</ListItem></List></div>
      <div style={{ width: 180 }}><TreeView aria-label="폴더" defaultValue="c" defaultExpanded={["p"]} items={[{ value: "p", label: "사진", icon: <Heart />, children: [{ value: "c", label: "표지", icon: <Heart /> }] }]} /></div>
      <div style={{ width: 180 }}><SideNav aria-label="메뉴" value="a" sections={[{ items: [{ value: "a", label: "지금 자리", icon: <Heart /> }, { value: "b", label: "다른 자리", icon: <Heart /> }] }]} /></div>
    </div>
  </div>
);
const Hovered = () => (
  <div style={{ display: "grid", gap: 20, padding: 24, justifyItems: "start" }}>
    <div data-part="좁은 줄" className="flex gap-2 overflow-x-auto" style={{ width: 340 }}>{["전체 보기", "가방", "신발", "모자와 장갑", "여름옷", "겨울옷", "새로 온 것"].map((label) => <Chip key={label} selected={label === "가방"} onSelectedChange={nothing}>{label}</Chip>)}</div>
    <div data-hovered="화면">{HOVERED}</div>
    <ChatMessage side="sent"><div data-hovered="말풍선">{HOVERED}</div></ChatMessage>
    <div data-hovered="달력" style={{ width: 300 }}><DatePickerBody initialValue="2026-10-15" onApply={nothing} onClose={nothing} /></div>
    <div className="flex gap-4">
      <MonthRangePicker value={{ from: { year: 2026, month: 2 }, to: { year: 2026, month: 5 } }} onValueChange={nothing}><Button>기간</Button></MonthRangePicker>
      <Menu trigger={<Button>차림</Button>} items={[{ label: "복사", icon: <Heart />, onSelect: nothing }, { label: "보내기", children: [{ label: "메일", onSelect: nothing }] }, { label: "지우기", icon: <Heart />, isDanger: true, onSelect: nothing }]} />
      <Select aria-label="과일" options={PAIR} value="b" onValueChange={nothing} />
      <SpeedDial isFixed={false} aria-label="더하기" icon={<Heart />} actions={[{ label: "사진", icon: <Heart />, onSelect: nothing }]} />
      <Autocomplete aria-label="도시" options={PAIR} value="" onValueChange={nothing} />
      <SearchBox fields={[{ key: "kind", label: "종류", type: "multiSelect", options: PAIR }]} values={{}} onSearch={nothing} />
      <Opener name="명령">{(overlay) => <CommandPalette {...overlay} groups={[{ label: "갈 곳", items: [{ value: "a", label: "처음", description: "설명", icon: <Heart />, onSelect: nothing }, { value: "b", label: "둘째", description: "설명", icon: <Heart />, onSelect: nothing }] }]} />}</Opener>
    </div>
  </div>
);
const body = <><p>본문</p><Button>안쪽</Button>{params.has("tall") && <div style={{ height: 3000 }} />}</>;
createRoot(document.getElementById("root")!).render(
  <div data-ready="" className="bg-bg-page text-fg-default" style={{ minHeight: "100vh" }}>
    {params.has("long") && <Long />}
    {params.has("parts") ? <Parts /> : params.has("hover") ? <Hovered /> : <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: 20, padding: 24 }}>
      <Button style={{ width: 320 }}>저장하기</Button>
      <Button variant="secondary">미루기</Button>
      <Card title="가방" style={{ width: 240 }} onClick={nothing}><Button>카드 안</Button></Card>
      <Opener name="모달">{(overlay) => <Modal {...overlay} title="모달">{body}</Modal>}</Opener>
      <Opener name="드로어">{(overlay) => <Drawer {...overlay} title="드로어" widthPx={300}>{body}</Drawer>}</Opener>
      <Opener name="시트">{(overlay) => <BottomSheet {...overlay} title="시트">{body}</BottomSheet>}</Opener>
      <Menu trigger={<Button>메뉴</Button>} items={ROWS} />
      <Popover trigger={<Button>팝오버</Button>} content={params.has("tall") ? <div className="ui-scrollbar" style={{ height: 200, overflow: "auto" }}>{body}</div> : body} />
      <Select aria-label="과일" options={PAIR} value="b" onValueChange={nothing} />
      <Button onClick={() => toast.success(<>{INSIDE}</>, { id: "toast", duration: Infinity })}>토스트</Button>
      <Button onClick={() => toast.dismiss("toast")}>토스트 닫기</Button>
      <Button onClick={() => showActionToast({ message: part("글", <span>옮길까요?</span>), actions: [{ label: "그대로", onClick: nothing }, { label: "옮기기", onClick: nothing }] })}>액션 토스트</Button>
      <Tooltip content={INSIDE}><Button>툴팁</Button></Tooltip>
      <InfoTooltip content={INSIDE} />
      <Picks />
      <Input aria-label="이름" className="w-60" />
      <Input aria-label="줄 칸" variant="line" className="w-60" />
      <NumberInput aria-label="개수" value={2} onValueChange={nothing} className="w-60" />
      <LoadingSpinner message="" />
      <div style={{ width: 300 }}><List><ListItem onClick={nothing}>줄</ListItem></List></div>
      <div data-part="말풍선" style={{ width: 640 }}><ChatMessage side="sent">{INSIDE}</ChatMessage></div>
      {(["light", "dark"] as const).map((mode) => <ThemeScope key={mode} mode={mode} data-part={`안쪽 ${mode}`} className="bg-bg-page" style={{ padding: 8 }}><Chip selected onSelectedChange={nothing}>가방</Chip><ChatMessage side="sent">안쪽</ChatMessage></ThemeScope>)}
      <SpeedDial aria-label="더하기" actions={[{ label: "사진", icon: <Heart />, onSelect: nothing }, { label: "글", icon: <Heart />, onSelect: nothing }]} />
      <ThemeScope theme="paper">
        <div data-part="다른 테마" className="bg-bg-surface" style={{ padding: 16 }}>
          {BUTTONS}<IconButton aria-label="하트"><Heart /></IconButton>{SMALL}{MARKS}{LARGE}<Picks /><Input aria-label="종이 이름" /><ChatMessage side="sent">안쪽</ChatMessage>
        </div>
      </ThemeScope>
    </div>}
    <ToastProvider />
  </div>,
);
