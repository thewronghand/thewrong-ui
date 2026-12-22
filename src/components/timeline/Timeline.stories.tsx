import type { Meta, StoryObj } from "@storybook/react";
import { Check, Truck } from "lucide-react";
import { Timeline } from "./Timeline";

/** 일어난 일을 시간 순서로 보인다. 앞으로 거칠 단계는 `Stepper`를 쓴다. */
const meta: Meta<typeof Timeline> = {
  title: "Components/Timeline",
  component: Timeline,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Timeline>;

export const Default: Story = {
  args: {
    items: [
      { title: "배송 완료", time: "오늘 14:20", description: "문 앞에 두었습니다.", icon: <Check />, color: "success" },
      { title: "배송 출발", time: "오늘 09:05", icon: <Truck />, color: "primary" },
      { title: "상품 준비", time: "어제 18:40", description: "물류 센터에서 포장했습니다." },
      { title: "주문 접수", time: "어제 11:12" },
    ],
  },
};
