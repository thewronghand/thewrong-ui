import type { Meta, StoryObj } from "@storybook/react";
import { SkipBack as LucideSkipBack } from "lucide-react";

import { ThemeScope } from "@/components/theme-scope";
import { buildThemeCss, defineTheme, ICONS, pixelIcon } from "@/theme";

import { createIcon } from "./create-icon";
import BasicExample from "./examples/basic";
import { Icon } from "./Icon";

/** 테마를 따르는 아이콘. 색은 글자색을 따른다. */
const meta: Meta<typeof Icon> = {
  title: "Components/Icon",
  component: Icon,
  tags: ["autodocs"],
  args: { name: "play" },
};

export default meta;
type Story = StoryObj<typeof Icon>;

export const Default: Story = {};

export const 전체: Story = {
  render: () => (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-x-2 gap-y-5 text-xs text-fg-muted">
      {ICONS.map((name) => (
        <div key={name} className="flex flex-col items-center gap-2">
          <Icon name={name} className="text-fg-default" />
          {name}
        </div>
      ))}
    </div>
  ),
};

const SkipBack = createIcon("skip-back", LucideSkipBack);
const terminalIcons = defineTheme({
  name: "terminal",
  appIcons: {
    "skip-back": pixelIcon(`
      ............
      .##.......#.
      .##.....###.
      .##...#####.
      .##.#######.
      .##.#######.
      .##.#######.
      .##.#######.
      .##...#####.
      .##.....###.
      .##.......#.
      ............
    `),
  },
});

/** 목록에 없는 아이콘은 `createIcon`으로 이름을 붙이고, 테마의 `appIcons`에 그림을 적는다. 그림이 없는 테마에서는 원래 아이콘이 보인다. */
export const 앱의아이콘: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <style>{buildThemeCss(terminalIcons).css}</style>
      {["default", "terminal"].map((theme) => (
        <ThemeScope key={theme} theme={theme} className="flex items-center gap-4 border border-border-subtle p-4">
          <SkipBack />
          <Icon name="play" />
          {theme}
        </ThemeScope>
      ))}
    </div>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
