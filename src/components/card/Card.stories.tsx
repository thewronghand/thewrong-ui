import type { Meta, StoryObj } from "@storybook/react";
import { MoreHorizontal } from "lucide-react";
import { Badge } from "@/components/badge";
import { Button } from "@/components/button";
import { IconButton } from "@/components/icon-button";
import { Card } from "./Card";
import BasicExample from "./examples/basic";
import VariantsExample from "./examples/variants";

/** 한 묶음의 내용을 담는 상자. `href`나 `onClick`을 주면 전체가 눌린다. */
const meta: Meta<typeof Card> = {
  title: "Components/Card",
  component: Card,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Card>;

export const Default: Story = {
  render: () => (
    <div className="max-w-sm">
      <Card
        title="주간 보고"
        description="12월 셋째 주"
        headerAction={<IconButton aria-label="더보기" size="small"><MoreHorizontal /></IconButton>}
        footer={<Button size="small">열기</Button>}
      >
        이번 주에 끝낸 일 12건, 남은 일 4건입니다.
      </Card>
    </div>
  ),
};

export const 종류: StoryObj = { render: () => <VariantsExample /> };

/** 전체가 링크여도 안쪽 버튼은 따로 눌린다. */
export const 누르는카드: Story = {
  render: () => (
    <div className="max-w-sm">
      <Card title="디자인 시스템" description="문서 24개" href="#card" headerAction={<IconButton aria-label="더보기" size="small"><MoreHorizontal /></IconButton>}>
        <Badge color="info" variant="weak" size="small">공유됨</Badge>
      </Card>
    </div>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
