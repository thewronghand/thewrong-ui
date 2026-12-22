import type { Meta, StoryObj } from "@storybook/react";

import { Alert } from "@/components/alert";
import { Badge } from "@/components/badge";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { Checkbox } from "@/components/checkbox";
import { CodeBlock } from "@/components/code-block";
import { Input } from "@/components/input";
import { Progress } from "@/components/progress";
import { SegmentedControl } from "@/components/segmented-control";
import { Switch } from "@/components/switch";
import { Tabs } from "@/components/tabs";

import { buildThemeCss, createPalette, defineTheme, describeContrastProblem, PALETTE_STEPS } from "./index";
import type { RadiusPreset } from "./index";

interface PreviewArgs {
  accent: string;
  radius: RadiusPreset;
}

const noop = () => {};
const TABS = [
  { value: "all", label: "전체", content: "받은 알림 12개" },
  { value: "unread", label: "읽지 않음", content: "읽지 않은 알림 3개" },
];

function ThemePreview({ accent, radius }: PreviewArgs) {
  const isColor = /^#[\da-f]{6}$/i.test(accent);
  const color = isColor ? accent : "#111827";
  const palette = createPalette(color);
  const { css, problems } = buildThemeCss(defineTheme({ accent: color, radius }));
  const code = `import { defineTheme } from "@thewrong/ui/theme";\n\nexport default defineTheme({\n  accent: "${color}",\n  radius: "${radius}",\n});`;
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <style>{css}</style>
      <div className="flex">
        {PALETTE_STEPS.map((step) => (
          <div key={step} className="flex-1 text-center text-xs text-fg-muted">
            <div className="h-12" style={{ backgroundColor: palette[step] }} />
            {step}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button>저장</Button>
        <Button variant="secondary">취소</Button>
        <Button variant="tertiary">더 보기</Button>
        <Button variant="danger">삭제</Button>
        <Button disabled>비활성</Button>
        <Badge color="primary">신규</Badge>
        <Badge color="primary" variant="weak">
          진행 중
        </Badge>
      </div>
      <Card title="알림 설정" description="강조색이 선택과 포커스에도 이어진다.">
        <div className="flex flex-col gap-4">
          <Tabs items={TABS} aria-label="알림 종류" />
          <Input aria-label="이메일" placeholder="you@example.com" />
          <SegmentedControl value="day" onValueChange={noop} options={[{ value: "day", label: "매일" }, { value: "week", label: "매주" }]} aria-label="주기" />
          <div className="flex items-center gap-4">
            <Checkbox.Line checked onCheckedChange={noop} label="이메일로 받기" />
            <Switch checked onCheckedChange={noop} aria-label="알림" />
          </div>
          <Progress value={64} aria-label="저장 공간" />
        </div>
      </Card>
      <Alert color="info">정보 색은 강조색과 따로 정한다.</Alert>
      {problems.length > 0 && (
        <Alert color="warning" title="읽기 어려운 색">
          {problems.map((problem) => describeContrastProblem(problem)).join(" / ")}
        </Alert>
      )}
      <CodeBlock code={code} title="theme.mjs" />
    </div>
  );
}

/**
 * 아래 Controls에서 강조색과 모서리를 바꾸면 팔레트와 컴포넌트가 함께 바뀐다.
 * 만든 값은 `defineTheme`에 넣고 `npx @thewrong/ui theme`으로 CSS를 만든다.
 */
const meta: Meta<PreviewArgs> = {
  title: "시작하기/테마 만들기",
  tags: ["autodocs"],
  args: { accent: "#ffd54a", radius: "medium" },
  argTypes: {
    accent: { control: "color", description: "강조색" },
    radius: { control: "inline-radio", options: ["none", "small", "medium", "large", "full"], description: "모서리" },
  },
  render: (args) => <ThemePreview {...args} />,
};

export default meta;

export const 강조색: StoryObj<PreviewArgs> = {};
