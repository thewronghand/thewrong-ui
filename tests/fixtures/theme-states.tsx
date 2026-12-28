import { createRoot } from "react-dom/client";
import type { ReactNode } from "react";

import { Button } from "@/components/button";
import { Checkbox } from "@/components/checkbox";
import { Chip } from "@/components/chip";
import { FileInput } from "@/components/file-input";
import { IconButton } from "@/components/icon-button";
import { Input } from "@/components/input";
import { Progress } from "@/components/progress";
import { SearchBox } from "@/components/search-box";
import { SegmentedCodeInput } from "@/components/segmented-code-input";
import { TimeInput } from "@/components/time-picker";
import { ToggleButton } from "@/components/toggle-button";
import { buildThemeCss } from "@/theme";
import * as themes from "@/themes";
import "@/styles/index.css";

const style = document.createElement("style");
style.textContent = Object.values(themes).map((theme) => buildThemeCss(theme).css).join("\n");
document.head.append(style);

const nothing = () => {};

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
    <Case name="file-input" states={{ 평소: <FileInput />, 오류: <FileInput hasError />, 끌기: <FileInput />, 호버: <FileInput /> }} />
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
  </div>,
);
