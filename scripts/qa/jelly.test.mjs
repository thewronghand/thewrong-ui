import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { engine } from "./browser.mjs";
import { startFixtureBrowser } from "./fixture-browser.mjs";
import { holdAnimation } from "./painted.mjs";

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());

async function open(options) {
  const page = await fixture.browser.newPage({ viewport: { width: 1200, height: 1100 }, ...options });
  page.setDefaultTimeout(8000);
  await page.goto(`${fixture.base}tests/fixtures/jelly.html`);
  await page.waitForSelector("[data-ready]");
  return page;
}

/** 그 자리에 칠해지는 색을 흰 바탕 위의 sRGB로 읽는다. 계산된 값은 `oklab()`로도 나온다. */
function readPaint(node, property) {
  const context = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  context.fillStyle = getComputedStyle(node)[property];
  context.fillRect(0, 0, 1, 1);
  return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
}
const luminance = (color) => color.map((value) => value / 255).map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
const contrast = (one, other) => { const [low, high] = [luminance(one), luminance(other)].sort((a, b) => a - b); return (high + 0.05) / (low + 0.05); };

describe("튀는 방울은 끝에 붙은 자리에서도 스크롤을 만들지 않는다", () => {
  const EDGES = [["button", "button"], ["chip", "button"], ["toggle", "button"], ["tabs", '[role="tab"] >> nth=1'], ["segmented", "label >> nth=1"], ["checkbox", '[data-ui="checkbox"]'], ["checkbox-group", "label"], ["radio", "label >> nth=1"], ["switch", "label"], ["rating", "label >> nth=4"], ["slider", "input"], ["number-input", "button >> nth=1"], ["icon-button", "button"], ["stepper", "button >> nth=0"]];
  it.each(EDGES)("%s", async (name, selector) => {
    const page = await open();
    try {
      const edge = page.locator(`[data-edge="${name}"]`);
      const { x, y, width, height } = await edge.locator(selector).first().boundingBox();
      await edge.evaluate((box) => {
        const seen = { grown: [0, 0], moving: 0 };
        const start = [box.scrollWidth, box.scrollHeight];
        window.seen = seen;
        (function watch() {
          seen.grown = [box.scrollWidth, box.scrollHeight].map((size, index) => Math.max(seen.grown[index], size - start[index]));
          seen.moving += box.getAnimations({ subtree: true }).filter((animation) => /^(--)?jelly/.test(animation.animationName ?? animation.transitionProperty)).length;
          requestAnimationFrame(watch);
        })();
      });
      const isSlider = name === "slider";
      await page.mouse.move(x + width * (isSlider ? 0.9 : 0.5), y + height / 2);
      await page.mouse.down();
      await page.waitForTimeout(100);
      if (isSlider) await page.mouse.move(x + width * 0.98, y + height / 2, { steps: 4 });
      await page.mouse.up();
      await page.waitForTimeout(900);
      const { grown, moving } = await page.evaluate(() => window.seen);
      expect(moving).toBeGreaterThan(0);
      expect(grown).toEqual([0, 0]);
    } finally { await page.close(); }
  });
});

describe("눌리거나 나타나는 곳마다 방울이 튄다", () => {
  const click = (selector) => (page) => page.locator(selector).click();
  const send = (name) => (page) => page.getByRole("button", { name, exact: true }).click();
  const CASES = [
    ["아이콘 버튼", '[data-edge="icon-button"] button', click('[data-edge="icon-button"] button')],
    ["되돌아간 단계", '[data-edge="stepper"] li:nth-child(1) [data-ui="stepper-marker"]', click('[data-edge="stepper"] li:nth-child(1) button')],
    ["캐러셀의 지금 점", 'button:nth-child(2) > [data-ui="carousel-indicator"]', click('button:nth-child(2):has(> [data-ui="carousel-indicator"])')],
    ["보낸 말풍선", 'li:last-child > div > [data-ui="chat-bubble"]', send("보내기")],
    ["받은 말풍선", 'li:last-child > div > [data-ui="chat-bubble"]', send("받기")],
    ["인포툴팁", '[data-ui="info-tooltip-content"]', (page) => page.locator('[data-ui="info-tooltip"]').hover()],
    ["액션 토스트", '[data-ui="action-toast"]', send("묻기")],
    ["월 범위에서 고른 달", '[data-ui="picker-month-marker"][data-selected]', async (page) => {
      await send("기간")(page);
      await page.locator('[data-ui="picker-month"]').nth(8).click();
    }],
  ];
  /** 그 요소의 가상 요소에 보이는 방울이 가장 많았을 때의 개수. 반지름이 0보다 큰 그림자를 센다. */
  const watch = (page, selector) => page.evaluate((target) => {
    window.most = 0;
    (function look() {
      const node = document.querySelector(target);
      const shadows = node ? ["::before", "::after"].flatMap((pseudo) => getComputedStyle(node, pseudo).boxShadow.match(/-?[\d.]+px(?=,| ?$)/g) ?? []) : [];
      window.most = Math.max(window.most, shadows.filter((spread) => parseFloat(spread) > -4.5).length);
      requestAnimationFrame(look);
    })();
  }, selector);

  it.each(CASES)("%s", async (_, selector, act) => {
    const page = await open();
    try {
      await page.waitForTimeout(900);
      await watch(page, selector);
      await page.waitForTimeout(100);
      expect(await page.evaluate(() => window.most)).toBe(0);
      await act(page);
      await expect.poll(() => page.evaluate(() => window.most)).toBeGreaterThanOrEqual(2);
      expect(await page.evaluate(() => window.most)).toBeLessThanOrEqual(4);
    } finally { await page.close(); }
  });

  it.each([
    ["캐러셀을 넘기는 버튼", '[data-ui="carousel"] [aria-label="Next"]', click('[data-ui="carousel"] [aria-label="Next"]')],
    ["로딩 중인 아이콘 버튼", '[aria-label="올리는 중"]', (page) => page.locator('[aria-label="올리는 중"]').click({ force: true })],
    ["뒤의 것을 지워 마지막이 된 말풍선", 'li:last-child > div > [data-ui="chat-bubble"]', send("되돌리기")],
    ["해를 넘겨 다시 보이는 고른 달", '[data-ui="picker-month-marker"][data-selected]', async (page) => {
      await send("기간")(page);
      const turn = (name) => page.getByRole("button", { name }).click();
      await turn("Previous year");
      await turn("Previous year");
      await turn("Next year");
    }],
    ["위에 불러온 말풍선", 'li:first-child > div > [data-ui="chat-bubble"]', send("이전 대화")],
  ])("여기서는 튀지 않는다: %s", async (_, selector, act) => {
    const page = await open();
    try {
      await page.waitForTimeout(900);
      await watch(page, selector);
      await act(page);
      await page.waitForTimeout(500);
      expect(await page.evaluate(() => window.most)).toBe(0);
    } finally { await page.close(); }
  });

  it.each(CASES)("움직임 줄이기에서는 튀지 않는다: %s", async (_, selector, act) => {
    const page = await open({ reducedMotion: "reduce" });
    try {
      await watch(page, selector);
      await act(page);
      await page.waitForTimeout(400);
      expect(await page.evaluate(() => window.most)).toBe(0);
    } finally { await page.close(); }
  });

  it("닫자마자 다시 띄운 액션 토스트에서도 튄다", async () => {
    const page = await open();
    try {
      const ask = page.getByRole("button", { name: "묻기", exact: true });
      await ask.click();
      await page.waitForTimeout(1200);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(150);
      await watch(page, '[data-ui="action-toast"]');
      await ask.evaluate((node) => node.click());
      await expect.poll(() => page.evaluate(() => window.most)).toBeGreaterThanOrEqual(2);
    } finally { await page.close(); }
  });

  it("지난 말풍선에는 방울을 그리지 않아 긴 대화가 무거워지지 않는다", async () => {
    const page = await open();
    try {
      const contents = await page.locator('[data-ui="chat-bubble"]').evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node, "::after").content));
      expect(contents).toEqual(["none", '""']);
    } finally { await page.close(); }
  });

  it("채우지 않은 아이콘 버튼의 방울은 분홍이 아니라 호버와 같은 계열이다", async () => {
    const page = await open();
    try {
      const chroma = (selector) => page.locator(selector).evaluate((node) => {
        const probe = document.body.appendChild(document.createElement("i"));
        probe.style.color = getComputedStyle(node, "::before").boxShadow.match(/^[a-z]+\([^)]*\)/)[0];
        const context = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d");
        context.fillStyle = "#fff";
        context.fillRect(0, 0, 1, 1);
        context.fillStyle = getComputedStyle(probe).color;
        context.fillRect(0, 0, 1, 1);
        const color = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
        return Math.max(...color) - Math.min(...color);
      });
      expect(await chroma('[data-edge="icon-button"] button')).toBeLessThan(12);
      expect(await chroma('[data-edge="button"] button')).toBeGreaterThan(30);
    } finally { await page.close(); }
  });

  it("처음부터 있던 말풍선과 단계에서는 튀지 않는다", async () => {
    const page = await fixture.browser.newPage();
    try {
      await page.addInitScript(() => {
        window.burst = [];
        addEventListener("animationstart", (event) => window.burst.push(event.animationName), true);
        addEventListener("transitionrun", (event) => window.burst.push(event.propertyName), true);
      });
      await page.goto(`${fixture.base}tests/fixtures/jelly.html`);
      await page.waitForSelector("[data-ready]");
      await page.waitForTimeout(900);
      const seen = await page.evaluate(() => window.burst);
      expect(seen.length).toBeGreaterThan(0);
      expect(seen.filter((name) => /tap|burst|puff|pop/.test(name))).toEqual([]);
      expect(await page.locator('li:last-child [data-ui="chat-bubble"]').evaluate((node) => node.getAnimations({ subtree: true }).length)).toBe(0);
    } finally { await page.close(); }
  });
});

// 화면 배치를 다시 계산하면, 여러 단(columns)으로 놓인 화면에서는 그 계산이 매 프레임 페이지 전체로 번져 끊긴다.
describe.runIf(engine === "chromium")("고른 표시가 건너가는 동안 화면 배치를 다시 계산하지 않는다", () => {
  it.each([["tabs", '[role="tab"] >> nth=1'], ["segmented", "label >> nth=1"]])("%s", async (name, selector) => {
    const page = await open();
    try {
      const edge = page.locator(`[data-edge="${name}"]`);
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("Performance.enable");
      const count = async () => (await cdp.send("Performance.getMetrics")).metrics.find((metric) => metric.name === "LayoutCount").value;
      await edge.locator(selector).click();
      const isMoving = () => edge.evaluate((box) => box.getAnimations({ subtree: true }).some((animation) => /^--jelly-[lr][ab]$/.test(animation.transitionProperty)));
      const [before, wasMoving] = [await count(), await isMoving()];
      await page.waitForTimeout(400);
      expect(wasMoving).toBe(true);
      expect((await count()) - before).toBeLessThanOrEqual(2);
    } finally { await page.close(); }
  });
});

/** 붙은 쪽의 변. 패널이 자라는 동안에도 제자리에 있다. */
const ATTACHED = { top: "bottom", bottom: "top", left: "right", right: "left" };
/** 그쪽으로 열리게 하는 여는 칸의 자리. 옆은 위아래에 모두 자리가 없는 낮은 화면에서 연다. */
const PLACES = { bottom: { top: "20px", left: "300px" }, top: { bottom: "20px", left: "300px" }, right: { top: "35px", left: "20px" }, left: { top: "35px", right: "20px" } };
const DATE = ["picker-panel", '[data-ui="date-input"]', (opener) => opener.locator("button").first().click()];
const SEARCH = ["search-box-panel", '[data-ui="search-box-field"]', (opener) => opener.click()];
const SUGGESTION = ["suggestion-panel", '[data-ui="autocomplete"]', (opener) => opener.page().getByRole("combobox", { name: "도시" }).press("ArrowDown")];
// 자리를 인라인 transform으로 잡는 패널에 `scale`을 겹치면 옮긴 거리까지 줄어 화면 왼쪽 위에서 날아온다.
it.each([
  ...["bottom", "top", "right", "left"].flatMap((side) => [[side, ...DATE], [side, ...SEARCH]]),
  ...["bottom", "top"].map((side) => [side, ...SUGGESTION]),
  ["top", "info-tooltip-content", '[data-ui="info-tooltip"]', (opener) => opener.hover()],
])("%s쪽으로 열리는 %s는 붙은 자리에서 자라 나온다", async (side, slot, selector, show) => {
  const page = await open();
  try {
    const opener = page.locator(selector).first();
    if (/left|right/.test(side)) await page.setViewportSize({ width: 1000, height: 110 });
    await opener.evaluate((node, place) => { Object.assign(node.style, { position: "fixed", width: "160px", zIndex: 1, ...place }); }, PLACES[side]);
    await page.evaluate((name) => {
      window.places = [];
      (function watch() {
        const panel = document.querySelector(`[data-ui="${name}"]`);
        if (panel) { const { left, top, right, bottom } = panel.getBoundingClientRect(); window.places.push({ left, top, right, bottom, scale: (right - left) / panel.offsetWidth }); window.side = panel.dataset.side; }
        requestAnimationFrame(watch);
      })();
    }, slot);
    // 시작하는 순간에 세워 재고 놓아준다. 바쁜 기계에서는 처음 본 장면이 이미 다 자란 뒤일 수 있다.
    await holdAnimation(page, `[data-ui="${slot}"]`, ["jelly-unfold", "jelly-pop-y", "jelly-puff"]);
    await show(opener);
    await page.waitForFunction(() => window.held);
    const small = await page.locator(`[data-ui="${slot}"]`).evaluate((node) => node.getBoundingClientRect().height);
    await page.evaluate(() => { window.held.play(); return window.held.finished.then(() => undefined); });
    await page.waitForTimeout(300);
    const [places, shown] = await page.evaluate(() => [window.places, window.side]);
    if (slot !== "info-tooltip-content") expect(shown).toBe(side);
    const edges = places.map((place) => place[ATTACHED[side]]);
    expect(Math.max(...edges.map((edge) => Math.abs(edge - edges.at(-1))))).toBeLessThan(slot === "info-tooltip-content" ? 20 : 3);
    // 시작할 때는 작다. 다 자란 채로 나타나면 위의 것은 저절로 맞는다.
    expect(small).toBeLessThan((places.at(-1).bottom - places.at(-1).top) * 0.95);
    if (side !== "bottom" || slot === "suggestion-panel") return;
    // 다 열린 뒤에 자리가 없어져 옆으로 옮겨도 다시 열리지 않는다.
    await page.evaluate((name) => {
      window.places = [];
      window.restarted = [];
      addEventListener("animationstart", ({ target, animationName }) => { if (target.dataset.ui === name) window.restarted.push(animationName); });
    }, slot);
    await page.setViewportSize({ width: 1000, height: 110 });
    await expect.poll(() => page.evaluate(() => window.side)).toMatch(/left|right/);
    await page.waitForTimeout(700);
    expect(await page.evaluate(() => window.restarted)).toEqual([]);
    // 폭으로 재지 않는다. 화면이 낮아지면 창에 스크롤 막대가 생겨 그만큼 넓어진다.
    const scales = await page.evaluate(() => window.places.map(({ scale }) => scale));
    expect(Math.max(...scales.map((scale) => Math.abs(scale - 1)))).toBeLessThan(0.01);
  } finally { await page.close(); }
});

describe.each(["light", "dark"])("상태 구분 (%s)", (mode) => {
  it("입력칸의 포커스 선과 위험 버튼의 포커스 링은 바탕과 3:1이 넘고, 오류와 비활성은 포커스 여부와 관계없이 따로 보인다", async () => {
    const page = await open({ reducedMotion: "reduce" });
    try {
      await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important }" });
      await page.evaluate((isDark) => document.documentElement.classList.toggle("dark", isDark), mode === "dark");
      const surface = await page.locator("section").first().evaluate(readPaint, "backgroundColor");
      const box = (name) => page.getByRole("textbox", { name, exact: true }).locator("xpath=ancestor-or-self::*[@data-ui][last()]");
      const paint = async (name) => ({ line: await box(name).evaluate(readPaint, "borderTopColor"), face: await box(name).evaluate(readPaint, "backgroundColor"), ring: await box(name).evaluate((node) => getComputedStyle(node).boxShadow) });
      const plain = await paint("평소"), invalid = await paint("오류"), disabled = await paint("비활성");
      expect(contrast(invalid.line, surface)).toBeGreaterThan(3);
      expect(disabled.face).not.toEqual(plain.face);

      await page.getByRole("textbox", { name: "평소" }).focus();
      const focused = await paint("평소");
      expect(contrast(focused.line, surface)).toBeGreaterThan(3);
      expect(focused.ring).not.toBe(plain.ring);
      await page.getByRole("textbox", { name: "여러 줄" }).focus();
      expect((await paint("여러 줄")).line).toEqual(focused.line);
      await page.getByRole("textbox", { name: "오류" }).focus();
      const both = await paint("오류");
      expect(both.line).toEqual(invalid.line);
      expect(both.line).not.toEqual(focused.line);
      expect(both.ring).not.toBe(focused.ring);

      await page.keyboard.press("Tab");
      const danger = page.getByRole("button", { name: "지우기" });
      await danger.focus();
      const ring = await danger.evaluate((node, read) => {
        const { outlineStyle, outlineColor, boxShadow } = getComputedStyle(node);
        const probe = document.body.appendChild(document.createElement("i"));
        probe.style.color = outlineStyle === "none" ? boxShadow.match(/(?:rgba?|oklab|color)\([^)]*\)(?= 0px 0px 0px [1-9])/g).at(-1) : outlineColor;
        const color = new Function(`return (${read})(...arguments)`)(probe, "color");
        probe.remove();
        return color;
      }, readPaint.toString());
      expect(contrast(ring, surface)).toBeGreaterThan(3);
    } finally { await page.close(); }
  });

  it("표의 줄무늬, 마우스를 올린 행, 고른 행이 서로 다르고 어느 것도 새까맣지 않다", async () => {
    const page = await open({ reducedMotion: "reduce" });
    try {
      await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important }" });
      await page.evaluate((isDark) => document.documentElement.classList.toggle("dark", isDark), mode === "dark");
      const rows = page.locator('[data-ui="table-row"]');
      const cell = (index) => rows.nth(index).locator("td").first();
      const row = (index) => rows.nth(index).evaluate(readPaint, "backgroundColor");
      const surface = await page.locator("section").first().evaluate(readPaint, "backgroundColor");
      const faces = { 홀수: await row(0), 짝수: await row(1), 고름: await row(2) };
      await cell(1).hover();
      faces.호버 = await row(1);
      await cell(2).hover();
      faces["고르고 호버"] = await row(2);
      const names = Object.keys(faces);
      const same = names.flatMap((name, index) => names.slice(index + 1).filter((other) => Math.hypot(...faces[name].map((value, channel) => value - faces[other][channel])) < 4).map((other) => `${name} = ${other}`));
      expect(same).toEqual([]);
      // 표만 화면에서 도려낸 듯 어둡던 것을 막는다. 둘레보다 밝은 줄무늬는 그렇게 보이지 않으므로 조금 더 진해도 된다.
      for (const name of ["홀수", "짝수"]) expect(contrast(faces[name], surface), name).toBeLessThan(faces[name][0] > surface[0] ? 1.25 : 1.15);
      for (const name of names) expect(contrast(await cell(2).evaluate(readPaint, "color"), faces[name]), name).toBeGreaterThan(4.5);
    } finally { await page.close(); }
  });
});
