import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { startFixtureBrowser } from "./fixture-browser.mjs";

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());

/** 채움을 늦게 따라오게 하는 테마와, 거기에 쓰는 변수. */
const LATE = {
  akira: { slider: "--akira-lag", "range-slider": "--akira-late-end" },
  dither: { slider: "--dither-fill", "range-slider": "--dither-fill" },
  jelly: { slider: "--jelly-s", "range-slider": "--jelly-e2" },
  riso: { slider: "--riso-lag", "range-slider": "--riso-lag-end" },
  synth: { slider: "--synth-late", "range-slider": "--synth-high" },
};

async function withPage(theme, run) {
  const page = await fixture.browser.newPage({ viewport: { width: 600, height: 300 } });
  try {
    page.setDefaultTimeout(8000);
    await page.goto(`${fixture.base}tests/fixtures/streaming.html?theme=${theme}`);
    await page.waitForSelector("[data-ready]");
    await run(page);
  } finally { await page.close(); }
}

/** 장면과 장면 사이에 값을 0.4까지 바꾸고 바로 자리를 잰다. 이때 전환이 가장 심하게 멈춘다. 끝에 두 채움이 가 있는 자리를 돌려준다. */
const play = (page, parts) => page.evaluate(async (parts) => {
  for (let frame = 1; frame <= 40; frame += 1) {
    await new Promise((done) => { requestAnimationFrame(() => setTimeout(done)); });
    window.setPosition(frame);
    document.body.getBoundingClientRect();
  }
  return Object.entries(parts).map(([part, late]) => Number(getComputedStyle(document.querySelector(`[data-ui="${part}"]`)).getPropertyValue(late)));
}, parts);

/** 채움이 늦게 따라오기 시작하는지 지켜본다. 돌려주는 함수는 시작할 때까지 기다린다. */
async function watchChase(page, part, late) {
  await page.evaluate(([part, late]) => {
    window.chased ??= new Set();
    window.chased.delete(part);
    document.querySelector(`[data-ui="${part}"]`).addEventListener("transitionrun", ({ propertyName }) => { if (propertyName === late) window.chased.add(part); });
  }, [part, late]);
  return () => page.waitForFunction((part) => window.chased.has(part), part);
}

/** 누르거나 키를 누를 때까지 이어지는 재생. `isEndless`면 누른 뒤에도 이어진다. 누르는 순간 재생 중으로 보고 있었는지를 `window.wasStreaming`에 적는다. */
async function keepPlaying(page, part, isEndless = false) {
  await page.evaluate(([part, isEndless]) => {
    let isPlaying = true;
    let position = 20;
    const note = () => {
      window.wasStreaming = document.querySelector(`[data-ui="${part}"]`).hasAttribute("data-streaming");
      isPlaying = isEndless;
    };
    window.addEventListener("pointerdown", note, true);
    window.addEventListener("keydown", note, true);
    const step = () => {
      if (!isPlaying) return;
      position += 0.01;
      window.setPosition(position);
      document.body.getBoundingClientRect();
      requestAnimationFrame(() => setTimeout(step));
    };
    step();
  }, [part, isEndless]);
  await page.waitForSelector(`[data-ui="${part}"][data-streaming]`);
}

describe.each(Object.entries(LATE))("%s", (theme, parts) => {
  it("값이 재생처럼 이어서 바뀌면 채움이 바로 따라가고, 멈춘 뒤 한 번 바뀌면 다시 늦게 따라온다", () => withPage(theme, async (page) => {
    for (const at of await play(page, parts)) expect(at).toBeCloseTo(0.4, 2);
    await page.waitForFunction(() => !document.querySelector("[data-streaming]"));
    const chases = await Promise.all(Object.entries(parts).map(([part, late]) => watchChase(page, part, late)));
    await page.evaluate(() => window.setPosition(90));
    await Promise.all(chases.map((chased) => chased()));
  }));

  it.each(Object.entries(parts))("끄는 동안에는 늦게 따라온다 (%s)", (part, late) => withPage(theme, async (page) => {
    const { x, y, width, height } = await page.locator(`[data-ui="${part}"]`).boundingBox();
    const chased = await watchChase(page, part, late);
    await page.mouse.move(x + width * 0.3, y + height / 2);
    await page.mouse.down();
    for (let step = 1; step <= 10; step += 1) {
      await page.mouse.move(x + width * (0.3 + step * 0.04), y + height / 2);
      expect(await page.locator(`[data-ui="${part}"][data-streaming]`).count()).toBe(0);
    }
    await chased();
    await page.mouse.up();
  }));

  it.each(Object.entries(parts))("재생 중에 멀리 누르거나 End를 눌러도 늦게 따라온다 (%s)", (part, late) => withPage(theme, async (page) => {
    const bar = page.locator(`[data-ui="${part}"]`);
    const { x, y, width, height } = await bar.boundingBox();
    for (const act of [() => page.mouse.click(x + width * 0.85, y + height / 2), () => page.keyboard.press("End")]) {
      await bar.evaluate((node) => (node.matches("input") ? node : node.querySelector("input:last-of-type")).focus());
      await keepPlaying(page, part);
      const chased = await watchChase(page, part, late);
      await act();
      await chased();
      expect(await page.evaluate(() => window.wasStreaming)).toBe(true);
    }
  }));
});

it.each([["jelly", "scale"], ["riso", "--riso-shift"]])("재생이 이어지는 중에 눌러도 손잡이의 움직임은 그대로다 (%s)", (theme, motion) => withPage(theme, async (page) => {
  const { x, y, height } = await page.locator('[data-ui="slider"]').boundingBox();
  await keepPlaying(page, "slider", true);
  const moved = await watchChase(page, "slider", motion);
  await page.mouse.move(x + 4, y + height / 2);
  await page.mouse.down();
  await moved();
  expect(await page.evaluate(() => window.wasStreaming)).toBe(true);
  await page.mouse.up();
}));
