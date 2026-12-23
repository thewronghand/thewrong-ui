import type { Meta, StoryObj } from "@storybook/react";
import { MapPin } from "lucide-react";
import { useState } from "react";
import { Chip } from "./Chip";
import BasicExample from "./examples/basic";
import RemovableExample from "./examples/removable";

/** 고르거나 지울 수 있는 짧은 항목. 상태만 보이면 `Badge`를 쓴다. */
const meta: Meta<typeof Chip> = {
  title: "Components/Chip",
  component: Chip,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Chip>;

function FilterChips() {
  const [selected, setSelected] = useState(["서울"]);
  return (
    <div className="flex flex-wrap gap-2">
      {["서울", "부산", "제주"].map((city) => (
        <Chip
          key={city}
          leadingIcon={<MapPin />}
          selected={selected.includes(city)}
          onSelectedChange={(next) => setSelected(next ? [...selected, city] : selected.filter((item) => item !== city))}
        >
          {city}
        </Chip>
      ))}
      <Chip selected={false} onSelectedChange={() => {}} disabled>독도</Chip>
    </div>
  );
}

export const 고르기: Story = { render: () => <FilterChips /> };

export const 지우기: StoryObj = { render: () => <RemovableExample /> };

export const 색과크기: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      {(["mini", "small", "medium"] as const).map((size) => (
        <div key={size} className="flex flex-wrap gap-2">
          {(["neutral", "primary", "success", "warning", "error", "info"] as const).map((color) => (
            <Chip key={color} size={size} color={color} onRemove={() => {}}>{color}</Chip>
          ))}
        </div>
      ))}
    </div>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
