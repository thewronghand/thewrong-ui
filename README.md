<div align="center">
  <img src="https://raw.githubusercontent.com/thewronghand/thewrong-ui/main/logo.png" alt="" height="72" />
  <h1>thewrong-ui</h1>
  <p><strong>What could possibly go wrong?</strong></p>
  <p>90+ React components that can turn your app into a terminal. Or an old RPG.</p>
  <p>
    <a href="https://thewronghand.github.io/thewrong-ui/">Live demo</a> ·
    <a href="#install">Install</a> ·
    <a href="#themes">Themes</a> ·
    <a href="https://github.com/thewronghand/thewrong-ui/blob/main/README.ko.md">한국어</a>
  </p>
  <img src="https://raw.githubusercontent.com/thewronghand/thewrong-ui/main/.github/demo.gif" alt="A release dashboard in a plain light theme. Someone flips a switch labeled Terminal, and the same page becomes an amber text-mode screen. They ship on a Friday anyway." width="880" />
</div>

Same components, same markup. The theme does the rest:

```diff
- <html>
+ <html class="dark" data-theme="terminal">
```

## Install

```bash
npm install @thewrong/ui
```

```tsx
import "@thewrong/ui/styles.css"; // once, at your app's entry point
import { Button } from "@thewrong/ui/button";

export default function App() {
  return <Button onClick={() => alert("Shipped.")}>Ship it</Button>;
}
```

You need React 18 or later. You don't need Tailwind, because the styles come precompiled in that one CSS file.

About a third of the components need extra packages. Usually it's one or two: `Modal` needs `motion`. `Table` is the greedy one and needs seven. If you forget any, this tells you which:

```bash
npx @thewrong/ui doctor
```

Import from per-component paths like `@thewrong/ui/button`. Importing from `@thewrong/ui` also works, but then you have to install every optional package.

## Themes

![The same release dashboard in six themes: default, carrot, harbor, ink, rpg and terminal](https://raw.githubusercontent.com/thewronghand/thewrong-ui/main/.github/themes.png)

A theme changes more than colors. `terminal` puts buttons in brackets, draws icons in pixels and moves drawers in steps. `rpg` puts a ▶ next to the selected menu item. `paper` circles your choice in red pencil and turns into a chalkboard in the dark. `jelly` wobbles when you press it and splashes a few drops. `dither` lights every fill and panel in 4px cells, and pressing a button sends a wave out from your pointer. `riso` prints in blue and pink ink: halftone dots follow your pointer, and wherever the two inks overlap they turn purple. `gum` is neobrutalist, all black lines and pink: anything you can press lifts off its shadow on hover and drops back flat when you press it. `synth` is a synthwave sunset cut into horizontal slats: buttons are windows onto the sky, and pressing one lets a whole day go by. `akira` uses a single ink on a plain ground. Fills arrive behind streaks of light like tail lamps, loading states crackle with static, and states differ by how much is inked in rather than by color. `resol` is about resolution: it sits still in square black and white, and whatever opens, fills or gets pressed breaks into coarse colored dots before it sharpens.

Load a theme after `styles.css`, then name it on `<html>`. Every theme has a light and a dark version, and `class="dark"` picks the dark one.

```ts
import "@thewrong/ui/styles.css";
import "@thewrong/ui/themes/terminal.css";
```

`terminal`, `rpg`, `paper`, `jelly`, `dither`, `riso`, `gum`, `synth`, `akira` and `resol` look best in their own fonts, which are separate installs:

| Theme | Install | Import |
|---|---|---|
| `terminal` | `npm install @fontsource/d2coding` | `@thewrong/ui/themes/terminal-fonts.css` |
| `rpg` | `npm install @kfonts/neodgm` | `@thewrong/ui/themes/rpg-fonts.css` |
| `paper` | `npm install @fontsource-variable/noto-serif-kr @fontsource/nanum-pen-script` | `@thewrong/ui/themes/paper-fonts.css` |
| `jelly` | `npm install pretendard` | `@thewrong/ui/themes/jelly-fonts.css` |
| `dither` | `npm install pretendard` | `@thewrong/ui/themes/dither-fonts.css` |
| `riso` | `npm install pretendard` | `@thewrong/ui/themes/riso-fonts.css` |
| `gum` | `npm install @fontsource-variable/schibsted-grotesk wanted-sans` | `@thewrong/ui/themes/gum-fonts.css` |
| `synth` | `npm install pretendard` | `@thewrong/ui/themes/synth-fonts.css` |
| `akira` | `npm install @fontsource-variable/archivo pretendard` | `@thewrong/ui/themes/akira-fonts.css` |
| `resol` | `npm install pretendard` | `@thewrong/ui/themes/resol-fonts.css` |

If the drops in `jelly` are too much, set `--splash-drops: 0` on `:root`. `1` is the default and `2` makes a mess.

### Make your own

One accent color is enough. Hover, focus, tinted backgrounds and readable text on top are worked out for light and dark.

```bash
npx @thewrong/ui theme --accent "#0f766e" --out theme.css
```

To change shapes, fonts, motion, icons or single components, use `defineTheme`. The [style editor](https://thewronghand.github.io/thewrong-ui/#editor) writes that code while you click around. [Making a theme](https://github.com/thewronghand/thewrong-ui/blob/main/docs/components/theme.md) covers all of it, and [styles and themes](https://github.com/thewronghand/thewrong-ui/blob/main/docs/theming.md) covers overriding single tokens and using them in your own Tailwind setup. Both are in Korean.

## What's in the box

- **Forms**: Button, Input, Select, Autocomplete, Checkbox, Switch, Slider, TagInput, FileInput and more
- **Dates**: DateInput, DatePicker, MonthRangePicker, TimePicker
- **Overlays**: Modal, Drawer, BottomSheet, Popover, Menu, CommandPalette, Toast, ConfirmDialog and more
- **Data**: Table, List, TreeView, SearchBox, Chat and more
- **Layout and navigation**: AppShell, Card, SplitPane, SideNav, Tabs, Stepper and more
- **Display**: Badge, Progress, Skeleton, Timeline, CodeBlock, CodeDiff, Carousel, charts (bar, line, pie) and more

All of them are on the [demo site](https://thewronghand.github.io/thewrong-ui/) with code to copy.

They work with a keyboard and in Windows high contrast mode. In Next.js you can import them straight into server components. A file that passes functions as props, like `onClick`, still needs its own `"use client"`.

## Before you use it

This started as one person's library for side projects, and it still is one. You're welcome to use it. A few things to know first:

- **Built-in text comes in English and Korean.** That's the calendar's weekday names, the table's page controls, empty messages and screen reader labels. It's English unless you wrap your app in `LocaleProvider`. To use another language, [pass in your own text](https://github.com/thewronghand/thewrong-ui/blob/main/docs/components/locale-provider.md).
- **The written docs and command-line messages are in Korean.** On the demo site, the menus and examples are in English, but the component descriptions, usage notes and prop tables are Korean too.
- **Types are ESM only.** Set `moduleResolution` to `"bundler"` or `"nodenext"`. `require` works at runtime, without types.
- **It's 0.x.** Things can change between minor versions. The [changelog](https://github.com/thewronghand/thewrong-ui/blob/main/CHANGELOG.md) (in Korean) lists what to update in your app.

If something goes wrong, [open an issue](https://github.com/thewronghand/thewrong-ui/issues). English and Korean are both fine.

## Docs

The docs ship with the package, so they always match your installed version.

```bash
npx @thewrong/ui docs                # list everything
npx @thewrong/ui docs Button Modal   # usage and props
npx @thewrong/ui init                # tell your coding agent about the library, in AGENTS.md
```

You can also read them on GitHub: [naming rules](https://github.com/thewronghand/thewrong-ui/blob/main/docs/conventions.md), [choosing a component](https://github.com/thewronghand/thewrong-ui/blob/main/docs/choosing.md), [screen patterns](https://github.com/thewronghand/thewrong-ui/blob/main/docs/patterns.md), [all components](https://github.com/thewronghand/thewrong-ui/tree/main/docs/components). For language models there is [llms.txt](https://github.com/thewronghand/thewrong-ui/blob/main/llms.txt).

## Development

```bash
npm install
npm run dev        # Storybook on :6006
npm run dev:site   # demo site on :5180
npm run check:static # types, lint, tokens and docs
npm run test:changed # only the tests your changes can affect
npm run check      # everything above plus all tests. Pull requests run it too
```

The browser tests need Chromium: `npx playwright install chromium`. The rules for adding components are in [AGENTS.md](https://github.com/thewronghand/thewrong-ui/blob/main/AGENTS.md), and the rest of the development notes are in the [Korean README](https://github.com/thewronghand/thewrong-ui/blob/main/README.ko.md#개발).

## License

[MIT](https://github.com/thewronghand/thewrong-ui/blob/main/LICENSE). The Paper Myeongjo font that ships with the `paper` theme is under the [SIL Open Font License 1.1](https://github.com/thewronghand/thewrong-ui/blob/main/src/themes/fonts/paper/OFL.txt).
