import { type ReactNode, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

import { Autocomplete } from "@/components/autocomplete";
import { Button } from "@/components/button";
import { ChatComposer } from "@/components/chat";
import { Chip } from "@/components/chip";
import { DateInput } from "@/components/date-input";
import { FileInput } from "@/components/file-input";
import { IconButton } from "@/components/icon-button";
import { Input } from "@/components/input";
import { Lightbox } from "@/components/lightbox";
import { List, ListItem } from "@/components/list";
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
style.textContent = Object.values(themes).map((theme) => buildThemeCss(theme).css).join("\n");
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
  "연타를 막는 링크": <Button as="a" href="#moved" clickThrottleMs={60000}>값</Button>,
};

/** 누를 수 있는 행 안에 버튼을 둔다. 행의 onClick이 불린 횟수를 센다. */
function PressableRow({ name, children }: { name: string; children: ReactNode }) {
  const [count, setCount] = useState(0);
  return <div data-row={name} data-count={count} onClick={() => setCount((now) => now + 1)}>{children}</div>;
}

const IMAGE = { src: "data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=", alt: "그림" };

/** 혼자 그려야 하는 것. `?only=`로 고른다. */
const ALONE: Record<string, ReactNode> = {
  search: <SearchBox fields={[{ type: "text", key: "name", label: "이름" }]} values={{}} onSearch={nothing} isSubmitting />,
  lightbox: <Lightbox images={[IMAGE, IMAGE]} open onOpenChange={nothing} />,
  rows: Object.entries(BLOCKABLE).map(([name, children]) => <PressableRow key={name} name={name}>{children}</PressableRow>),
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
