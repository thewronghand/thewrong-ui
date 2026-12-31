import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";
import { contrast, countChanged, focusByKeyboard, holdAnimation, isSeen, pixel, readWorstContrast, shoot, shootClip, shootWithoutText, toBytes } from "./painted.mjs";

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());

async function withPage(run, { query = "", ...options } = {}) {
  const page = await fixture.browser.newPage({ viewport: { width: 1100, height: 1300 }, ...options });
  try {
    page.setDefaultTimeout(8000);
    await page.goto(`${fixture.base}tests/fixtures/resol.html?${query}`);
    await page.waitForSelector("[data-ready]");
    await run(page);
  } finally { await page.close(); }
}
const STILL = { reducedMotion: "reduce" };
const MODES = ["light", "dark"];
const button = (page, name) => page.getByRole("button", { name, exact: true });
const slot = (page, name) => page.locator(`[data-ui="${name}"]`);
const part = (page, name) => page.locator(`[data-part="${name}"]`);
const read = (target, name, pseudo) => target.evaluate((node, [key, of]) => getComputedStyle(node, of).getPropertyValue(key), [name, pseudo]);
/** 나는 틀(`body::after`)이나 모달의 틀(`html::after`)이 놓인 자리. 보이지 않으면 비운다. */
const frame = (page, owner = "body") => page.evaluate((name) => {
  const { opacity, left, top, width, height } = getComputedStyle(document.querySelector(name), "::after");
  return Number(opacity) < 0.05 || width === "auto" || Number.parseFloat(width) === 0 ? null : [left, top, width, height].map(Number.parseFloat);
}, owner);
const around = async (target, gap) => { const { x, y, width, height } = await target.boundingBox(); return [x - gap, y - gap, width + 2 * gap, height + 2 * gap]; };
const expectFrame = async (page, target, gap = 7) => {
  await expect.poll(async () => {
    const [drawn, wanted] = [await frame(page), await around(target, gap)];
    return drawn && Math.max(...drawn.map((value, index) => Math.abs(value - wanted[index])));
  }).toBeLessThan(1);
};
const HAS_FRAME = 'CSS.supports("anchor-name: --a") && CSS.supports("transition-behavior: allow-discrete")';

it.each(MODES)("안에 넣은 다른 테마에는 아무것도 새지 않는다 (%s)", (mode) => withPage(async (page) => {
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important }" });
  const look = () => part(page, "다른 테마").evaluate((root) => [...root.querySelectorAll("*")].flatMap((node) => [undefined, "::before", "::after"].map((pseudo) => {
    const style = getComputedStyle(node, pseudo);
    return `${node.dataset.ui}${pseudo ?? ""} ${["content", "color", "backgroundColor", "backgroundImage", "maskImage", "clipPath", "borderColor", "borderWidth", "borderRadius", "boxShadow", "outline", "width", "height", "fontWeight", "scale", "translate"].map((name) => style[name]).join(" | ")}`;
  })));
  const inside = await look();
  expect(inside.length).toBeGreaterThan(300);
  // 글꼴은 물려받는 것이라 폭이 달라지지 않게 바깥과 같은 것을 준다.
  const font = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  await page.evaluate((family) => { document.querySelector('style[data-of="resol"]').remove(); document.body.style.fontFamily = family; }, font);
  expect(await look()).toEqual(inside);
}, { query: `mode=${mode}` }));

describe("틀", () => {
  it("올린 버튼에서 옆 버튼으로 날아가고, 떠나면 사라진다", () => withPage(async (page) => {
    if (!(await page.evaluate(HAS_FRAME))) return;
    expect(await frame(page)).toBeNull();
    const [one, other] = [button(page, "저장하기"), button(page, "미루기")];
    await one.hover();
    await expectFrame(page, one);
    const [from, to] = [await around(one, 7), await around(other, 7)];
    const trip = page.evaluate(() => new Promise((resolve) => {
      const seen = [];
      const start = performance.now();
      const look = () => {
        const { left, top } = getComputedStyle(document.body, "::after");
        seen.push([left, top].map(Number.parseFloat));
        if (performance.now() - start > 600) resolve(seen); else requestAnimationFrame(look);
      };
      look();
    }));
    await other.hover();
    const seen = await trip;
    expect(seen.some(([x]) => x > from[0] + 5 && x < to[0] - 5), "사이를 지난다").toBe(true);
    for (const [, y] of seen) expect(Math.abs(y - from[1]), "위아래로 벗어나지 않는다").toBeLessThan(1);
    await expectFrame(page, other);
    await page.mouse.move(2, 2);
    await expect.poll(() => frame(page)).toBeNull();
  }));

  it("키보드 초점을 따라가고, 꺼진 버튼에는 나오지 않는다", () => withPage(async (page) => {
    if (!(await page.evaluate(HAS_FRAME))) return;
    await focusByKeyboard(page, button(page, "미루기"));
    await expectFrame(page, button(page, "미루기"));
    const field = page.getByRole("textbox", { name: "이름", exact: true });
    await field.focus();
    await expectFrame(page, page.locator('[data-ui="input"]').filter({ has: field }).or(page.locator('input[data-ui="input"][aria-label="이름"]')).first());
    await field.blur();
    await button(page, "끈 버튼").hover({ force: true });
    await page.waitForTimeout(500);
    expect(await frame(page)).toBeNull();
  }));

  it("모달과 함께 펼쳐지고 함께 사라진다", () => withPage(async (page) => {
    if (!(await page.evaluate(HAS_FRAME))) return;
    const measure = () => page.evaluate(() => new Promise((resolve) => {
      const gaps = [];
      const start = performance.now();
      const look = () => {
        const modal = document.querySelector('[data-ui="modal"]');
        const [style, line] = [modal && getComputedStyle(modal), getComputedStyle(document.documentElement, "::after")];
        const [, side = 0] = (style?.clipPath.match(/[\d.]+(?=%)/g) ?? []).map(Number);
        const shown = modal && Number(style.opacity) > 0 ? modal.getBoundingClientRect().width * (1 - side / 50) : 0;
        if (shown > 0 && Number(line.opacity) === 1) gaps.push(Math.abs(shown - (Number.parseFloat(line.width) - 6)));
        if (shown === 0 && Number(line.opacity) > 0 && line.width !== "auto") gaps.push(999);
        if (performance.now() - start > 700) resolve(gaps); else requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    }));
    const opening = measure();
    await button(page, "모달").click();
    const opened = await opening;
    expect(opened.length).toBeGreaterThan(0);
    expect(Math.max(...opened), "열 때").toBeLessThan(6);
    const closing = measure();
    await page.keyboard.press("Escape");
    const closed = await closing;
    expect(closed.length).toBeGreaterThan(0);
    expect(Math.max(...closed), "닫을 때").toBeLessThan(6);
  }));

  it("화면의 일부에만 입히면 날지 않고 제 테두리와 링이 알린다", () => withPage(async (page) => {
    const target = button(page, "저장하기");
    const rest = await shoot(page, target);
    await target.hover();
    await page.waitForTimeout(300);
    expect(await frame(page)).toBeNull();
    expect(countChanged(rest, await shoot(page, target), isSeen), "올림").toBeGreaterThan(200);
    await page.mouse.move(2, 2);
    await focusByKeyboard(page, target);
    await page.waitForTimeout(300);
    expect(await frame(page)).toBeNull();
    expect(countChanged(rest, await shoot(page, target), isSeen), "초점").toBeGreaterThan(200);
  }, { query: "part=1" }));

  it("터치로 누른 뒤에는 남지 않는다", () => withPage(async (page) => {
    await button(page, "저장하기").tap();
    await page.waitForTimeout(500);
    expect(await frame(page)).toBeNull();
  }, engine === "firefox" ? {} : { hasTouch: true, isMobile: true, viewport: { width: 390, height: 900 } }));
});

describe("누름", () => {
  it("버튼과 글이 점으로 흩어졌다 돌아오고, 잇달아 눌러도 처음부터 다시 흩어진다", () => withPage(async (page) => {
    const target = button(page, "저장하기");
    const running = () => target.evaluate((node) => node.getAnimations().map(({ animationName }) => animationName).find((name) => name?.startsWith("resol-tap")));
    await holdAnimation(page, '[data-ui="button"]', ["resol-tap-a", "resol-tap-b"], { at: 0.3 });
    await target.click();
    await page.waitForFunction(() => window.held);
    expect(await read(target, "mask-image")).toContain("radial-gradient");
    const first = await running();
    await target.click();
    expect([first, await running()].sort()).toEqual(["resol-tap-a", "resol-tap-b"]);
  }));
  it("움직임을 줄이면 흩어지지 않는다", () => withPage(async (page) => {
    const target = button(page, "저장하기");
    await target.hover();
    await page.mouse.down();
    expect(await read(target, "mask-image")).toBe("none");
    expect(await target.evaluate((node) => node.getAnimations().filter(({ animationName }) => animationName?.startsWith("resol-")).length)).toBe(0);
    await page.mouse.up();
  }, STILL));
});

/** 멈춰 있을 때 막대의 가로줄에 칠해진 색. */
async function readBar(page, name, ui) {
  const box = await part(page, name).locator(`[data-ui="${ui}"]`).first().boundingBox();
  const shot = await shootClip(page, { x: Math.round(box.x), y: Math.round(box.y + box.height / 2), width: Math.round(box.width), height: 1 });
  return (share) => pixel(shot, Math.round((shot.width - 1) * share));
}
describe.each(MODES)("멈춘 값 (%s)", (mode) => {
  it.each([["처음", false], ["늘린 뒤", true]])("%s: 채움이 값까지 한 면이고 점이 남지 않는다", (_, isMoved) => withPage(async (page) => {
    if (isMoved) { await button(page, "늘리기").click(); await page.mouse.move(2, 2); }
    await page.waitForTimeout(isMoved ? 1500 : 300);
    const [solid, track] = await toBytes(page, await page.evaluate(() => { const style = getComputedStyle(document.documentElement); return ["--resol-solid", "--resol-track"].map((name) => style.getPropertyValue(name).trim()); }));
    const near = (one, other) => one.every((value, channel) => Math.abs(value - other[channel]) <= 3);
    for (const [name, ui, filled, empty] of [["진행률", "progress", isMoved ? [0.03, 0.4, 0.77] : [0.03, 0.2, 0.37], isMoved ? [0.83] : [0.43, 0.9]], ["슬라이더", "slider", isMoved ? [0.03, 0.4, 0.7] : [0.03, 0.2, 0.33], isMoved ? [0.9] : [0.5, 0.9]], ["범위", "range-slider", isMoved ? [0.2, 0.5, 0.8] : [0.4, 0.5, 0.6], isMoved ? [0.03, 0.97] : [0.1, 0.9]]]) {
      const at = await readBar(page, name, ui);
      for (const share of filled) expect(near(at(share), solid), `${name} ${share} 채움 ${at(share)}`).toBe(true);
      for (const share of empty) expect(near(at(share), track), `${name} ${share} 빈 곳 ${at(share)}`).toBe(true);
    }
    const stars = await part(page, "별점").locator('[data-ui="rating-star-fill"]').evaluateAll((nodes) => nodes.map((node) => Number(getComputedStyle(node).getPropertyValue("--resol-lit"))));
    expect(stars).toEqual(isMoved ? [1, 1, 1, 1, 1] : [1, 1, 1, 0, 0]);
  }, { query: `mode=${mode}` }));
});

describe.each(MODES)("색 (%s)", (mode) => {
  it.each([["스위치", '[data-ui="switch"]', 'input[aria-label="스위치"]'], ["오류인 고르기", '[data-ui="select"][data-invalid]'], ["버튼", 'button:text-is("미루기")']])("%s에 키보드로 들어가면 보인다", (_, face, control = face) => withPage(async (page) => {
    const target = page.locator(face).first();
    await target.scrollIntoViewIfNeeded();
    const before = await shoot(page, target, 8);
    await focusByKeyboard(page, page.locator(control).first());
    await page.waitForTimeout(100);
    const after = await shoot(page, target, 8);
    expect(countChanged(before, after, (one, other) => contrast(one, other) > 3)).toBeGreaterThan(after.width);
  }, { query: `mode=${mode}`, ...STILL }));

  it.each(["", "#8ecae6", "#2563eb"])("보낸 말풍선 안의 글이 읽힌다 (강조색 %s)", (accent) => withPage(async (page) => {
    const bubble = part(page, "말풍선");
    await bubble.scrollIntoViewIfNeeded();
    const shot = await shoot(page, bubble, 0);
    const bare = await shootWithoutText(page, () => shoot(page, bubble, 0));
    const origin = await bubble.boundingBox();
    const parts = await bubble.locator("[data-part]").evaluateAll((nodes) => nodes.map((node) => { const { x, y, width, height } = node.getBoundingClientRect(); return { name: node.dataset.part, x, y, width, height, ink: getComputedStyle(node.querySelector("a, button, p, span") ?? node).color }; }));
    expect(parts.length).toBeGreaterThan(10);
    const inks = await toBytes(page, parts.map(({ ink }) => ink));
    for (const [index, { name, x, y, width, height }] of parts.entries()) expect(readWorstContrast(shot, bare, { x: x - origin.x, y: y - origin.y, width, height }, inks[index]), name).toBeGreaterThan(4.4);
  }, { query: `mode=${mode}${accent && `&accent=${encodeURIComponent(accent)}`}`, ...STILL }));
});

describe("떠서 열리는 것", () => {
  it.each([["모달", "modal"], ["팝오버", "popover"], ["메뉴", "menu"], ["드로어", "drawer"], ["시트", "bottom-sheet"]])("%s: 다 열리면 점과 흐림이 남지 않는다", (name, ui) => withPage(async (page) => {
    await button(page, name).click();
    const panel = slot(page, ui);
    await panel.waitFor();
    await page.waitForTimeout(900);
    expect(await panel.evaluate((node) => [node, ...node.children].flatMap((one) => { const { maskImage, filter } = getComputedStyle(one); return [maskImage, filter]; }).filter((value) => value !== "none"))).toEqual([]);
    expect(await read(panel, "opacity", "::after")).toBe("0");
  }));
  it("닫힌 토스트는 지워지기 전에도 보이지 않고 뒤를 가리지 않는다", () => withPage(async (page) => {
    await button(page, "토스트").click();
    const toast = slot(page, "toast");
    await page.waitForTimeout(800);
    await page.evaluate("import('/src/components/toast/index.ts').then(({ toast }) => toast.dismiss())");
    await expect.poll(() => read(toast, "opacity"), { interval: 20 }).toBe("0");
    expect(await read(toast, "pointer-events")).toBe("none");
  }, { viewport: { width: 390, height: 900 } }));
  it("움직임을 줄이면 바로 열린다", () => withPage(async (page) => {
    await button(page, "모달").click();
    const panel = slot(page, "modal");
    await panel.waitFor();
    expect(await panel.evaluate((node) => [getComputedStyle(node).maskImage, getComputedStyle(node).clipPath])).toEqual(["none", "none"]);
    expect(await frame(page, "html")).toBeNull();
  }, STILL));
});

/** 고대비는 Chromium에서만 흉내 낼 수 있다. */
it.skipIf(engine !== "chromium").each(MODES)("고대비에서는 그림과 틀을 그리지 않는다 (%s)", (mode) => withPage(async (page) => {
  await button(page, "저장하기").hover();
  expect(await read(button(page, "저장하기"), "background-image")).toBe("none");
  expect(await read(page.locator("body"), "content", "::after")).toBe("none");
  expect(await read(slot(page, "tabs-list").first(), "--resol-solid")).toBe("");
}, { query: `mode=${mode}`, forcedColors: "active", ...STILL }));
