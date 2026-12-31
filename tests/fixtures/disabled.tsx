import { cloneElement, type CSSProperties, type ReactElement, type ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { createRoot } from "react-dom/client";

import { Autocomplete } from "@/components/autocomplete";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { ChatComposer } from "@/components/chat";
import { Chip } from "@/components/chip";
import { ContextMenu } from "@/components/context-menu";
import { DateInput } from "@/components/date-input";
import { FileInput } from "@/components/file-input";
import { IconButton } from "@/components/icon-button";
import { Input } from "@/components/input";
import { Lightbox } from "@/components/lightbox";
import { List, ListItem } from "@/components/list";
import { Menu } from "@/components/menu";
import { NumberInput } from "@/components/number-input";
import { SearchBox } from "@/components/search-box";
import { Select } from "@/components/select";
import { SideNav } from "@/components/side-nav";
import { TagInput } from "@/components/tag-input";
import { Textarea } from "@/components/textarea";
import { TimeInput } from "@/components/time-picker";
import { ToggleButton } from "@/components/toggle-button";
import { Toolbar } from "@/components/toolbar";
import { TreeView } from "@/components/tree-view";
import { useClickOutside } from "@/hooks/useClickOutside";
import { buildThemeCss } from "@/theme";
import * as themes from "@/themes";
import "@/styles/index.css";

const style = document.createElement("style");
style.textContent = Object.values(themes).map((theme) => buildThemeCss(theme).css).join("\n") + ".widened::after { content: ''; position: absolute; inset: -12px; }";
document.head.append(style);

const nothing = () => {};
const label = { "aria-label": "값" };
const OPTIONS = [{ value: "a", label: "가", disabled: true }];
const APPEARANCES = ["filled", "outlined", "transparent"] as const;
const VARIANTS = ["primary", "secondary", "tertiary", "danger"] as const;

/** 누르는 것. 커서를 올려도 모양이 그대로여야 한다. */
const PRESSABLE: Record<string, ReactNode> = {
  ...Object.fromEntries(APPEARANCES.flatMap((appearance) => VARIANTS.flatMap((variant) => [
    [`버튼 ${appearance} ${variant}`, <Button appearance={appearance} variant={variant} disabled>값</Button>],
    [`아이콘 버튼 ${appearance} ${variant}`, <IconButton {...label} appearance={appearance} variant={variant} disabled>값</IconButton>],
  ]))),
  ...Object.fromEntries(VARIANTS.map((variant) => [`링크 버튼 ${variant}`, <Button appearance="link" variant={variant} disabled>값</Button>])),
  "토글 끔": <ToggleButton pressed={false} disabled>값</ToggleButton>,
  "토글 켬": <ToggleButton pressed disabled>값</ToggleButton>,
};

/** 여백까지 금지 커서여야 하는 것. */
const OTHERS: Record<string, ReactNode> = {
  칩: <Chip onSelectedChange={nothing} disabled>값</Chip>,
  "지우는 칩": <Chip onRemove={nothing} disabled>값</Chip>,
  입력: <Input {...label} disabled />,
  "여러 줄 입력": <Textarea {...label} disabled />,
  "숫자 입력": <NumberInput {...label} value={1} onValueChange={nothing} disabled />,
  선택: <Select {...label} options={OPTIONS} value="a" onValueChange={nothing} disabled />,
  자동완성: <Autocomplete {...label} options={OPTIONS} disabled />,
  "태그 입력": <TagInput {...label} value={["값"]} onValueChange={nothing} disabled />,
  "날짜 입력": <DateInput {...label} value="2026-12-24" onValueChange={nothing} disabled />,
  "시각 입력": <TimeInput {...label} precision="minute" value="14:30" onValueChange={nothing} disabled />,
  "채팅 입력": <ChatComposer {...label} onSend={nothing} disabled />,
  "파일 칸": <FileInput {...label} disabled />,
  목록: <List><ListItem onClick={nothing} disabled>값</ListItem></List>,
  "툴바 메뉴 항목": <Toolbar.MenuItem disabled>값</Toolbar.MenuItem>,
  트리: <TreeView {...label} items={OPTIONS} />,
  "사이드 메뉴": <SideNav {...label} value="" sections={[{ items: OPTIONS }]} />,
};

/** 바깥을 누른 횟수를 센다. */
function OutsideCounter() {
  const inside = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  useClickOutside(inside, () => setCount((now) => now + 1));
  return <div ref={inside} data-outside="">{count}</div>;
}

const BLOCKABLE: Record<string, ReactNode> = {
  버튼: <Button>값</Button>,
  링크: <Button as="a" href="#moved">값</Button>,
  "아이콘 버튼": <IconButton {...label}>값</IconButton>,
  "로딩 중인 버튼": <Button loading>값</Button>,
  "로딩 중인 링크": <Button as="a" href="#moved" loading>값</Button>,
  "로딩 중인 아이콘 버튼": <IconButton {...label} loading>값</IconButton>,
  "비활성인 링크": <Button as="a" href="#moved" disabled>값</Button>,
  "연타를 막는 버튼": <Button clickThrottleMs={60000}>값</Button>,
  "연타를 막는 링크": <Button as="a" href="#moved" clickThrottleMs={60000}>값</Button>,
};

/** 누를 수 있는 행 안에 버튼을 둔다. 행의 onClick이 불린 횟수를 센다. */
function PressableRow({ name, children }: { name: string; children: ReactNode }) {
  const [count, setCount] = useState(0);
  return <div data-row={name} data-count={count} style={{ padding: 12 }} onClick={() => setCount((now) => now + 1)}>{children}</div>;
}

type Pressable = ReactElement<{ children?: ReactNode; appearance?: "link"; className?: string; style?: CSSProperties }>;
const BLOCKED: Record<string, Pressable> = {
  "로딩 중인 버튼": <Button loading>값</Button>,
  "로딩 중인 링크": <Button as="a" href="#moved" loading>값</Button>,
  "비활성인 링크": <Button as="a" href="#moved" disabled>값</Button>,
};
const IMAGE = { src: "data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=", alt: "그림" };

/** 막힌 버튼이 새기 쉬운 자리. 버튼 밑에 조상이 아닌 형제가 깔리거나, 바깥이 꺼져 있다. */
const LEAKY: Record<string, (button: Pressable, onClick: () => void) => ReactNode> = {
  카드: (button, onClick) => <Card title="제목" onClick={onClick}>{cloneElement(button, { className: "relative z-1" })}</Card>,
  "링크 카드": (button) => <Card title="제목" href="#card">{cloneElement(button, { className: "relative z-1" })}</Card>,
  그림: (button, onClick) => <div onClick={onClick} style={{ position: "relative", width: 200, height: 80 }}><img alt="" src={IMAGE.src} style={{ width: 200, height: 80 }} />{cloneElement(button, { style: { position: "absolute", left: 10, top: 10 } })}</div>,
  "포인터를 끊은 덮개에서 되살린 자리": (button, onClick) => <div onClick={onClick} style={{ position: "relative", width: 200, height: 80 }}><img alt="" src={IMAGE.src} style={{ width: 200, height: 80 }} /><div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>{cloneElement(button, { className: "pointer-events-auto" })}</div></div>,
  "꺼진 바깥": (button, onClick) => <div onClick={onClick}><div aria-disabled="true">{button}</div></div>,
};
/** 버튼의 상자 밖으로 나온 내용. `data-press`가 있으면 그 위쪽 끝을, 없으면 버튼의 왼쪽 바깥을 누른다. */
const OVERFLOWING: typeof LEAKY = {
  "글자보다 큰 그림": (button, onClick) => <div onClick={onClick} style={{ fontSize: 12, padding: 20 }}>글 {cloneElement(button, { appearance: "link" }, <img data-press="" alt="" src={IMAGE.src} style={{ display: "inline", width: 40, height: 40 }} />)}</div>,
  배지: (button, onClick) => <div onClick={onClick} style={{ padding: 20 }}>{cloneElement(button, { className: "relative" }, <>값<span data-press="" style={{ position: "absolute", top: -14, right: -14, width: 20, height: 20 }}>1</span></>)}</div>,
  "넓힌 누르는 영역": (button, onClick) => <div onClick={onClick} style={{ padding: 20 }}>{cloneElement(button, { className: "relative widened" })}</div>,
};
/** 버튼이 자리만 차지하고 눌리지 않는 곳. 그 자리의 클릭은 바깥의 것이다. */
const UNSEEN: typeof LEAKY = {
  숨음: (button, onClick) => <div onClick={onClick}>{cloneElement(button, { style: { visibility: "hidden" } })}</div>,
  잘림: (button, onClick) => <div onClick={onClick} style={{ paddingBottom: 60 }}><div style={{ height: 10, overflow: "hidden" }}><div style={{ height: 20 }} />{button}</div></div>,
  "포인터를 끊은 바깥": (button, onClick) => <div onClick={onClick}><div style={{ pointerEvents: "none" }}>{button}</div></div>,
};
function Spot({ name, draw, button }: { name: string; draw: (typeof LEAKY)[string]; button: Pressable }) {
  const [count, setCount] = useState(0);
  return <div data-row={name} data-count={count} style={{ padding: 8, width: 260 }}>{draw(button, () => setCount((now) => now + 1))}</div>;
}
const drawSpots = (spots: typeof LEAKY, buttons: Record<string, Pressable>) => Object.entries(spots).flatMap(([place, draw]) =>
  Object.entries(buttons).map(([name, button]) => <Spot key={place + name} name={`${place}: ${name}`} draw={draw} button={button} />));
/** 포털로 iframe에 그린다. 그 안의 요소와 이벤트는 다른 창의 것이다. */
function Framed({ children }: { children: ReactNode }) {
  const [body, setBody] = useState<HTMLElement>();
  const ref = (frame: HTMLIFrameElement | null) => {
    const inner = frame?.contentDocument;
    if (!inner || body) return;
    for (const sheet of document.querySelectorAll("style")) inner.head.append(inner.importNode(sheet, true));
    setBody(inner.body);
  };
  return <iframe ref={ref} title="안쪽" style={{ width: 400, height: 400 }}>{body && createPortal(children, body)}</iframe>;
}
/** 자기 effect에서야 문서에 붙는 포털. `isFramed`면 다른 창의 문서로 옮겨 간다. */
function LatePortal({ isFramed = false, children }: { isFramed?: boolean; children: ReactNode }) {
  const [box] = useState(() => document.createElement("div"));
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const inner = isFramed ? frame.current?.contentDocument : document;
    if (!inner) return;
    if (isFramed) for (const sheet of document.querySelectorAll("style")) inner.head.append(inner.importNode(sheet, true));
    inner.body.append(box);
    return () => box.remove();
  }, [isFramed, box]);
  return <>{isFramed && <iframe ref={frame} title="안쪽" style={{ width: 400, height: 400 }} />}{createPortal(children, box)}</>;
}
const blockedRows = Object.entries(BLOCKED).map(([name, button]) => <PressableRow key={name} name={name}>{button}</PressableRow>);
const ITEMS = [{ label: "값", onSelect: nothing }];

/** 혼자 그려야 하는 것. `?only=`로 고른다. */
const ALONE: Record<string, ReactNode> = {
  search: <SearchBox fields={[{ type: "text", key: "name", label: "이름" }]} values={{}} onSearch={nothing} isSubmitting />,
  lightbox: <Lightbox images={[IMAGE, IMAGE]} open onOpenChange={nothing} />,
  rows: Object.entries(BLOCKABLE).map(([name, children]) => <PressableRow key={name} name={name}>{children}</PressableRow>),
  menus: Object.entries({ 버튼: <Button>값</Button>, ...BLOCKED }).map(([name, trigger]) => <div key={name} data-row={name}><Menu trigger={trigger} items={ITEMS} /></div>),
  context: Object.entries(BLOCKED).map(([name, button]) => <ContextMenu key={name} items={ITEMS}><div data-row={name} style={{ padding: 12 }}>{button}</div></ContextMenu>),
  leaky: drawSpots(LEAKY, BLOCKED),
  unseen: drawSpots(UNSEEN, { ...BLOCKED, "비활성인 버튼": <Button disabled>값</Button> }),
  overflowing: drawSpots(OVERFLOWING, BLOCKED),
  frame: <Framed>{blockedRows}</Framed>,
  late: <LatePortal>{blockedRows}</LatePortal>,
  "late-frame": <LatePortal isFramed>{blockedRows}</LatePortal>,
  outside: <><OutsideCounter /><Button disabled>버튼</Button><IconButton aria-label="아이콘" disabled>값</IconButton><ToggleButton disabled>토글</ToggleButton><p data-plain="">글</p></>,
};
const only = new URLSearchParams(location.search).get("only");

const place = (kind: string, name: string, children: ReactNode) => <div key={name} data-place={name} data-kind={kind} style={{ padding: 12 }}>{children}</div>;

createRoot(document.getElementById("root")!).render(
  only ? <div data-ready="">{ALONE[only]}</div> : <div data-ready="" style={{ display: "grid", gridTemplateColumns: "repeat(5, 220px)" }}>
    {Object.entries(PRESSABLE).map(([name, children]) => place("pressable", name, children))}
    {place("", "켠 토글", <ToggleButton pressed>값</ToggleButton>)}
    {Object.entries(OTHERS).map(([name, children]) => place("other", name, children))}
  </div>,
);
