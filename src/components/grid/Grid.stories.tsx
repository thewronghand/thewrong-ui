import type { Meta, StoryObj } from "@storybook/react";
import { Card } from "@/components/card";
import { Grid } from "./Grid";
import BasicExample from "./examples/basic";

/** 같은 폭의 칸으로 나눈다. */
const meta: Meta<typeof Grid> = {
  title: "Layouts/Grid",
  component: Grid,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Grid>;

const CARDS = Array.from({ length: 6 }, (_, index) => <Card key={index} title={`카드 ${index + 1}`} />);

export const 화면폭별: Story = { render: () => <Grid columns={{ base: 1, sm: 2, lg: 3 }}>{CARDS}</Grid> };

/** 칸이 최소 180px가 되도록 개수를 스스로 정한다. */
export const 최소폭: Story = { render: () => <Grid minItemWidth={180} gap="small">{CARDS}</Grid> };

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
