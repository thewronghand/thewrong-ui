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
      // 브라우저는 연, 월, 일의 양옆을 1px씩 띄운다.
      const dates = await page.locator('input[type="date"]').evaluateAll((inputs) => inputs.map((input) => {
        const context = document.createElement("canvas").getContext("2d");
        context.font = getComputedStyle(input).font;
        return { name: input.ariaLabel, room: input.clientWidth - context.measureText("2026. 12. 24.").width - 6 };
      }));
      expect(dates).toHaveLength(8);
      expect(dates.filter(({ room }) => room < 0)).toEqual([]);

      // 칸이 부모가 잡은 폭보다 넓으면 옆 버튼을 덮는다.
      const [end, button] = await page.locator('[data-case="묶음 옆"]').evaluate((row) => [
        [...row.querySelectorAll('[data-ui="date-input"]')].at(-1).getBoundingClientRect().right,
        row.querySelector('[data-ui="button"]').getBoundingClientRect().left,
      ]);
      expect(end).toBeLessThanOrEqual(button);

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

  it("컬럼 프리셋의 영어 이름이 버튼 안에서 한 줄로 보인다", async () => {
    const page = await fixture.browser.newPage({ viewport: { width: 1000, height: 800 }, reducedMotion: "reduce" });
    try {
      await page.goto(`${fixture.base}tests/fixtures/theme-fit.html`);
      await page.waitForSelector("[data-ready]");
      const presets = await page.locator('[data-case="영어 프리셋"]').evaluate(async (root) => {
        document.documentElement.dataset.theme = "rpg";
        await document.fonts.load(getComputedStyle(root).font, "Preset");
        return [...root.querySelectorAll("button[aria-pressed]")].map((button) => {
          const range = document.createRange();
          range.selectNodeContents(button);
          const text = range.getBoundingClientRect();
          return { name: button.textContent, fits: text.height <= button.clientHeight && button.scrollWidth <= button.clientWidth };
        });
      });
      expect(presets).toEqual([1, 2, 3].map((num) => ({ name: `Preset ${num}`, fits: true })));
    } finally { await page.close(); }
  }, 60000);

  it("좁은 화면의 검색 필터에서 날짜 범위의 두 칸이 시트 안에 들어간다", async () => {
    const page = await fixture.browser.newPage({ viewport: { width: 360, height: 640 }, reducedMotion: "reduce" });
    try {
      await page.goto(`${fixture.base}tests/fixtures/theme-fit.html`);
      await page.waitForSelector("[data-ready]");
      await page.evaluate(() => { document.documentElement.dataset.theme = "rpg"; });
      await page.getByRole("button", { name: "필터" }).click();
      const body = page.locator('[data-ui="bottom-sheet-body"]');
      await body.getByLabel("종료일", { exact: true }).waitFor();
      const [room, ends] = await body.evaluate((element) => {
        const { right } = element.getBoundingClientRect();
        const end = right - parseFloat(getComputedStyle(element).paddingRight);
        return [element.clientWidth - element.scrollWidth, [...element.querySelectorAll('[data-ui="date-input"]')].map((input) => end - input.getBoundingClientRect().right)];
      });
      expect(room).toBe(0);
      expect(ends).toHaveLength(2);
      for (const left of ends) expect(left).toBeGreaterThanOrEqual(0);
    } finally { await page.close(); }
  }, 60000);
});

describe("표의 페이지 이동 줄", () => {
  it.each([["", 700], ["rpg", 760]])("테마 '%s'에서 폭이 어중간해도 번호가 밖으로 넘치지 않고, 키보드 안내가 펼쳐져도 그대로다", async (theme, focusedWidth) => {
    const page = await fixture.browser.newPage({ viewport: { width: 1300, height: 900 }, reducedMotion: "reduce" });
    try {
      await page.goto(`${fixture.base}tests/fixtures/theme-fit.html`);
      await page.waitForSelector("[data-ready]");
      await page.evaluate(async (name) => {
        if (name) document.documentElement.dataset.theme = name;
        await document.fonts.load(getComputedStyle(document.querySelector("[data-paging]")).font, "1");
      }, theme);
      const overflowing = () => page.locator("[data-paging]").evaluateAll((rows) => rows.map((row) => {
        const { left, right } = row.getBoundingClientRect();
        const boxes = [...row.querySelectorAll("button, input, label")].map((element) => element.getBoundingClientRect()).filter(({ width }) => width > 0);
        return { name: row.dataset.paging, left: Math.min(...boxes.map((box) => box.left)) - left, right: right - Math.max(...boxes.map((box) => box.right)) };
      }).filter((row) => row.left < -0.5 || row.right < -0.5));
      expect(await page.locator("[data-paging]").count()).toBe(16);
      await expect.poll(overflowing).toEqual([]);

      // 글자가 큰 rpg는 700px에서 번호를 하나만 남겨도 펼친 안내가 다 들어가지 않는다.
      for (const language of ["ko", "en"]) {
        await page.locator(`[data-paging="${language} ${focusedWidth}"] button[title]:visible`).focus();
        await page.waitForTimeout(400); // 안내가 다 펼쳐질 때까지.
        expect(await overflowing()).toEqual([]);
      }
    } finally { await page.close(); }
  }, 60000);
});
