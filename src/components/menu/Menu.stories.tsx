import type { Meta, StoryObj } from "@storybook/react";
import { Copy, ExternalLink, FolderInput, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/button";
import { IconButton } from "@/components/icon-button";
import { Modal } from "@/components/modal";
import { Menu } from "./Menu";
import type { MenuEntry } from "./types";
import BasicExample from "./examples/basic";

/** 버튼을 누르면 펼쳐지는 동작 목록. ↑·↓와 첫 글자로 옮기고, →로 하위 메뉴를 연다. */
const meta: Meta<typeof Menu> = {
  title: "Components/Menu",
  component: Menu,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Menu>;

const ITEMS: MenuEntry[] = [
  { label: "이름 바꾸기", icon: <Pencil />, shortcut: "F2" },
  { label: "복제", icon: <Copy />, shortcut: "mod+d" },
  { label: "이동", icon: <FolderInput />, children: [{ label: "내 문서" }, { label: "공유 문서" }, { label: "보관함", disabled: true }] },
  { label: "새 탭에서 열기", icon: <ExternalLink />, href: "#menu" },
  { type: "separator" },
  { label: "삭제", icon: <Trash2 />, isDanger: true },
];

export const Default: Story = {
  render: () => (
    <Menu trigger={<IconButton aria-label="더보기" appearance="outlined"><MoreHorizontal /></IconButton>} items={ITEMS} />
  ),
};

export const 펼친상태: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 320 } } },
  render: () => <Menu defaultOpen trigger={<Button variant="tertiary" appearance="outlined">파일</Button>} items={ITEMS} />,
};

function CheckableMenu() {
  const [columns, setColumns] = useState<Record<string, boolean>>({ 이름: true, 금액: true, 메모: false });
  return (
    <Menu
      trigger={<Button variant="tertiary" appearance="outlined">표시할 열</Button>}
      items={[
        { type: "label", label: "열" },
        ...Object.keys(columns).map((label) => ({
          label,
          checked: columns[label],
          onCheckedChange: (checked: boolean) => setColumns({ ...columns, [label]: checked }),
        })),
      ]}
    />
  );
}

/** 체크 항목은 눌러도 메뉴가 닫히지 않는다. */
export const 체크항목: Story = { render: () => <CheckableMenu /> };

function MenuInModal() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>모달 열기</Button>
      <Modal isOpen={open} onClose={() => setOpen(false)} aria-label="메뉴가 있는 모달">
        <div className="p-6">
          <Menu trigger={<Button variant="tertiary" appearance="outlined">모달 안 메뉴</Button>} items={ITEMS} />
        </div>
      </Modal>
    </>
  );
}

export const 모달안: Story = { render: () => <MenuInModal /> };

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
