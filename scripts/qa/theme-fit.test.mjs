import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { startFixtureBrowser } from "./fixture-browser.mjs";

let fixture;
beforeAll(async () => { fixture = await startFixtureBrowser(); }, 60000);
afterAll(() => fixture?.close());

describe("rpg의 16px 글자", () => {
  it("가장 작은 칸에서도 날짜가 잘리지 않고 떠오른 라벨이 값과 겹치지 않는다", async () => {
    const page = await fixture.browser.newPage({ reducedMotion: "reduce" });
    try {
      await page.goto(`${fixture.base}tests/fixtures/theme-fit.html`);
      await page.waitForSelector("[data-ready]");
      expect(await page.evaluate(async () => {
        document.documentElement.dataset.theme = "rpg";
        const fonts = await document.fonts.load(getComputedStyle(document.querySelector("input")).font, "2026. 12. 24.");
        return fonts.length;
      })).toBeGreaterThan(0);

      // 날짜 칸은 넘친 글자를 알려 주지 않으므로 같은 글꼴로 잰 폭과 견준다. 한국어 표기가 가장 길다.
      const dates = await page.locator('input[type="date"]').evaluateAll((inputs) => inputs.map((input) => {
        const context = document.createElement("canvas").getContext("2d");
        context.font = getComputedStyle(input).font;
        return { name: input.ariaLabel, room: input.clientWidth - context.measureText("2026. 12. 24.").width };
      }));
      expect(dates).toHaveLength(2);
      expect(dates.filter(({ room }) => room < 0)).toEqual([]);

      // 떠오른 라벨과 값은 가운데 사이의 거리가 글자 크기보다 가까우면 겹친다.
      const labels = await page.locator('[data-floated="true"]').evaluateAll((frames) => frames.map((frame) => {
        const middle = (element) => { const { top, height } = element.getBoundingClientRect(); return top + height / 2; };
        const label = frame.querySelector("label");
        const value = frame.querySelector("input, [role=combobox]");
        const size = (element) => parseFloat(getComputedStyle(element).fontSize);
        return { slot: frame.dataset.ui, room: middle(value) - middle(label) - (size(label) + size(value)) / 2 };
      }));
      expect(labels).toHaveLength(3);
      expect(labels.filter(({ room }) => room < 0)).toEqual([]);
    } finally { await page.close(); }
  }, 60000);
});
