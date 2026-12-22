import type { Meta, StoryObj } from "@storybook/react";
import { FileText, Home, Settings } from "lucide-react";
import { Heading, Text } from "@/components/text";
import { SideNav } from "@/components/side-nav";
import { AppShell } from "./AppShell";
import BasicExample from "./examples/basic";

/** 머리글, 사이드바, 본문으로 이루어진 앱 화면 틀. 좁은 화면에서는 사이드바가 메뉴 버튼 뒤로 들어간다. */
const meta: Meta<typeof AppShell> = {
  title: "Layouts/AppShell",
  component: AppShell,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof AppShell>;

export const Default: Story = {
  parameters: { layout: "fullscreen", docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => (
    <AppShell
      header={<Heading level={1} size="small">내 작업실</Heading>}
      sidebar={
        <SideNav
          aria-label="주 메뉴"
          value="home"
          onValueChange={() => {}}
          sections={[
            { items: [{ value: "home", label: "홈", icon: <Home />, href: "#home" }, { value: "docs", label: "문서", icon: <FileText />, href: "#docs" }] },
            { label: "관리", items: [{ value: "settings", label: "설정", icon: <Settings />, href: "#settings" }] },
          ]}
        />
      }
      footer={<Text size="mini" color="subtle">© 2026</Text>}
    >
      <Heading level={2}>홈</Heading>
      {Array.from({ length: 30 }, (_, index) => <Text key={index}>본문 {index + 1}</Text>)}
    </AppShell>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { render: () => <BasicExample /> };
