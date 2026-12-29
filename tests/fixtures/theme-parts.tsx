import type { ReactNode } from "react";

import { Accordion } from "@/components/accordion";
import { Alert } from "@/components/alert";
import { Avatar } from "@/components/avatar";
import { Badge } from "@/components/badge";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { Checkbox } from "@/components/checkbox";
import { CheckboxGroup } from "@/components/checkbox-group";
import { Chip } from "@/components/chip";
import { CodeBlock } from "@/components/code-block";
import { Divider } from "@/components/divider";
import { Kbd } from "@/components/kbd";
import { LevelMeter } from "@/components/level-meter";
import { List, ListItem } from "@/components/list";
import { Progress } from "@/components/progress";
import { RangeSlider } from "@/components/range-slider";
import { Rating } from "@/components/rating";
import { SegmentedControl } from "@/components/segmented-control";
import { Select } from "@/components/select";
import { Skeleton } from "@/components/skeleton";
import { Slider } from "@/components/slider";
import { Stat } from "@/components/stat";
import { StatusDot } from "@/components/status-dot";
import { Stepper } from "@/components/stepper";
import { MiniTable, Pagination } from "@/components/table";
import { Tabs } from "@/components/tabs";
import { Text } from "@/components/text";
import { ToggleButton } from "@/components/toggle-button";
import { TreeView } from "@/components/tree-view";

/** 테마가 색을 바꾼 면 위에서도 보이는지 재려고 늘어놓는 컴포넌트들. 테마마다 놓을 면은 각 fixture가 정한다. */
export const nothing = () => {};
export const PAIR = [{ value: "a", label: "하나" }, { value: "b", label: "둘" }];

export const APPEARANCES = ["filled", "outlined", "transparent"] as const;
export const VARIANTS = ["primary", "secondary", "tertiary", "danger"] as const;
/** 버튼은 색이 다른 면에 놓여도 호버와 누름이 보여야 한다. */
export const BOXES = (
  <div data-boxes="" style={{ display: "grid", gap: 14, justifyItems: "start" }}>
    <Chip>가방</Chip>
    <Chip onSelectedChange={nothing}>가방</Chip>
    <Badge color="neutral" variant="weak">가방</Badge>
    <Alert color="neutral" className="w-full">가방</Alert>
    <CodeBlock className="w-full" code="npm install" />
    <Stepper orientation="vertical" steps={["1", "2", "3"].map((id) => ({ id, label: "단계" }))} currentStep={0} />
    <ToggleButton>굵게</ToggleButton>
    <Select aria-label="상자" options={PAIR} value="a" onValueChange={nothing} />
    <Select aria-label="오류" options={PAIR} value="" hasError onValueChange={nothing} />
    <SegmentedControl aria-label="상자" options={PAIR} value="a" onValueChange={nothing} />
    <Slider aria-label="상자" className="w-full" value={40} onValueChange={nothing} />
    <Progress className="w-full" value={40} />
    <LevelMeter className="w-full" aria-label="상자" value={40} />
    <Skeleton className="h-6 w-full" />
    <Divider className="w-full" />
    <Card className="w-full" variant="filled">가방</Card>
    <Button variant="danger">지우기</Button>
  </div>
);
export const BUTTONS = APPEARANCES.flatMap((appearance) => VARIANTS.map((variant) => (
  <Button key={appearance + variant} size="small" variant={variant} appearance={appearance}>{`${appearance} ${variant}`}</Button>
)));

/** 색이 다른 면에 놓는 것들. 말풍선과 토스트처럼 면이 화면의 모드와 다르게 밝거나 어두우면, 제 바탕이 없는 글은 묻히기 쉽다. 테스트는 `data-part`마다 글자의 대비를 재고, 가는 글자는 흐려진 가장자리만 찍히므로 키운다. */
export const part = (name: string, content: ReactNode) => <span key={name} data-part={name} style={{ display: "inline-block", placeSelf: "start", verticalAlign: "top" }}>{content}</span>;
const COLORS = ["neutral", "primary", "success", "warning", "error", "info"] as const;
export const SMALL = <span style={{ display: "grid", gridTemplateColumns: "repeat(3, auto)", gap: 4, zoom: 1.6 }}>{[
  part("단축키", <Kbd keys="K" />),
  part("아바타", <Avatar name="가방" />),
  ...COLORS.flatMap((color) => [
    part(`${color} 칩`, <Chip color={color}>가방</Chip>),
    part(`${color} 옅은 배지`, <Badge color={color} variant="weak">가방</Badge>),
    part(`${color} 채운 배지`, <Badge color={color}>가방</Badge>),
  ]),
]}</span>;
/** 제 바탕이 없는 글. 글을 담는 면(말풍선, 툴팁, 토스트)에 놓는다. */
export const BARE = <><span style={{ display: "grid", gridTemplateColumns: "repeat(2, auto)", gap: 4, zoom: 1.6 }}>{[
  part("글", <Text>가방</Text>),
  part("옅은 글", <Text color="muted">가방</Text>),
  ...VARIANTS.map((variant) => part(`${variant} 링크`, <Button appearance="link" variant={variant}>가방</Button>)),
  part("상태 점", <StatusDot color="success">가방</StatusDot>),
  part("체크 상자", <CheckboxGroup label="가방" options={PAIR} />),
  part("수치", <Stat label="가방" value="3" />),
  part("고른 줄", <List><ListItem isSelected onClick={nothing}>가방</ListItem></List>),
  part("고르지 않은 줄", <List><ListItem onClick={nothing}>가방</ListItem></List>),
  part("고른 가지", <TreeView aria-label="고름" value="a" items={[{ value: "a", label: "가방" }]} />),
  part("고르지 않은 가지", <TreeView aria-label="고르지 않음" items={[{ value: "a", label: "가방" }]} />),
]}</span><span style={{ display: "grid", gap: 4, zoom: 1.6 }}>{[
  part("명령", <CodeBlock title="가방" code="npm" hasCopyButton={false} />),
  part("채운 카드", <Card variant="filled">가방</Card>),
]}</span></>;
/** 채우거나 그은 표시. 테스트는 `data-mark`마다 채운 것과 빈 것을 견준다. */
const mark = (name: string, content: ReactNode) => <span key={name} data-mark={name} style={{ display: "block", padding: 4, width: 130 }}>{content}</span>;
export const MARKS = <span style={{ display: "grid", gridTemplateColumns: "repeat(2, 130px)", gap: 4 }}>{[
  mark("찬 별점", <Rating aria-label="참" value={5} readOnly />),
  mark("빈 별점", <Rating aria-label="빔" value={0} readOnly />),
  mark("찬 레벨", <LevelMeter aria-label="참" value={60} />),
  mark("빈 레벨", <LevelMeter aria-label="빔" value={0} />),
  mark("찬 진행률", <Progress aria-label="참" value={100} />),
  mark("빈 진행률", <Progress aria-label="빔" value={0} />),
  mark("찬 슬라이더", <Slider aria-label="참" value={90} onValueChange={nothing} />),
  mark("빈 슬라이더", <Slider aria-label="빔" value={0} onValueChange={nothing} />),
  mark("찬 범위", <RangeSlider value={[5, 95]} onValueChange={nothing} />),
  mark("빈 범위", <RangeSlider value={[50, 50]} onValueChange={nothing} />),
  mark("탭", <Tabs defaultValue="a" items={PAIR.map((item) => ({ ...item, content: null }))} />),
  ...(["Circle", "Line", "LineTransparent"] as const).map((shape) => { const Box = Checkbox[shape]; return mark(`끈 ${shape}`, <Box aria-label={shape} />); }),
  mark("끈 회색 Line", <Checkbox.Line aria-label="회색" baseColor="neutral" />),
]}</span>;
export const LARGE = [
  part("쪽 번호", <Pagination currentPage={1} totalPages={2} onPageChange={nothing} />),
  part("줄", <List><ListItem onClick={nothing} description="아삭하다">가방</ListItem></List>),
  part("접는 줄", <Accordion items={[{ value: "a", title: "가방", content: "아삭하다" }]} defaultValue={["a"]} />),
  ...(["neutral", "success", "warning", "error", "info"] as const).map((color) => part(`${color} 알림`, <Alert color={color}>가방을 챙기세요</Alert>)),
  part("코드 상자", <CodeBlock code="npm install" />),
  part("누르는 카드", <Card variant="filled" title="가방" onClick={nothing} />),
  part("카드", <Card title="가방">설명</Card>),
  part("표", <MiniTable columns={[{ key: "name", header: "이름", accessor: () => "가방" }]} data={[{ name: "가방" }]} fillEmptyRows={false} />),
];
