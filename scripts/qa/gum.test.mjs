import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { engine } from "./browser.mjs";
import { startFixtureBrowser } from "./fixture-browser.mjs";
import { contrast, contrastIn, focusByKeyboard, pixel, shoot, shootClip } from "./painted.mjs";

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());

async function withPage(run, options, query = "") {
  const page = await fixture.browser.newPage({ viewport: { width: 1200, height: 1000 }, ...options });
  try {
    page.setDefaultTimeout(8000);
    await page.goto(`${fixture.base}tests/fixtures/gum.html${query}`);
    await page.waitForSelector("[data-ready]");
    await run(page);
  } finally { await page.close(); }
}
/** 떠오르는 0.15초가 끝날 때까지. */
const settle = (page) => page.waitForTimeout(210);
/** 뜬 만큼. 뜨지 않았으면 0이다. */
const lifted = (target) => target.evaluate((node) => -new DOMMatrix(getComputedStyle(node).transform).m41 || 0);
const inCase = (page, name, selector) => page.locator(`[data-case="${name}"] ${selector}`).first();

/** 그 자리에 칠해지는 색을 sRGB로 읽는다. 계산된 값은 `oklch()`로도 나온다. */
function readPaint(node, property) {
  const context = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  context.fillStyle = getComputedStyle(node)[property];
  context.fillRect(0, 0, 1, 1);
  return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
}

describe("원래 자리의 끝에서도 떠 있고, 눌러도 클릭된다", () => {
  const CASES = [
    ["filled", "button", 4], ["outlined", "button", 4], ["big", "button", 8], ["icon", "button", 4],
    ["chip", '[data-ui="chip"]', 4], ["toggle", "button", 4], ["chat", '[data-ui="chat-scroll-button"]', 4], ["dial", '[data-ui="speed-dial-trigger"]', 4],
  ];
  it.each(CASES)("%s", (name, selector, height) => withPage(async (page) => {
    const target = inCase(page, name, selector);
    if (name === "chat") await inCase(page, "chat", '[role="log"], [data-ui="chat-message-list"] > div').evaluate((node) => { node.scrollTop = 0; });
    await target.waitFor();
    // 아래로 버튼은 나타나며 움직인다.
    await settle(page);
    const { x, y, width, height: tall } = await target.boundingBox();
    // 둥근 것은 모서리가 비어 있어 가로 끝과 세로 끝의 가운데를 본다.
    for (const at of [[x + width - 1, y + tall / 2], [x + width / 2, y + tall - 1]]) {
      // 떠오른 뒤 같은 자리에서 다시 움직여야 커서 밑에 무엇이 있는지 새로 잰다.
      for (let turn = 0; turn < 2; turn += 1) {
        await page.mouse.move(...at);
        await settle(page);
        expect(await lifted(target)).toBe(height);
      }
      await page.mouse.down();
      await settle(page);
      expect(await lifted(target)).toBeCloseTo(0);
      if (name === "chat" || name === "dial") { await page.mouse.move(2, 2); await page.mouse.up(); await settle(page); continue; }
      const before = await page.evaluate((key) => Number(document.documentElement.dataset[key] ?? 0), name);
      await page.mouse.up();
      expect(await page.evaluate((key) => Number(document.documentElement.dataset[key] ?? 0), name)).toBe(before + 1);
      await page.mouse.move(2, 2);
      await settle(page);
    }
  }));
});

describe("손잡이는 커서가 닿은 것만 뜬다", () => {
  /** 손잡이의 계산된 모양은 읽을 수 없어 사진으로 본다. `at`은 손잡이의 가운데다. */
  async function openThumbs(page, name, selector, values) {
    const track = inCase(page, name, selector);
    const { x, y, width, height } = await track.boundingBox();
    const size = await inCase(page, name, "input").evaluate((node) => parseFloat(getComputedStyle(node).getPropertyValue("--slider-thumb-width")));
    const isRtl = await page.evaluate(() => document.documentElement.dir === "rtl");
    const at = (value) => [x + (width - size) * (isRtl ? 1 - value : value) + size / 2, y + height / 2];
    const shoot = async () => { const shots = []; for (const value of values) { const [left, top] = at(value); shots.push(await shootClip(page, { x: Math.round(left - size), y: Math.round(top - size), width: size * 2, height: size * 2 })); } return shots; };
    const still = await shoot();
    return { at, size, readLifted: async () => { await settle(page); return (await shoot()).map(({ data }, index) => data.filter((value, byte) => Math.abs(value - still[index].data[byte]) > 60).length > 60); } };
  }
  it.each(["ltr", "rtl"])("범위 슬라이더 %s", (dir) => withPage(async (page) => {
    const { at, readLifted } = await openThumbs(page, "range", '[data-ui="range-slider"]', [0.2, 0.7]);
    for (const [value, expected] of [[0.2, [true, false]], [0.7, [false, true]], [0.45, [false, false]]]) {
      await page.mouse.move(...at(value));
      expect(await readLifted(), String(value)).toEqual(expected);
    }
    // RangeSlider의 끌기는 아직 rtl을 모른다.
    if (dir === "rtl") return;
    await page.mouse.move(...at(0.2));
    await page.mouse.down();
    await page.mouse.move(...at(0.4), { steps: 4 });
    await page.mouse.up();
    expect(Number(await inCase(page, "range", "input").inputValue())).toBeCloseTo(40, -1);
  }, {}, `?dir=${dir}`));
  it("슬라이더는 원래 자리의 아래 끝에서도 떠 있다", () => withPage(async (page) => {
    const { at, size, readLifted } = await openThumbs(page, "slider", "input", [0.5]);
    const [x, y] = at(0.5);
    await page.mouse.move(x, y + size / 2 - 1);
    expect(await readLifted()).toEqual([true]);
    expect(await readLifted()).toEqual([true]);
  }));
});

describe("움직임을 줄인 화면", () => {
  it("뜨지 않고 색으로 알리며, 스피너는 펼친 채 멈춘다", () => withPage(async (page) => {
    for (const name of ["filled", "outlined", "chip", "toggle", "icon"]) {
      const target = inCase(page, name, name === "chip" ? '[data-ui="chip"]' : "button");
      const resting = await target.evaluate(readPaint, "backgroundColor");
      await target.hover();
      await settle(page);
      expect(await lifted(target), name).toBe(0);
      expect(await target.evaluate(readPaint, "backgroundColor"), name).not.toEqual(resting);
    }
    const spinner = await page.locator('[data-case="spinner"] [data-ui="spinner"]').evaluate((node) => ({ running: node.getAnimations().length, shift: parseFloat(getComputedStyle(node).translate), sheets: getComputedStyle(node).boxShadow.match(/rgb/g).length }));
    expect(spinner.running).toBe(0);
    expect(spinner.shift).toBeLessThan(0);
    expect(spinner.sheets).toBe(4);
  }, { reducedMotion: "reduce" }));
});

it("모달은 크기를 바꾸지 않고 떠오르며 열렸다 붙으며 닫히고, 아무것도 남기지 않는다", () => withPage(async (page) => {
  const countParts = () => page.evaluate(() => [document.querySelectorAll('[data-ui^="modal"]').length, document.querySelectorAll("[inert]").length, document.body.children.length, document.body.style.overflow]);
  const before = await countParts();
  expect(await page.locator('[data-case="spinner"] [data-ui="spinner"]').evaluate((node) => node.getAnimations().length)).toBe(1);
  await page.evaluate(() => {
    window.frames = [];
    (function watch() {
      const modal = document.querySelector('[data-ui="modal"]');
      if (modal) { const { opacity, translate } = getComputedStyle(modal); if (Number(opacity) > 0.05) window.frames.push([modal.getBoundingClientRect().width, parseFloat(translate) || 0]); }
      requestAnimationFrame(watch);
    })();
  });
  const takeFrames = () => page.evaluate(() => window.frames.splice(0));
  // 바쁜 기계에서도 여닫는 도중을 여러 장면 볼 수 있게 늘린다.
  await page.evaluate(() => document.documentElement.style.setProperty("--motion-scale", "4"));
  await inCase(page, "modal", "button").click();
  const modal = page.locator('[data-ui="modal"]');
  await modal.waitFor();
  await modal.evaluate((node) => Promise.all(node.getAnimations().map(({ finished }) => finished)));
  const opening = await takeFrames();
  const box = await modal.boundingBox();
  expect(box.x + box.width / 2).toBeCloseTo(600, 0);
  expect(await modal.evaluate((node) => getComputedStyle(node).borderRadius)).toBe("24px 24px 24px 4px");
  await page.keyboard.press("Escape");
  await modal.waitFor({ state: "detached" });
  const closing = await takeFrames();
  for (const frames of [opening, closing]) for (const [width] of frames) expect(width).toBeCloseTo(box.width, 0);
  expect(Math.max(...opening.map(([, shift]) => shift))).toBeGreaterThan(4);
  expect(opening.at(-1)[1]).toBe(0);
  expect(closing.at(-1)[1]).toBe(8);
  await page.evaluate(() => document.documentElement.style.removeProperty("--motion-scale"));
  await settle(page);
  expect(await countParts()).toEqual(before);
  const opener = inCase(page, "modal", "button");
  await opener.hover();
  await settle(page);
  expect(await lifted(opener)).toBe(4);
}));

it("모달은 홀수 크기의 화면에서도 픽셀에 맞게 놓여 1px 선이 흐려지지 않는다", () => withPage(async (page) => {
  await inCase(page, "modal", "button").click();
  const { x, y, width, height } = await page.locator('[data-ui="modal"]').boundingBox();
  expect([x, y].every((value) => Math.abs(value - Math.round(value)) < 0.01)).toBe(true);
  expect(Math.abs(x + width / 2 - 1201 / 2)).toBeLessThanOrEqual(1);
  expect(Math.abs(y + height / 2 - 1001 / 2)).toBeLessThanOrEqual(1);
}, { viewport: { width: 1201, height: 1001 }, reducedMotion: "reduce" }));

it("새로 온 말풍선만 내려앉는다", () => withPage(async (page) => {
  const readDrops = () => page.evaluate(() => [...document.querySelectorAll('[data-case="chat"] [data-ui="chat-bubble"]')].map((node) => node.getAnimations().some(({ animationName }) => animationName === "gum-drop")));
  expect(await readDrops()).not.toContain(true);
  await page.evaluate(() => document.documentElement.style.setProperty("--motion-scale", "8"));
  await inCase(page, "say", "button").click();
  await expect.poll(readDrops).toEqual([...Array(12).fill(false), true]);
  await expect.poll(readDrops, { timeout: 5000 }).not.toContain(true);
}));

describe("강조색만 바꿔 이어받아도 고른 것의 글이 읽힌다", () => {
  const CHOSEN = ['[data-ui="chip"]', '[data-ui="toggle-button"]', '[data-ui="button"]', '[data-ui="side-nav-item"][data-current]', '[data-ui="list-item"][data-selected]', '[data-ui="chat-bubble"]'];
  it.each(["2563eb", "1a1a1a"])("#%s", (accent) => withPage(async (page) => {
    for (const isDark of [false, true]) {
      await page.evaluate((on) => document.documentElement.classList.toggle("dark", on), isDark);
      await settle(page);
      const pink = await inCase(page, "input", "input").evaluate(() => { const probe = document.body.appendChild(document.createElement("i")); probe.style.color = "#ff90e8"; const color = getComputedStyle(probe).color; probe.remove(); return color; });
      for (const selector of CHOSEN) {
        const target = page.locator(`[data-chosen] ${selector}`).first();
        const [face, text] = [await target.evaluate(readPaint, "backgroundColor"), await target.evaluate(readPaint, "color")];
        expect(`rgb(${face.join(", ")})`, selector).not.toBe(pink);
        expect(contrast(face, text), `${selector} ${isDark ? "다크" : "라이트"} ${face} ${text}`).toBeGreaterThan(4.4);
      }
    }
  }, { reducedMotion: "reduce" }, `?accent=%23${accent}`));
});

it("끈 줄에는 선이 없고, 끈 채 일부만 고른 것은 분홍이 아니다", () => withPage(async (page) => {
  for (const selector of ['[data-ui="list-item"]', '[data-ui="side-nav-item"]', '[data-ui="button"]'])
    expect(await page.locator(`[data-off] ${selector}`).evaluate((node) => getComputedStyle(node).borderTopColor), selector).toBe("rgba(0, 0, 0, 0)");
  const [box, picked] = [page.locator('[data-off] [data-ui="table-checkbox"]'), page.locator('[data-chosen] [data-ui="checkbox"]')];
  expect(await box.evaluate(readPaint, "backgroundColor")).not.toEqual(await picked.evaluate(readPaint, "backgroundColor"));
}, { reducedMotion: "reduce" }));

it("키보드로 온 버튼에 2px 테두리가 둘린다", () => withPage(async (page) => {
  const button = inCase(page, "outlined", "button");
  await focusByKeyboard(page, button);
  expect(await button.evaluate((node) => { const { outlineStyle, outlineWidth, outlineColor } = getComputedStyle(node); return [outlineStyle, outlineWidth, outlineColor]; })).toEqual(["solid", "2px", "rgb(0, 0, 0)"]);
}, { reducedMotion: "reduce" }));

// Playwright의 WebKit은 forced-colors를 흉내 내지 못한다.
it.skipIf(engine === "webkit")("고대비 화면에서 고른 것과 포커스는 시스템 색이다", () => withPage(async (page) => {
  const system = await page.evaluate(() => Object.fromEntries(["Highlight", "HighlightText", "ButtonText", "CanvasText", "Canvas"].map((name) => { const probe = document.body.appendChild(document.createElement("i")); probe.style.color = name; const { color } = getComputedStyle(probe); probe.remove(); return [name, color]; })));
  const paint = (target, property) => target.evaluate((node, name) => getComputedStyle(node)[name], property);
  for (const selector of ['[data-ui="chip"]', '[data-ui="toggle-button"]', '[data-ui="list-item"][data-selected]', '[data-ui="checkbox"]']) {
    const target = page.locator(`[data-chosen] ${selector}`).first();
    const marks = [await paint(target, "backgroundColor"), await paint(target, "outlineColor"), await paint(target, "borderTopColor")];
    expect(marks, selector).toContain(system.Highlight);
  }
  const button = inCase(page, "outlined", "button");
  await focusByKeyboard(page, button);
  expect([system.Highlight, system.ButtonText, system.CanvasText]).toContain(await paint(button, "outlineColor"));
  expect(parseFloat(await paint(button, "outlineWidth"))).toBeGreaterThanOrEqual(2);
  expect(await paint(button, "outlineStyle")).toBe("solid");
}, { forcedColors: "active", reducedMotion: "reduce" }));

describe.each(["", "&dark"])("기본 테마에서 구분되는 갈래는 여기서도 구분된다 (%s)", (mode) => {
  const KINDS = [["칩", 6], ["고른 칩", 5], ["배지", 12], ["버튼 filled", 4], ["버튼 outlined", 4], ["버튼 transparent", 4], ["아이콘 버튼", 4], ["카드", 3], ["체크", 4]];

  it("색, 종류, 모양이 다른 것은 서로 다르게 보인다", () => withPage(async (page) => {
    for (const [kind, count] of KINDS) {
      const all = [];
      for (const one of await page.locator(`[data-kind="${kind}"] > *`).all()) all.push({ name: await one.locator("..").getAttribute("data-of"), shot: await shoot(page, one, 6) });
      expect(all.length, kind).toBe(count);
      // 글자의 흐린 가장자리에 흔들리지 않게, 많이 칠해진 색의 넓이로 견준다.
      const areas = ({ shot }) => {
        const found = new Map();
        for (let index = 0; index < shot.width * shot.height; index++) { const key = String(pixel(shot, index)); found.set(key, (found.get(key) ?? 0) + 1); }
        return found;
      };
      const seen = all.map((one) => ({ ...one, areas: areas(one) }));
      const apart = (one, other) => [...new Set([...one.areas.keys(), ...other.areas.keys()])].reduce((sum, key) => sum + Math.abs((one.areas.get(key) ?? 0) - (other.areas.get(key) ?? 0)), 0);
      const same = seen.flatMap((one, at) => seen.slice(at + 1).filter((other) => apart(one, other) < 60).map((other) => `${kind} ${one.name} = ${other.name}`));
      expect(same).toEqual([]);
    }
  }, { reducedMotion: "reduce" }, `?kinds${mode}`));

  it("올리거나 눌러도 글이 읽힌다", () => withPage(async (page) => {
    for (const one of await page.locator('[data-kind^="버튼"] > button, [data-kind="고른 칩"] > *').all()) {
      const name = await one.evaluate((node) => `${node.parentElement.dataset.kind} ${node.parentElement.dataset.of}`);
      const read = async () => { await page.waitForTimeout(30); return contrastIn(await shoot(page, one, -3)); };
      expect(await read(), name).toBeGreaterThan(4.5);
      await one.hover();
      expect(await read(), `${name} 올림`).toBeGreaterThan(4.5);
      await page.mouse.down();
      expect(await read(), `${name} 누름`).toBeGreaterThan(4.5);
      await page.mouse.up();
      await page.mouse.move(0, 0);
    }
  }, { reducedMotion: "reduce" }, `?kinds${mode}`));
});
