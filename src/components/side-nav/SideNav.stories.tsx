import type { Meta, StoryObj } from "@storybook/react";
import { FileText, Home, Users } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/badge";
import { SideNav } from "./SideNav";
import BasicExample from "./examples/basic";

/** 화면 옆에 세로로 놓는 메뉴. 하위 항목은 접고 펼친다. */
const meta: Meta<typeof SideNav> = {
  title: "Components/SideNav",
  component: SideNav,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof SideNav>;

function Demo() {
  const [value, setValue] = useState("weekly");
  return (
    <div className="w-60">
      <SideNav
        aria-label="주 메뉴"
        value={value}
        onValueChange={setValue}
        sections={[
          { items: [
            { value: "home", label: "홈", icon: <Home /> },
            { value: "docs", label: "문서", icon: <FileText />, children: [{ value: "weekly", label: "주간 보고" }, { value: "notes", label: "회의록" }] },
          ] },
          { label: "관리", items: [
            { value: "members", label: "멤버", icon: <Users />, badge: <Badge size="xsmall" color="primary">3</Badge> },
            { value: "billing", label: "결제", disabled: true },
          ] },
        ]}
      />
    </div>
  );
}

export const Default: Story = { render: () => <Demo /> };

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
