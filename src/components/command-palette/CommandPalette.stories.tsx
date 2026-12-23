import type { Meta, StoryObj } from "@storybook/react";
import { FilePlus, Home, Moon, Settings } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/button";
import { Kbd } from "@/components/kbd";
import { CommandPalette } from "./CommandPalette";
import BasicExample from "./examples/basic";

/** 검색해서 화면 이동과 동작을 실행하는 창. 보통 ⌘K로 연다. */
const meta: Meta<typeof CommandPalette> = {
  title: "Components/CommandPalette",
  component: CommandPalette,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CommandPalette>;

const noop = () => {};
const GROUPS = [
  { label: "이동", items: [
    { value: "home", label: "홈", icon: <Home />, onSelect: noop },
    { value: "settings", label: "설정", icon: <Settings />, keywords: ["환경", "preferences"], shortcut: "mod+,", onSelect: noop },
  ] },
  { label: "동작", items: [
    { value: "new", label: "새 문서", icon: <FilePlus />, description: "빈 문서로 시작합니다", shortcut: "mod+n", onSelect: noop },
    { value: "dark", label: "다크 모드 켜기", icon: <Moon />, onSelect: noop },
    { value: "locked", label: "보관함 비우기", disabled: true, onSelect: noop },
  ] },
];

function Demo({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <>
      <Button variant="tertiary" appearance="outlined" onClick={() => setOpen(true)} trailingIcon={<Kbd keys="mod+k" />}>검색</Button>
      <CommandPalette open={open} onOpenChange={setOpen} groups={GROUPS} hotkey="mod+k" />
    </>
  );
}

export const Default: Story = { render: () => <Demo /> };

export const 열린상태: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 460 } } },
  render: () => <Demo defaultOpen />,
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
