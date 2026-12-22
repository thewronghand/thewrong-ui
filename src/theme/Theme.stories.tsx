import type { Meta, StoryObj } from "@storybook/react";
import { Plus } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Alert } from "@/components/alert";
import { Badge } from "@/components/badge";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { Checkbox } from "@/components/checkbox";
import { CodeBlock } from "@/components/code-block";
import { IconButton } from "@/components/icon-button";
import { Input } from "@/components/input";
import { Menu } from "@/components/menu";
import { Progress } from "@/components/progress";
import { Select } from "@/components/select";
import { SegmentedControl } from "@/components/segmented-control";
import { Slider } from "@/components/slider";
import { Switch } from "@/components/switch";
import { Tabs } from "@/components/tabs";
import { Heading } from "@/components/text";
import { ThemeScope } from "@/components/theme-scope";
import * as themes from "@/themes";

import {
  buildThemeCss,
  createPalette,
  defineTheme,
  describeContrastProblem,
  MOTION_PRESETS,
  PALETTE_STEPS,
  type MotionPreset,
  type ThemeInput,
} from "./index";

const noop = () => {};
const TABS = [
  { value: "all", label: "전체", content: "받은 알림 12개" },
  { value: "unread", label: "읽지 않음", content: "읽지 않은 알림 3개" },
];
const PERIODS = [
  { value: "day", label: "매일" },
  { value: "week", label: "매주" },
];

/** 테마가 바꾸는 것을 한 화면에 모은 견본. */
function Sample() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Heading level={2}>주문 관리</Heading>
        <IconButton aria-label="주문 추가" appearance="outlined" size="small"><Plus /></IconButton>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="small">저장</Button>
        <Button size="small" variant="secondary">취소</Button>
        <Button size="small" appearance="outlined">내보내기</Button>
        <Button size="small" variant="danger">삭제</Button>
        <Button size="small" disabled>비활성</Button>
        <Menu trigger={<Button size="small" variant="tertiary">더 보기</Button>} items={[{ label: "이름 바꾸기", onSelect: noop }, { label: "복제", onSelect: noop }]} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge color="primary">신규</Badge>
        <Badge color="success" variant="weak">완료</Badge>
        <Badge color="warning" variant="weak">확인 필요</Badge>
        <Badge color="error" variant="weak">실패</Badge>
        <Badge color="info" variant="weak">안내</Badge>
      </div>
      <Card title="알림 설정" description="받을 소식과 시간을 고른다.">
        <div className="flex flex-col gap-3">
          <Tabs items={TABS} aria-label="알림 종류" />
          <Input size="small" aria-label="이메일" placeholder="you@example.com" />
          <SegmentedControl value="day" onValueChange={noop} options={PERIODS} aria-label="주기" />
          <div className="flex flex-wrap items-center gap-4">
            <Checkbox.Line checked onCheckedChange={noop} label="이메일로 받기" />
            <Switch checked onCheckedChange={noop} aria-label="알림" />
          </div>
          <Progress value={64} aria-label="저장 공간" />
        </div>
      </Card>
      <Alert color="success" title="저장했습니다">바뀐 설정은 바로 적용됩니다.</Alert>
      <Alert color="error" title="결제하지 못했습니다">카드 정보를 확인해 주세요.</Alert>
    </div>
  );
}

/** 라이트와 다크를 나란히 보여 준다. */
function BothModes({ theme }: { theme: string }) {
  return (
    <div className="grid gap-4 @3xl:grid-cols-2">
      {(["light", "dark"] as const).map((mode) => (
        <ThemeScope key={mode} theme={theme} mode={mode} className="min-w-0 rounded-surface border border-border-subtle p-5">
          <Sample />
        </ThemeScope>
      ))}
    </div>
  );
}

const SEEDS = [
  { key: "accent", label: "강조", initial: "#7e43e4" },
  { key: "neutral", label: "중립", initial: "#6b7280" },
  { key: "success", label: "성공", initial: "#00c950" },
  { key: "warning", label: "주의", initial: "#f0b100" },
  { key: "error", label: "오류", initial: "#d32f2f" },
  { key: "info", label: "정보", initial: "#2563eb" },
] as const;
type Seed = (typeof SEEDS)[number]["key"];

const FONTS = [
  { value: "", label: "기본" },
  { value: 'ui-rounded, "SF Pro Rounded", system-ui, sans-serif', label: "둥근 고딕" },
  { value: "ui-serif, Georgia, serif", label: "명조" },
  { value: "ui-monospace, Menlo, Consolas, monospace", label: "고정폭" },
];
const BASES = [{ value: "", label: "처음부터" }, ...Object.keys(themes).map((name) => ({ value: name, label: name }))];
const MOTIONS: { value: MotionPreset; label: string }[] = [
  { value: "none", label: "없음" },
  { value: "fast", label: "빠르게" },
  { value: "normal", label: "보통" },
  { value: "slow", label: "느리게" },
];

interface Draft {
  base: string;
  seeds: Partial<Record<Seed, string>>;
  radius?: number;
  textBase?: number;
  ratio?: number;
  font: string;
  motion?: MotionPreset;
}

/** 고른 것만 테마 항목으로 옮긴다. */
function toInput({ seeds, radius, textBase, ratio, font, motion }: Draft): ThemeInput {
  const text = { ...(textBase !== undefined && { base: textBase }), ...(ratio !== undefined && { ratio }) };
  return {
    ...seeds,
    ...(radius !== undefined && { radius }),
    ...(Object.keys(text).length > 0 && { text }),
    ...(font !== "" && { font }),
    ...(motion !== undefined && { motion }),
  };
}

function toCode(base: string, input: ThemeInput): string {
  const lines = Object.entries(input).map(([key, value]) => {
    const text = JSON.stringify(value).replace(/"(\w+)":/g, " $1: ").replace(/}$/, " }");
    return `  ${key}: ${text},`;
  });
  return [
    'import { defineTheme } from "@thewrong/ui/theme";',
    ...(base !== "" ? [`import { ${base} } from "@thewrong/ui/themes";`] : []),
    "",
    "export default defineTheme({",
    '  name: "my-theme",',
    ...(base !== "" ? [`  extends: ${base},`] : []),
    ...lines,
    "});",
  ].join("\n");
}

function Row({ label, value, onReset, children }: { label: string; value?: string; onReset?: () => void; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex min-h-5 items-center justify-between text-xs text-fg-muted">
        <span>{label}</span>
        <span className="flex items-center gap-2 tabular-nums">
          {value}
          {onReset && <Button appearance="link" onClick={onReset}>되돌리기</Button>}
        </span>
      </div>
      {children}
    </div>
  );
}

function ThemeEditor() {
  const [draft, setDraft] = useState<Draft>({ base: "", seeds: { accent: "#0f8b8d", neutral: "#8a7f6c" }, radius: 9, font: "" });
  const change = (part: Partial<Draft>) => setDraft((previous) => ({ ...previous, ...part }));
  const input = toInput(draft);
  const base = draft.base === "" ? undefined : themes[draft.base as keyof typeof themes];
  const { css, problems } = buildThemeCss(defineTheme({ name: "my-theme", extends: base, ...input }));
  const baseSeed = (key: Seed) => {
    const value = base?.[key];
    return typeof value === "string" ? value : value?.[0];
  };
  const palette = createPalette(draft.seeds.accent ?? baseSeed("accent") ?? SEEDS[0].initial);

  return (
    <div className="@container flex flex-col gap-6">
      <style>{css}</style>
      <div className="grid gap-6 @3xl:grid-cols-[260px_minmax(0,1fr)]">
        <div className="flex flex-col gap-5">
          <Row label="시작할 테마">
            <Select aria-label="시작할 테마" size="small" options={BASES} value={draft.base} onValueChange={(name) => setDraft({ base: String(name), seeds: {}, font: "" })} />
          </Row>
          <div className="grid grid-cols-3 gap-3">
            {SEEDS.map(({ key, label, initial }) => (
              <label key={key} className="flex flex-col gap-1 text-xs text-fg-muted">
                {label}
                <input
                  type="color"
                  value={draft.seeds[key] ?? baseSeed(key) ?? initial}
                  onChange={(event) => change({ seeds: { ...draft.seeds, [key]: event.target.value } })}
                  className="h-9 w-full cursor-pointer rounded-control-small border border-border-subtle bg-bg-surface p-1"
                />
                <span className="tabular-nums">{draft.seeds[key] ?? (baseSeed(key) === undefined ? "기본" : baseSeed(key))}</span>
              </label>
            ))}
          </div>
          <Row label="모서리" value={draft.radius === undefined ? "기본" : `${draft.radius}px`} onReset={draft.radius === undefined ? undefined : () => change({ radius: undefined })}>
            <Slider aria-label="모서리" min={0} max={24} value={draft.radius ?? 7} onValueChange={(radius) => change({ radius })} />
          </Row>
          <Row label="본문 크기" value={draft.textBase === undefined ? "기본" : `${draft.textBase}px`} onReset={draft.textBase === undefined ? undefined : () => change({ textBase: undefined })}>
            <Slider aria-label="본문 크기" min={13} max={20} value={draft.textBase ?? 16} onValueChange={(textBase) => change({ textBase })} />
          </Row>
          <Row label="제목이 커지는 비율" value={draft.ratio === undefined ? "기본" : String(draft.ratio)} onReset={draft.ratio === undefined ? undefined : () => change({ ratio: undefined })}>
            <Slider aria-label="제목이 커지는 비율" min={1.05} max={1.5} step={0.05} value={draft.ratio ?? 1.2} onValueChange={(ratio) => change({ ratio })} />
          </Row>
          <Row label="글꼴">
            <Select aria-label="글꼴" size="small" options={FONTS} value={draft.font} onValueChange={(font) => change({ font: String(font) })} />
          </Row>
          <Row label="움직임">
            <SegmentedControl aria-label="움직임" value={draft.motion ?? "normal"} options={MOTIONS} onValueChange={(motion) => change({ motion: MOTION_PRESETS.find((item) => item === motion) })} />
          </Row>
        </div>
        <div className="@container flex min-w-0 flex-col gap-4">
          <div className="flex overflow-hidden rounded-surface">
            {PALETTE_STEPS.map((step) => (
              <div key={step} title={`${step} ${palette[step]}`} className="h-8 flex-1" style={{ backgroundColor: palette[step] }} />
            ))}
          </div>
          <BothModes theme="my-theme" />
        </div>
      </div>
      {problems.length > 0 && (
        <Alert color="warning" title={`읽기 어려운 색 ${problems.length}곳`}>
          {problems.map((problem) => <div key={describeContrastProblem(problem)}>{describeContrastProblem(problem)}</div>)}
        </Alert>
      )}
      <CodeBlock title="theme.mjs" code={toCode(draft.base, input)} />
      <CodeBlock title="터미널" code="npx @thewrong/ui theme theme.mjs --out theme.css" />
    </div>
  );
}

/**
 * 왼쪽에서 색과 모양을 고르면 라이트와 다크가 함께 바뀐다. 아래 코드를 파일로 저장해 CSS를 만든다.
 * 컴포넌트별 모양, 새 variant, 아이콘은 코드에 이어서 적는다.
 */
const meta: Meta = {
  title: "시작하기/테마 만들기",
  tags: ["autodocs"],
  parameters: { controls: { disable: true } },
};

export default meta;

export const 편집기: StoryObj = { render: () => <ThemeEditor /> };

/** `@thewrong/ui/themes/carrot.css`처럼 바로 불러오거나, `extends`로 이어받아 일부만 바꾼다. */
export const 완성된테마: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-8">
      {Object.keys(themes).map((name) => (
        <section key={name} className="@container flex flex-col gap-3">
          <h2 className="text-lg font-semibold text-fg-default">{name}</h2>
          <BothModes theme={name} />
        </section>
      ))}
    </div>
  ),
};
