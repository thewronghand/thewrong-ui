import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

import { Button } from "@/components/button";
import { Tooltip } from "@/components/tooltip";

import { EditableText } from "./EditableText";
import BasicExample from "./examples/basic";

const meta = {
  title: "Components/EditableText",
  component: EditableText,
  tags: ["autodocs"],
  args: { value: "여름밤", "aria-label": "곡 제목", onCommit: () => {} },
} satisfies Meta<typeof EditableText>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: {
    docs: { description: { story: "글자를 누르면 입력칸이 된다. Enter나 다른 곳을 누르면 확정, Escape는 취소다." } },
  },
  render: () => {
    const [title, setTitle] = useState("여름밤");
    return <EditableText aria-label="곡 제목" value={title} className="max-w-48 font-bold" containerProps={{ className: "w-48" }} onCommit={setTitle} />;
  },
};

export const Empty: Story = {
  name: "빈 값",
  args: { value: "", "aria-label": "가수", placeholder: "가수 추가", containerProps: { className: "w-48" } },
};

export const LongText: Story = {
  name: "말줄임",
  args: { value: "아주 길어서 한 줄에 다 보이지 않는 노래 제목", className: "max-w-48 font-bold", containerProps: { className: "w-48" } },
};

export const Disabled: Story = { args: { disabled: true } };

export const Editing: Story = {
  name: "편집 중",
  args: { editing: true, containerProps: { className: "w-48" } },
};

export const EditingError: Story = {
  name: "편집 중 오류",
  args: { editing: true, hasError: true, containerProps: { className: "w-48" } },
};

export const SaveFailure: Story = {
  name: "저장 실패 (권장: 오류를 옆에 보이고 편집 유지)",
  parameters: {
    docs: {
      description: {
        story:
          "`onCommit`이 `false`를 반환하면 고친 글자를 둔 채 편집 상태를 유지한다. 빈 제목으로 확정하면 오류가 보인다. " +
          "오류는 `onEditingChange(false)`(확정·취소)에서 지운다.",
      },
    },
  },
  render: () => {
    const [title, setTitle] = useState("여름밤");
    const [error, setError] = useState<string | null>(null);
    return (
      <div className="grid w-64 gap-1">
        <EditableText
          aria-label="곡 제목"
          value={title}
          hasError={error !== null}
          onDraftChange={() => setError(null)}
          onEditingChange={(editing) => { if (!editing) setError(null); }}
          onCommit={async (next) => {
            const trimmed = next.trim();
            if (!trimmed) {
              setError("곡 제목은 비워 둘 수 없습니다.");
              return false;
            }
            await new Promise((resolve) => setTimeout(resolve, 600));
            setTitle(trimmed);
          }}
        />
        {error && <p role="alert" className="text-sm text-fg-danger">{error}</p>}
      </div>
    );
  },
};

export const HeaderWithTooltip: Story = {
  name: "머리줄에서 바깥 제어·툴팁",
  parameters: {
    docs: {
      description: {
        story:
          "`editing`을 제어해 편집 중에는 툴팁을 비운다. 글자와 입력칸의 폭이 달라 옆 요소가 움직이면 옆 버튼을 누른 클릭이 빗나갈 수 있으므로, " +
          "고정 폭 부모(`w-48`)로 감싸 버튼 자리를 고정한다.",
      },
    },
  },
  render: () => {
    const [title, setTitle] = useState("여름밤");
    const [editing, setEditing] = useState(false);
    return (
      <div className="flex items-center gap-2 text-fg-default">
        <div className="w-48">
          <Tooltip content={editing ? null : "클릭하여 편집"}>
            <EditableText aria-label="곡 제목" value={title} editing={editing} onEditingChange={setEditing} className="max-w-48 font-bold" containerProps={{ className: "w-48" }} onCommit={setTitle} />
          </Tooltip>
        </div>
        <Button size="small" variant="tertiary" appearance="outlined" onClick={() => setEditing(true)}>제목 고치기</Button>
      </div>
    );
  },
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
