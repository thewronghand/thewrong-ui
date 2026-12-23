import { Button } from "@thewrong/ui/button";
import { SegmentedControl } from "@thewrong/ui/segmented-control";
import { Select } from "@thewrong/ui/select";
import { Slider } from "@thewrong/ui/slider";
import { createPalette, MOTION_PRESETS, PALETTE_STEPS, type MotionPreset, type ThemeInput } from "@thewrong/ui/theme";
import * as themes from "@thewrong/ui/themes";
import type { ReactNode } from "react";

import { getBase, useLook } from "./look";

const SEEDS = [
  { key: "accent", label: "Accent", initial: "#7e43e4" },
  { key: "neutral", label: "Neutral", initial: "#6b7280" },
  { key: "success", label: "Success", initial: "#00c950" },
  { key: "warning", label: "Warning", initial: "#f0b100" },
  { key: "error", label: "Error", initial: "#d32f2f" },
  { key: "info", label: "Info", initial: "#2563eb" },
] as const;
type Seed = (typeof SEEDS)[number]["key"];

const FONTS = [
  { value: "", label: "Default" },
  { value: 'ui-rounded, "SF Pro Rounded", system-ui, sans-serif', label: "Rounded" },
  { value: "ui-serif, Georgia, serif", label: "Serif" },
  { value: "ui-monospace, Menlo, Consolas, monospace", label: "Monospace" },
];
const BASES = [{ value: "", label: "From scratch" }, ...Object.keys(themes).map((name) => ({ value: name, label: name }))];
const MOTIONS: { value: MotionPreset; label: string }[] = [
  { value: "none", label: "None" },
  { value: "fast", label: "Fast" },
  { value: "normal", label: "Normal" },
  { value: "slow", label: "Slow" },
];

/** 이름과 지금 값, 되돌리기가 있는 한 줄. */
export function Row({ label, value, onReset, children }: { label: string; value?: ReactNode; onReset?: () => void; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex min-h-5 items-center justify-between text-xs text-fg-muted">
        <span>{label}</span>
        <span className="flex items-center gap-2 tabular-nums">
          {value}
          {onReset && <Button appearance="link" onClick={onReset} aria-label={`Reset ${label}`}>Reset</Button>}
        </span>
      </div>
      {children}
    </div>
  );
}

const COLOR_INPUT = "h-9 w-full cursor-pointer rounded-control-small border border-border-subtle bg-bg-surface p-1";
export function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <input type="color" aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className={COLOR_INPUT} />;
}

const first = (value: unknown) => (typeof value === "string" ? value : Array.isArray(value) ? (value[0] as string) : undefined);

/** 기준 색, 모서리, 글자, 움직임. 모든 컴포넌트가 함께 바뀐다. */
export function EditorGlobal() {
  const { draft, setDraft } = useLook();
  const { base, input } = draft;
  /** undefined를 주면 그 항목을 지운다. */
  const change = (part: { [K in keyof ThemeInput]?: ThemeInput[K] | undefined }) =>
    setDraft({ base, input: Object.fromEntries(Object.entries({ ...input, ...part }).filter(([, value]) => value !== undefined)) });
  const changeText = (part: { base?: number; ratio?: number }) => {
    const text = Object.fromEntries(Object.entries({ ...input.text, ...part }).filter(([, value]) => value !== undefined));
    change({ text: Object.keys(text).length > 0 ? text : undefined });
  };
  const inherited = getBase(base);
  const seedOf = (key: Seed) => first(input[key]) ?? first(inherited?.[key]);
  const palette = createPalette(seedOf("accent") ?? SEEDS[0].initial);
  const { radius, motion, text } = input;

  return (
    <div className="flex flex-col gap-5">
      <Row label="Start from">
        <Select aria-label="Start from" size="small" options={BASES} value={base} onValueChange={(name) => setDraft({ base: name, input: input.components ? { components: input.components } : {} })} />
      </Row>
      <div className="grid grid-cols-3 gap-3">
        {SEEDS.map(({ key, label, initial }) => (
          <Row key={key} label={label} value={seedOf(key) ?? "Default"}>
            <ColorInput label={label} value={seedOf(key) ?? initial} onChange={(color) => change({ [key]: color })} />
          </Row>
        ))}
      </div>
      <div aria-hidden="true" className="flex overflow-hidden rounded-control-small">
        {PALETTE_STEPS.map((step) => <div key={step} title={`${step} ${palette[step]}`} className="h-5 flex-1" style={{ backgroundColor: palette[step] }} />)}
      </div>
      <Row label="Radius" value={radius === undefined ? "Default" : `${radius}px`} onReset={radius === undefined ? undefined : () => change({ radius: undefined })}>
        <Slider aria-label="Radius" min={0} max={24} value={typeof radius === "number" ? radius : 7} onValueChange={(next) => change({ radius: next })} />
      </Row>
      <Row label="Body size" value={text?.base === undefined ? "Default" : `${text.base}px`} onReset={text?.base === undefined ? undefined : () => changeText({ base: undefined })}>
        <Slider aria-label="Body size" min={13} max={20} value={text?.base ?? 16} onValueChange={(next) => changeText({ base: next })} />
      </Row>
      <Row label="Heading scale" value={text?.ratio ?? "Default"} onReset={text?.ratio === undefined ? undefined : () => changeText({ ratio: undefined })}>
        <Slider aria-label="Heading scale" min={1.05} max={1.5} step={0.05} value={text?.ratio ?? 1.2} onValueChange={(next) => changeText({ ratio: next })} />
      </Row>
      <Row label="Font">
        <Select aria-label="Font" size="small" options={FONTS} value={typeof input.font === "string" ? input.font : ""} onValueChange={(font) => change({ font: font === "" ? undefined : font })} />
      </Row>
      <Row label="Motion">
        <SegmentedControl aria-label="Motion" value={typeof motion === "string" ? motion : "normal"} options={MOTIONS} onValueChange={(next) => change({ motion: MOTION_PRESETS.find((item) => item === next) })} />
      </Row>
    </div>
  );
}
