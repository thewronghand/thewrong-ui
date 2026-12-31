import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";
import { contrast, countChanged, focusByKeyboard, holdAnimation, isSeen, pixel, readWorstContrast, shoot, shootClip, shootFace, shootWithoutText, toBytes } from "./painted.mjs";

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());

async function withPage(run, { query = "", ...options } = {}) {
  const page = await fixture.browser.newPage({ viewport: { width: 1100, height: 1300 }, ...options });
  try {
    page.setDefaultTimeout(8000);
    await page.goto(`${fixture.base}tests/fixtures/synth.html?${query}`);
    await page.waitForSelector("[data-ready]");
    await run(page);
  } finally { await page.close(); }
}
const STILL = { reducedMotion: "reduce" };
const MODES = ["light", "dark"];
const button = (page, name) => page.getByRole("button", { name, exact: true });
const slot = (page, name) => page.locator(`[data-ui="${name}"]`);
const part = (page, name) => page.locator(`[data-part="${name}"]`);
const read = (target, name) => target.evaluate((node, key) => getComputedStyle(node).getPropertyValue(key), name);
const indexes = (shot) => Array.from({ length: shot.width * shot.height }, (_, index) => index);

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
  await page.evaluate((family) => { document.querySelector('style[data-of="synth"]').remove(); document.body.style.fontFamily = family; }, font);
  expect(await look()).toEqual(inside);
}, { query: `mode=${mode}` }));

describe("버튼", () => {
  it("누르면 하늘이 한 바퀴 넘어가고, 잇달아 눌러도 처음부터 다시 넘어간다", () => withPage(async (page) => {
    const target = button(page, "저장하기");
    const running = () => target.evaluate((node) => node.getAnimations().map(({ animationName }) => animationName).find((name) => name?.startsWith("synth-day")));
    const rest = Number.parseFloat(await read(target, "--synth-y"));
    await holdAnimation(page, '[data-ui="button"]', ["synth-day-a", "synth-day-b"], { at: 0.9 });
    await target.click();
    await page.waitForFunction(() => window.held);
    expect(Number.parseFloat(await read(target, "--synth-y"))).toBeGreaterThan(rest + 150);
    const first = await running();
    await target.click();
    expect([first, await running()].sort()).toEqual(["synth-day-a", "synth-day-b"]);
  }));
  it("움직임을 줄이면 하늘이 넘어가지 않지만, 올린 것은 드러난다", () => withPage(async (page) => {
    const target = button(page, "저장하기");
    const before = await shootFace(page, target);
    await target.hover();
    expect(countChanged(before, await shootFace(page, target), isSeen)).toBeGreaterThan(300);
    await page.mouse.down();
    expect(await target.evaluate((node) => node.getAnimations().filter(({ animationName }) => animationName?.startsWith("synth-")).length)).toBe(0);
    await page.mouse.up();
  }, STILL));
});

it.each(MODES)("하늘이 어디까지 넘어가도 버튼의 글이 읽힌다 (%s)", (mode) => withPage(async (page) => {
  for (const name of ["저장하기", "미루기"]) {
    await button(page, name).hover();
    const [text, ...sky] = await button(page, name).evaluate((node) => {
      const { color, backgroundImage } = getComputedStyle(node);
      return [color, ...new Set(backgroundImage.match(/rgb\([^)]+\)/g))].map((value) => value.match(/[\d.]+/g).map(Number));
    });
    expect(sky.length, name).toBeGreaterThan(3);
    for (const color of sky) expect(contrast(text, color), `${name} ${color}`).toBeGreaterThanOrEqual(4.5);
  }
}, { query: `mode=${mode}`, ...STILL }));

describe.each(MODES)("갈래와 상태 (%s)", (mode) => {
  it("저마다 다르게 보인다", () => withPage(async (page) => {
    const kinds = await page.locator("[data-kind]").evaluateAll((nodes) => nodes.map((node) => [node.dataset.kind, node.dataset.of]));
    const groups = Map.groupBy(kinds, ([name]) => name);
    expect(groups.size).toBeGreaterThan(8);
    for (const [name, list] of groups) {
      const shots = [];
      for (const [, of] of list) shots.push([of, await shoot(page, page.locator(`[data-kind="${name}"][data-of="${of}"] > *`).first(), 0)]);
      for (const [index, [one, shot]] of shots.entries()) for (const [other, against] of shots.slice(index + 1)) {
        if (shot.width !== against.width || shot.height !== against.height) continue;
        expect(countChanged(shot, against, isSeen), `${name}: ${one}과 ${other}`).toBeGreaterThan(20);
      }
    }
  }, { query: `kinds=1&mode=${mode}`, ...STILL }));

  it("켜진 채 비활성인 표 체크와 스위치에는 해가 없고 회색 바탕이 깔린다", () => withPage(async (page) => {
    for (const [name, part] of [["표 체크", "table-checkbox"], ["스위치", "switch"]]) {
      const look = await page.locator(`[data-kind="${name}"][data-of="켜진 채 비활성"] [data-ui="${part}"]`).evaluate((node) => {
        const probe = node.appendChild(Object.assign(document.createElement("i"), { style: "color: var(--color-bg-disabled)" }));
        const gray = getComputedStyle(probe).color;
        probe.remove();
        return { isGray: getComputedStyle(node).backgroundColor === gray, opacity: getComputedStyle(node).opacity, drawn: getComputedStyle(node, "::before").content };
      });
      expect(look, name).toEqual({ isGray: true, opacity: "1", drawn: "none" });
    }
  }, { query: `kinds=1&mode=${mode}`, ...STILL }));
});

describe.each(MODES)("포커스 (%s)", (mode) => {
  it.each([["스위치", '[data-ui="switch"]', 'input[aria-label="스위치"]'], ["오류인 고르기", '[data-ui="select"][data-invalid]'], ["입력칸", ':is([data-ui="input"]:has(input[aria-label="이름"]), input[data-ui="input"][aria-label="이름"])', 'input[aria-label="이름"]'], ["버튼", 'button:text-is("미루기")']])("%s에 키보드로 들어가면 보인다", (_, face, control = face) => withPage(async (page) => {
    const target = page.locator(face).first();
    await target.scrollIntoViewIfNeeded();
    const before = await shoot(page, target);
    await focusByKeyboard(page, page.locator(control).first());
    const after = await shoot(page, target);
    const seen = indexes(after).filter((index) => contrast(pixel(before, index), pixel(after, index)) > 1.5).length;
    expect(seen).toBeGreaterThan(after.width);
  }, { query: `mode=${mode}`, ...STILL }));
});

describe.each(MODES)("색으로 채운 면 (%s)", (mode) => {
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
  it.each([["모달", "modal"], ["팝오버", "popover"], ["메뉴", "menu"]])("%s: 가로살이 굵어지며 드러난다", (name, ui) => withPage(async (page) => {
    await holdAnimation(page, `[data-ui="${ui}"]`, ["synth-open"], { at: 0.4 });
    await button(page, name).click();
    await page.waitForFunction(() => window.held);
    await page.waitForTimeout(400);
    const panel = slot(page, ui);
    const half = await shootFace(page, panel);
    await page.evaluate(() => window.held.finish());
    await page.waitForTimeout(100);
    const whole = await shootFace(page, panel);
    const changed = countChanged(half, whole, isSeen) / (whole.width * whole.height);
    expect(changed).toBeGreaterThan(0.1);
    expect(changed).toBeLessThan(0.95);
    // 다 열린 창에는 마스크를 남기지 않는다. Safari가 창 둘레의 네온 선을 지운다.
    expect(await panel.evaluate((node) => getComputedStyle(node).maskImage)).toBe("none");
  }));
  it.each(["모달", "팝오버", "토스트"])("%s 둘레에 네온 선이 있다", (name) => withPage(async (page) => {
    await button(page, name).click();
    await page.waitForTimeout(900);
    const { x, y, height } = await slot(page, { 모달: "modal", 팝오버: "popover", 토스트: "toast" }[name]).boundingBox();
    const clip = { x: Math.round(x) - 10, y: Math.round(y + height / 2), width: 9, height: 1 };
    const shot = await shootClip(page, clip);
    expect(new Set(indexes(shot).map((index) => String(pixel(shot, index)))).size).toBeGreaterThan(1);
  }));
  it("닫힌 토스트는 지워지기 전에도 뒤의 버튼을 가리지 않는다", () => withPage(async (page) => {
    await button(page, "토스트").click();
    const toast = slot(page, "toast");
    await page.waitForTimeout(800);
    await page.evaluate("import('/src/components/toast/index.ts').then(({ toast }) => toast.dismiss())");
    await expect.poll(() => read(toast, "opacity"), { interval: 20 }).toBe("0");
    expect(await read(toast, "pointer-events")).toBe("none");
  }, { viewport: { width: 390, height: 900 } }));
  it("움직임을 줄이면 살 없이 바로 열린다", () => withPage(async (page) => {
    await button(page, "모달").click();
    const panel = slot(page, "modal");
    await panel.waitFor();
    expect(await panel.evaluate((node) => [getComputedStyle(node).maskImage, node.getAnimations().filter(({ animationName }) => animationName?.startsWith("synth-") && !animationName.includes("-y")).length])).toEqual(["none", 0]);
  }, STILL));
});

describe("값", () => {
  it("숫자를 더하면 아래에서, 빼면 위에서 들어온다", () => withPage(async (page) => {
    const input = slot(page, "number-input").locator("input");
    for (const [index, sign] of [[1, 1], [0, -1]]) {
      await holdAnimation(page, '[data-ui="number-input"] input', ["synth-step-a", "synth-step-b"], { at: 0.02 });
      await slot(page, "number-input-button").nth(index).click();
      await page.waitForFunction(() => window.held);
      expect(Math.sign(Number.parseFloat((await read(input, "translate")).split(" ")[1]))).toBe(sign);
      await page.evaluate(() => window.held.finish());
    }
  }));
  it.each(MODES)("진행률은 값만큼 차고 앞 끝이 바탕과 뚜렷이 갈린다 (%s)", (mode) => withPage(async (page) => {
    const shot = await shootFace(page, part(page, "값 막대").locator('[data-ui="progress"]'));
    const at = (share) => pixel(shot, Math.floor(shot.height / 2) * shot.width + Math.round(shot.width * share));
    const rest = at(0.8);
    expect(contrast(pixel(shot, Math.floor(shot.height / 2) * shot.width + Math.round(shot.width * 0.5) - 2), rest)).toBeGreaterThan(2.5);
    expect(isSeen(at(0.52), rest)).toBe(false);
  }, { query: `mode=${mode}`, ...STILL }));
});

it("화면 밖의 기다리는 막대는 멈춘다", () => withPage(async (page) => {
  const bar = part(page, "기다리는 막대").locator('[data-ui="progress"]');
  const state = () => bar.evaluate((node) => getComputedStyle(node, "::after").animationPlayState);
  await bar.scrollIntoViewIfNeeded();
  await expect.poll(state).toBe("running");
  await bar.evaluate((node) => { node.dataset.offscreen = ""; });
  expect(await state()).toBe("paused");
}));

/** 고대비는 Chromium에서만 흉내 낼 수 있다. */
it.skipIf(engine !== "chromium").each(MODES)("고대비에서는 그림을 그리지 않는다 (%s)", (mode) => withPage(async (page) => {
  expect(await read(button(page, "저장하기"), "background-image")).toBe("none");
  expect(await read(slot(page, "tabs-list").first(), "--synth-sky")).toBe("");
}, { query: `mode=${mode}`, forcedColors: "active", ...STILL }));
