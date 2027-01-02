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
});
