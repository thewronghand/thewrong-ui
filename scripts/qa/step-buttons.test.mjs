import { afterAll, beforeAll, expect, it } from "vitest";

import * as themes from "@/themes";

import { startFixtureBrowser } from "./fixture-browser.mjs";

const THEMES = ["", ...Object.values(themes).map(({ name }) => name)];

let fixture;
beforeAll(async () => { fixture = await startFixtureBrowser(); }, 60000);
afterAll(() => fixture?.close());

const withPage = (run) => async () => {
  const page = await fixture.browser.newPage({ reducedMotion: "reduce" });
  try {
    page.setDefaultTimeout(8000);
    await page.goto(`${fixture.base}tests/fixtures/step-buttons.html`);
    await page.waitForSelector("html[data-ready]", { state: "attached" });
    await run(page);
  } finally { await page.close(); }
};
const field = (page, name) => page.getByRole("textbox", { name, exact: true });
const button = (page, name) => page.getByRole("button", { name, exact: true });
const isFocused = (locator) => locator.evaluate((node) => node === document.activeElement);
async function hold(page, locator) {
  await locator.scrollIntoViewIfNeeded();
  const { x, y, width, height } = await locator.boundingBox();
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
}

it("↑·↓ 키와 똑같이 바꾸고, 누르고 있으면 이어서 바뀌다 범위에서 멈춘다", withPage(async (page) => {
  const input = field(page, "음량");
  const [up, down] = [button(page, "음량 늘리기"), button(page, "음량 줄이기")];
  await up.click();
  await down.click();
  await down.click();
  await expect.poll(() => page.getByLabel("전달").textContent()).toBe("-5.5,-6,-6.5");

  await input.fill("4");
  await hold(page, up);
  await expect.poll(() => up.isDisabled()).toBe(true);
  await page.mouse.up();
  expect(await input.inputValue()).toBe("6");
  // 스크린리더나 음성으로 누르면 포인터 없이 click만 온다.
  await down.evaluate((node) => node.click());
  await expect.poll(() => input.inputValue()).toBe("5.5");
  expect(await up.isEnabled()).toBe(true);
  await input.fill("-30");
  await expect.poll(() => down.isDisabled()).toBe(true);
}), 30000);

it("포커스를 뺏지 않아 치던 값에서 이어 가고, 꺼진 버튼을 눌러도 입력칸에 남으며 Tab 순서에 들지 않는다", withPage(async (page) => {
  const input = field(page, "음량");
  await input.fill("");
  await button(page, "음량 늘리기").click();
  await expect.poll(() => input.inputValue()).toBe("0.5");
  expect(await isFocused(input)).toBe(true);

  await input.fill("6");
  const before = await page.getByLabel("바깥").textContent();
  const { x, y, width, height } = await button(page, "음량 늘리기").boundingBox();
  await page.mouse.click(x + width / 2, y + height / 2);
  expect(await isFocused(input)).toBe(true);
  expect(await page.getByLabel("바깥").textContent()).toBe(before);
  await page.keyboard.press("ArrowDown");
  await expect.poll(() => input.inputValue()).toBe("5.5");

  await page.keyboard.press("Tab");
  expect(await isFocused(field(page, "다음 칸"))).toBe(true);
}), 30000);

it("읽기 전용과 비활성에서 꺼지고, 이름은 라벨을 따른다", withPage(async (page) => {
  for (const name of ["세기 늘리기", "세기 줄이기", "굵기 늘리기", "굵기 줄이기"]) expect(await button(page, name).isDisabled()).toBe(true);
}), 30000);

it.each(["위아래 readOnly", "위아래 disabled", "양옆 readOnly", "양옆 disabled"])("누르고 있는 동안 잠기면 멈춘다 (%s)", (name) => withPage(async (page) => {
  await hold(page, button(page, `${name} 늘리기`));
  await expect.poll(() => field(page, name).inputValue()).toBe("3");
  await page.waitForTimeout(300);
  await page.mouse.up();
  expect(await field(page, name).inputValue()).toBe("3");
})(), 30000);

it("NumberInput도 범위 끝까지 누른 뒤 포인터 없이 온 첫 click을 듣는다", withPage(async (page) => {
  await hold(page, button(page, "수량 늘리기"));
  await expect.poll(() => field(page, "수량").inputValue()).toBe("6");
  await expect.poll(() => button(page, "수량 늘리기").isDisabled()).toBe(true);
  await page.mouse.up();
  await button(page, "수량 줄이기").evaluate((node) => node.click());
  await expect.poll(() => field(page, "수량").inputValue()).toBe("5");
}), 30000);

it("모든 테마에서 80px 칸의 -10.5가 잘리지 않고, 칸이 높아지지 않고, 앞의 단위와 떨어지고, 라이트와 다크에서 꺼진 버튼이 갈리고 보인다", withPage(async (page) => {
  // 색이 서서히 바뀌는 도중의 값을 재지 않게 한다.
  await page.addStyleTag({ content: "* { transition: none !important; }" });
  const problems = [];
  /** 기본 테마에서 읽기 전용·비활성 칸의 바탕과 꺼진 버튼의 대비. 다른 테마는 이것을 기준으로 본다. */
  const defaults = {};
  for (const theme of THEMES) {
    const { found, locked } = await page.evaluate(async (name) => {
      const root = document.documentElement;
      root.dataset.theme = name;
      const input = document.querySelector('[data-case="좁은 칸"] input');
      await document.fonts.load(getComputedStyle(input).font, "-10.5");
      const found = [];
      if (input.scrollWidth > input.clientWidth) found.push(`${name} 잘림 ${input.scrollWidth} > ${input.clientWidth}`);
      for (const pair of document.querySelectorAll("[data-pair]")) {
        const [off, on] = [...pair.querySelectorAll('[data-ui="input"]')].map((node) => node.offsetHeight);
        if (off !== on) found.push(`${name} ${pair.dataset.pair} 높이 ${off} → ${on}`);
      }
      for (const beside of document.querySelectorAll("[data-beside]")) {
        const buttons = beside.querySelector('[data-ui="input-step-button"]').parentElement;
        const gap = buttons.getBoundingClientRect().left - buttons.previousElementSibling.getBoundingClientRect().right;
        if (gap < 4) found.push(`${name} ${beside.dataset.beside} 간격 ${gap}`);
      }
      const context = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
      /** 바탕 위에 칠한 색의 밝기. */
      const luminance = (...colors) => {
        for (const color of colors) { context.fillStyle = color; context.fillRect(0, 0, 1, 1); }
        const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((value) => (value <= 10 ? value / 3294 : ((value / 255 + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const contrast = (one, other) => (Math.max(one, other) + 0.05) / (Math.min(one, other) + 0.05);
      const surfaceOf = (button) => getComputedStyle(button.closest('[data-ui="input"], [data-ui="number-input"]')).backgroundColor;
      const locked = {};
      for (const mode of ["light", "dark"]) {
        root.classList.toggle("dark", mode === "dark");
        const [off, rest] = [...document.querySelectorAll('[data-case="끝"] button')].map((button) => luminance("white", surfaceOf(button), getComputedStyle(button).color));
        if (contrast(off, rest) < 1.4) found.push(`${name} ${mode} 꺼진 쪽이 안 갈림 ${contrast(off, rest).toFixed(2)}`);
        for (const label of ["세기", "굵기", "양옆 세기", "양옆 굵기"]) {
          const button = document.querySelector(`button[aria-label="${label} 늘리기"]`);
          const page = getComputedStyle(root).getPropertyValue("--color-bg-page");
          locked[`${mode} ${label}`] = contrast(luminance("white", page, surfaceOf(button)), luminance("white", page, surfaceOf(button), getComputedStyle(button).color));
        }
      }
      root.classList.remove("dark");
      return { found, locked };
    }, theme);
    problems.push(...found);
    for (const [place, value] of Object.entries(locked)) {
      defaults[place] ??= value;
      if (value < defaults[place] * 0.95) problems.push(`${theme} ${place} 바탕에 묻힘 ${value.toFixed(2)} (기본 ${defaults[place].toFixed(2)})`);
    }
  }
  expect(problems).toEqual([]);
}), 60000);
