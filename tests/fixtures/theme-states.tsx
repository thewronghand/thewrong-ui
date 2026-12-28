import { createRoot } from "react-dom/client";
import type { ReactNode } from "react";

import { Autocomplete } from "@/components/autocomplete";
import { Button } from "@/components/button";
import { Checkbox } from "@/components/checkbox";
import { CheckboxGroup } from "@/components/checkbox-group";
import { Chip } from "@/components/chip";
import { DateInput } from "@/components/date-input";
import { FileInput } from "@/components/file-input";
import { IconButton } from "@/components/icon-button";
import { Input } from "@/components/input";
import { NumberInput } from "@/components/number-input";
import { Progress } from "@/components/progress";
import { SearchBox } from "@/components/search-box";
import { SegmentedCodeInput } from "@/components/segmented-code-input";
import { MultiSelect, Select } from "@/components/select";
import { TagInput } from "@/components/tag-input";
import { Textarea } from "@/components/textarea";
import { TimeInput } from "@/components/time-picker";
import { ToggleButton } from "@/components/toggle-button";
import { buildThemeCss } from "@/theme";
import * as themes from "@/themes";
import "@/styles/index.css";

const style = document.createElement("style");
style.textContent = Object.values(themes).map((theme) => buildThemeCss(theme).css).join("\n");
document.head.append(style);

const nothing = () => {};
const OPTIONS = [{ value: "a", label: "가" }];

/** `hasError`를 받는 컴포넌트. 오류만 다르게 두 번 그린다. */
const FIELDS: Record<string, (props: { hasError: boolean; "aria-label": string }) => ReactNode> = {
  "input-line": (props) => <Input {...props} variant="line" defaultValue="값" />,
  "input-box": (props) => <Input {...props} variant="box" defaultValue="값" />,
  "input-mini": (props) => <Input {...props} variant="box" size="mini" defaultValue="값" />,
  "input-floating": (props) => <Input {...props} variant="box" label="이름" labelMode="floating" defaultValue="값" />,
  "select-line": (props) => <Select {...props} variant="line" options={OPTIONS} value="a" onValueChange={nothing} />,
  "select-box": (props) => <Select {...props} variant="box" options={OPTIONS} value="a" onValueChange={nothing} />,
  "select-floating": (props) => <Select {...props} variant="box" label="은행" labelMode="floating" options={OPTIONS} value="a" onValueChange={nothing} />,
  "multi-select": (props) => <MultiSelect {...props} variant="box" options={OPTIONS} value={["a"]} onValueChange={nothing} />,
  textarea: (props) => <Textarea {...props} defaultValue="값" />,
  "number-input": (props) => <NumberInput {...props} defaultValue={1} />,
  "date-input": (props) => <DateInput {...props} value="2026-12-24" onValueChange={nothing} />,
  autocomplete: (props) => <Autocomplete {...props} options={OPTIONS} value="가" onValueChange={nothing} />,
  "tag-input": (props) => <TagInput {...props} value={["가"]} onValueChange={nothing} />,
  "checkbox-group": (props) => <CheckboxGroup {...props} options={OPTIONS} value={[]} onValueChange={nothing} />,
  "code-line": (props) => <SegmentedCodeInput {...props} value="123456" onValueChange={nothing} variant="line" />,
};

/** 상태만 다른 같은 컴포넌트. */
function Case({ name, states }: { name: string; states: Record<string, ReactNode> }) {
  return (
    <div data-case={name} style={{ display: "grid", gap: 8, padding: 8, width: 360 }}>
      {Object.entries(states).map(([state, children]) => <div key={state} data-state={state}>{children}</div>)}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <div data-ready="">
    <Case name="file-input" states={{ 평소: <FileInput />, 오류: <FileInput hasError />, 끌기: <FileInput />, 호버: <FileInput />, "오류 끌기": <FileInput hasError />, "오류 호버": <FileInput hasError /> }} />
    <Case
      name="segmented-code-input-cell"
      states={{
        평소: <SegmentedCodeInput aria-label="평소" value="123456" onValueChange={nothing} variant="box" />,
        오류: <SegmentedCodeInput aria-label="오류" value="123456" onValueChange={nothing} variant="box" hasError />,
        비활성: <SegmentedCodeInput aria-label="비활성" value="123456" onValueChange={nothing} variant="box" disabled />,
      }}
    />
    <Case name="progress-bar" states={{ 평소: <Progress aria-label="다 참" value={100} />, 모름: <Progress aria-label="모름" /> }} />
    <Case
      name="time-input"
      states={{
        평소: <TimeInput aria-label="평소" precision="minute" value="14:30" onValueChange={nothing} />,
        "읽기 전용": <TimeInput aria-label="읽기 전용" precision="minute" value="14:30" readOnly />,
      }}
    />
    <Case name="chip" states={{ 평소: <Chip onSelectedChange={nothing}>평소</Chip>, 호버: <Chip onSelectedChange={nothing}>호버</Chip> }} />
    <Case name="toggle-button" states={{ 평소: <ToggleButton pressed>평소</ToggleButton>, 비활성: <ToggleButton pressed disabled>비활성</ToggleButton> }} />
    <Case name="button" states={{ 평소: <Button variant="secondary">평소</Button>, 비활성: <Button variant="secondary" disabled>비활성</Button> }} />
    <Case name="checkbox" states={{ 평소: <Checkbox.Circle aria-label="평소" checked={false} onCheckedChange={nothing} />, 고름: <Checkbox.Circle aria-label="고름" checked onCheckedChange={nothing} /> }} />
    <Case name="danger" states={{ 버튼: <Button variant="danger">지우기</Button>, "아이콘 버튼": <IconButton variant="danger" appearance="filled" aria-label="지우기">×</IconButton> }} />
    <Case name="exact-match" states={{ 평소: <SearchBox fields={[]} values={{}} onSearch={nothing} exactMatch={{ value: false, onChange: nothing }} /> }} />
    {(["big", "hero"] as const).map((variant) => (
      <Case
        key={variant}
        name={`input-${variant}`}
        states={{
          평소: <Input variant={variant} aria-label="평소" defaultValue="값" />,
          오류: <Input variant={variant} aria-label="오류" defaultValue="값" hasError />,
          비활성: <Input variant={variant} aria-label="비활성" defaultValue="값" disabled />,
        }}
      />
    ))}
    {Object.entries(FIELDS).map(([name, render]) => (
      <Case key={name} name={name} states={{ 평소: render({ hasError: false, "aria-label": "값" }), 오류: render({ hasError: true, "aria-label": "값" }) }} />
    ))}
  </div>,
);
