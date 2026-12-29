import { PNG } from "pngjs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";

let fixture;
beforeAll(async () => {
  // 헤드리스는 스크롤바를 숨긴 채 뜬다. 다른 엔진에는 없는 옵션이다.
  fixture = await startFixtureBrowser(engine === "chromium" ? { ignoreDefaultArgs: ["--hide-scrollbars"] } : undefined);
}, 60000);
afterAll(() => fixture?.close());

const ROWS = (count) => "<p style='height: 40px; margin: 0'>줄</p>".repeat(count);
/** 젤리를 입힌 화면에 세로와 가로로 넘치는 상자 하나를 더한다. `rows`를 적으면 줄을 상자에 바로 넣는다. */
async function withBox(run, { rows, ...options } = {}) {
  const page = await fixture.browser.newPage({ viewport: { width: 1200, height: 1100 }, ...options });
  try {
    page.setDefaultTimeout(8000);
    await page.goto(`${fixture.base}tests/fixtures/jelly.html`);
    await page.waitForSelector("[data-ready]");
    await page.evaluate((inside) => {
      document.querySelector("[data-ready]").insertAdjacentHTML("afterbegin", `<div id="holder"><div id="box" class="ui-scrollbar" style="height: 200px; width: 200px; overflow: auto">${inside}</div></div>`);
    }, rows ?? `<div style="width: 1000px">${ROWS(50)}</div>`);
    await page.waitForTimeout(200);
    await run(page);
  } finally { await page.close(); }
}
/** 스크롤한 자리와 뒤따르는 값의 차이. 0이면 막대가 늘어나지 않았다. */
const lag = (page, axis = "y", selector = "#box") => page.evaluate(([name, along]) => {
  const style = getComputedStyle(document.querySelector(name));
  return Math.abs(style.getPropertyValue(`--jelly-scroll-${along}`) - style.getPropertyValue(`--jelly-trail-${along}`));
}, [selector, axis]);
const scroll = (page, to) => page.evaluate((place) => document.querySelector("#box").scrollTo(place), to);

/** Firefox는 스크롤 타임라인을 아직 켜지 않아 막대가 움직이지 않는다. */
describe.skipIf(engine === "firefox")("젤리의 스크롤 막대", () => {
  it.each([["세로", "y", { top: 900 }], ["가로", "x", { left: 500 }]])("%s로 스크롤하면 늘어났다가 멈추면 돌아온다", (_, axis, to) => withBox(async (page) => {
    expect(await lag(page, axis), "가만히 있을 때").toBe(0);
    await scroll(page, to);
    await expect.poll(() => lag(page, axis), { interval: 10 }).toBeGreaterThan(0.1);
    expect(await lag(page, axis === "y" ? "x" : "y"), "다른 방향").toBe(0);
    await expect.poll(() => lag(page, axis)).toBe(0);
  }));

  it("여는 움직임이나 다른 연출이 있는 창 안에서도, 창 자신이 스크롤해도 같다", () => withBox(async (page) => {
    const holders = ["select-panel", "popover", "command-palette", "chat-message-list", "accordion-content"];
    const scrollers = ["menu", "suggestion-panel", "picker-panel", "search-box-panel"];
    await page.evaluate(([holders, scrollers]) => {
      const holder = document.querySelector("#holder");
      const add = (id, holderUi, boxUi) => {
        const copy = holder.cloneNode(true);
        const box = copy.firstElementChild;
        if (holderUi) copy.dataset.ui = holderUi;
        if (boxUi) box.dataset.ui = boxUi;
        copy.removeAttribute("id");
        box.id = id;
        holder.after(copy);
      };
      for (const name of holders) add(name, name, name === "select-panel" && "select-list");
      for (const name of scrollers) add(name, undefined, name);
    }, [holders, scrollers]);
    await page.waitForTimeout(1200);
    for (const name of [...holders, ...scrollers]) {
      expect(await lag(page, "y", `#${name}`), `${name}: 가만히 있을 때`).toBe(0);
      await page.evaluate((id) => document.getElementById(id).scrollTo({ top: 900 }), name);
      await expect.poll(() => lag(page, "y", `#${name}`), { interval: 10, message: `${name}: 굴릴 때` }).toBeGreaterThan(0.1);
    }
    for (const name of [...holders, ...scrollers]) await expect.poll(() => lag(page, "y", `#${name}`), { message: `${name}: 멈춘 뒤` }).toBe(0);
  }));

  it("감싼 창이 여는 움직임을 덮지 않는다", () => withBox(async (page) => {
    const names = await page.evaluate(() => ["modal", "drawer", "bottom-sheet", "popover", "select-panel", "command-palette", "tooltip", "toast"].map((ui) => {
      const panel = Object.assign(document.createElement("div"), { innerHTML: '<div class="ui-scrollbar"></div>', className: ui === "toast" ? "ui-toast" : "" });
      panel.dataset.ui = ui;
      document.querySelector("[data-ready]").append(panel);
      const withScroll = getComputedStyle(panel).animationName;
      panel.replaceChildren();
      return [ui, withScroll, getComputedStyle(panel).animationName];
    }));
    for (const [ui, withScroll, own] of names) { expect(own, ui).not.toBe("none"); expect(withScroll, ui).toBe(own); }
  }));

  it("페이지 전체의 막대도 같다", () => withBox(async (page) => {
    await page.evaluate(() => { document.documentElement.classList.add("ui-scrollbar"); document.body.style.minHeight = "4000px"; });
    await page.waitForTimeout(300);
    expect(await lag(page, "y", "body")).toBe(0);
    await page.evaluate(() => window.scrollTo({ top: 1500, behavior: "instant" }));
    await expect.poll(() => lag(page, "y", "body"), { interval: 10 }).toBeGreaterThan(0.1);
    await expect.poll(() => lag(page, "y", "body")).toBe(0);
  }));

  it("줄이 바로 들어 있는 긴 목록에서는 줄마다 다시 계산하지 않게 움직이지 않는다", () => withBox(async (page) => {
    await scroll(page, { top: 900 });
    await page.waitForTimeout(60);
    expect(await lag(page)).toBe(0);
  }, { rows: ROWS(60) }));

  it("앱이 적은 전환과 애니메이션을 덮지 않는다", () => withBox(async (page) => {
    const read = () => page.evaluate(() => [getComputedStyle(document.querySelector("#box")).transitionProperty, getComputedStyle(document.querySelector("#holder")).animationName]);
    expect(await read()).toEqual(["--jelly-trail-y, --jelly-trail-x", "jelly-scroll-y, jelly-scroll-x"]);
    await page.evaluate(() => {
      document.head.insertAdjacentHTML("afterbegin", "<style>@keyframes blink { to { opacity: 0; } } .mine { transition: opacity 1s; } .holder { animation: blink 1s; }</style>");
      document.querySelector("#box").classList.add("mine");
      document.querySelector("#holder").classList.add("holder");
    });
    expect(await read()).toEqual(["opacity", "blink"]);
  }));
});

it("움직임을 줄이면 막대가 늘어나지 않는다", () => withBox(async (page) => {
  await scroll(page, { top: 900 });
  await page.waitForTimeout(60);
  expect(await lag(page)).toBe(0);
}, { reducedMotion: "reduce" }));

/** 막대는 Chromium에서만 헤드리스 사진에 나온다. */
describe.skipIf(engine !== "chromium")("칠해진 막대", () => {
  /** 세로 막대가 놓이는 14px 폭에서 바탕이 아닌 픽셀이 있는 줄마다 그 폭을 센다. */
  async function rows(page) {
    const { x, y } = await page.locator("#box").boundingBox();
    const { data, width, height } = PNG.sync.read(await page.screenshot({ clip: { x: x + 186, y, width: 14, height: 186 } }));
    const isPink = (index) => data[index * 4] - data[index * 4 + 1] > 40;
    return Array.from({ length: height }, (_, row) => Array.from({ length: width }, (_, column) => column).filter((column) => isPink(row * width + column)).length).filter(Boolean);
  }
  const freeze = (page, start, end) => page.addStyleTag({ content: `#box::-webkit-scrollbar-thumb:vertical { --jelly-start: ${start} !important; --jelly-end: ${end} !important; }` })
    // 스크롤바는 다시 만들어야 새 규칙을 읽는다.
    .then(() => page.locator("#box").evaluate((node) => { node.style.overflow = "hidden"; node.getBoundingClientRect(); node.style.overflow = "auto"; }));

  it.each(["light", "dark"])("%s에서 멈춰 있으면 끝이 둥근 10px 막대이고, 움직임을 줄여도 굵기가 같다", (mode) => Promise.all([undefined, "reduce"].map((reducedMotion) => withBox(async (page) => {
    await page.evaluate((isDark) => document.documentElement.classList.toggle("dark", isDark), mode === "dark");
    const widths = await rows(page);
    expect(Math.max(...widths)).toBe(10);
    expect(widths[0]).toBeLessThan(9);
    expect(widths.at(-1)).toBeLessThan(9);
  }, { reducedMotion }))));

  it("늘어나면 가늘고 길어지고, 방울은 `--splash-drops`가 0이면 떨어지지 않는다", () => withBox(async (page) => {
    const still = await rows(page);
    await freeze(page, 1, 0);
    const pulled = await rows(page);
    expect(Math.max(...pulled)).toBeLessThan(Math.max(...still) - 2);
    expect(pulled.length).toBeGreaterThan(still.length);
    await page.evaluate(() => document.documentElement.style.setProperty("--splash-drops", "0"));
    await freeze(page, 1, 0);
    expect((await rows(page)).length).toBeLessThan(pulled.length - 4);
  }));
});
