import { PNG } from "pngjs";
import { afterAll, beforeAll, expect, it } from "vitest";

import { engine } from "./browser.mjs";
import { startFixtureBrowser } from "./fixture-browser.mjs";
import { contrast, countChanged, isSeen, luminance, pixel, shootClip, toBytes } from "./painted.mjs";

const THEMES = ["", "carrot", "harbor", "ink", "terminal", "rpg", "paper", "jelly", "dither", "riso", "gum", "synth", "akira", "resol"];
const VIEWPORT = { width: 1000, height: 1400 };

let fixture;
beforeAll(async () => { fixture = await startFixtureBrowser(); }, 60000);
afterAll(() => fixture?.close());

async function withPage(run) {
  const page = await fixture.browser.newPage({ viewport: VIEWPORT, reducedMotion: "reduce" });
  try {
    // 첫 화면은 Vite가 모듈을 처음 바꾸느라 오래 걸린다.
    page.setDefaultTimeout(25000);
    await page.goto(`${fixture.base}tests/fixtures/state-looks.html`);
    await page.waitForSelector("[data-ready]", { state: "attached" });
    await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important }" });
    await run(page);
  } finally { await page.close(); }
}

async function wear(page, theme, isDark) {
  await page.evaluate(([name, dark]) => { document.documentElement.dataset.theme = name; document.documentElement.classList.toggle("dark", dark); }, [theme, isDark]);
}
/** 큰 사진에서 자리(clip)를 오려 낸다. */
function crop(shot, { x, y, width, height }) {
  const piece = new PNG({ width, height });
  PNG.bitblt(shot, piece, x, y, width, height, 0, 0);
  return piece;
}
/** 거의 같게 보이는 짝의 이름을 준다. 한 장을 찍어 같은 크기로 오린다. 무늬가 많은 테마는 WebKit에서 한 장에 몇 초씩 걸린다. */
async function findSame(page, isWanted = () => true) {
  const pairs = await page.locator("[data-pair]").evaluateAll((nodes) => nodes.map((node) => ({
    name: node.dataset.pair,
    clips: [...node.children].map((child) => { const { x, y, width, height } = child.getBoundingClientRect(); return { x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) }; }),
  })));
  expect(pairs.length).toBe(25);
  const shot = await shootClip(page, { x: 0, y: 0, ...VIEWPORT });
  // 글자 하나가 달라진 정도로는 넘지 못하고, 테두리 한 줄이나 라디오의 점은 넘는 수.
  return pairs.filter(({ name, clips: [one, other] }) => isWanted(name) && countChanged(crop(shot, one), crop(shot, { ...other, height: one.height }), isSeen) < 60).map(({ name }) => name);
}

it.each(THEMES)("테마 '%s'에서 상태가 다른 둘은 눈으로 갈린다", (theme) => withPage(async (page) => {
  for (const isDark of [false, true]) {
    await wear(page, theme, isDark);
    const uneven = await page.locator("[data-pair]").evaluateAll((nodes) => nodes.filter(({ children: [one, other] }) => Math.round(one.offsetHeight) !== Math.round(other.offsetHeight)).map((node) => node.dataset.pair));
    expect(uneven).toEqual([]);
    expect(await findSame(page), isDark ? "dark" : "light").toEqual([]);
  }
}), 60000);

it.skipIf(engine === "webkit").each(THEMES)("고대비 모드의 테마 '%s'에서도 바탕색으로만 알리던 읽기 전용과 줄무늬가 갈린다", (theme) => withPage(async (page) => {
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await wear(page, theme, false);
  expect(await findSame(page, (name) => /읽기 전용|줄무늬/.test(name))).toEqual([]);
  // 덧그린 실선이 점선의 틈을 메우면 다른 픽셀은 많아도 눈에는 실선이다. 테두리가 지나는 윗변의 몇 줄 가운데 가장 많이 칠해진 줄을 본다.
  const solid = [];
  for (const field of await page.locator('[data-pair$="읽기 전용"]:not([data-pair*="line"], [data-pair^="라벨"]) > :last-child').all()) {
    const { x, y, width } = await field.locator("[data-ui]").first().boundingBox();
    const shot = await shootClip(page, { x: Math.round(x) + 12, y: Math.round(y) - 3, width: Math.round(width) - 24, height: 8 });
    const isInked = (column) => Array.from({ length: shot.height }, (_, row) => luminance(pixel(shot, row * shot.width + column))).some((light) => light < 0.5);
    const inked = Array.from({ length: shot.width }, (_, column) => column).filter(isInked).length / shot.width;
    if (inked > 0.8 || inked < 0.3) solid.push(`${await field.evaluate((node) => node.closest("[data-pair]").dataset.pair)} ${inked.toFixed(2)}`);
  }
  expect(solid).toEqual([]);
}), 60000);

it.each(THEMES)("테마 '%s'의 striped는 기본보다 줄무늬가 진하고, 가리킨 줄도 갈린다", (theme) => withPage(async (page) => {
  for (const isDark of [false, true]) {
    await wear(page, theme, isDark);
    const read = async (table) => {
      const faces = await table.locator("tbody tr").evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).backgroundColor));
      return toBytes(page, faces);
    };
    const tables = page.locator('[data-pair="표의 줄무늬"] table');
    const [[plainEven, plainOdd], [even, odd]] = [await read(tables.nth(0)), await read(tables.nth(1))];
    expect(contrast(even, odd), isDark ? "dark" : "light").toBeGreaterThan(contrast(plainEven, plainOdd));
    await tables.nth(1).locator("tbody tr").nth(1).hover();
    const [, hovered] = await read(tables.nth(1));
    expect(Math.max(...hovered.map((value, channel) => Math.abs(value - odd[channel]))), "호버").toBeGreaterThanOrEqual(5);
    await page.mouse.move(0, 0);
  }
}), 30000);

it.each(["gum", "rpg"])("테마 '%s'에서 Select의 big과 hero는 뒤가 비치지 않는다", (theme) => withPage(async (page) => {
  await wear(page, theme, false);
  const faces = await page.locator('[data-select]:is([data-select="big"], [data-select="hero"]) [data-ui="select"]').evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).backgroundColor));
  expect(faces.length).toBe(2);
  for (const face of await toBytes(page, faces)) expect(face).toBeDefined();
}), 30000);

it("synth의 읽기 전용은 포커스가 가도 쓰는 칸과 바탕이 다르다", () => withPage(async (page) => {
  for (const isDark of [false, true]) {
    await wear(page, "synth", isDark);
    const pairs = await page.locator('[data-pair$="읽기 전용"]').all();
    expect(pairs.length).toBeGreaterThanOrEqual(8);
    for (const pair of pairs) {
      const faces = [];
      for (const field of [pair.locator("> :first-child"), pair.locator("> :last-child")]) {
        await field.locator("input, textarea").first().focus();
        faces.push(await field.locator("[data-ui]").first().evaluate((node) => getComputedStyle(node).backgroundColor));
      }
      const [open, locked] = await toBytes(page, faces);
      expect(Math.max(...open.map((value, channel) => Math.abs(value - locked[channel]))), `${await pair.getAttribute("data-pair")} ${isDark ? "dark" : "light"}`).toBeGreaterThan(8);
    }
  }
}), 30000);

it("rpg의 날짜 입력도 읽기 전용이면 바탕이 바뀐다", () => withPage(async (page) => {
  await wear(page, "rpg", false);
  const faces = await page.locator('[data-ui="date-input"]').evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).backgroundColor));
  expect(new Set(faces).size).toBe(2);
}), 30000);

it.each(["line", "big", "hero"])("Input %s의 className에 적은 글자색과 정렬, 여백은 글에도 듣는다", (variant) => withPage(async (page) => {
  const field = page.locator(`[data-styled="${variant}"] [data-ui="input"]`);
  const { height, color, textAlign, textTransform } = await field.locator("input").evaluate((node) => {
    const { color, textAlign, textTransform } = getComputedStyle(node);
    return { height: node.closest("[data-ui]").offsetHeight, color, textAlign, textTransform };
  });
  const wanted = await page.evaluate(() => { const probe = document.body.appendChild(document.createElement("i")); probe.style.color = "var(--color-error-fg)"; return getComputedStyle(probe).color; });
  expect({ color, textAlign, textTransform }).toEqual({ color: wanted, textAlign: "center", textTransform: "uppercase" });
  // 여백 12px씩, 글 20px, 밑줄 2px.
  if (variant === "line") expect(height).toBe(46);
}), 30000);

it.each(["box", "line", "big", "hero"])("비밀번호 입력 %s의 눈 버튼은 상자 안에 있고, big과 hero와 line은 글자 위의 여백을 눌러도 글을 쓸 수 있다", (variant) => withPage(async (page) => {
  const field = page.locator(`[data-password="${variant}"] [data-ui="input"]`);
  const box = await field.boundingBox();
  const eye = await field.locator("button").boundingBox();
  expect(eye.x + eye.width).toBeLessThanOrEqual(box.x + box.width);
  expect(eye.y).toBeGreaterThanOrEqual(box.y);
  expect(eye.y + eye.height).toBeLessThanOrEqual(box.y + box.height);
  if (variant === "box") return;
  await page.mouse.click(box.x + box.width / 2, box.y + 5);
  expect(await field.locator("input").evaluate((node) => node === document.activeElement)).toBe(true);
}), 30000);
