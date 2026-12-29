import { PNG } from "pngjs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";
import { contrast, countChanged, isSeen, pixel, readWorstContrast, shoot, shootWithoutText } from "./painted.mjs";

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());

async function withPage(run, { query = "", ...options } = {}) {
  const page = await fixture.browser.newPage({ viewport: { width: 1100, height: 1300 }, ...options });
  try {
    page.setDefaultTimeout(8000);
    await page.goto(`${fixture.base}tests/fixtures/riso.html?${query}`);
    await page.waitForSelector("[data-ready]");
    await run(page);
  } finally { await page.close(); }
}
const button = (page, name) => page.getByRole("button", { name, exact: true });
const slot = (page, name) => page.locator(`[data-ui="${name}"]`);

/** 라이트의 잉크. 겹친 색은 둘을 곱한 것이다. */
const BLUE = [63, 114, 178];
const PINK = [238, 120, 172];
const OVER = [59, 54, 120];
const PALE_PINK = [244, 208, 226];
const isNear = (color, ink) => color.every((value, channel) => Math.abs(value - ink[channel]) < 14);
const indexes = (shot) => Array.from({ length: shot.width * shot.height }, (_, index) => index);
/** 그 잉크로 칠해진 픽셀의 비율. */
const share = (shot, ink) => indexes(shot).filter((index) => isNear(pixel(shot, index), ink)).length / (shot.width * shot.height);
/** 그 잉크가 모인 자리(폭의 비율). */
const middle = (shot, ink) => {
  const found = indexes(shot).filter((index) => isNear(pixel(shot, index), ink));
  expect(found.length, "찍힌 픽셀").toBeGreaterThan(40);
  return found.reduce((sum, index) => sum + (index % shot.width), 0) / found.length / shot.width;
};
/** 번지는 애니메이션을 그 시각에 세운다. */
const freeze = (target, at) => target.evaluate((node, time) => {
  const found = node.getAnimations().filter(({ animationName }) => animationName?.startsWith("riso-"));
  for (const animation of found) { animation.pause(); animation.currentTime = time; }
  return found.length;
}, at);
const isDone = (target) => target.evaluate((node) => node.getAnimations({ subtree: true }).every(({ playState, timeline }) => playState === "finished" || timeline !== document.timeline));

it.each(["light", "dark"])("안에 넣은 다른 테마에는 아무것도 새지 않는다 (%s)", (mode) => withPage(async (page) => {
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important }" });
  const read = () => page.locator('[data-part="다른 테마"]').evaluate((root) => [...root.querySelectorAll("*")].flatMap((node) => [undefined, "::before", "::after"].map((pseudo) => {
    const style = getComputedStyle(node, pseudo);
    return `${node.dataset.ui}${pseudo ?? ""} ${["content", "color", "backgroundColor", "backgroundImage", "maskImage", "filter", "mixBlendMode", "isolation", "perspective", "borderColor", "borderWidth", "borderRadius", "boxShadow", "outline", "width", "height", "fontWeight", "scale"].map((name) => style[name]).join(" | ")}`;
  })));
  const inside = await read();
  expect(inside.length).toBeGreaterThan(300);
  // 리소 없이 그 테마만 있는 화면과 똑같아야 한다. 글꼴은 물려받는 것이라 폭이 달라지지 않게 바깥과 같은 것을 준다.
  const font = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  await page.evaluate((family) => { document.querySelector('style[data-of="riso"]').remove(); document.body.style.fontFamily = family; }, font);
  expect(await read()).toEqual(inside);
}, { query: `mode=${mode}` }));

describe("버튼", () => {
  const press = async (page, target, at, hold = 0) => {
    const { width, height } = await target.boundingBox();
    await target.hover({ position: { x: width * at, y: height / 2 } });
    await page.mouse.down();
    if (hold) await page.waitForTimeout(hold);
  };
  it.each([0.2, 0.8])("누른 자리에서 번진다: 왼쪽에서 %s", (at) => withPage(async (page) => {
    const target = button(page, "저장하기");
    await press(page, target, at);
    await page.mouse.up();
    expect(await freeze(target, 120)).toBe(2);
    expect(Math.abs(middle(await shoot(page, target, 0), OVER) - at)).toBeLessThan(0.12);
  }));
  it("키보드로 누르면 마우스로 누른 적이 있어도 가운데에서 번진다", () => withPage(async (page) => {
    const target = button(page, "저장하기");
    await target.click({ position: { x: 30, y: 10 } });
    await page.mouse.move(1090, 1290);
    await expect.poll(async () => share(await shoot(page, target, 0), BLUE)).toBeGreaterThan(0.85);
    await target.focus();
    await page.keyboard.press("Space");
    expect(await freeze(target, 120)).toBe(2);
    expect(Math.abs(middle(await shoot(page, target, 0), OVER) - 0.5)).toBeLessThan(0.12);
  }));
  it("짧게 눌러도 끝까지 번졌다가 빠진다", () => withPage(async (page) => {
    const target = button(page, "저장하기");
    await press(page, target, 0.1);
    await page.mouse.up();
    await page.mouse.move(1090, 1290);
    await freeze(target, 339);
    // 떼는 순간부터 빠지기 시작하는 것은 다 빠졌다고 본다. 그래도 번진 채로 있어야 한다.
    await target.evaluate((node) => node.getAnimations().filter(({ transitionProperty }) => transitionProperty === "--riso-full").forEach((animation) => animation.finish()));
    expect(share(await shoot(page, target, 0), OVER)).toBeGreaterThan(0.85);
    await freeze(target, 960);
    await target.evaluate((node) => node.getAnimations().forEach((animation) => animation.finish()));
    expect(share(await shoot(page, target, 0), BLUE)).toBeGreaterThan(0.85);
  }));
  it("누르고 있는 동안에는 번진 채로 있다가 떼면 빠진다", () => withPage(async (page) => {
    const target = button(page, "저장하기");
    await press(page, target, 0.2, 1300);
    expect(share(await shoot(page, target, 0), OVER)).toBeGreaterThan(0.85);
    await page.mouse.up();
    await page.mouse.move(1090, 1290);
    await expect.poll(async () => share(await shoot(page, target, 0), BLUE)).toBeGreaterThan(0.85);
  }));
  it("잇달아 눌러도 처음부터 다시 번진다", () => withPage(async (page) => {
    const target = button(page, "저장하기");
    const name = () => target.evaluate((node) => node.getAnimations().map(({ animationName }) => animationName).find((one) => one?.startsWith("riso-spread")));
    await press(page, target, 0.2);
    await page.mouse.up();
    const first = await name();
    await page.mouse.down();
    await page.mouse.up();
    expect([first, await name()].sort()).toEqual(["riso-spread-a", "riso-spread-b"]);
  }));
  it("커서를 올리면 그 둘레에만 점이 돋고, 떠나면 사라진다", () => withPage(async (page) => {
    const target = button(page, "저장하기");
    const { width, height } = await target.boundingBox();
    const before = await shoot(page, target, 0);
    await target.hover({ position: { x: width * 0.8, y: height / 2 } });
    await page.waitForTimeout(500);
    const after = await shoot(page, target, 0);
    const changed = indexes(after).filter((index) => isSeen(pixel(before, index), pixel(after, index))).map((index) => (index % after.width) / after.width);
    expect(changed.length).toBeGreaterThan(80);
    expect(Math.min(...changed)).toBeGreaterThan(0.6);
    await page.mouse.move(1090, 1290);
    await expect.poll(async () => countChanged(before, await shoot(page, target, 0), isSeen)).toBe(0);
  }));
  it("카드 안의 버튼을 눌러도 카드에는 번지지 않는다", () => withPage(async (page) => {
    const card = slot(page, "card").first();
    const reach = () => card.evaluate((node) => [getComputedStyle(node).getPropertyValue("--riso-full"), getComputedStyle(node).getPropertyValue("--riso-dry")].map(Number));
    await press(page, button(page, "카드 안"), 0.5, 400);
    expect(Math.max(...await reach())).toBeLessThan(0.23);
    await page.mouse.up();
    await card.hover({ position: { x: 200, y: 20 } });
    await page.mouse.down();
    await page.waitForTimeout(100);
    expect(Math.max(...await reach())).toBeGreaterThan(0.4);
    await page.mouse.up();
  }));
});

it("고르면 두 잉크가 겹친 색이 된다", () => withPage(async (page) => {
  const outside = (name) => slot(page, name).first();
  const parts = [
    ["checkbox", () => page.getByRole("checkbox", { name: "체크박스" }).first().click({ force: true }), 0.25],
    ["chip", () => slot(page, "chip").first().getByRole("button").click(), 0.5],
    ["toggle-button", () => button(page, "굵게").first().click(), 0.6],
  ];
  for (const [name, pick, least] of parts) {
    expect(share(await shoot(page, outside(name), 0), OVER), `끈 ${name}`).toBeLessThan(0.1);
    await pick();
    await page.mouse.move(1090, 1290);
    await expect.poll(async () => share(await shoot(page, outside(name), 0), OVER), name).toBeGreaterThan(least);
  }
  const options = outside("segmented-control").locator('[data-ui="segmented-control-option"]');
  await options.nth(1).click();
  await page.mouse.move(1090, 1290);
  await expect.poll(async () => share(await shoot(page, options.nth(1), 0), OVER)).toBeGreaterThan(0.6);
  expect(share(await shoot(page, options.nth(0), 0), OVER)).toBeLessThan(0.1);
  // 별은 분홍이 파랑 윤곽 안을 채운다.
  const stars = outside("rating").locator('[data-ui="rating-star"]');
  const [full, empty] = [await shoot(page, stars.nth(1), 0), await shoot(page, stars.nth(4), 0)];
  expect(share(full, PINK)).toBeGreaterThan(0.15);
  expect(share(empty, PINK)).toBe(0);
}));

/** 여는 버튼, 떠 있는 것의 이름표, 닫는 법. */
const escape = (page) => page.keyboard.press("Escape");
const FLOATS = [
  ["모달", "modal", escape],
  ["드로어", "drawer", escape],
  ["시트", "bottom-sheet", escape],
  ["메뉴", "menu", escape],
  ["팝오버", "popover", escape],
  ["토스트", "toast", (page) => button(page, "토스트 닫기").click()],
  ["액션 토스트", "action-toast", escape],
  ["툴팁", "tooltip", (page) => page.mouse.move(1090, 1290)],
];
const openFloat = async (page, name, ui) => {
  await (name === "툴팁" ? button(page, name).hover() : button(page, name).click());
  await slot(page, ui).waitFor();
};

describe("떠 있는 것", () => {
  it("뒤가 어두워지지 않는 것에는 망점 그림자가 지고, 모달에는 지지 않는다", () => withPage(async (page) => {
    for (const [name, ui, close] of FLOATS.filter(([name]) => /모달|메뉴|팝오버/.test(name))) {
      await openFloat(page, name, ui);
      await expect.poll(() => isDone(slot(page, ui))).toBe(true);
      expect(await slot(page, ui).evaluate((node) => getComputedStyle(node).borderImageSource.startsWith("url(")), name).toBe(name !== "모달");
      if (name === "메뉴") {
        // 그림자는 창의 바깥, 오른쪽 아래에 찍힌다.
        const shot = await shoot(page, slot(page, ui), 20);
        const corner = indexes(shot).filter((index) => index % shot.width > shot.width - 18 && Math.floor(index / shot.width) > shot.height / 2 && Math.floor(index / shot.width) < shot.height - 20).map((index) => pixel(shot, index));
        expect(corner.filter(([red, , blue]) => blue - red > 30).length).toBeGreaterThan(30);
      }
      await close(page);
      await slot(page, ui).waitFor({ state: "detached" });
    }
    await button(page, "더하기").click();
    for (const label of await slot(page, "speed-dial-label").all()) await expect.poll(() => label.evaluate((node) => getComputedStyle(node, "::before").borderImageSource.startsWith("url("))).toBe(true);
  }));

  it.each(["모달", "드로어", "시트", "팝오버"].flatMap((name) => ["", "slow"].map((extend) => [name, extend])))("%s: 닫는 움직임이 다 끝난 뒤에 지워진다 %s", (name, extend) => withPage(async (page) => {
    const [, ui] = FLOATS.find(([one]) => one === name);
    await openFloat(page, name, ui);
    await page.waitForTimeout(1300);
    // 닫는 움직임의 길이와, 닫기 시작해 지워질 때까지 걸린 시간. 바쁜 기계에서는 뒤쪽만 길어진다.
    const [length, gone] = await page.evaluate((one) => new Promise((resolve) => {
      const node = document.querySelector(`[data-ui="${one}"]`);
      let longest = 0;
      const start = performance.now();
      const watch = () => {
        if (!node.isConnected) { resolve([longest, performance.now() - start]); return; }
        for (const { effect, animationName } of node.getAnimations({ subtree: true })) if (/^riso-(fade|uncast|trail|gone)$/.test(animationName)) longest = Math.max(longest, effect.getComputedTiming().endTime);
        requestAnimationFrame(watch);
      };
      (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      watch();
    }), ui);
    expect(length).toBeGreaterThan(0);
    expect(length, `${gone}ms 만에 지워짐`).toBeLessThan(gone - 16);
  }, { query: `extend=${extend}` }));

  it.each([["토스트"], ["액션 토스트"]])("%s: 두 판이 갈라지며 사라진다", (name) => withPage(async (page) => {
    const [, ui, close] = FLOATS.find(([one]) => one === name);
    await openFloat(page, name, ui);
    await page.waitForTimeout(700);
    await page.evaluate((one) => {
      window.apart = 0;
      const node = document.querySelector(`[data-ui="${one}"]`);
      const watch = () => { if (!node.isConnected) return; window.apart = Math.max(window.apart, Number.parseFloat(getComputedStyle(node, "::before").getPropertyValue("--riso-shift"))); requestAnimationFrame(watch); };
      watch();
    }, ui);
    expect(await page.evaluate(() => window.apart)).toBeLessThan(1);
    await close(page);
    await slot(page, ui).waitFor({ state: "detached" });
    expect(await page.evaluate(() => window.apart)).toBeGreaterThan(20);
  }));
});

it("보낸 말풍선이 가로로 스크롤되는 자리를 만들지 않는다", () => withPage(async (page) => {
  const width = () => page.evaluate(() => document.querySelector("#narrow").scrollWidth);
  await page.evaluate(() => {
    const box = Object.assign(document.createElement("div"), { id: "narrow", style: "width: 200px; overflow: auto; position: fixed; inset: 0 auto auto 0" });
    box.append(document.querySelector('[data-part="말풍선"] [data-ui="chat-bubble"]').cloneNode());
    document.querySelector("[data-ready]").append(box);
  });
  await expect.poll(width).toBe(200);
}));

describe.each(["light", "dark"])("겹친 면 안의 글이 읽힌다 (%s)", (mode) => {
  it.each(["", "light", "middle", "deep"])("이어받은 강조색: %s", (extend) => withPage(async (page) => {
    await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important }" });
    const check = async (name, face, least) => {
      await face.waitFor();
      await page.waitForTimeout(200);
      const take = async () => PNG.sync.read(await page.screenshot());
      const [shot, bare] = [await take(), await shootWithoutText(page, take)];
      const texts = await face.evaluate((root) => [...root.querySelectorAll("[data-part], button")].filter((node) => node.textContent.trim()).map((node) => { const { x, y, width, height } = node.getBoundingClientRect(); return { name: node.dataset.part ?? node.textContent, box: { x, y, width, height } }; }));
      expect(texts.length, name).toBeGreaterThanOrEqual(least);
      expect(texts.map((text) => [text.name, readWorstContrast(shot, bare, text.box)]).filter(([, value]) => value < 4), name).toEqual([]);
    };
    await check("말풍선", page.locator('[data-part="말풍선"]'), 6);
    await button(page, "툴팁").hover();
    await check("툴팁", slot(page, "tooltip"), 6);
    await slot(page, "info-tooltip").hover();
    await check("물음표 도움말", slot(page, "info-tooltip-content"), 6);
    await button(page, "토스트").click();
    await check("토스트", slot(page, "toast"), 6);
    await button(page, "액션 토스트").click();
    await check("액션 토스트", slot(page, "action-toast"), 3);
  }, { query: `mode=${mode}&extend=${extend}`, reducedMotion: "reduce" }));
});

it.each(["light", "dark"])("안쪽에 모드를 따로 정한 곳에서는 그 모드의 잉크를 쓴다 (%s)", (mode) => withPage(async (page) => {
  const over = async (name) => pixel(await shoot(page, page.locator(`[data-part="안쪽 ${name}"] [data-ui="chip"]`), -3), 0);
  expect(await over("light")).toSatisfy((color) => isNear(color, OVER));
  expect(await over("dark")).toSatisfy((color) => isNear(color, [223, 208, 239]));
}, { query: `mode=${mode}`, reducedMotion: "reduce" }));

it("움직임을 줄이면 애니메이션과 전환이 돌지 않고 끝난 모양만 보인다", () => withPage(async (page) => {
  await page.evaluate(() => {
    window.moving = new Set();
    const watch = () => { for (const animation of document.getAnimations()) { const name = animation.animationName ?? animation.transitionProperty ?? ""; if (/^(--)?riso/.test(name)) window.moving.add(name); } requestAnimationFrame(watch); };
    watch();
  });
  for (const [name, ui, close] of FLOATS) {
    await openFloat(page, name, ui);
    if (/토스트|툴팁/.test(name)) expect(await slot(page, ui).evaluate((node) => getComputedStyle(node, "::before").getPropertyValue("--riso-shift")), name).toBe("0px");
    await close(page);
    await slot(page, ui).waitFor({ state: "detached" });
  }
  const target = button(page, "저장하기");
  const { width, height } = await target.boundingBox();
  // 커서를 따라다니지 않는다. 어디에 올려도 같은 점이 온 면에 있다.
  await target.hover({ position: { x: width * 0.2, y: height / 2 } });
  await page.waitForTimeout(100);
  const hovered = await shoot(page, target, 0);
  expect(Math.abs(middle(hovered, OVER) - 0.5)).toBeLessThan(0.1);
  await target.hover({ position: { x: width * 0.8, y: height / 2 } });
  await page.waitForTimeout(100);
  expect(countChanged(hovered, await shoot(page, target, 0), isSeen)).toBe(0);
  await page.mouse.down();
  await page.waitForTimeout(100);
  expect(share(await shoot(page, target, 0), OVER)).toBeGreaterThan(0.85);
  await page.mouse.up();
  await page.getByRole("checkbox", { name: "체크박스" }).first().click({ force: true });
  await page.mouse.move(1090, 1290);
  await page.waitForTimeout(100);
  expect(share(await shoot(page, slot(page, "checkbox").first(), 0), OVER)).toBeGreaterThan(0.25);
  expect(await page.evaluate(() => [...window.moving])).toEqual([]);
}, { reducedMotion: "reduce" }));

/** 요소와 가상 요소에 걸린 점의 필터. */
const countDots = (page) => page.evaluate(() => [...document.querySelectorAll("*")].flatMap((node) => [undefined, "::before", "::after"].map((pseudo) => getComputedStyle(node, pseudo).filter)).filter((filter) => filter.includes("url(")).length);

// WebKit은 고대비를 흉내 내지 못한다.
it.skipIf(engine === "webkit")("고대비 모드에서는 점과 판이 없다", () => withPage(async (page) => {
  expect(await countDots(page)).toBe(0);
  expect(await button(page, "저장하기").evaluate((node) => ["::before", "::after"].map((pseudo) => getComputedStyle(node, pseudo).content))).toEqual(["none", "none"]);
  await openFloat(page, "메뉴", "menu");
  expect(await slot(page, "menu").evaluate((node) => getComputedStyle(node).borderImageSource)).toBe("none");
}, { forcedColors: "active" }));

it("점을 그리지 못하는 브라우저에서는 점 없이 같은 색과 모양이다", () => withPage(async (page) => {
  expect(await countDots(page)).toBe(0);
  const target = button(page, "저장하기");
  await target.hover();
  await page.mouse.down();
  await page.waitForTimeout(600);
  expect(share(await shoot(page, target, 0), OVER)).toBeGreaterThan(0.85);
  await page.mouse.up();
  const later = button(page, "미루기");
  await later.hover();
  await page.mouse.down();
  await page.waitForTimeout(600);
  expect(share(await shoot(page, later, 0), PINK)).toBeGreaterThan(0.7);
  await page.mouse.up();
  await page.mouse.move(1090, 1290);
  await expect.poll(async () => share(await shoot(page, later, 0), PALE_PINK)).toBeGreaterThan(0.7);
  expect(share(await shoot(page, slot(page, "rating-star").nth(1), 0), PINK)).toBeGreaterThan(0.15);
  // 창은 옅어지며 여닫힌다.
  for (const [name, ui, close] of FLOATS) {
    await openFloat(page, name, ui);
    await expect.poll(() => isDone(slot(page, ui))).toBe(true);
    expect(await slot(page, ui).evaluate((node) => { const { opacity, filter } = getComputedStyle(node); return [opacity, filter]; }), name).toEqual(["1", "none"]);
    await close(page);
    await slot(page, ui).waitFor({ state: "detached" });
  }
}, { query: "dotless=1" }));

it("점을 그릴 수 있는 브라우저에서는 점의 필터가 걸린다", () => withPage(async (page) => {
  const canDot = await page.evaluate(() => CSS.supports("(corner-shape: round) or (not (font: -apple-system-body))"));
  if (engine !== "webkit") expect(canDot).toBe(true);
  expect(await countDots(page) > 0).toBe(canDot);
}));

it("키보드 포커스가 판에 가리지 않는다", () => withPage(async (page) => {
  await page.keyboard.press("Shift");
  const targets = [button(page, "저장하기"), button(page, "미루기"), button(page, "굵게").first(), slot(page, "chip").first().getByRole("button"), button(page, "더하기"), page.getByRole("textbox", { name: "이름" }).first(), page.getByRole("textbox", { name: "줄 칸" })];
  for (const target of targets) {
    await page.evaluate(() => document.activeElement?.blur());
    const frame = target.locator("xpath=ancestor-or-self::*[@data-ui][1]");
    const before = await shoot(page, frame);
    await target.focus();
    await page.waitForTimeout(50);
    expect(countChanged(before, await shoot(page, frame), (one, other) => contrast(one, other) >= 3), await target.evaluate((node) => node.outerHTML.slice(0, 100))).toBeGreaterThan(60);
  }
}, { reducedMotion: "reduce" }));

/** Firefox는 스크롤 타임라인을 아직 켜지 않아 막대가 네모로만 있다. */
it.skipIf(engine === "firefox")("스크롤하는 동안에만 막대의 두 잉크가 어긋난다", () => withPage(async (page) => {
  await page.evaluate(() => document.querySelector("[data-ready]").insertAdjacentHTML("beforeend", '<div><div id="box" class="ui-scrollbar" style="height: 200px; width: 100px; overflow: auto"><div style="height: 2000px"></div></div></div>'));
  const lag = () => page.evaluate(() => { const style = getComputedStyle(document.querySelector("#box")); return Math.abs(style.getPropertyValue("--riso-scrolled") - style.getPropertyValue("--riso-lagged")); });
  await page.waitForTimeout(500);
  expect(await lag()).toBe(0);
  await page.evaluate(() => { document.querySelector("#box").scrollTop = 900; });
  await expect.poll(lag).toBeGreaterThan(100);
  await expect.poll(lag).toBe(0);
}));
