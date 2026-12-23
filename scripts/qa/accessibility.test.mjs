import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";

const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const THEMES = ["default", "quiet", "high-contrast", "carrot", "harbor", "ink", "terminal"];

/** 알고 남긴 것. 이유 없이 더하지 않는다. */
const EXCEPTIONS = [
  {
    reason: "carrot의 주황 바탕과 흰 글자는 2.9:1을 알고 정한 색이다. 대비를 높인 설정에서는 더 진한 주황을 쓴다.",
    matches: ({ theme, example, rule, colors }) => (theme === "carrot" || example === "theme-scope/basic") && rule === "color-contrast" && colors === "#ffffff/#ff6600",
  },
  {
    reason: "날짜, 시간, 월 선택은 다시 만드는 중이다.",
    matches: ({ example, rule }) => /^(date-|time-|month-|search-box\/)/.test(example) && ["aria-allowed-attr", "label"].includes(rule),
  },
];

let fixture;

beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);

afterAll(() => fixture?.close());

async function openExamples(options) {
  const page = await fixture.browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce", ...options });
  await page.goto(`${fixture.base}tests/fixtures/examples.html`, { timeout: 60000 });
  await page.waitForSelector("[data-ready]", { state: "attached", timeout: 60000 });
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important }" });
  return page;
}

describe("컴포넌트 예제의 접근성", () => {
  it.concurrent.each(THEMES)("%s 테마에서 axe가 새로 찾는 문제가 없다", async (theme) => {
    const page = await openExamples();
    try {
      expect(await page.locator("[data-failed]").allTextContents()).toEqual([]);
      await page.addScriptTag({ content: axeSource });
      const found = [];
      for (const mode of ["light", "dark"]) {
        await page.evaluate(([name, isDark]) => {
          const root = document.documentElement;
          if (name !== "default") root.dataset.theme = name;
          root.classList.toggle("dark", isDark);
        }, [theme, mode === "dark"]);
        const nodes = await page.evaluate(async () => {
          const { violations } = await window.axe.run(document, {
            runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
            // 아이콘과 숨긴 글자까지 이름과 견주는 실험 규칙이라 끈다.
            rules: { "label-content-name-mismatch": { enabled: false } },
          });
          return violations.flatMap(({ id, nodes }) => nodes.map((node) => {
            const data = node.any[0]?.data;
            return {
              rule: id,
              example: document.querySelector(node.target[0])?.closest("[data-example]")?.dataset.example ?? "",
              colors: data?.fgColor ? `${data.fgColor}/${data.bgColor}` : "",
              html: node.html.slice(0, 120),
            };
          }));
        });
        found.push(...nodes.map((node) => ({ theme, mode, ...node })));
      }
      expect(found.filter((item) => !EXCEPTIONS.some(({ matches }) => matches(item)))).toEqual([]);
    } finally { await page.close(); }
  }, 120000);

  it("비활성 Checkbox는 활성과 다르게 보인다", async () => {
    const page = await openExamples();
    try {
      const box = await page.locator('input[type="checkbox"]:enabled + [data-ui="checkbox"]').first().elementHandle();
      const setInput = (state) => box.evaluate((element, next) => Object.assign(element.previousElementSibling, next), state);
      for (const checked of [false, true]) {
        await setInput({ checked, disabled: false });
        const enabled = await box.screenshot();
        await setInput({ disabled: true });
        expect((await box.screenshot()).equals(enabled)).toBe(false);
      }
    } finally { await page.close(); }
  });
});

// WebKit에는 고대비 모드가 없다.
describe.skipIf(engine === "webkit")("고대비 모드", () => {
  /** 보이는 픽셀을 Canvas, Highlight, 그 밖으로 나누어 센다. */
  async function countColors(page, locator) {
    const png = (await locator.screenshot()).toString("base64");
    return page.evaluate(async (data) => {
      const probe = document.createElement("i");
      probe.style.forcedColorAdjust = "none";
      document.body.append(probe);
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      const rgb = (color) => {
        probe.style.color = color;
        context.fillStyle = getComputedStyle(probe).color;
        context.fillRect(0, 0, 1, 1);
        return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
      };
      const [base, highlight] = [rgb("Canvas"), rgb("Highlight")];
      probe.remove();
      const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
      canvas.width = image.width;
      canvas.height = image.height;
      context.drawImage(image, 0, 0);
      const pixels = context.getImageData(0, 0, image.width, image.height).data;
      const isNear = (index, color) => color.every((value, channel) => Math.abs(pixels[index + channel] - value) < 8);
      const counts = { highlight: 0, other: 0 };
      for (let index = 0; index < pixels.length; index += 4) {
        if (isNear(index, highlight)) counts.highlight += 1;
        else if (!isNear(index, base)) counts.other += 1;
      }
      return counts;
    }, png);
  }

  const ON = {
    "켜진 스위치": 'input:checked:enabled + [data-ui="switch"]',
    "고른 체크박스": 'input:checked:enabled + [data-ui="checkbox"]',
    "고른 묶음 체크박스": 'input:checked:enabled + [data-ui="checkbox-group-box"]',
    "고른 표 체크박스": 'input:checked:enabled + [data-ui="table-checkbox"]',
    "고른 라디오": 'input:checked:enabled + [data-ui="radio"] [data-ui="radio-indicator"]',
    "진행 막대": '[data-ui="progress"]',
    "켜진 음량 칸": '[data-ui="level-meter-segment"][data-lit]',
    "슬라이더": '[data-ui="slider"]',
    "범위 슬라이더": '[data-ui="range-slider"]',
    "지금 장": '[data-ui="carousel-indicator"][data-current]',
    "고른 탭": '[data-ui="tabs-tab"][data-selected]',
    "고른 칸": '[data-ui="segmented-control"]',
    "눌린 버튼": '[data-ui="toggle-button"][data-pressed]',
    "고른 칩": '[data-ui="chip"][data-selected]',
    "고른 목록 항목": '[data-ui="list-item"][data-selected]',
    "지금 메뉴": '[data-ui="side-nav-item"][data-current]',
    "고른 가지": '[data-ui="tree-view-item"][data-selected]',
    "지금 쪽": '[data-ui="pagination-button"][data-current]',
    "지금 단계": '[data-ui="stepper-marker"][data-status="current"]',
  };
  const OFF = {
    "꺼진 스위치": 'input:not(:checked):enabled + [data-ui="switch"]',
    "고르지 않은 체크박스": 'input:not(:checked):enabled + [data-ui="checkbox"]',
    "고르지 않은 라디오": 'input:not(:checked):enabled + [data-ui="radio"] [data-ui="radio-indicator"]',
    "꺼진 음량 칸": '[data-ui="level-meter-segment"]:not([data-lit])',
    "다른 장": '[data-ui="carousel-indicator"]:not([data-current])',
    "자리표시": '[data-ui="skeleton"]',
    "상태 점": '[data-ui="status-dot-mark"]',
    "구분선": '[data-ui="divider"] > [aria-hidden]',
  };

  it.each(["light", "dark"])("켜진 것은 강조색으로, 꺼진 것은 윤곽으로 보인다 (%s)", async (colorScheme) => {
    const page = await openExamples({ forcedColors: "active", colorScheme });
    try {
      const hidden = [];
      for (const [name, selector] of Object.entries(ON)) {
        const { highlight } = await countColors(page, page.locator(selector).first());
        if (highlight < 8) hidden.push(name);
      }
      for (const [name, selector] of Object.entries(OFF)) {
        const { highlight, other } = await countColors(page, page.locator(selector).first());
        if (other < 8 || highlight > 0) hidden.push(name);
      }
      expect(hidden).toEqual([]);
    } finally { await page.close(); }
  }, 60000);

  it("테마가 색을 정해도 시스템 색으로 보인다", async () => {
    const page = await openExamples({ forcedColors: "active" });
    try {
      const wrong = [];
      for (const theme of THEMES.slice(1)) {
        await page.evaluate((name) => { document.documentElement.dataset.theme = name; }, theme);
        for (const name of ["켜진 스위치", "진행 막대", "켜진 음량 칸", "슬라이더", "고른 칸", "눌린 버튼", "지금 메뉴"]) {
          const { highlight } = await countColors(page, page.locator(ON[name]).first());
          if (highlight < 8) wrong.push(`${theme} ${name}`);
        }
      }
      expect(wrong).toEqual([]);
    } finally { await page.close(); }
  }, 60000);

  it("키보드로 옮긴 포커스가 모든 예제에서 윤곽선으로 보인다", async () => {
    const page = await openExamples({ forcedColors: "active" });
    try {
      await page.keyboard.press("Shift");
      const { checked, missing } = await page.evaluate(async () => {
        const outlines = (root) => [...root.querySelectorAll("*")].map((element) => {
          const style = getComputedStyle(element);
          const { width, height } = element.getBoundingClientRect();
          const isVisible = width > 2 && height > 2 && style.opacity !== "0" && style.outlineStyle !== "none";
          return isVisible ? `${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor}` : "";
        });
        const missing = [];
        let checked = 0;
        for (const section of document.querySelectorAll("[data-example]")) {
          for (const target of section.querySelectorAll("a[href], button, input, select, textarea, [tabindex]")) {
            if (target.tabIndex < 0 || target.matches(":disabled, [type=hidden]") || target.getClientRects().length === 0) continue;
            document.activeElement?.blur();
            const before = outlines(section);
            target.focus();
            await Promise.resolve();
            if (document.activeElement !== target) continue;
            checked += 1;
            // 손잡이처럼 가상 요소에 그리는 것은 읽을 수 없어 slider는 따로 본다.
            if (target.type === "range") continue;
            if (!outlines(section).some((outline, index) => outline && outline !== before[index])) missing.push(`${section.dataset.example}: ${target.outerHTML.slice(0, 120)}`);
          }
        }
        return { checked, missing };
      });
      expect(checked).toBeGreaterThan(100);
      expect(missing).toEqual([]);
    } finally { await page.close(); }
  }, 60000);

  it("슬라이더의 포커스는 손잡이 둘레에 보인다", async () => {
    const page = await openExamples({ forcedColors: "active" });
    try {
      await page.keyboard.press("Shift");
      const slider = page.locator('[data-ui="slider"]').first();
      const before = await countColors(page, slider);
      await slider.focus();
      expect((await countColors(page, slider)).highlight).toBeGreaterThan(before.highlight + 8);
    } finally { await page.close(); }
  });
});
