import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { engine } from "./browser.mjs";
import { startFixtureBrowser } from "./fixture-browser.mjs";
import { contrast, countChanged, focusByKeyboard, pixel, shootClip, shootFace } from "./painted.mjs";

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());

async function withPage(run, { query = "", ...options } = {}) {
  const page = await fixture.browser.newPage({ viewport: { width: 1200, height: 1000 }, ...options });
  try {
    page.setDefaultTimeout(8000);
    await page.goto(`${fixture.base}tests/fixtures/akira.html${query}`);
    await page.waitForSelector("[data-ready]");
    await run(page);
  } finally { await page.close(); }
}
const STILL = { reducedMotion: "reduce" };
const inCase = (page, name, selector) => page.locator(`[data-case="${name}"] ${selector}`).first();
const isApart = (one, other) => one.some((value, channel) => Math.abs(value - other[channel]) >= 24);
/** 글이 바로 밑의 면에서 2:1 넘게 갈리는 픽셀이 있는가. 묻히면 1:1이고, 가는 획은 뭉개져 제 색보다 낮게 나온다. 첫 픽셀을 면으로 본다. */
async function expectSeen(page, target, name) {
  const { x, y, width, height } = await target.boundingBox();
  const shot = await shootClip(page, { x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) });
  const pixels = Array.from({ length: shot.width * shot.height }, (_, index) => pixel(shot, index));
  expect(Math.max(...pixels.map((one) => contrast(one, pixels[0]))), name).toBeGreaterThan(2);
}
/** 라이트의 잉크(#b01e5c)에 가까운가. */
const isInk = ([red, green, blue]) => red > 140 && green < 90 && blue < 140;

it("색이 하나뿐이어도 갈래마다 다르게 보인다", () => withPage(async (page) => {
  // 고른 칩의 neutral과 배지의 neutral, primary, secondary는 상태가 아니라 서로 견주지 않는다.
  const CASES = { 칩: ["neutral", "primary", "success", "warning", "error", "info"], "고른 칩": ["neutral", "success", "warning", "error", "info"], 배지: ["weak neutral", "weak success", "weak warning", "weak error", "weak info", "fill primary", "fill success", "fill warning", "fill error", "fill info"], 카드: ["outlined", "elevated", "filled"] };
  for (const kind of ["상태 점", "시간순", "시간순 아이콘"]) CASES[kind] = ["neutral", "primary", "success", "warning", "error", "info"];
  for (const kind of ["선", "원"]) CASES[kind] = ["1", "2", "3", "4", "5", "6"];
  Object.assign(CASES, { 링크: ["primary", "secondary", "danger"], 글: ["default", "success", "warning", "error"], 제목: ["default", "success", "warning", "error"], 지표: ["success", "error"], "아이콘 버튼": ["primary", "secondary", "tertiary", "danger"] });
  for (const name of ["요약", "상태 글", "아이콘을 바꾼 상태 글", "아이콘을 숨긴 상태 글"]) CASES[name] = ["neutral", "success", "warning", "error", "info"];
  for (const appearance of ["filled", "outlined", "transparent"]) CASES[`버튼 ${appearance}`] = ["primary", "secondary", "tertiary", "danger"];
  // 위험한 글 버튼은 밑줄의 모양이 뚜렷이 달라야 한다. 엔진마다 다르게 그리는 물결 밑줄로는 모자란다.
  const least = (kind, name) => (name === "danger" && ["링크", "버튼 transparent"].includes(kind) ? 70 : 12);
  const same = [];
  for (const [kind, names] of Object.entries(CASES)) {
    const looks = [];
    for (const name of names) {
      const target = page.locator(`[data-kind="${kind}"][data-of="${name}"]`);
      await target.scrollIntoViewIfNeeded();
      const { x, y } = await target.boundingBox();
      looks.push([name, await shootClip(page, { x: Math.round(x), y: Math.round(y), width: kind === "선" ? 180 : 90, height: 60 })]);
    }
    looks.forEach(([name, look], index) => looks.slice(0, index).forEach(([other, before]) => { if (countChanged(look, before, isApart) < least(kind, name)) same.push(`${kind} ${other}/${name}`); }));
  }
  expect(same).toEqual([]);
}, { query: "?kinds", ...STILL }), 60000);

// Firefox는 글자로 자른 배경과 면을 한 요소에 겹치면 글자를 덮는다.
it("글자를 배경으로 그리는 것의 글자가 보인다", () => withPage(async (page) => {
  const hidden = [];
  for (const [name, target] of [...["filled", "outlined", "chip", "toggle"].map((name) => [name, inCase(page, name, name === "chip" ? '[data-ui="chip"]' : "button")]), ...['[data-ui="chip"]', '[data-ui="toggle-button"]', '[data-ui="side-nav-item"]'].map((selector) => [`고른 ${selector}`, page.locator(`[data-chosen] ${selector}`).first()])]) {
    await target.scrollIntoViewIfNeeded();
    const { x, y, width, height } = await target.boundingBox();
    // 테두리를 뺀 안쪽에서 바탕과 갈리는 픽셀이 글자다.
    const shot = await shootClip(page, { x: Math.round(x + 10), y: Math.round(y + 6), width: Math.round(width - 20), height: Math.round(height - 12) });
    const pixels = Array.from({ length: shot.width * shot.height }, (_, index) => pixel(shot, index));
    if (pixels.filter((color) => contrast(color, pixels[0]) >= 3).length < 30) hidden.push(name);
  }
  expect(hidden).toEqual([]);
}, STILL));

describe.each(["ltr", "rtl"])("%s에서 채움이 손잡이까지만 찬다", (dir) => {
  /** 트랙의 가운데 줄에서 `from`부터 `to`까지의 비율 자리의 색. */
  const readAt = async (page, name, ratio) => {
    const { x, y, width, height } = await inCase(page, name, "input").boundingBox();
    const at = dir === "rtl" ? 1 - ratio : ratio;
    return isInk(pixel(await shootClip(page, { x: Math.round(x + width * at), y: Math.round(y + height / 2), width: 1, height: 1 }), 0));
  };
  it.each([["slider", [[0.2, true], [0.42, true], [0.58, false], [0.8, false]]], ["range", [[0.1, false], [0.3, true], [0.6, true], [0.8, false]]]])("%s", (name, points) => withPage(async (page) => {
    const seen = [];
    for (const [ratio] of points) seen.push([ratio, await readAt(page, name, ratio)]);
    expect(seen).toEqual(points);
  }, { query: `?dir=${dir}`, ...STILL }));
});

it("버튼은 누를 때만 움직이고, 끝나면 처음과 같다", () => withPage(async (page) => {
  const button = inCase(page, "outlined", "button");
  const box = await button.boundingBox();
  const before = await shootClip(page, box);
  const listNames = () => button.evaluate((node) => node.getAnimations().map(({ animationName }) => animationName).filter(Boolean));
  expect(await listNames()).toEqual([]);
  await button.click();
  expect(await listNames()).toEqual([expect.stringMatching(/^akira-press-/)]);
  await page.mouse.move(2, 2);
  await page.waitForTimeout(1100);
  expect(await listNames()).toEqual([]);
  expect(countChanged(before, await shootClip(page, box), isApart)).toBe(0);
}));

it("다 열린 창에는 가림막이 없어 포커스 링이 잘리지 않는다", () => withPage(async (page) => {
  await inCase(page, "modal", "button").click();
  const modal = page.locator('[data-ui="modal"]');
  await modal.waitFor();
  const readMask = () => modal.evaluate((node) => getComputedStyle(node).maskImage);
  await expect.poll(readMask).toBe("none");
  await modal.evaluate((node) => Promise.all(node.getAnimations({ subtree: true }).filter(({ effect }) => Number.isFinite(effect.getComputedTiming().endTime)).map(({ finished }) => finished.catch(() => {}))));
  // 먼저 덮은 잉크가 걷혀 내용이 드러나 있다.
  const { x, y, width, height } = await modal.boundingBox();
  const shot = await shootClip(page, { x, y: y + height * 0.75, width, height: height / 4 });
  const inked = Array.from({ length: shot.width * shot.height }, (_, index) => pixel(shot, index)).filter(isInk).length;
  expect(inked / (shot.width * shot.height)).toBeLessThan(0.2);
}));

it("움직임을 줄이면 도는 것이 없다", () => withPage(async (page) => {
  await inCase(page, "outlined", "button").click();
  await inCase(page, "modal", "button").click();
  await page.locator('[data-ui="modal"]').waitFor();
  const names = await page.evaluate(() => document.getAnimations().map(({ animationName }) => animationName).filter((name) => name?.startsWith("akira-")));
  expect(names).toEqual([]);
}, STILL));

it.each(["light", "dark"])("강조색을 바꿔 이어받아도 토큰은 두 색뿐이다 (%s)", (mode) => withPage(async (page) => {
  const read = (names) => page.evaluate((list) => list.map((name) => {
    const probe = Object.assign(document.createElement("i"), { style: `color: var(--color-${name})` });
    document.body.append(probe);
    return `${name} ${getComputedStyle(probe).color}`;
  }), names);
  const [ink, ground] = (await read(["primary-fg", "bg-surface"])).map((item) => item.replace(/^\S+ /, ""));
  const [inked, grounded] = [["info", "info-fg", "info-border", "fg-accent", "primary", "chart-1", "chart-4"], ["info-subtle", "primary-subtle", "fg-on-primary"]];
  expect(await read([...inked, ...grounded])).toEqual([...inked.map((name) => `${name} ${ink}`), ...grounded.map((name) => `${name} ${ground}`)]);
}, { query: `?accent=%23c2410c${mode === "dark" ? "&dark" : ""}`, ...STILL }));

it("강조색을 바꿔 이어받으면 잉크가 모두 따라 바뀐다", () => withPage(async (page) => {
  const shot = await shootClip(page, { x: 0, y: 0, width: 1200, height: 1000 });
  const pink = Array.from({ length: shot.width * shot.height }, (_, index) => pixel(shot, index)).filter(isInk);
  expect(pink.length).toBe(0);
}, { query: "?accent=%230050c8", ...STILL }));

it.each(["", "?dark"])("고른 것에 키보드로 들어가면 바깥이나 안쪽에 선이 한 겹 더 보인다 %s", (query) => withPage(async (page) => {
  await page.addStyleTag({ content: "* { transition: none !important }" });
  const hidden = [];
  for (const selector of ['[data-ui="toggle-button"]', '[data-ui="chip"] button', '[data-ui="side-nav-item"]', '[data-ui="table-column-settings"] [aria-pressed="true"]']) {
    const target = page.locator(`[data-chosen] ${selector}`).first();
    await target.scrollIntoViewIfNeeded();
    const { x, y, width, height } = await target.boundingBox();
    const clip = { x: Math.max(x - 20, 0), y: y - 10, width: width + 40, height: height + 20 };
    const before = await shootClip(page, clip);
    await focusByKeyboard(page, target);
    if (countChanged(before, await shootClip(page, clip), isApart) < 100) hidden.push(selector);
  }
  expect(hidden).toEqual([]);
}, { query, ...STILL }));

it.each(["", "&dark"])("지우는 버튼의 포커스, 누르는 카드의 호버, 읽기 전용 칸이 평소와 다르다 %s", (dark) => withPage(async (page) => {
  const around = async (target) => {
    await target.scrollIntoViewIfNeeded();
    const { x, y, width, height } = await target.boundingBox();
    return { x: Math.round(x) - 6, y: Math.round(y) - 6, width: Math.round(width) + 12, height: Math.round(height) + 12 };
  };
  await page.addStyleTag({ content: "* { transition: none !important }" });
  const button = inCase(page, "지우는 버튼", "button");
  const clip = await around(button);
  const plain = await shootClip(page, clip);
  await focusByKeyboard(page, button);
  expect(countChanged(plain, await shootClip(page, clip), isApart)).toBeGreaterThan(300);

  const card = page.locator('[data-ui="card"]').first();
  const place = await around(card);
  const before = await shootClip(page, place);
  await card.hover();
  expect(countChanged(before, await shootClip(page, place), (one, other) => one.some((value, channel) => Math.abs(value - other[channel]) >= 5))).toBeGreaterThan(5000);

  const [open, locked] = await Promise.all(["전", "후"].map((when) => inCase(page, `읽기 전용 ${when}`, '[data-ui="date-input"]').evaluate((node) => getComputedStyle(node).backgroundColor)));
  expect(locked).not.toBe(open);
}, { query: `?more${dark}`, ...STILL }));

it("오른쪽에서 왼쪽으로 쓰는 화면에서 달의 띠는 시작한 달의 왼쪽 절반에만 있다", () => withPage(async (page) => {
  await inCase(page, "달", "button").click();
  const band = page.locator('[data-ui="picker-month-band"][data-start]').first();
  await band.waitFor();
  const [cell, box] = await Promise.all([band.locator(".."), band].map((target) => target.boundingBox()));
  expect(box.x).toBeLessThan(cell.x);
  expect(box.x + box.width).toBeCloseTo(cell.x + cell.width / 2, 0);
}, { query: "?more&dir=rtl", ...STILL }));

it.each(["", "&dark"])("잉크로 찬 줄과 버튼 안의 배지와 점, 겹친 카드가 묻히지 않는다 %s", (dark) => withPage(async (page) => {
  await page.addStyleTag({ content: "* { transition: none !important }" });
  const readPair = (target) => target.evaluate((node) => { const style = getComputedStyle(node); return [style.color, style.backgroundColor].map((color) => color.match(/[\d.]+/g).slice(0, 3).map(Number)); });
  const lost = [];
  for (const target of await page.locator("[data-inside]").all()) {
    const name = await target.getAttribute("data-inside");
    const badge = target.locator('[data-ui="badge"]').first();
    await target.scrollIntoViewIfNeeded();
    if (contrast(...(await readPair(badge))) < 4.5) lost.push(`${name} 배지`);
    const text = await target.locator('[data-ui="status-dot"]').first().evaluate((node) => getComputedStyle(node).color.match(/[\d.]+/g).slice(0, 3).map(Number));
    if (name.includes("채운 배지 ") && !name.startsWith("주 버튼") && contrast(text, (await readPair(badge))[1]) < 4.5) lost.push(`${name} 글`);
    const { x, y, width, height } = await target.locator('[data-ui="status-dot-mark"]').first().boundingBox();
    const shot = await shootClip(page, { x: Math.floor(x) - 4, y: Math.floor(y), width: Math.ceil(width) + 4, height: Math.ceil(height) });
    const pixels = Array.from({ length: shot.width * shot.height }, (_, index) => pixel(shot, index));
    if (pixels.filter((color) => contrast(color, pixels[0]) >= 3).length < 12) lost.push(`${name} 점`);
  }
  expect(lost).toEqual([]);

  // 바깥 카드는 안쪽 카드를 비켜 왼쪽 위를 가리킨다.
  for (const card of [inCase(page, "카드 하나", '[data-ui="card"]'), inCase(page, "누르는 바깥 카드", '[data-ui="card"]').first(), inCase(page, "겹친 카드", '[data-ui="card"] [data-ui="card"]')]) {
    await card.scrollIntoViewIfNeeded();
    const clip = await card.boundingBox();
    const before = await shootClip(page, clip);
    await card.hover({ position: { x: 12, y: 12 } });
    expect(countChanged(before, await shootClip(page, clip), isApart)).toBeGreaterThan(300);
    expect(contrast(...(await readPair(card)))).toBeGreaterThan(4.5);
  }

  const dot = page.locator(':checked ~ [data-ui="radio"] [data-ui="radio-dot"]').first();
  expect((await dot.boundingBox()).width).toBeCloseTo(10, 0);
}, { query: `?inside${dark}`, ...STILL }), 60000);

it.each(["", "&dark"])("끈 글 버튼과 아이콘 버튼은 종류와 상관없이 옅다 %s", (dark) => withPage(async (page) => {
  const read = (nodes) => nodes.map((node) => getComputedStyle(node).color);
  const off = await page.locator('[data-off] [data-ui]').evaluateAll(read);
  const [on] = await page.locator('[data-kind="아이콘 버튼"] [data-ui="icon-button"]').evaluateAll(read);
  expect(off).toHaveLength(12);
  expect(new Set(off).size).toBe(1);
  expect(off[0]).not.toBe(on);
}, { query: `?kinds${dark}`, ...STILL }));

it.each(["", "&dark"])("상태만 다른 둘이 갈리고, 끈 링크 버튼이 끈 버튼과 같은 모양이다 %s", (dark) => withPage(async (page) => {
  await page.addStyleTag({ content: "* { transition: none !important }" });
  const same = [];
  for (const pair of await page.locator("[data-twins]").all()) {
    const [one, other] = await Promise.all([0, 1].map((index) => pair.locator("> div").nth(index).boundingBox()));
    const size = { width: Math.round(one.width), height: Math.round(one.height) };
    const [before, after] = [await shootClip(page, { x: Math.round(one.x), y: Math.round(one.y), ...size }), await shootClip(page, { x: Math.round(other.x), y: Math.round(other.y), ...size })];
    if (countChanged(before, after, isApart) < 30) same.push(await pair.getAttribute("data-twins"));
  }
  expect(same).toEqual([]);
  const looks = await page.locator("[data-stopped]").evaluateAll((nodes) => nodes.map((node) => [...node.children].map((child) => { const { color, backgroundColor, backgroundImage, borderStyle, borderColor, borderRadius, opacity } = getComputedStyle(child); return JSON.stringify([color, backgroundColor, backgroundImage, borderStyle, borderColor, borderRadius, opacity]); })));
  expect(looks).toHaveLength(12);
  for (const [on, off, link] of looks) { expect(link).toBe(off); expect(off).not.toBe(on); }
}, { query: `?twins${dark}`, ...STILL }));

it.each(["", "&dark"])("가리킨 채로도 고른 것과 위험한 것이 갈리고, 고른 카드도 가리키면 달라진다 %s", (dark) => withPage(async (page) => {
  await page.addStyleTag({ content: "* { transition: none !important }" });
  const same = [];
  for (const pair of await page.locator("[data-hovered]").all()) {
    const name = await pair.getAttribute("data-hovered");
    const shots = [];
    for (const index of [0, 1]) {
      const place = pair.locator("> div").nth(index);
      await place.scrollIntoViewIfNeeded();
      const box = await place.boundingBox();
      const clip = { x: Math.round(box.x), y: Math.round(box.y), width: Math.round(box.width), height: Math.round(box.height) };
      await page.mouse.move(0, 0);
      const rest = await shootClip(page, clip);
      await page.mouse.move(clip.x + clip.width / 2, clip.y + clip.height / 2);
      shots.push(await shootClip(page, clip));
      if (name.includes("카드") && countChanged(rest, shots[index], isApart) < 100) same.push(`${name} ${index}의 호버`);
    }
    if (countChanged(shots[0], shots[1], isApart) < 20) same.push(name);
  }
  expect(same).toEqual([]);
}, { query: `?twins${dark}`, ...STILL }));

it.each(["", "&dark"])("열린 목록에서 고른 줄, 짚은 줄, 고른 채 짚은 줄이 갈리고 끈 줄의 설명이 읽힌다 %s", (dark) => withPage(async (page) => {
  await page.addStyleTag({ content: "* { transition: none !important; animation: none !important }" });
  for (const [name, option] of [["하나", "select-option"], ["여럿", "select-option"], ["검색", "search-box-option"]]) {
    await inCase(page, name, '[role="combobox"]').click();
    const row = (label) => page.locator(`[data-ui="${option}"]`).filter({ hasText: label });
    await row("고른 줄").waitFor();
    const shoot = async (label) => { const { x, y, width, height } = await row(label).boundingBox(); return shootClip(page, { x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) }); };
    await row("다른 줄").hover();
    const [picked, touched] = [await shoot("고른 줄"), await shoot("다른 줄")];
    await row("고른 줄").hover();
    const both = await shoot("고른 줄");
    expect(countChanged(picked, touched, isApart), `${name}: 고른 줄과 짚은 줄`).toBeGreaterThan(150);
    expect(countChanged(picked, both, isApart), `${name}: 고른 채 짚은 줄`).toBeGreaterThan(300);
    if (option === "select-option") {
      await row("끈 줄").hover();
      await expectSeen(page, row("끈 줄").getByText("까닭"), name);
    }
    await page.keyboard.press("Escape");
  }
  await inCase(page, "안쪽 메뉴", "button").click();
  await page.getByRole("menuitem", { name: "여는 줄" }).hover();
  await page.getByRole("menuitem", { name: "안쪽 줄" }).hover();
  expect(await page.getByRole("menuitem", { name: "여는 줄" }).evaluate((node) => getComputedStyle(node).boxShadow)).toContain("inset");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await inCase(page, "제안", "input").fill("끈");
  const suggestion = page.locator('[data-ui="suggestion-option"]').first();
  await suggestion.hover();
  await expectSeen(page, suggestion.getByText("까닭"), "제안");
}, { query: `?lists${dark}`, ...STILL }));

it("말풍선 없는 채팅에는 테두리가 없다", () => withPage(async (page) => {
  expect(await page.locator('[data-plain] [data-ui="chat-bubble"]').evaluate((node) => { const { borderTopWidth, backgroundColor } = getComputedStyle(node); return [borderTopWidth, backgroundColor]; })).toEqual(["0px", "rgba(0, 0, 0, 0)"]);
}, { query: "?twins", ...STILL }));

it("버튼은 꺼지거나 잠시 막혀도 폭이 그대로라, 두 번 눌러도 옆 버튼이 눌리지 않는다", () => withPage(async (page) => {
  const widths = await page.locator("[data-stopped]").evaluateAll((nodes) => nodes.map((node) => [...node.children].map((child) => child.getBoundingClientRect().width)));
  for (const [on, off, link] of widths) { expect(off).toBeCloseTo(on, 1); expect(link).toBeCloseTo(on, 1); }
  const button = page.locator("[data-confirm] button").last();
  await button.scrollIntoViewIfNeeded();
  const { x, y, height } = await button.boundingBox();
  await page.mouse.dblclick(x + 6, y + height / 2, { delay: 30 });
  expect(await page.evaluate(() => [document.documentElement.dataset.removed, document.documentElement.dataset.cancelled])).toEqual(["1", undefined]);
}, { query: "?twins", ...STILL }));

it("위험한 링크가 다른 링크와 높이가 같고, 가리켜도 크기와 아랫줄의 자리가 그대로다", () => withPage(async (page) => {
  const link = inCase(page, "위험한 링크", '[data-ui="button"]');
  const read = async () => [(await link.boundingBox()).height, (await inCase(page, "위험한 링크", "p").boundingBox()).y];
  await link.scrollIntoViewIfNeeded();
  const before = await read();
  const { x, y } = await link.boundingBox();
  await link.hover();
  expect(await read()).toEqual(before);
  // 아랫줄과 겹치지 않는 가장 아래. 가리킴이 켜졌다 꺼지기를 되풀이하지 않는다.
  await page.mouse.move(x + 10, before[1] - 1);
  for (let count = 0; count < 5; count += 1) {
    await page.mouse.move(x + 10 + count, before[1] - 1);
    expect(await link.evaluate((node) => node.matches(":hover"))).toBe(true);
  }
  expect(before[1] - y).toBeGreaterThan(10);

  // 앱이 준 간격을 지우지 않는다.
  const spaced = page.locator('[data-case="띄운 링크"] .space-y-4 > *');
  const [primary, danger, after] = await Promise.all([0, 1, 2].map((index) => spaced.nth(index).boundingBox()));
  expect(danger.height).toBe(primary.height);
  expect(after.y - danger.y - danger.height).toBeCloseTo(16, 0);
}, { query: "?inside", ...STILL }));

// Playwright의 WebKit은 forced-colors를 흉내 내지 못한다.
it.skipIf(engine === "webkit")("고대비에서는 글자를 투명하게 두지 않는다", () => withPage(async (page) => {
  const fills = await page.evaluate(() => [...document.querySelectorAll('button, [data-ui="chip"], [data-ui="side-nav-item"]')].map((node) => getComputedStyle(node).webkitTextFillColor).filter((color) => color === "rgba(0, 0, 0, 0)" || color === "transparent"));
  expect(fills).toEqual([]);
}, { forcedColors: "active", ...STILL }));

describe.each([["라이트", ""], ["다크", "&dark"]])("%s에서 앱이 넣은 내용이 제 모습으로 남는다", (_, mode) => {
  const query = `?own${mode}`;
  it("제 바탕을 깐 글과 글자로 준 동작 아이콘이 보인다", () => withPage(async (page) => {
    // 다 바뀐 뒤의 색을 본다.
    await page.addStyleTag({ content: "* { transition: none !important; }" });
    for (const name of ["빈 버튼", "찬 버튼", "빈 칩", "고른 칩", "줄", "지금 줄"]) await expectSeen(page, inCase(page, name, "[data-own]"), name);
    await inCase(page, "줄", '[data-ui="side-nav-item"]').hover();
    await expectSeen(page, inCase(page, "줄", "[data-own]"), "가리킨 줄");
    await inCase(page, "동작", "button").click();
    const action = page.locator("[data-select-option-action]");
    await action.hover();
    await expectSeen(page, action, "가리킨 동작");
  }, { query, ...STILL }));
  it("이모지가 한 색 덩어리가 되지 않는다", () => withPage(async (page) => {
    // 리눅스의 WebKit은 색이 없는 글꼴의 얼굴을 먼저 고른다.
    await page.addStyleTag({ content: '* { font-family: "Noto Color Emoji", "Apple Color Emoji", sans-serif !important }' });
    const dyed = [];
    for (const name of ["토글", "버튼", "칩", "트리"]) {
      const target = inCase(page, `${name} 😀`, "[data-ui]");
      await target.scrollIntoViewIfNeeded();
      const { x, y, width, height } = await target.boundingBox();
      const shot = await shootClip(page, { x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) });
      // 얼굴의 노란색은 잉크와 바탕을 섞어서는 나오지 않는다.
      const yellow = Array.from({ length: shot.width * shot.height }, (_, index) => pixel(shot, index)).filter(([red, green, blue]) => red > 200 && green > 140 && green - blue > 60);
      if (yellow.length < 20) dyed.push(`${name} ${yellow.length}`);
    }
    expect(dyed).toEqual([]);
  }, { query, ...STILL }));
});

// Firefox는 글자를 바로 뒤집고 면만 움직인다.
it.skipIf(engine === "firefox")("글자는 움직이는 동안에만 배경으로 그리고, 다 움직이면 제 글자로 돌아온다", () => withPage(async (page) => {
  /** 글자를 얼마나 제 글자색으로 그리는가. */
  const readShare = (target) => target.evaluate((node) => {
    const alpha = /[/,] ?([\d.]+)\)$/.exec(getComputedStyle(node).webkitTextFillColor.replace(/^rgb\(.*\)$/, "rgba(0, 0, 0, 1)"));
    return alpha ? Number(alpha[1]) : 1;
  });
  const hold = (target, at) => target.evaluate((node, at) => { const moves = node.getAnimations().filter(({ animationName, transitionProperty }) => animationName?.startsWith("akira-press") || transitionProperty === "--akira-n"); for (const move of moves) { move.pause(); move.currentTime = at; } return moves.length; }, at);
  const finish = (target) => target.evaluate((node) => { for (const move of node.getAnimations()) move.finish(); });
  const button = inCase(page, "outlined", "button");
  const row = page.locator('[data-chosen] [data-ui="side-nav-item"]').nth(1);
  // 누르면 도는 것과, 떠나면 빠져나가는 것.
  for (const [name, target, move] of [["버튼", button, () => button.click()], ["줄", row, async () => { await row.hover(); expect(await readShare(row), "가리킨 줄").toBe(1); await page.mouse.move(2, 2); }]]) {
    expect(await readShare(target), `${name}: 처음`).toBe(1);
    await move();
    expect(await hold(target, 100), `${name}: 움직임`).toBe(1);
    expect(await readShare(target), `${name}: 도중`).toBe(0);
    await finish(target);
    await expect.poll(() => readShare(target), `${name}: 끝`).toBe(1);
  }
}));

/** 천천히 바뀌는 부품과 가상 요소. 면만 먼저 뒤집히고 글자색이 늦게 따라오면 그동안 글자가 묻힌다. */
const listSlow = (page) => page.evaluate(() => [...new Set([...document.querySelectorAll("[data-ui]")].flatMap((node) => ["", "::before", "::after"].map((part) => {
  const { transitionProperty, transitionDuration } = getComputedStyle(node, part || undefined);
  return transitionProperty !== "none" && transitionDuration.split(", ").some((time) => parseFloat(time) > 0) ? `${node.dataset.ui}${part} ${transitionProperty}` : "";
}).filter(Boolean)))]);

const expectStopped = async (page, target, name) => {
  await target.hover();
  expect(await page.evaluate(() => document.getAnimations().map(({ transitionProperty }) => transitionProperty).filter(Boolean)), name).toEqual([]);
};

describe("움직임을 줄이면", () => {
  it.each(["?own", "?lists", "?more", "?kinds", ""])("전환이 하나도 없다 (갈래 '%s')", (query) => withPage(async (page) => {
    expect(await listSlow(page)).toEqual([]);
  }, { query, ...STILL }));

  it("가리켜도 전환이 없고, 꼬리빛이 커서를 따라가지 않는다", () => withPage(async (page) => {
    for (const [name, selector] of [["filled", "button"], ["outlined", "button"], ["icon", "button"], ["toggle", "button"], ["chip", '[data-ui="chip"]']]) await expectStopped(page, inCase(page, name, selector), name);
    await expectStopped(page, page.locator('[data-chosen] [data-ui="side-nav-item"]').nth(1), "줄");
    expect(await page.locator('[style*="--pointer-x"]').count()).toBe(0);
  }, STILL));

  it.each(["달", "날"])("열린 창에도 전환이 없다 (%s)", (name) => withPage(async (page) => {
    await inCase(page, name, "button").click();
    await page.locator('[data-ui="picker-grid"]').first().waitFor();
    expect(await listSlow(page)).toEqual([]);
  }, { query: "?more", ...STILL }));

  it("열린 목록에도 전환이 없다", () => withPage(async (page) => {
    await inCase(page, "하나", "button").click();
    await expectStopped(page, page.locator('[data-ui="select-option"]').nth(1), "열린 목록");
    expect(await listSlow(page)).toEqual([]);
  }, { query: "?lists", ...STILL }));
});

describe.each([["움직임을 줄이면", STILL], ["움직이면", {}]])("%s 화면의 일부에만 켠 테마에서도", (_, options) => {
  it.each(["라이트", "다크"])("고른 칸과 탭이 잉크로 찬다 (%s)", (mode) => withPage(async (page) => {
    await page.waitForTimeout(300);
    const lost = [];
    for (const name of ["그대로", "dark", "light"]) for (const selector of ['[data-ui="segmented-control-option"]', '[data-ui="tabs-tab"]']) {
      const target = page.locator(`[data-case="${name}"] ${selector}`);
      const [picked, other] = [await shootFace(page, target.nth(0)), await shootFace(page, target.nth(1))];
      const faces = [picked, other].map((shot) => pixel(shot, shot.width * 4 + 4));
      if (contrast(...faces) < 3) lost.push(`${name} ${selector} ${faces.join(" / ")}`);
      await expectSeen(page, target.nth(0), `${name} ${selector}`);
    }
    expect(lost).toEqual([]);
  }, { query: `?scope${mode === "다크" ? "&dark" : ""}`, ...options }));
});

describe.each([["라이트", ""], ["다크", "&dark"]])("%s의 묻는 토스트", (_, mode) => {
  it("아이콘과 닫기 버튼이 글과 같은 색이고, 위험은 주의와 다르게 보인다", () => withPage(async (page) => {
    const sheet = page.locator('[data-ui="action-toast"]');
    const looks = {};
    for (const tone of ["warning", "info", "danger"]) {
      await page.getByRole("button", { name: tone, exact: true }).click();
      await page.locator(`[data-ui="action-toast"][data-tone="${tone}"]`).waitFor();
      const [text, face, ...marks] = await sheet.evaluate((node) => [getComputedStyle(node).color, getComputedStyle(node).backgroundColor, ...[...node.querySelectorAll('svg, [data-ui="action-toast-close"]')].map((mark) => getComputedStyle(mark).color)]);
      expect(marks.length, tone).toBeGreaterThan(1);
      expect([...new Set(marks)], tone).toEqual([text]);
      expect(text, tone).not.toBe(face);
      looks[tone] = await shootFace(page, sheet);
      await page.keyboard.press("Escape");
      await sheet.waitFor({ state: "detached" });
    }
    expect(countChanged(looks.warning, looks.danger, isApart)).toBeGreaterThan(100);
  }, { query: `?holders${mode}`, ...STILL }));
});

it("탭에 바로 넣은 스피너가 네모가 되지 않고, 안의 스크롤 막대도 풀린다", () => withPage(async (page) => {
  const show = async (name) => { await page.getByRole("tab", { name, exact: true }).click(); await page.waitForTimeout(700); };
  await show("스피너");
  const spinner = page.locator('[role="tabpanel"]:not([hidden]) [data-ui="spinner"]');
  expect(await spinner.evaluate((node) => getComputedStyle(node).maskImage)).toContain("url(");
  // Firefox는 스크롤 타임라인을 아직 켜지 않는다.
  if (engine === "firefox") return;
  for (const name of ["코드", "상자"]) {
    await show(name);
    const box = page.locator('[role="tabpanel"]:not([hidden]) .ui-scrollbar');
    const readLag = () => box.evaluate((node) => { const style = getComputedStyle(node); return 1000 * Math.abs(style.getPropertyValue("--akira-scroll-y") - style.getPropertyValue("--akira-trail-y")); });
    expect(await readLag(), name).toBe(0);
    await box.evaluate((node) => { node.scrollTop = 1500; });
    await expect.poll(readLag, { interval: 10, message: name }).toBeGreaterThan(100);
    await expect.poll(readLag, { message: name }).toBe(0);
  }
}, { query: "?holders" }));

it.each(["낮은 덮개", "좁은 덮개"])("%s의 문구를 비우는 면이 덮개 밖으로 나가지 않는다", (name) => withPage(async (page) => {
  const note = page.locator(`[data-case="${name}"] [data-ui="loading-overlay-indicator"]`);
  await note.waitFor();
  const spare = await note.evaluate((node) => {
    const { top, bottom, width } = getComputedStyle(node, "::before");
    const [box, whole] = [node.getBoundingClientRect(), node.parentElement.getBoundingClientRect()];
    return { 위: box.top + parseFloat(top) - whole.top, 아래: whole.bottom - box.bottom + parseFloat(bottom), 옆: whole.width - parseFloat(width) };
  });
  // 문구가 덮개보다 크면 문구만큼만 비운다.
  for (const [side, left] of Object.entries(spare)) expect(left, side).toBeGreaterThanOrEqual(-1);
}, { query: "?holders", ...STILL }));

it("긴 덮개를 끝까지 내려도 덮개 밑의 클릭을 막지 않는다", () => withPage(async (page) => {
  const overlay = page.locator('[data-case="긴 덮개"]');
  await overlay.locator('[data-ui="loading-overlay-indicator"]').waitFor();
  // 문구가 화면을 따라오다 덮개의 끝에 걸리는 자리까지 내린다.
  const end = await overlay.evaluate((node) => {
    document.body.style.paddingBottom = "2000px";
    window.scrollBy(0, node.getBoundingClientRect().bottom - 50);
    const { left, width, bottom } = node.getBoundingClientRect();
    return { bottom: Math.round(bottom), hit: node.contains(document.elementFromPoint(left + width / 2, bottom + 10)) };
  });
  expect(end).toEqual({ bottom: 50, hit: false });
}, { query: "?holders", ...STILL }));

// Playwright의 WebKit은 forced-colors를 흉내 내지 못한다.
it.skipIf(engine === "webkit").each(["light", "dark"])("고대비에서 묻는 토스트의 면이 비치지 않는다 (%s)", (colorScheme) => withPage(async (page) => {
  const sheet = page.locator('[data-ui="action-toast"]');
  for (const tone of ["warning", "info", "danger"]) {
    await page.getByRole("button", { name: tone, exact: true }).click();
    await page.locator(`[data-ui="action-toast"][data-tone="${tone}"]`).waitFor();
    expect(await sheet.evaluate((node) => getComputedStyle(node).backgroundColor), tone).toMatch(/^rgb\(/);
    await page.keyboard.press("Escape");
    await sheet.waitFor({ state: "detached" });
  }
}, { query: "?holders", forcedColors: "active", colorScheme, ...STILL }));

it.each(["", "&dark"])("초까지 적는 좁은 시각 칸에서 숫자가 잘리지 않는다 (%s)", (mode) => withPage(async (page) => {
  await page.evaluate(() => document.fonts.ready);
  for (const time of ["14:30:20", "00:00:00"]) {
    const { need, room } = await inCase(page, time, "input").evaluate((node) => ({ need: node.scrollWidth, room: node.clientWidth }));
    expect(need, time).toBeLessThanOrEqual(room);
  }
}, { query: `?labels${mode}`, ...STILL }));

it("떠오른 라벨의 글자가 테두리의 끊긴 자리 안에 있다", () => withPage(async (page) => {
  await page.evaluate(() => document.fonts.ready);
  const over = await page.evaluate(() => [...document.querySelectorAll("[data-floating-label]:has(legend):has(label)")].map((field) => {
    const [label, notch] = [field.querySelector("label"), field.querySelector("legend > span")].map((node) => node.getBoundingClientRect().width);
    return Math.round(label - notch);
  }));
  expect(over.length).toBeGreaterThan(3);
  expect(Math.max(...over)).toBeLessThanOrEqual(1);
}, { query: "?labels", ...STILL }));
