import type { Meta, StoryObj } from "@storybook/react";
import { CodeDiff } from "./CodeDiff";
import BasicExample from "./examples/basic";

/** 두 글의 차이를 줄 단위로 보인다. */
const meta: Meta<typeof CodeDiff> = {
  title: "Components/CodeDiff",
  component: CodeDiff,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CodeDiff>;

const COMMON = Array.from({ length: 12 }, (_, index) => `  "option${index}": ${index},`).join("\n");
const BEFORE = `{\n  "name": "demo",\n  "port": 3000,\n${COMMON}\n  "debug": true\n}\n`;
const AFTER = `{\n  "name": "demo",\n  "port": 8080,\n  "host": "localhost",\n${COMMON}\n  "log": "info"\n}\n`;

export const Default: Story = { args: { title: "config.json", before: BEFORE, after: AFTER } };
export const 나란히보기: Story = { args: { title: "config.json", before: BEFORE, after: AFTER, view: "split" } };
export const 새파일: Story = { args: { title: "new.txt", before: "", after: "첫 줄\n둘째 줄\n" } };
export const 차이없음: Story = { args: { title: "same.txt", before: "같음", after: "같음" } };

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
