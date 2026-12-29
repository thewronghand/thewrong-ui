import { Heart } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";

import { showActionToast } from "@/components/action-toast";
import { BottomSheet } from "@/components/bottom-sheet";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { ChatMessage } from "@/components/chat";
import { Checkbox } from "@/components/checkbox";
import { Chip } from "@/components/chip";
import { Drawer } from "@/components/drawer";
import { IconButton } from "@/components/icon-button";
import { InfoTooltip } from "@/components/info-tooltip";
import { Input } from "@/components/input";
import { List, ListItem } from "@/components/list";
import { LoadingSpinner } from "@/components/loading-spinner";
import { Menu } from "@/components/menu";
import { Modal } from "@/components/modal";
import { NumberInput } from "@/components/number-input";
import { Popover } from "@/components/popover";
import { Radio } from "@/components/radio";
import { Rating } from "@/components/rating";
import { SegmentedControl } from "@/components/segmented-control";
import { Select } from "@/components/select";
import { Slider } from "@/components/slider";
import { SpeedDial } from "@/components/speed-dial";
import { SplitPane } from "@/components/split-pane";
import { Switch } from "@/components/switch";
import { Textarea } from "@/components/textarea";
import { ThemeScope } from "@/components/theme-scope";
import { toast, ToastProvider } from "@/components/toast";
import { ToggleButton } from "@/components/toggle-button";
import { Tooltip } from "@/components/tooltip";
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
const body = <><p>본문</p><Button>안쪽</Button></>;
createRoot(document.getElementById("root")!).render(
  <div data-ready="" className="bg-bg-page text-fg-default" style={{ minHeight: "100vh" }}>
    {params.has("long") && <Long />}
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: 20, padding: 24 }}>
      <Button style={{ width: 320 }}>저장하기</Button>
      <Button variant="secondary">미루기</Button>
      <Card title="가방" style={{ width: 240 }} onClick={nothing}><Button>카드 안</Button></Card>
      <Opener name="모달">{(overlay) => <Modal {...overlay} title="모달">{body}</Modal>}</Opener>
      <Opener name="드로어">{(overlay) => <Drawer {...overlay} title="드로어" widthPx={300}>{body}</Drawer>}</Opener>
      <Opener name="시트">{(overlay) => <BottomSheet {...overlay} title="시트">{body}</BottomSheet>}</Opener>
      <Menu trigger={<Button>메뉴</Button>} items={ROWS} />
      <Popover trigger={<Button>팝오버</Button>} content={body} />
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
    </div>
    <ToastProvider />
  </div>,
);
