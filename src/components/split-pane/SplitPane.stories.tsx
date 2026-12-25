import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "@/components/button";
import { Text } from "@/components/text";
import { SplitPane } from "./SplitPane";
import BasicExample from "./examples/basic";

/** 경계를 끌어 크기를 바꾸는 두 칸. 편집기의 옆 패널이나 아래 타임라인에 쓴다. */
const meta: Meta<typeof SplitPane> = {
  title: "Layouts/SplitPane",
  component: SplitPane,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="h-80 border border-border-subtle"><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof SplitPane>;

const lines = (name: string) => (
  <div className="p-3">{Array.from({ length: 24 }, (_, index) => <Text key={index} size="small">{name} {index + 1}</Text>)}</div>
);

export const Default: Story = { args: { panel: lines("목록"), children: lines("본문"), defaultPanelSize: 200 } };

export const 오른쪽패널: Story = {
  args: { panel: lines("설정"), children: lines("본문"), panelSide: "end", defaultPanelSize: 240, minPanelSize: 180, maxPanelSize: 360, handleLabel: "설정 폭 조절" },
};

export const 위아래: Story = {
  args: { panel: lines("타임라인"), children: lines("본문"), orientation: "vertical", panelSide: "end", defaultPanelSize: 120, minPanelSize: 80, minMainSize: 80, handleLabel: "타임라인 높이 조절" },
};

/** `panel`을 비우면 경계도 사라진다. */
export const 접기: Story = {
  render: function Render() {
    const [isShown, setIsShown] = useState(true);
    return (
      <SplitPane panel={isShown && lines("목록")} defaultPanelSize={200}>
        <div className="p-3"><Button size="small" onClick={() => setIsShown(!isShown)}>{isShown ? "목록 접기" : "목록 펴기"}</Button></div>
      </SplitPane>
    );
  },
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { render: () => <BasicExample /> };
