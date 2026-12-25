import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "@/components/button";
import { ConfirmDialog, type ConfirmOptions } from "./ConfirmDialog";
import { useConfirm } from "./use-confirm";
import BasicExample from "./examples/basic";

/** 지우거나 버리기 전에 묻는 대화상자. 보통은 `useConfirm`으로 부른다. */
const meta: Meta<typeof ConfirmDialog> = {
  title: "Components/ConfirmDialog",
  component: ConfirmDialog,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof ConfirmDialog>;

const REMOVE: ConfirmOptions = { title: "곡 삭제", description: "녹음 3개도 함께 지워집니다.\n되돌릴 수 없습니다.", confirmLabel: "삭제" };

function Ask(options: Partial<ConfirmOptions>) {
  const { confirm, dialog } = useConfirm();
  const [answer, setAnswer] = useState("");
  return (
    <>
      <Button onClick={async () => setAnswer(String(await confirm({ ...REMOVE, ...options })))}>곡 삭제</Button>
      <span className="ml-3 text-sm">{answer}</span>
      {dialog}
    </>
  );
}
const wait = () => new Promise((resolve) => setTimeout(resolve, 1200));

export const Default: Story = { render: () => <Ask /> };
export const 처리를기다림: Story = { render: () => <Ask onConfirm={wait} /> };
export const 실패: Story = {
  render: () => <Ask onConfirm={() => wait().then(() => Promise.reject(new Error("사용 중")))} errorMessage="다른 창에서 열려 있어 지우지 못했습니다." />,
};
export const 잃는것이없음: Story = { render: () => <Ask title="지금 업로드" description="파일 12개를 올립니다." confirmLabel="업로드" variant="primary" /> };

/** 열림 상태를 직접 관리한다. */
export const 직접열기: Story = {
  render: function Render() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>곡 삭제</Button>
        <ConfirmDialog {...REMOVE} open={open} onOpenChange={setOpen} />
      </>
    );
  },
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
