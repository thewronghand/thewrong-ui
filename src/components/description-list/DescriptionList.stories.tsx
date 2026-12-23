import type { Meta, StoryObj } from "@storybook/react";
import { Badge } from "@/components/badge";
import { DescriptionList } from "./DescriptionList";
import BasicExample from "./examples/basic";

/** 이름과 값을 짝지어 보인다. 상세 화면의 읽기 전용 정보에 쓴다. */
const meta: Meta<typeof DescriptionList> = {
  title: "Components/DescriptionList",
  component: DescriptionList,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof DescriptionList>;

const ITEMS = [
  { label: "주문 번호", value: "A-20261222-001" },
  { label: "상태", value: <Badge color="success" variant="weak" size="small">배송 완료</Badge> },
  { label: "받는 곳", value: "서울특별시 중구 세종대로 110 아주 길어서 줄이 바뀌는 주소입니다" },
  { label: "메모", value: null },
];

export const Default: Story = { args: { items: ITEMS } };
export const 구분선: Story = { args: { items: ITEMS, isDivided: true } };
export const 여러열: Story = { args: { items: ITEMS, orientation: "vertical", columns: 2 } };

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
