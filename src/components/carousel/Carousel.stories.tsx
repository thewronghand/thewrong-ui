import type { Meta, StoryObj } from "@storybook/react";
import { Card } from "@/components/card";
import { Carousel } from "./Carousel";

/** 옆으로 넘겨 보는 묶음. */
const meta: Meta<typeof Carousel> = {
  title: "Components/Carousel",
  component: Carousel,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Carousel>;

const SLIDES = Array.from({ length: 6 }, (_, index) => (
  <Card key={index} variant="filled" title={`슬라이드 ${index + 1}`} className="h-40">내용</Card>
));

export const Default: Story = { render: () => <Carousel aria-label="소식">{SLIDES}</Carousel> };
export const 여러개보기: Story = { render: () => <Carousel aria-label="추천" slidesPerView={3}>{SLIDES}</Carousel> };
export const 자동넘김: Story = { render: () => <Carousel aria-label="광고" autoPlayMs={3000}>{SLIDES}</Carousel> };
