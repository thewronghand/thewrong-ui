import type { Meta, StoryObj } from "@storybook/react";
import { CodeBlock } from "./CodeBlock";
import BasicExample from "./examples/basic";

/** 여러 줄 코드. 문법 강조는 `renderLine`으로 연결한다. */
const meta: Meta<typeof CodeBlock> = {
  title: "Components/CodeBlock",
  component: CodeBlock,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CodeBlock>;

const CODE = `import { Button } from "@thewrong/ui";

export function Save() {
  return <Button onClick={() => console.log("아주 길어서 옆으로 스크롤해야 하는 줄입니다. 아주 길어서 옆으로 스크롤해야 하는 줄입니다.")}>저장</Button>;
}`;

export const Default: Story = { args: { code: "npm install @thewrong/ui" } };
export const 제목과줄번호: Story = { args: { title: "Save.tsx", code: CODE, hasLineNumbers: true, highlightedLines: [3] } };
export const 줄바꿈: Story = { args: { title: "Save.tsx", code: CODE, isWrapped: true, hasLineNumbers: true } };
export const 최대높이: Story = { args: { code: Array.from({ length: 40 }, (_, index) => `line ${index + 1}`).join("\n"), maxHeight: 160, hasLineNumbers: true } };

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
