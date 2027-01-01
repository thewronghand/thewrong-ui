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
/** 떠오르는 0.15초가 끝날 때까지. 느린 기계에서는 늦게 시작해 0.21초가 지나도 움직이고 있어, 도는 것이 끝나기를 마저 기다린다. */
async function settle(page) {
  await page.waitForTimeout(210);
  await page.evaluate(async () => {
    const frame = () => new Promise(requestAnimationFrame);
    await frame();
    await frame();
    const running = document.getAnimations().filter((animation) => animation.effect.getComputedTiming().endTime !== Infinity);
    await Promise.allSettled(running.map((animation) => animation.finished));
  });
}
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

/** 가장 넓게 칠해진 색. */
const faceIn = (shot) => [...Map.groupBy(Array.from({ length: shot.width * shot.height }, (_, index) => pixel(shot, index)), String).values()].sort((one, other) => other.length - one.length)[0][0];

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

it.each([["filled", "button"], ["outlined", "button"], ["big", "button"], ["icon", "button"], ["chip", '[data-ui="chip"]'], ["toggle", "button"]])("%s의 끝을 아주 짧게 눌러도 클릭된다", (name, selector) => withPage(async (page) => {
  const target = inCase(page, name, selector);
  const { x, y, width, height } = await target.boundingBox();
  const read = () => page.evaluate((key) => Number(document.documentElement.dataset[key] ?? 0), name);
  // 다 떠오른 뒤와, 떠오르는 도중.
  for (const wait of [210, 40]) for (const inner of name === "big" ? [1, 3, 6] : [1, 3]) for (const at of [[x + width - inner, y + height / 2], [x + width / 2, y + height - inner]]) {
    await page.mouse.move(...at);
    await page.waitForTimeout(wait);
    const before = await read();
    await page.mouse.down();
    await page.mouse.up();
    expect(await read(), `${inner}px 안쪽, ${wait}ms`).toBe(before + 1);
    await page.mouse.move(2, 2);
    await settle(page);
  }
}));

it.each(["filled", "big"])("%s 버튼은 움직이는 도중에 누르거나 다시 올려도 원래 자리의 끝까지 덮는다", (name) => withPage(async (page) => {
  // 짧은 틈이라 여섯 배로 늘려 장면마다 본다.
  await page.evaluate(() => document.documentElement.style.setProperty("--motion-scale", "6", "important"));
  const button = inCase(page, name, "button");
  const { x, y, width, height } = await button.boundingBox();
  await button.evaluate((node) => {
    window.ends = [];
    const look = () => {
      const cover = getComputedStyle(node, "::after");
      if (cover.content !== "none") window.ends.push(new DOMMatrix(getComputedStyle(node).transform).m41 - parseFloat(cover.right) - 1);
      requestAnimationFrame(look);
    };
    look();
  });
  const over = () => page.mouse.move(x + width / 2, y + height / 2);
  await over();
  await page.waitForTimeout(350);
  await page.mouse.move(2, 2);
  await page.waitForTimeout(250);
  await over();
  await page.waitForTimeout(250);
  await page.mouse.down();
  await page.waitForTimeout(150);
  await page.mouse.up();
  await page.waitForTimeout(300);
  const ends = await page.evaluate(() => window.ends);
  expect(ends.length).toBeGreaterThan(20);
  // 모자라면 클릭을 잃고, 넘치면 스크롤바가 생긴다.
  expect(Math.min(...ends)).toBeGreaterThan(-0.05);
  expect(Math.max(...ends)).toBeLessThan(0.05);
}));

/** `path`는 장면마다의 시각, 뜬 높이, 올리거나 누르고 있는지다. */
function expectSmooth(path, height) {
  expect(Math.max(...path.map(([, at]) => at))).toBeGreaterThan(height / 8);
  // 벗어나면 그때부터 낮아지기만 한다.
  for (const [index, [time, at, isHeld]] of path.entries()) {
    if (index === 0) continue;
    const [before, last, wasHeld] = path[index - 1];
    if (!isHeld && !wasHeld) expect(at).toBeLessThanOrEqual(last + 0.01);
    // 가장 빠를 때가 고르게 갈 때의 세 배에 못 미친다. 900ms는 늘린 시간이다.
    expect(Math.abs(at - last), `${Math.round(time)}ms`).toBeLessThan((3 * height * (time - before + 17)) / 900);
  }
}

it.each([["filled", 4], ["big", 8]])("%s 버튼은 다 뜨기 전에 벗어나거나 다시 올려도 튀지 않는다", (name, height) => withPage(async (page) => {
  await page.evaluate(() => document.documentElement.style.setProperty("--motion-scale", "6", "important"));
  const button = inCase(page, name, "button");
  const { x, y, width, height: tall } = await button.boundingBox();
  await button.evaluate((node) => {
    window.path = [];
    const look = () => { window.path.push([document.timeline.currentTime, -new DOMMatrix(getComputedStyle(node).transform).m41, node.matches(":hover")]); requestAnimationFrame(look); };
    look();
  });
  const over = () => page.mouse.move(x + width / 2, y + tall / 2);
  for (const step of [over, () => page.mouse.move(2, 2), over, () => page.mouse.move(2, 2)]) { await step(); await page.waitForTimeout(250); }
  expectSmooth(await page.evaluate(() => window.path), height);
}));

// Firefox의 Playwright는 터치 화면 흉내를 지원하지 않는다.
it.skipIf(engine === "firefox").each([["filled", 4], ["big", 4]])("터치 화면에서 %s 버튼은 다 뜨기 전에 손을 떼도 튀지 않는다", (name, height) => withPage(async (page) => {
  expect(await page.evaluate(() => matchMedia("(hover: none)").matches)).toBe(true);
  await page.evaluate(() => document.documentElement.style.setProperty("--motion-scale", "6", "important"));
  const button = inCase(page, name, "button");
  const { x, y, width, height: tall } = await button.boundingBox();
  await button.evaluate((node) => {
    window.path = [];
    const look = () => { window.path.push([document.timeline.currentTime, -new DOMMatrix(getComputedStyle(node).transform).m41, node.matches(":active")]); requestAnimationFrame(look); };
    look();
  });
  await page.mouse.move(x + width / 2, y + tall / 2);
  await page.mouse.down();
  await page.waitForTimeout(250);
  await page.mouse.up();
  await page.waitForTimeout(400);
  expectSmooth(await page.evaluate(() => window.path), height);
}, { hasTouch: true, isMobile: true }));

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

describe.each(["", "&dark"])("라벨이 선에 끼는 칸 (%s)", (mode) => {
  it.each(["입력", "틀린 입력", "하나 고르기", "여럿 고르기", "날짜", "검색"])("%s: 포커스의 테두리가 라벨을 가로지르지 않는다", (name) => withPage(async (page) => {
    const [box, label] = [page.locator(`[data-case="${name}"] :is([data-ui="input"], [data-ui="select"], [data-ui="date-input"], [data-ui="search-box-field"])`).first(), page.locator(`[data-case="${name}"] :is(label, [data-ui="date-input-label"], [data-ui="search-box-field"] > [aria-hidden])`).first()];
    await box.locator("input, button, [role=combobox]").first().click();
    await settle(page);
    const [pink] = await page.evaluate(() => { const probe = document.body.appendChild(document.createElement("i")); probe.style.color = "var(--color-border-primary)"; const { color } = getComputedStyle(probe); probe.remove(); return [color.match(/\d+/g).map(Number)]; });
    const isPink = (color) => color.every((value, channel) => Math.abs(value - pink[channel]) < 40);
    const [area, text] = [await box.boundingBox(), await label.boundingBox()];
    // 선만 본다. 빨간 글자의 가장자리는 칠하는 방식에 따라 분홍에 가까워진다.
    await label.evaluate((node) => node.style.setProperty("color", "transparent", "important"));
    const pinks = async (clip) => { const shot = await shootClip(page, clip); return Array.from({ length: shot.width * shot.height }, (_, index) => pixel(shot, index)).filter(isPink); };
    expect(await pinks({ x: Math.ceil(text.x) + 1, y: Math.ceil(text.y), width: Math.floor(text.width) - 3, height: Math.floor(text.height) - 1 })).toEqual([]);
    expect((await pinks({ x: Math.round(area.x + area.width) - 40, y: Math.round(area.y) - 4, width: 20, height: 5 })).length).toBeGreaterThan(40);
  }, { reducedMotion: "reduce" }, `?labels${mode}`));
});

it("가린 번호의 눈 버튼은 칸을 덮지 않고, 칩의 고르는 버튼은 지우기 버튼 밑으로 들어가지 않는다", async () => {
  for (const dir of ["ltr", "rtl"]) await withPage(async (page) => {
    const boxes = async (selector) => (await page.locator(selector).evaluateAll((nodes) => nodes.map((node) => { const { left, right } = node.getBoundingClientRect(); return { left, right }; })));
    const cells = await boxes('[data-case="번호"] [data-code-slot]');
    const [eye] = await boxes('[data-case="번호"] [data-ui="button"]');
    for (const cell of cells) expect(Math.min(cell.right, eye.right) - Math.max(cell.left, eye.left), dir).toBeLessThanOrEqual(0);
    const [[chip], [pick], [remove]] = [await boxes('[data-case="지우는 칩"] [data-ui="chip"]'), await boxes('[data-case="지우는 칩"] button[aria-pressed]'), await boxes('[data-case="지우는 칩"] button:not([aria-pressed])')];
    expect(Math.min(pick.right, remove.right) - Math.max(pick.left, remove.left), dir).toBeLessThanOrEqual(0.5);
    expect(dir === "ltr" ? pick.left - chip.left : chip.right - pick.right, dir).toBeLessThanOrEqual(1.5);
  }, undefined, `?labels&dir=${dir}`);
});

it("이어 붙인 버튼의 칸막이는 굵기가 모두 같다", () => withPage(async (page) => {
  for (const [name, isTall] of [["horizontal", false], ["vertical", true]]) {
    const { x, y, width, height } = await page.locator(`[data-case="${name}"] [data-ui="button-group"]`).boundingBox();
    // 버튼의 폭은 정수로 둔다. Firefox는 둥근 선을 픽셀 사이에 걸친 채 그려, 겹친 두 선이 옆 픽셀까지 짙어진다.
    // 글자를 피해 가장자리 가까이를 지나는 한 줄. 검은 자리마다 이어진 픽셀을 센다.
    const shot = await shootClip(page, isTall ? { x: Math.round(x) + 8, y: Math.round(y) - 2, width: 1, height: Math.round(height) + 4 } : { x: Math.round(x) - 2, y: Math.round(y) + 8, width: Math.round(width) + 4, height: 1 });
    const line = Array.from({ length: shot.width * shot.height }, (_, index) => (contrast(pixel(shot, index), [255, 255, 255]) > 3 ? "#" : "."));
    expect(line.join("").match(/#+/g), name).toEqual(["#", "#", "#", "#"]);
  }
}, undefined, "?labels"));

it("좁은 화면의 모달은 제목이 본문보다 많이 들어가지 않는다", () => withPage(async (page) => {
  await inCase(page, "modal", "button").click();
  const header = page.locator('[data-ui="modal-header"]');
  expect(await header.evaluate((node) => getComputedStyle(node).paddingInlineStart)).toBe("16px");
}, { viewport: { width: 390, height: 700 }, reducedMotion: "reduce" }));

it.each(["filled", "big"])("스크롤 영역의 끝에 붙은 %s 버튼은 올리거나 눌러도 스크롤을 만들지 않는다", (name) => withPage(async (page) => {
  const button = inCase(page, name, "button");
  await button.evaluate((node) => {
    const area = Object.assign(document.createElement("div"), { id: "area" });
    area.style.cssText = "position: fixed; right: 40px; bottom: 40px; width: 320px; overflow: auto; z-index: 9;";
    node.style.width = "100%";
    node.style.display = "flex";
    node.before(area);
    area.append(node);
  });
  const area = page.locator("#area");
  // 움직이는 도중에도 넘치면 스크롤바가 잠깐 나타나 폭이 흔들린다.
  const watch = async (act) => {
    await area.evaluate((node) => { window.most = 0; const look = () => { window.most = Math.max(window.most, node.scrollWidth - node.clientWidth, node.scrollHeight - node.clientHeight); window.looking = requestAnimationFrame(look); }; look(); });
    await act();
    await settle(page);
    return page.evaluate(() => { cancelAnimationFrame(window.looking); return window.most; });
  };
  expect(await watch(() => area.locator("button").hover()), "올림").toBe(0);
  expect(await watch(() => page.mouse.down()), "누름").toBe(0);
  expect(await watch(() => page.mouse.up()), "뗌").toBe(0);
}));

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

  it.each(["", "&dark"])("커서를 올린 슬라이더 손잡이는 색이 바뀌어도 바탕에서 드러난다 (%s)", (mode) => withPage(async (page) => {
    for (const name of ["눈금", "범위"]) {
      const { x, y, width, height } = await page.locator(`[data-case="${name}"] :is([data-ui="slider"], [data-ui="range-slider"])`).boundingBox();
      const [center, middle] = [Math.round(x + 12 + (width - 24) * 0.2), Math.round(y + height / 2)];
      const thumb = async () => faceIn(await shootClip(page, { x: center - 3, y: middle - 3, width: 6, height: 6 }));
      // 손잡이의 위쪽 끝을 지나는 세로줄. 면이나 선 가운데 하나는 바탕과 갈려야 한다.
      const edge = async () => { const shot = await shootClip(page, { x: center - 1, y: middle - 18, width: 2, height: 18 }); return Math.max(...Array.from({ length: shot.width * shot.height }, (_, index) => contrast(pixel(shot, index), pixel(shot, 0)))); };
      const resting = await thumb();
      await page.mouse.move(center, middle);
      await settle(page);
      expect(await thumb(), name).not.toEqual(resting);
      expect(await edge(), name).toBeGreaterThan(3);
      await page.mouse.move(0, 0);
    }
  }, { reducedMotion: "reduce" }, `?more${mode}`));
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
      // 가는 글자는 흐려진 가장자리만 찍히고 엔진마다 다르게 흐려지므로, 글자색은 칠하는 값으로 읽는다.
      // 바탕색은 서서히 바뀐다. 다 바뀌기 전에 재면 끝의 색이 안 읽혀도 모른다.
      const read = async () => { await page.waitForTimeout(30); await one.evaluate((node) => Promise.all(node.getAnimations().map(({ finished }) => finished))); return contrast(faceIn(await shoot(page, one, -3)), await one.evaluate(readPaint, "color")); };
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

describe.each(["", "&dark"])("끈 것과 지금 달 (%s)", (mode) => {
  it.each(["", "&accent=%232563eb", "&accent=%231a1a1a"])("끈 표 체크박스의 표시가 보인다 (강조색 %s)", (accent) => withPage(async (page) => {
    const read = async (name) => contrastIn(await shoot(page, page.locator(`[data-case="${name}"] [data-ui="table-checkbox"]`), -2));
    expect(await read("빈 칸")).toBeLessThan(1.1);
    // 1.5px 획이라 가장자리가 흐려져 칠한 색보다 낮게 재진다. 칠한 색끼리는 3:1이 넘는다.
    for (const name of ["고름", "일부"]) expect(await read(name), name).toBeGreaterThan(2);
  }, undefined, `?more${mode}${accent}`));

  it("끈 플로팅 칸은 바깥 선 없이 안쪽 선 하나만 흐리게 그린다", () => withPage(async (page) => {
    for (const name of ["끈 입력", "끈 선택"]) {
      const box = page.locator(`[data-case="${name}"] [data-floating]`).first();
      expect(await box.evaluate((node) => getComputedStyle(node).borderTopColor), name).toBe("rgba(0, 0, 0, 0)");
      const line = await box.locator("> fieldset").evaluate((node) => getComputedStyle(node).borderBottomColor);
      expect(line, name).toMatch(/0\.55\)$/);
    }
  }, undefined, `?more${mode}`));

  it("기간의 띠는 분홍이고, 앞뒤 달에서는 더 옅다", () => withPage(async (page) => {
    await page.getByRole("button", { name: "날 고르기" }).click();
    await page.locator('[data-ui="picker-day-band"]').first().waitFor();
    // 분홍은 초록이 가장 적다. 그 차이가 클수록 짙다.
    const [inside, outside] = await Promise.all([":not([data-outside])", "[data-outside]"].map(async (day) => { const [red, green] = await page.locator(`[data-ui="picker-day"]${day} > [data-ui="picker-day-band"]`).first().evaluate(readPaint, "backgroundColor"); return red - green; }));
    expect(outside).toBeGreaterThan(10);
    expect(inside).toBeGreaterThan(outside + 5);
  }, undefined, `?more${mode}`));

  it("끈 스위치는 선 하나만 그린다", () => withPage(async (page) => {
    for (const box of await page.locator('[data-case="끈 스위치"] [data-ui="switch"]').all()) {
      const [border, shadow] = await box.evaluate((node) => { const style = getComputedStyle(node); return [style.borderTopWidth, style.boxShadow]; });
      expect(border).toBe("1px");
      expect(shadow).not.toMatch(/ [1-9]\d*px inset/);
    }
  }, undefined, `?more${mode}`));

  it("이번 달은 점선이라 다른 달과 달라 보이고, 고르면 실선이다", () => withPage(async (page) => {
    await page.getByRole("button", { name: "달 고르기" }).click();
    const read = (selector) => page.locator(`[data-ui="picker-month"]${selector} > [data-ui="picker-month-marker"]`).first().evaluate((node) => { const style = getComputedStyle(node); return [style.borderTopStyle, style.borderTopColor]; });
    const [style, color] = await read("[data-current]");
    expect(style).toBe("dashed");
    expect(color).not.toBe("rgba(0, 0, 0, 0)");
    expect(await read(":not([data-current], [data-selected], [data-between])")).toEqual(["solid", "rgba(0, 0, 0, 0)"]);
    expect((await read("[data-selected]"))[0]).toBe("solid");
  }, undefined, `?more${mode}`));

  it("슬라이더의 눈금이 트랙 위아래로 드러난다", () => withPage(async (page) => {
    const slider = page.locator('[data-case="눈금"] input');
    const { x, y, width, height } = await slider.boundingBox();
    const shot = await shootClip(page, { x: Math.round(x + width / 2) - 6, y: Math.round(y + height / 2) - 12, width: 12, height: 5 + 2 });
    const column = Array.from({ length: shot.height }, (_, row) => Math.max(...Array.from({ length: shot.width }, (__, at) => contrast(pixel(shot, row * shot.width + at), pixel(shot, 0)))));
    expect(column.filter((value) => value > 2).length).toBeGreaterThanOrEqual(3);
  }, undefined, `?more${mode}`));
});

it("큰 카드의 키보드 포커스 링이 카드의 모서리를 따른다", () => withPage(async (page) => {
  const title = page.getByRole("button", { name: "큰 카드" });
  await focusByKeyboard(page, title);
  const [ring, card] = await title.evaluate((node) => [getComputedStyle(node, "::after").borderRadius, getComputedStyle(node.closest('[data-ui="card"]')).borderRadius]);
  expect(ring).toBe(card);
}, undefined, "?more"));

describe("닫은 토스트", () => {
  // 지워지기까지 1초쯤 화면에 남으므로, 다 나간 뒤에는 보이지 않아야 한다.
  it.each([["좁은 화면", 390, "셋"], ["좁은 화면", 390, "하나"], ["넓은 화면", 1200, "하나"], ["넓은 화면", 1200, "셋"]])("%s(%i)에서 닫은 '%s'은 나간 자리에 남아 보이지 않는다", (_, width, name) => withPage(async (page) => {
    await page.getByRole("button", { name: "알리기" }).click();
    const card = page.locator('[data-ui="toast"]').filter({ hasText: name });
    await card.waitFor();
    await page.waitForTimeout(400);
    // 지워지기 전에 재도록, 닫는 움직임의 끝을 세워 놓고 본다.
    await card.getByRole("button").evaluate((node) => node.click());
    const { opacity, isOut } = await card.evaluate(async (node) => {
      while (!node.hasAttribute("data-closing")) await new Promise(requestAnimationFrame);
      await Promise.all(node.getAnimations().map((animation) => animation.finished));
      const box = node.getBoundingClientRect();
      return { opacity: Number(getComputedStyle(node).opacity), isOut: box.bottom <= 0 || box.top >= innerHeight };
    });
    expect(opacity === 0 || isOut).toBe(true);
  }, { viewport: { width, height: 700 } }, "?more"));

  it("좁은 화면에서는 토스트가 뜨는 위쪽 가장자리에서 들어온다", () => withPage(async (page) => {
    await page.addStyleTag({ content: '[data-ui="toast"] { animation-play-state: paused !important; }' });
    await page.getByRole("button", { name: "알리기" }).click();
    const card = page.locator('[data-ui="toast"]').first();
    await card.waitFor({ state: "attached" });
    expect(await card.evaluate((node) => node.getBoundingClientRect().bottom)).toBeLessThanOrEqual(0);
  }, { viewport: { width: 390, height: 700 } }, "?more"));
});

// WebKit에는 고대비 모드가 없다.
describe.skipIf(engine === "webkit").each(["light", "dark"])("고대비 (%s)", (colorScheme) => {
  const options = { forcedColors: "active", colorScheme };
  const border = (page, selector) => page.locator(selector).first().evaluate((node) => { const style = getComputedStyle(node); return parseFloat(style.borderTopWidth) === 0 ? "없음" : style.borderTopColor; });

  it("슬라이더 손잡이의 선이 보인다", () => withPage(async (page) => {
    for (const [name, at] of [["눈금", 0.2], ["범위", 0.2]]) {
      const { x, y, width, height } = await page.locator(`[data-case="${name}"] :is([data-ui="slider"], [data-ui="range-slider"])`).boundingBox();
      // 손잡이의 위쪽 끝을 세로로 지나며, 바탕과 뚜렷이 다른 선이 있는지 본다.
      const center = x + 12 + (width - 24) * at;
      const shot = await shootClip(page, { x: Math.round(center) - 1, y: Math.round(y + height / 2) - 16, width: 2, height: 9 });
      const line = Math.max(...Array.from({ length: shot.width * shot.height }, (_, index) => contrast(pixel(shot, index), pixel(shot, 0))));
      // 굽은 1px 선이라 흐려진 만큼 옅게 찍힌다. 선이 없으면 1이다.
      expect(line, name).toBeGreaterThan(2);
    }
  }, options, "?more"));

  it("사이의 달만 선이 둘리고, 고르지 않은 달과 쪽 번호와 줄에는 상자가 생기지 않는다", () => withPage(async (page) => {
    expect(await border(page, '[data-ui="pagination-button"]:not([data-current])')).toBe("없음");
    expect(await border(page, '[data-ui="list-item"]')).toBe("없음");
    await page.getByRole("button", { name: "달 고르기" }).click();
    await page.locator('[data-ui="picker-month"]').first().waitFor();
    expect(await border(page, '[data-ui="picker-month"]:not([data-current], [data-selected], [data-between]) > [data-ui="picker-month-marker"]')).toBe("없음");
    expect(await border(page, '[data-ui="picker-month"][data-between] > [data-ui="picker-month-band"]')).not.toBe("없음");
    expect(await border(page, '[data-ui="picker-month"][data-current] > [data-ui="picker-month-marker"]')).not.toBe("없음");
  }, options, "?more"));
});
