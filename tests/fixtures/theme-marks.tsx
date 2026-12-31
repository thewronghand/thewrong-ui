import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";

import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { CheckboxGroup } from "@/components/checkbox-group";
import { Chip } from "@/components/chip";
import { CodeBlock } from "@/components/code-block";
import { DateInput } from "@/components/date-input";
import { FileInput } from "@/components/file-input";
import { IconButton } from "@/components/icon-button";
import { Input } from "@/components/input";
import { List, ListItem } from "@/components/list";
import { Rating } from "@/components/rating";
import { SearchBox } from "@/components/search-box";
import { Select } from "@/components/select";
import { SideNav } from "@/components/side-nav";
import { Slider } from "@/components/slider";
import { Pagination, Table } from "@/components/table";
import { Tabs } from "@/components/tabs";
import { TagInput } from "@/components/tag-input";
import { ToggleButton } from "@/components/toggle-button";
import { TreeView } from "@/components/tree-view";
import { buildThemeCss } from "@/theme";
import * as themes from "@/themes";
import "@/styles/index.css";

const style = document.createElement("style");
style.textContent = Object.values(themes).map((theme) => buildThemeCss(theme).css).join("\n");
document.head.append(style);

const nothing = () => {};
const OPTIONS = [{ value: "a", label: "가" }];
const label = { "aria-label": "값" };

/** 상태만 다른 것을 같은 크기의 칸에 나란히 놓는다. 찍어서 같은 자리끼리 견준다. */
const PAIRS: Record<string, [ReactNode, ReactNode]> = {
  "토글 비활성": [<ToggleButton pressed={false}>값</ToggleButton>, <ToggleButton pressed={false} disabled>값</ToggleButton>],
  "끈 토글의 켬": [<ToggleButton pressed={false} disabled>값</ToggleButton>, <ToggleButton pressed disabled>값</ToggleButton>],
  "칩 비활성": [<Chip onSelectedChange={nothing}>값</Chip>, <Chip onSelectedChange={nothing} disabled>값</Chip>],
  "지우는 칩 비활성": [<Chip onRemove={nothing}>값</Chip>, <Chip onRemove={nothing} disabled>값</Chip>],
  "태그 비활성": [<TagInput {...label} value={["값"]} onValueChange={nothing} />, <TagInput {...label} value={["값"]} onValueChange={nothing} disabled />],
  "외곽선 아이콘 버튼 비활성": [<IconButton {...label} appearance="outlined">값</IconButton>, <IconButton {...label} appearance="outlined" disabled>값</IconButton>],
  "외곽선 버튼 비활성": [<Button appearance="outlined">값</Button>, <Button appearance="outlined" disabled>값</Button>],
  "파일 칸 비활성": [<FileInput {...label} />, <FileInput {...label} disabled />],
  "밑줄 입력 오류": [<Input {...label} variant="line" defaultValue="값" />, <Input {...label} variant="line" defaultValue="값" hasError />],
  "밑줄 선택 오류": [<Select {...label} variant="line" options={OPTIONS} value="a" onValueChange={nothing} />, <Select {...label} variant="line" options={OPTIONS} value="a" onValueChange={nothing} hasError />],
  "체크 묶음 오류": [<CheckboxGroup {...label} options={OPTIONS} value={[]} onValueChange={nothing} />, <CheckboxGroup {...label} options={OPTIONS} value={[]} onValueChange={nothing} hasError />],
  "체크 묶음 비활성 오류": [<CheckboxGroup {...label} options={OPTIONS.map((option) => ({ ...option, disabled: true }))} value={[]} onValueChange={nothing} />, <CheckboxGroup {...label} options={OPTIONS.map((option) => ({ ...option, disabled: true }))} value={[]} onValueChange={nothing} hasError />],
  "별점 비활성": [<Rating {...label} value={2} onValueChange={nothing} />, <Rating {...label} value={2} disabled onValueChange={nothing} />],
  "코드 줄 강조": [<CodeBlock code="npm i" />, <CodeBlock code="npm i" highlightedLines={[1]} />],
  "슬라이더 눈금": [<Slider {...label} value={0} onValueChange={nothing} />, <Slider {...label} value={0} snapPoints={[50]} onValueChange={nothing} />],
};

/** 키보드로 들어가면 링이 보여야 하는, 강조색으로 채운 자리. */
const FOCUSED: Record<string, ReactNode> = {
  탭: <Tabs value="a" onValueChange={nothing} items={[{ value: "a", label: "값", content: null }]} />,
  "쪽 번호": <Pagination currentPage={1} totalPages={2} onPageChange={nothing} />,
  "사이드 메뉴": <SideNav {...label} value="a" sections={[{ items: OPTIONS }]} />,
  트리: <TreeView {...label} value="a" items={OPTIONS} />,
  목록: <List><ListItem isSelected onClick={nothing}>값</ListItem></List>,
  "표의 정렬": <Table columns={[{ key: "a", header: "값", accessor: () => "값", sortable: true }]} enableSorting data={[{ id: 1 }]} />,
};

/** 줄 번호가 강조한 줄에서도 읽혀야 한다. */
const NUMBERED = <CodeBlock code="npm i" hasLineNumbers highlightedLines={[1]} />;

/** 글이 테두리에 걸치는 자리. */
const CROSSED: Record<string, ReactNode> = {
  날짜: <DateInput label="이름" value="2026-12-24" onValueChange={nothing} />,
  검색: <SearchBox fields={[{ type: "text", key: "a", label: "이름" }]} values={{ a: "값" }} onSearch={nothing} />,
  입력: <Input variant="box" label="이름" labelMode="floating" defaultValue="값" />,
  선택: <Select variant="box" label="이름" labelMode="floating" options={OPTIONS} value="a" onValueChange={nothing} />,
  "틀린 선택": <Select variant="box" label="이름" labelMode="floating" options={OPTIONS} value="a" onValueChange={nothing} hasError />,
  "찾는 선택": <Select variant="box" label="이름" labelMode="floating" searchable options={OPTIONS} value="a" onValueChange={nothing} />,
  카드: <Card title="이름" onClick={nothing} />,
};

const place = (name: string, children: ReactNode) => <div key={name} data-place={name} style={{ minHeight: 110, padding: 16 }}>{children}</div>;

createRoot(document.getElementById("root")!).render(
  <div data-ready="" style={{ display: "grid", gridTemplateColumns: "repeat(4, 280px)" }}>
    {Object.entries(PAIRS).flatMap(([name, [plain, changed]]) => [place(`${name} 전`, plain), place(`${name} 후`, changed)])}
    {Object.entries(FOCUSED).map(([name, children]) => place(name, children))}
    {place("줄 번호", NUMBERED)}
    {Object.entries(CROSSED).map(([name, children]) => place(name, children))}
    {/* 탭으로 페이지 밖에 나갔다가 돌아오지 못하는 엔진이 있어 뒤에 하나를 더 둔다. */}
    <button type="button">끝</button>
  </div>,
);
