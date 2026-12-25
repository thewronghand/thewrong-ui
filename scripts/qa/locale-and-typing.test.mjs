import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { startFixtureBrowser } from "./fixture-browser.mjs";

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());

/** 앱처럼 아무것도 감싸지 않은 예제를 연다. */
async function open(only = "", options) {
  const page = await fixture.browser.newPage({ viewport: { width: 1000, height: 800 }, ...options });
  await page.goto(`${fixture.base}tests/fixtures/examples.html?only=${only}`, { timeout: 60000 });
  await page.waitForSelector("[data-ready]");
  return page;
}

describe("컴포넌트가 스스로 쓰는 글", () => {
  it("감싸지 않으면 화면 글도 스크린리더가 읽는 이름도 영어다", async () => {
    const page = await open();
    const korean = await page.evaluate(() => {
      const spoken = ["aria-label", "aria-description", "aria-roledescription", "title", "placeholder"];
      // LocaleProvider의 예제는 한국어를 보여 주는 것이다.
      return [...document.querySelectorAll('[data-example]:not([data-example^="locale-provider/"])')].flatMap((example) => {
        const texts = [example.textContent, ...[...example.querySelectorAll("*")].flatMap((node) => spoken.map((name) => node.getAttribute(name)))];
        return texts.filter((text) => /[가-힣]/.test(text ?? "")).map((text) => `${example.dataset.example}: ${text}`);
      });
    });
    expect(korean).toEqual([]);
    await page.close();
  }, 60000);

  it("날짜 피커를 영어로 읽고 보인다", async () => {
    const page = await open("date-picker");
    await page.locator('[data-example="date-picker/basic"] button').first().click();
    const dialog = page.getByRole("dialog", { name: "Choose a date" });
    await dialog.getByRole("columnheader", { name: "Sunday" }).waitFor();
    expect(await dialog.getByRole("columnheader").allTextContents()).toEqual(["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]);
    expect(await dialog.getByRole("grid").getAttribute("aria-label")).toMatch(/^[A-Z][a-z]+ \d{4}$/);
    await dialog.getByRole("button", { name: "Next month" }).waitFor();
    await dialog.getByRole("button", { name: /^[A-Z][a-z]+ \d{4}$/ }).click();
    await dialog.getByRole("button", { name: /^September \d{4}$/ }).waitFor();
    await page.close();
  }, 30000);

  it("LocaleProvider의 글이 바뀌면 이미 그린 컴포넌트도 바뀐다", async () => {
    const page = await open("locale-provider");
    const select = page.getByRole("combobox", { name: "Country" });
    await select.getByText("선택해주세요").waitFor();
    await page.getByText("English").click();
    await select.getByText("Select").waitFor();
    await page.close();
  }, 30000);
});

describe("TypingDots", () => {
  const read = (page) =>
    page.locator("[data-ui=typing-dots] > span").evaluateAll((dots) =>
      dots.map((dot) => ({ timing: getComputedStyle(dot).animationTimingFunction, states: dot.getAnimations().map((animation) => animation.playState) })),
    );
  const setTheme = (page, theme) =>
    page.evaluate((name) => {
      if (name) document.documentElement.dataset.theme = name;
      else delete document.documentElement.dataset.theme;
    }, theme);

  it("다시 그리지 않고 테마만 바꿔도 이어서 움직이고, terminal과 rpg에서는 끊어 움직인다", async () => {
    const page = await open("typing-dots");
    const SMOOTH = "cubic-bezier(0.4, 0, 0.6, 1)";
    for (const [theme, timing] of [["", SMOOTH], ["terminal", "steps(2)"], ["rpg", "steps(2)"], ["carrot", SMOOTH], ["terminal", "steps(2)"], ["", SMOOTH]]) {
      await setTheme(page, theme);
      // 브라우저에 따라 steps(2, end)로 읽힌다.
      const dots = (await read(page)).map((dot) => ({ ...dot, timing: dot.timing.replace(", end)", ")") }));
      expect(dots, theme).toEqual(Array(3).fill({ timing, states: ["running"] }));
    }
    await page.close();
  }, 30000);

  it("움직임 줄이기에서는 옅은 점 세 개로 멈춘다", async () => {
    const page = await open("typing-dots", { reducedMotion: "reduce" });
    expect((await read(page)).map((dot) => dot.states)).toEqual([[], [], []]);
    expect(await page.locator("[data-ui=typing-dots] > span").evaluateAll((dots) => dots.map((dot) => getComputedStyle(dot).opacity))).toEqual(["0.4", "0.4", "0.4"]);
    await page.close();
  }, 30000);
});
