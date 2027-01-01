import { createRequire } from "node:module";

import { describe, expect, it } from "vitest";

import { MOBILE, THEMES, onPage, button, dialog, closed, open } from "./dates-page.mjs";

const AXE = createRequire(import.meta.url).resolve("axe-core/axe.min.js");

describe("axe", () => {
  const check = async (page, name) => {
    const violations = await page.evaluate(async () => {
      // floating-ui가 Safari의 VoiceOver 때문에 이름 없는 버튼으로 두는 포커스 지킴이는 뺀다. 포커스를 받으면 바로 다른 곳으로 넘긴다.
      const target = { include: [document], exclude: ["[data-floating-ui-focus-guard]"] };
      const result = await window.axe.run(target, {
        rules: {
          region: { enabled: false },
          // 보이는 "24"와 이름 "24일"을 다른 낱말로 본다. 한국어 이름에는 맞지 않는 실험 규칙이다.
          "label-content-name-mismatch": { enabled: false },
        },
      });
      return result.violations.map(({ id, impact, nodes }) => `${impact} ${id}: ${nodes.map((node) => node.html.slice(0, 160)).join(" | ")}`);
    });
    expect(violations, name).toEqual([]);
  };
  const names = ["하루", "제한", "기간", "월", "월 기간", "시각"];
  for (const [label, options] of [["넓은 화면", {}], ["모바일", { viewport: MOBILE }], ["다크", { dark: true }]])
    it(`${label}: 닫혀 있을 때와 열었을 때 걸리는 것이 없다`, () =>
      onPage(async (page) => {
        if (options.dark) {
          await page.evaluate(() => document.documentElement.classList.add("dark"));
          await page.waitForTimeout(300); // 색이 바뀌는 중에는 대비가 낮게 재진다.
        }
        await page.addScriptTag({ path: AXE });
        await check(page, "닫힘");
        for (const name of names) {
          await open(page, name);
          await check(page, name);
          await page.keyboard.press("Escape");
          await closed(page);
        }
        await open(page, "하루");
        await button(page, "2026. 12.").click();
        await check(page, "월 고르기");
      }, options.viewport ? { viewport: options.viewport } : {}));

  it("모든 테마에서 기간 안의 오늘과 앞뒤 달의 날짜를 읽을 수 있다", () =>
    onPage(async (page) => {
      // rpg의 창은 그러데이션이라 axe가 재지 못한다. 바탕의 단색으로 잰다.
      // paper의 고른 날은 동그라미 그림 뒤로 형광펜이 글자의 반만 지난다. 글자 전체가 형광펜 위에 있는 것으로 잰다.
      // riso는 고른 날을 가상 요소의 두 동그라미가 겹친 색으로 칠한다.
      // dither는 고른 날의 면을 가상 요소로 칠하고 훑는 면을 그림으로 깐다. 다 켜진 색으로 잰다.
      // synth는 띠의 위아래 선과 고른 날의 해를 그림으로 그린다. 글자 밑에 깔리는 색으로 잰다.
      // akira는 고른 날과 띠를 꼬리빛 그림으로 채운다. 다 찬 색으로 잰다.
      // resol은 고른 날의 면을 가상 요소로 채우고 오늘에 밑줄을 그림으로 긋는다.
      await page.addStyleTag({ content: `*, *::before, *::after { transition: none !important }
        [data-ui="picker-panel"] { background-image: none !important }
        [data-theme="akira"] [data-ui="picker-day-marker"] { background: none !important }
        [data-theme="akira"] [data-ui="picker-day-marker"][data-selected] { background: var(--color-primary) !important }
        [data-theme="akira"] [data-ui="picker-day-band"] { background: var(--color-bg-muted) !important }
        [data-theme="paper"] [data-ui="picker-day-marker"][data-selected] { background: var(--color-bg-muted) !important }
        [data-theme="dither"] [data-ui="picker-day-marker"] { background-image: none !important }
        [data-theme="dither"] [data-ui="picker-day-marker"][data-selected] { background: var(--color-primary) !important }
        [data-theme="synth"] [data-ui="picker-day-band"] { background: var(--color-bg-muted) !important }
        [data-theme="synth"] [data-ui="picker-day"][data-current] > :last-child { background: none !important }
        [data-theme="synth"] [data-ui="picker-day-marker"]::before { content: none !important }
        [data-theme="synth"] [data-ui="picker-day-marker"][data-selected] { background: #ff8a55 !important }
        [data-theme="resol"] [data-ui="picker-day"][data-current] > :last-child { background: none !important }
        [data-theme="resol"] [data-ui="picker-day-marker"]::before { content: none !important }
        [data-theme="resol"] [data-ui="picker-day-marker"][data-selected] { background: var(--resol-solid) !important }
        [data-theme="riso"] [data-ui="picker-day-marker"]::before, [data-theme="riso"] [data-ui="picker-day-marker"]::after { content: none !important }
        [data-theme="riso"] [data-ui="picker-day-marker"][data-selected] { background: var(--riso-over) !important }` });
      await page.addScriptTag({ path: AXE });
      await open(page, "달을 넘는 기간");
      const inRange = dialog(page).locator('[data-ui="picker-day"][data-between]');
      expect(await inRange.and(page.locator("[data-current]:not([data-outside])")).allTextContents()).toEqual(["25"]);
      // 12월 끝의 1, 2일과 1월 앞의 27~31일.
      expect(await inRange.and(page.locator("[data-outside]")).allTextContents()).toEqual(["1", "2", "27", "28", "29", "30", "31"]);
      const found = [];
      for (const theme of THEMES)
        for (const isDark of [false, true]) {
          const nodes = await page.evaluate(async ([name, dark]) => {
            const root = document.documentElement;
            if (name !== "default") root.dataset.theme = name;
            root.classList.toggle("dark", dark);
            // 그대로 두면 axe가 한 자리 날짜와, 구분선을 ::before로 그린 둘째 달을 재지 않고 넘어간다.
            const checks = { "color-contrast": { options: { ignoreLength: true, ignorePseudo: true } } };
            const { violations, incomplete } = await window.axe.run('[role="grid"]', { runOnly: ["color-contrast"], checks });
            return [...violations, ...incomplete].flatMap(({ nodes }) => nodes.map((node) => ({ text: node.html.replace(/<[^>]*>/g, ""), ...node.any[0].data })));
          }, [theme, isDark]);
          found.push(...nodes.map(({ text, fgColor, bgColor }) => `${theme} ${isDark ? "dark" : "light"} ${text}: ${fgColor}/${bgColor}`));
        }
      // carrot의 주황 바탕과 흰 글자는 알고 정한 색이다(accessibility.test.mjs의 EXCEPTIONS).
      expect(found.filter((item) => !(item.startsWith("carrot") && item.endsWith("#ffffff/#ff6600")))).toEqual([]);
    }));
});
