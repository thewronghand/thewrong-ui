import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());
afterEach(() => Promise.all(fixture.browser.contexts().map((context) => context.close())));

/** 잠깐 나타났다 사라지므로 나타날 때마다 적어 둔다. */
function record() {
  window.splashes = [];
  new MutationObserver((changes) => {
    for (const { addedNodes } of changes)
      for (const node of addedNodes) {
        const box = node instanceof Element && (node.matches('[data-ui="splash"]') ? node : node.querySelector('[data-ui="splash"]'));
        if (!box) continue;
        // 사이에 포커스를 가두는 요소가 끼어 있을 수 있다.
        const panel = box.parentElement.querySelector(`:scope > [data-ui="splash"] ~ [data-ui="${box.dataset.of}"]`);
        const entry = { node: box, of: box.dataset.of, side: box.dataset.side, panel: [panel.offsetWidth, panel.offsetHeight] };
        window.splashes.push(entry);
        /** 떠 있는 패널은 방울이 그려진 뒤에도 자리를 고쳐 잡으므로 사라질 때까지 적는다. */
        const follow = () => {
          if (!box.isConnected) return;
          const { x, y, width, height } = box.getBoundingClientRect();
          entry.rect = [x, y, width, height].map(Math.round);
          requestAnimationFrame(follow);
        };
        requestAnimationFrame(() => {
          follow();
          const root = document.documentElement;
          Object.assign(entry, {
            animations: box.getAnimations({ subtree: true }).length,
            isHidden: box.getAttribute("aria-hidden") === "true",
            pointer: getComputedStyle(box).pointerEvents,
            hasScroll: root.scrollWidth > innerWidth,
          });
        });
      }
  }).observe(document, { childList: true, subtree: true });
}

async function open({ query = "theme=jelly", ...options } = {}) {
  const page = await fixture.browser.newPage({ viewport: { width: 1000, height: 800 }, ...options });
  page.setDefaultTimeout(8000);
  await page.addInitScript(record);
  await page.goto(`${fixture.base}tests/fixtures/splash.html?${query}`);
  await page.waitForSelector("[data-ready]");
  return page;
}
const button = (page, name) => page.getByRole("button", { name, exact: true });
/** 그린 방울의 기록. 화면에 남아 있는지도 함께 본다. */
const splashes = (page) => page.evaluate(() => window.splashes.map(({ node, ...entry }) => ({ ...entry, isGone: !node.isConnected })));
/** 마지막 방울이 그려지기를 기다려 돌려준다. */
async function splash(page, count) {
  await expect.poll(async () => (await splashes(page)).filter((entry) => entry.rect).length).toBe(count);
  return (await splashes(page)).at(-1);
}
/** 여는 애니메이션이 끝난 패널의 자리. */
const settled = (locator) =>
  locator.evaluate(async (node) => {
    await Promise.allSettled(node.getAnimations().filter((animation) => Number.isFinite(animation.effect.getComputedTiming().endTime)).map((animation) => animation.finished));
    const { x, y, width, height } = node.getBoundingClientRect();
    return [x, y, width, height].map(Math.round);
  });
/**
 * 마지막 방울이 패널과 같은 자리에 그려졌는지 본다. 자리는 멈춘 패널과 견준다.
 * 크기는 방울이 그려지던 때의 패널과 견준다. 셀렉트의 목록은 트리거를 따라가므로, 눌렸던 트리거가 되튀는 동안 몇 px 넓다가 줄어든다.
 */
async function expectOnPanel(page, panel) {
  const [x, y] = await settled(panel);
  const { rect, panel: size } = (await splashes(page)).at(-1);
  const expected = [x, y, ...size];
  rect.forEach((value, index) => expect(Math.abs(value - expected[index]), `${rect} / ${expected}`).toBeLessThanOrEqual(3));
}

const PANELS = [
  ["menu", (page) => button(page, "Menu").click()],
  ["select-panel", (page) => page.getByRole("combobox", { name: "Select", exact: true }).click()],
  ["select-panel", (page) => page.getByRole("combobox", { name: "MultiSelect" }).click()],
  ["popover", (page) => button(page, "Popover").click()],
  ["modal", (page) => button(page, "Modal").click()],
  ["drawer", (page) => button(page, "Drawer").click()],
  ["bottom-sheet", (page) => button(page, "BottomSheet").click()],
  ["toast", (page) => button(page, "Toast").click()],
];

describe("자르는 패널 뒤의 방울", () => {
  it.each(PANELS)("%s가 열릴 때 같은 자리에 한 번 그리고 끝나면 지운다", async (name, show) => {
    const page = await open();
    await show(page);
    const drawn = await splash(page, 1);
    expect(drawn).toMatchObject({ of: name, isHidden: true, pointer: "none", hasScroll: false });
    expect(drawn.animations).toBeGreaterThan(0);
    const panel = page.locator(`[data-ui="${name}"]`);
    // 시트는 화면 아래로 이어진 만큼까지 패널이다.
    await expectOnPanel(page, panel);
    await expect.poll(async () => (await splashes(page))[0].isGone).toBe(true);
    expect(await panel.isVisible()).toBe(true);
    expect(await splashes(page)).toHaveLength(1);
  });

  it("하위 메뉴와 겹친 모달에서도 각자의 자리에 그린다", async () => {
    const page = await open();
    await button(page, "Menu").click();
    await splash(page, 1);
    await page.getByRole("menuitem", { name: "더" }).hover();
    const inner = await splash(page, 2);
    expect(inner.side).toBe("right");
    await expectOnPanel(page, page.locator('[data-ui="menu"]').last());
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    await page.locator('[data-ui="menu"]').first().waitFor({ state: "detached" });

    await button(page, "Drawer").click();
    await splash(page, 3);
    await page.getByRole("dialog").getByRole("button", { name: "Modal" }).click();
    const modal = await splash(page, 4);
    expect(modal.of).toBe("modal");
    await expectOnPanel(page, page.locator('[data-ui="modal"]'));
  });

  it.each([["다른 테마", "theme=marked"], ["기본 모양", ""], ["앱이 0으로 끈 jelly", "theme=jelly&drops=0"]])("%s에서는 요소를 그리지 않는다", async (_, query) => {
    const page = await open({ query });
    for (const [name, show] of PANELS.filter(([panel]) => panel !== "toast")) {
      await show(page);
      const panel = page.locator(`[data-ui="${name}"]`);
      await panel.waitFor();
      await settled(panel);
      await page.keyboard.press("Escape");
      await panel.waitFor({ state: "detached" });
    }
    await button(page, "Toast").click();
    await settled(page.locator('[data-ui="toast"]'));
    expect(await splashes(page)).toEqual([]);
  });

  it("움직임을 줄이면 그리지 않는다", async () => {
    const page = await open({ reducedMotion: "reduce" });
    for (const name of ["Popover", "Toast", "Modal"]) await button(page, name).click();
    await page.locator('[data-ui="modal"]').waitFor();
    await page.waitForTimeout(300);
    expect(await splashes(page)).toEqual([]);
  });
});

/** 누른 버튼에서 가장 멀리 퍼졌을 때 그려지는 방울의 개수. */
const dropCount = (locator) =>
  locator.evaluate(async (node) => {
    let count = 0;
    const until = performance.now() + 900;
    while (performance.now() < until) {
      // 지름 10px인 원의 그림자를 줄여 그린다. 줄인 길이가 5px이면 보이지 않는다.
      const spreads = ["::before", "::after"].flatMap((name) => [...getComputedStyle(node, name).boxShadow.matchAll(/ 0px (-?[\d.]+)px/g)]);
      count = Math.max(count, spreads.filter(([, spread]) => Number(spread) > -4.4).length);
      await new Promise(requestAnimationFrame);
    }
    return count;
  });

describe("방울의 양", () => {
  // 계산된 그림자를 적는 방식이 브라우저마다 다르다.
  it.skipIf(engine !== "chromium")("앱의 :root에서 바꾼 --splash-drops를 따른다. 테마보다 먼저 적어도 된다", async () => {
    const counts = [];
    for (const query of ["theme=jelly&drops=0", "theme=jelly", "theme=jelly&drops=2", "theme=jelly&first=2"]) {
      const page = await open({ query });
      const target = page.getByRole("button", { name: "Toast" });
      await target.click();
      counts.push(await dropCount(target));
      await page.close();
    }
    const [none, few, many, early] = counts;
    expect(none).toBe(0);
    expect(few).toBeGreaterThan(1);
    expect(few).toBeLessThan(4);
    expect(many).toBeGreaterThan(few);
    expect(early).toBe(many);
  });

  it("ThemeScope에 적은 양은 body에 그리는 패널까지 가고, 안쪽의 다른 테마에는 가지 않는다", async () => {
    const page = await open({ query: "" });
    await button(page, "안쪽 다른 테마").click();
    await page.locator('[data-ui="popover"]').waitFor();
    await page.keyboard.press("Escape");
    await page.locator('[data-ui="popover"]').waitFor({ state: "detached" });
    expect(await splashes(page)).toEqual([]);
    await button(page, "많이").click();
    await splash(page, 1);
    expect(await page.locator('[data-ui="popover"]').evaluate((node) => getComputedStyle(node).getPropertyValue("--splash-drops").trim())).toBe("2");
  });
});

describe("움직임 줄이기", () => {
  it("jelly의 출렁임과 방울이 없고 상태는 바로 바뀐다", async () => {
    const page = await open({ reducedMotion: "reduce" });
    await button(page, "Toast").click();
    await button(page, "Drawer").click();
    await page.getByRole("dialog").waitFor();
    const moving = await page.evaluate(() =>
      document.getAnimations().map((animation) => animation.animationName ?? animation.transitionProperty).filter((name) => /^(--)?jelly|^scale$/.test(name)),
    );
    expect(moving).toEqual([]);
    const seen = await page.evaluate(() =>
      [...document.querySelectorAll("[data-ui]")].flatMap((node) => ["::before", "::after"].map((name) => getComputedStyle(node, name).animationName)).filter((name) => /jelly/.test(name)),
    );
    expect(seen).toEqual([]);
  });
});

describe("jelly가 다시 그린 부품", () => {
  it("별점은 별의 개수와 소수를 따르고, 세그먼트의 표시는 RTL에서도 고른 칸에 있다", async () => {
    const page = await open({ reducedMotion: "reduce" });
    for (const [name, value] of [["셋", 2.4], ["열", 7.5]]) {
      const filled = await page.locator(`[data-ui="rating"][aria-label="${name}"] [data-ui="rating-star-fill"]`).evaluateAll((fills) =>
        fills.reduce((sum, fill) => sum + 1 - parseFloat(getComputedStyle(fill).clipPath.replace("inset(", "").split(" ")[1]) / 100, 0));
      expect(filled).toBeCloseTo(value, 1);
    }
    for (const dir of ["ltr", "rtl"]) {
      const group = page.getByRole("radiogroup", { name: dir });
      const middle = (selector) => group.locator(selector).evaluate((node) => { const box = node.getBoundingClientRect(); return box.x + box.width / 2; });
      // 표시는 컨트롤 전체를 덮고 clip-path로 고른 칸만 남긴다.
      const mark = await group.locator('[data-ui="segmented-control-indicator"]').evaluate((node) => {
        const { clipPath } = getComputedStyle(node);
        const [, end, start] = clipPath.match(/calc\(100% - ([\d.]+)px\) \S+ ([\d.]+)px/).map(Number);
        return node.getBoundingClientRect().x + (start + end) / 2;
      });
      expect(Math.abs(mark - (await middle('label:has(:checked) [data-ui="segmented-control-option"]')))).toBeLessThanOrEqual(1);
    }
  });
});

it("테두리를 없앤 jelly의 선택칸도 키보드 포커스를 보인다", async () => {
  const page = await open({ reducedMotion: "reduce" });
  await page.addStyleTag({ content: "* { transition: none !important }" });
  await button(page, "Menu").focus();
  for (const name of ["Select", "MultiSelect"]) {
    await page.keyboard.press("Tab");
    const field = page.getByRole("combobox", { name, exact: true });
    expect(await field.evaluate((node) => { const box = node.closest('[data-ui="select"]'); return [box.contains(document.activeElement), getComputedStyle(box).borderTopColor]; })).toEqual([true, "rgb(142, 39, 71)"]);
  }
});

describe("컴포넌트가 테마에 알리는 값", () => {
  it("화면 밖의 Slider와 Progress에는 offscreen이 붙고, 보이면 떨어진다", async () => {
    const page = await open();
    const far = page.locator('[data-ui="slider"], [data-ui="progress"]');
    await expect.poll(() => far.evaluateAll((nodes) => nodes.map((node) => node.hasAttribute("data-offscreen")))).toEqual([true, true]);
    const states = () => page.evaluate(() => document.getAnimations().filter((animation) => /^jelly/.test(animation.animationName ?? "") && animation.effect.getComputedTiming().iterations === Infinity).map((animation) => animation.playState));
    expect((await states()).filter((state) => state === "running")).toEqual([]);
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await expect.poll(() => far.evaluateAll((nodes) => nodes.map((node) => node.hasAttribute("data-offscreen")))).toEqual([false, false]);
    expect(await states()).toContain("running");
  });

  it("NumberInput은 숫자가 바뀔 때마다 stepped를 번갈아 적고 방향을 남긴다", async () => {
    const page = await open();
    const box = page.locator('[data-ui="number-input"]');
    const read = () => box.evaluate((node) => [node.dataset.stepped, node.style.getPropertyValue("--step-direction")]);
    expect((await read())[0]).toBeUndefined();
    const input = page.getByRole("textbox", { name: "수량" });
    await input.press("ArrowUp");
    await expect.poll(read).toEqual(["a", "1"]);
    await input.press("ArrowUp");
    await expect.poll(read).toEqual(["b", "1"]);
    await input.press("ArrowDown");
    await expect.poll(read).toEqual(["a", "-1"]);
  });

  it("떠 있는 패널은 연 버튼의 가운데를 적는다", async () => {
    const page = await open();
    const trigger = button(page, "Popover");
    await trigger.click();
    const panel = page.locator('[data-ui="popover"]');
    const [x] = await settled(panel);
    const opener = await trigger.evaluate((node) => { const box = node.getBoundingClientRect(); return box.x + box.width / 2; });
    const written = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('[data-ui="popover"]')).getPropertyValue("--opener-x")));
    expect(Math.abs(x + written - opener)).toBeLessThanOrEqual(1);
  });
});

describe("테마의 css", () => {
  it("적은 테마 안에만 걸리고, 안쪽에 켠 다른 테마와 바깥에는 걸리지 않는다", async () => {
    const page = await open();
    const outline = (locator) => locator.evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).outlineColor === "rgb(1, 2, 3)"));
    expect(await outline(page.getByRole("button", { name: "marked", exact: true }))).toEqual([true, true]);
    expect(await outline(page.getByRole("button", { name: /^(jelly|Menu|많이)$/ }))).toEqual([false, false, false]);
  });
});
