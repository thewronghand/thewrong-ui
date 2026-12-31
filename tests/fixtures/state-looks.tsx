import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";

import { Autocomplete } from "@/components/autocomplete";
import { DateInput } from "@/components/date-input";
import { Input, PasswordInput } from "@/components/input";
import { NumberInput } from "@/components/number-input";
import { Radio } from "@/components/radio";
import { Select } from "@/components/select";
import { SideNav } from "@/components/side-nav";
import { MiniTable } from "@/components/table";
import { TagInput } from "@/components/tag-input";
import { Textarea } from "@/components/textarea";
import { TimeInput } from "@/components/time-picker";
import { buildThemeCss } from "@/theme";
import * as themes from "@/themes";
import "@/styles/index.css";

const style = document.createElement("style");
style.textContent = Object.values(themes).map((theme) => buildThemeCss(theme).css).join("\n");
document.head.append(style);

const nothing = () => {};
const label = { "aria-label": "값" };
const VARIANTS = ["box", "line", "big", "hero"] as const;
const COLUMNS = [{ key: "name", header: "이름", accessor: (row: { name: string }) => row.name }];

/** 이름이 같으면 하나만 켜지므로 저마다 다른 이름을 준다. */
const radio = (name: string, value: string, disabled: boolean) => <Radio.Item name={name} value="a" checked={value === "a"} onChange={nothing} disabled={disabled}>값</Radio.Item>;
const nav = (value: string, disabled: boolean) => <SideNav {...label} value={value} onValueChange={nothing} sections={[{ items: [{ value: "a", label: "값", disabled }] }]} />;
const table = (variant: "default" | "striped") => <MiniTable columns={COLUMNS} data={[{ name: "가" }, { name: "나" }]} variant={variant} fillEmptyRows={false} />;

/** 크기와 글이 같고 상태만 다른 둘. 눈으로 갈려야 한다. */
const PAIRS: Record<string, [ReactNode, ReactNode]> = {
  "비활성 라디오의 켬과 끔": [radio("on-off", "a", true), radio("off-off", "", true)],
  "켠 라디오의 비활성": [radio("on", "a", false), radio("on-disabled", "a", true)],
  "비활성 사이드 메뉴의 현재 항목": [nav("a", true), nav("", true)],
  "사이드 메뉴 현재 항목의 비활성": [nav("a", false), nav("a", true)],
  "시각 입력의 오류": [<TimeInput {...label} precision="minute" value="14:30" onValueChange={nothing} />, <TimeInput {...label} precision="minute" value="14:30" onValueChange={nothing} aria-invalid />],
  "시각 입력의 읽기 전용": [<TimeInput {...label} precision="minute" value="14:30" onValueChange={nothing} />, <TimeInput {...label} precision="minute" value="14:30" onValueChange={nothing} readOnly />],
  "날짜 입력의 읽기 전용": [<DateInput {...label} value="2026-01-02" onValueChange={nothing} />, <DateInput {...label} value="2026-01-02" onValueChange={nothing} readOnly />],
  ...Object.fromEntries(VARIANTS.flatMap((variant): [string, [ReactNode, ReactNode]][] => [
    [`입력 ${variant}의 읽기 전용`, [<Input {...label} variant={variant} defaultValue="값" />, <Input {...label} variant={variant} defaultValue="값" readOnly />]],
    [`입력 ${variant}의 오류`, [<Input {...label} variant={variant} defaultValue="값" />, <Input {...label} variant={variant} defaultValue="값" hasError />]],
    [`입력 ${variant}의 비활성`, [<Input {...label} variant={variant} defaultValue="값" />, <Input {...label} variant={variant} defaultValue="값" disabled />]],
  ])),
  "라벨이 낀 입력의 읽기 전용": [<Input label="이름" labelMode="floating" defaultValue="값" />, <Input label="이름" labelMode="floating" defaultValue="값" readOnly />],
  "여러 줄 입력의 읽기 전용": [<Textarea {...label} defaultValue="값" />, <Textarea {...label} defaultValue="값" readOnly />],
  "숫자 입력의 읽기 전용": [<NumberInput {...label} value={1} onValueChange={nothing} />, <NumberInput {...label} value={1} onValueChange={nothing} readOnly />],
  "자동완성의 읽기 전용": [<Autocomplete {...label} options={[]} />, <Autocomplete {...label} options={[]} readOnly />],
  "태그 입력의 읽기 전용": [<TagInput {...label} value={[]} onValueChange={nothing} />, <TagInput {...label} value={[]} onValueChange={nothing} readOnly />],
  "표의 줄무늬": [table("default"), table("striped")],
};

createRoot(document.querySelector("#root") as HTMLElement).render(
  <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(2, max-content)", padding: 16 }}>
    {Object.entries(PAIRS).map(([name, pair]) => (
      <div key={name} data-pair={name} style={{ display: "flex", gap: 24 }}>
        {pair.map((node, index) => <div key={index} style={{ width: 200 }}>{node}</div>)}
      </div>
    ))}
    {VARIANTS.map((variant) => <div key={variant} data-password={variant} style={{ width: 200 }}><PasswordInput {...label} variant={variant} defaultValue="값" /></div>)}
    {VARIANTS.map((variant) => <div key={variant} data-select={variant} style={{ width: 200 }}><Select {...label} variant={variant} options={[]} value="" onValueChange={nothing} /></div>)}
    {VARIANTS.slice(1).map((variant) => <div key={variant} data-styled={variant} style={{ width: 200 }}><Input {...label} variant={variant} className="py-3 text-center text-error-fg uppercase" defaultValue="a" /></div>)}
    <span data-ready />
  </div>,
);
