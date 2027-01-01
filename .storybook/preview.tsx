import type { Decorator, Preview } from "@storybook/react";
import { LocaleProvider, ko } from "@/components/locale-provider";
import { ToastProvider } from "@/components/toast";
import "@/styles/index.css";
import "./preview.css";
import { buildThemeCss } from "@/theme";
import * as themes from "@/themes";
import "@/themes/fonts/dither.css";
import "@/themes/fonts/akira.css";
import "@/themes/fonts/gum.css";
import "@/themes/fonts/jelly.css";
import "@/themes/fonts/paper.css";
import "@/themes/fonts/riso.css";
import "@/themes/fonts/rpg.css";
import "@/themes/fonts/synth.css";
import "@/themes/fonts/resol.css";
import "@/themes/fonts/terminal.css";

const themeStyle = document.createElement("style");
themeStyle.textContent = Object.values(themes).map((theme) => buildThemeCss(theme).css).join("\n");
document.head.append(themeStyle);

/**
 * 다크·테마 토글을 story 루트(iframe의 `<html>`)에 반영한다.
 * - colorMode: `.dark` 클래스 하나로 다크 전환(시맨틱 토큰·`dark:` 유틸 공통 트리거).
 * - theme: `data-theme` 속성. "default"면 속성을 지운다.
 * URL 쿼리 `globals=colorMode:dark;theme:default`로도 켤 수 있다(스크린샷 스크립트가 쓴다).
 * docs 페이지도 같은 iframe 문서라 같은 데코레이터로 반영된다.
 */
const withColorModeAndTheme: Decorator = (Story, context) => {
  const root = document.documentElement;
  root.classList.toggle("dark", context.globals.colorMode === "dark");
  root.classList.add("ui-scrollbar"); // 캔버스의 스크롤바도 테마를 따른다.
  const theme = context.globals.theme;
  if (typeof theme === "string" && theme !== "default") {
    root.setAttribute("data-theme", theme);
  } else {
    root.removeAttribute("data-theme");
  }
  return <Story />;
};

const preview: Preview = {
  globalTypes: {
    colorMode: {
      description: "라이트/다크 (.dark 클래스)",
      toolbar: {
        title: "Color mode",
        icon: "mirror",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
    theme: {
      description: "테마 (data-theme 속성)",
      toolbar: {
        title: "Theme",
        icon: "paintbrush",
        items: [
          { value: "default", title: "Default" },
          { value: "quiet", title: "Quiet" },
          { value: "high-contrast", title: "High contrast" },
          ...Object.keys(themes).map((name) => ({ value: name, title: name[0]!.toUpperCase() + name.slice(1) })),
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    colorMode: "light",
    theme: "default",
  },
  parameters: {
    // "시작하기"(소개 MDX) 최상단 → Components → Layouts 순.
    options: {
      storySort: {
        order: ["시작하기", ["*"], "Components", "Layouts", "*"],
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },

    // 배경 전환은 colorMode 토글이 맡는다(캔버스 배경이 시맨틱 배경 토큰을 따른다 — preview.css).
    backgrounds: { disable: true },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: "todo",
    },

    // story의 globals.viewport.value를 "mobile"로 고정하면 데스크탑에서도 모바일 폭으로 그린다.
    viewport: {
      options: {
        mobile: {
          name: "Mobile",
          styles: { width: "390px", height: "760px" },
          type: "mobile",
        },
      },
    },
  },
  // 스토리의 글이 한국어라 컴포넌트가 스스로 쓰는 글도 맞춘다.
  // Toast/ActionToast가 동작하려면 ToastProvider(Toaster)가 마운트돼 있어야 한다.
  decorators: [
    withColorModeAndTheme,
    (Story) => (
      <LocaleProvider messages={ko}>
        <ToastProvider>
          <Story />
        </ToastProvider>
      </LocaleProvider>
    ),
  ],
};

export default preview;
