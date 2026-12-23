import type { Meta, StoryObj } from "@storybook/react";
import { Plus } from "lucide-react";

import { Alert } from "@/components/alert";
import { Badge } from "@/components/badge";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { Checkbox } from "@/components/checkbox";
import { IconButton } from "@/components/icon-button";
import { Input } from "@/components/input";
import { Menu } from "@/components/menu";
import { Progress } from "@/components/progress";
import { SegmentedControl } from "@/components/segmented-control";
import { Switch } from "@/components/switch";
import { Tabs } from "@/components/tabs";
import { Heading } from "@/components/text";
import { ThemeScope } from "@/components/theme-scope";
import * as themes from "@/themes";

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

const meta: Meta = {
  title: "시작하기/완성된 테마",
  tags: ["autodocs"],
  parameters: { controls: { disable: true } },
};

export default meta;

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
