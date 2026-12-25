import type { Meta, StoryObj } from "@storybook/react";

import { DatePicker } from "@/components/date-picker";
import { Button } from "@/components/button";
import { PaginationFooter } from "@/components/table/components/PaginationFooter";
import { en } from "@/locale/en";
import { ko } from "@/locale/ko";

import { LocaleProvider } from "./LocaleProvider";
import BasicExample from "./examples/basic";

/** 컴포넌트가 스스로 쓰는 글의 언어를 정한다. */
const meta: Meta<typeof LocaleProvider> = {
  title: "Components/LocaleProvider",
  component: LocaleProvider,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof LocaleProvider>;

const noop = () => {};

function Sample() {
  return (
    <div className="grid gap-4">
      <div>
        <DatePicker value="2026-12-25"><Button size="small" variant="secondary">2026-12-25</Button></DatePicker>
      </div>
      <PaginationFooter currentPage={1} totalPages={12} totalElements={1204} pageSize={30} onPageChange={noop} onPageSizeChange={noop} />
    </div>
  );
}

export const 영어: Story = { args: { messages: en }, render: (args) => <LocaleProvider {...args}><Sample /></LocaleProvider> };
export const 한국어: Story = { args: { messages: ko }, render: (args) => <LocaleProvider {...args}><Sample /></LocaleProvider> };

/** 몇 개만 바꾼다. */
export const 일부만바꾸기: Story = {
  args: { messages: { ...ko, totalCount: (count) => `모두 ${count.toLocaleString()}개` } },
  render: (args) => <LocaleProvider {...args}><Sample /></LocaleProvider>,
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { render: () => <BasicExample /> };
