import type { Meta, StoryObj } from "@storybook/react";
import { Badge } from "@/components/badge";
import { Button } from "@/components/button";
import { Stack } from "./Stack";
import BasicExample from "./examples/basic";

/** 한 방향으로 늘어놓고 간격을 준다. */
const meta: Meta<typeof Stack> = {
  title: "Layouts/Stack",
  component: Stack,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Stack>;

export const Default: Story = {
  render: () => <Stack><Button>첫째</Button><Button>둘째</Button><Button>셋째</Button></Stack>,
};

export const 가로: Story = {
  render: () => (
    <Stack direction="row" justify="between" align="center">
      <Badge>왼쪽</Badge>
      <Stack direction="row" gap="small"><Button size="small">취소</Button><Button size="small">저장</Button></Stack>
    </Stack>
  ),
};

/** 좁은 화면에서는 세로, 넓은 화면에서는 가로가 된다. */
export const 반응형: Story = {
  render: () => <Stack direction="responsive" gap="large"><Button>첫째</Button><Button>둘째</Button></Stack>,
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
