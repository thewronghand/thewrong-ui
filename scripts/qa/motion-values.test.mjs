import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";
import { holdAnimation } from "./painted.mjs";

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());
afterEach(() => Promise.all(fixture.browser.contexts().map((context) => context.close())));

async function open({ theme, ...options } = {}) {
  const page = await fixture.browser.newPage({ viewport: { width: 1000, height: 1000 }, ...options });
  page.setDefaultTimeout(8000);
  await page.goto(`${fixture.base}tests/fixtures/motion-values.html${theme ? `?theme=${theme}` : ""}`);
  await page.waitForSelector("[data-ready]");
  return page;
}
const button = (page, name) => page.getByRole("button", { name, exact: true });
const ui = (page, name) => page.locator(`[data-ui="${name}"]`);
const variable = (locator, name) => locator.evaluate((element, key) => element.style.getPropertyValue(key), name);

/** 목록에 적힌 자리와, 고른 칸을 직접 잰 자리. */
const glide = (list, picked) =>
  list.evaluate((element, selector) => {
    const read = (name) => element.style.getPropertyValue(`--glide-${name}`);
    const cell = selector && element.querySelector(selector)?.closest("label, [role]");
    const isRow = element.matches('[data-ui="tabs-list"], [data-ui="segmented-control"]');
    return {
      at: [read("start"), read("end")],
      real: cell && (isRow ? [cell.offsetLeft, cell.offsetLeft + cell.offsetWidth] : [cell.offsetTop, cell.offsetTop + cell.offsetHeight]).map((value) => `${value}px`),
      direction: read("direction"),
      on: read("on"),
      isGliding: element.hasAttribute("data-gliding"),
    };
  }, picked);
/** 표시(`::after`)가 `property`로 미끄러지기 시작한 횟수를 센다. 도는 애니메이션을 찾으면 바쁜 기계에서는 재기 전에 끝나 있다. */
async function countGlides(list, property) {
  await list.evaluate((element, name) => {
    window.glides = 0;
    element.addEventListener("transitionrun", ({ target, propertyName, pseudoElement }) => { if (target === element && pseudoElement === "::after" && propertyName === name) window.glides += 1; });
  }, property);
  /** 지난번에 물은 뒤로 센 것. 시작을 알리는 이벤트는 다음 장면에 온다. */
  return () => list.evaluate(async () => {
    await new Promise((done) => { requestAnimationFrame(() => requestAnimationFrame(done)); });
    const count = window.glides;
    window.glides = 0;
    return count;
  });
}
async function expectGlide(list, picked, expected) {
  await expect.poll(async () => { const { at, real, isGliding } = await glide(list, picked); return isGliding && at.join() === real?.join(); }).toBe(true);
  expect(await glide(list, picked)).toMatchObject({ on: "1", isGliding: true, ...expected });
}

describe("테마가 고른 요소의 커서", () => {
  const values = (target) => Promise.all(["--pointer-x", "--pointer-y", "--press-x", "--press-y"].map(async (name) => Math.round(parseFloat(await variable(target, name)))));

  it("고른 요소에는 커서와 누른 자리를 적고, 누를 때마다 표시를 바꾼다", async () => {
    const page = await open({ theme: "moving" });
    const target = button(page, "아이콘 누르기");
    await target.scrollIntoViewIfNeeded();
    const { x, y, width, height } = await target.boundingBox();
    await page.mouse.move(x + 5, y + 6);
    await page.mouse.move(x + 7, y + 9);
    expect((await values(target)).slice(0, 2)).toEqual([7, 9]);
    const marks = [];
    for (let count = 0; count < 3; count += 1) {
      await page.mouse.click(x + 7, y + 9);
      marks.push(await target.getAttribute("data-press"));
    }
    expect(marks).toEqual(["a", "b", "a"]);
    // 떠난 뒤에는 마지막 자리로 남는다.
    await page.mouse.move(2, 2);
    expect(await values(target)).toEqual([7, 9, 7, 9]);
    // 키보드로 누르면 가운데다.
    await page.waitForTimeout(600);
    await target.focus();
    await page.keyboard.press("Enter");
    expect((await values(target)).slice(2)).toEqual([Math.round(width / 2), Math.round(height / 2)]);
    expect(await target.getAttribute("data-press")).toBe("b");
  });

  it("고르지 않은 요소와 쓰지 않는 테마에는 적지 않는다", async () => {
    for (const [theme, name] of [["moving", "누르기"], [undefined, "아이콘 누르기"]]) {
      const page = await open({ theme });
      const target = button(page, name);
      await target.click();
      expect(await values(target)).toEqual([NaN, NaN, NaN, NaN]);
      expect(await target.getAttribute("data-press")).toBeNull();
    }
  });
});

it("액션 토스트와 백드롭은 닫히는 동안 closing이 붙는다", async () => {
  const page = await open();
  const marks = () => page.locator('[data-ui^="action-toast"][data-closing]').count();
  await button(page, "묻기").click();
  await ui(page, "action-toast").waitFor();
  expect(await marks()).toBe(0);
  await button(page, "취소").click();
  await expect.poll(marks).toBe(2);
});

it("액션 토스트와 백드롭은 닫는 움직임이 없거나 끝나면 다시 보이지 않는다", async () => {
  const page = await open({ theme: "entering" });
  await button(page, "묻기").click();
  await ui(page, "action-toast").waitFor();
  await page.waitForTimeout(500);
  const seen = await page.evaluate(async () => {
    const parts = [...document.querySelectorAll('[data-ui="action-toast"], [data-ui="action-toast-backdrop"]')];
    const opacities = Object.fromEntries(parts.map((part) => [part.dataset.ui, []]));
    opacities.ended = [];
    for (const part of parts) part.addEventListener("animationend", ({ animationName }) => opacities.ended.push(`${part.dataset.ui} ${animationName}`));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    for (const start = performance.now(); performance.now() - start < 900;) {
      await new Promise(requestAnimationFrame);
      for (const part of parts) opacities[part.dataset.ui].push(part.isConnected ? Number(getComputedStyle(part).opacity) : 0);
    }
    return opacities;
  });
  // 토스트에는 닫는 움직임이 없고, 백드롭의 움직임은 끝난 모습을 붙들지 않는다.
  expect(seen["action-toast"].slice(1).some(Boolean)).toBe(false);
  const backdrop = seen["action-toast-backdrop"];
  // 기계가 잠깐 멈추면 중간 장면이 하나도 없을 수 있어, 움직였는지는 끝난 것으로 본다.
  expect(seen.ended).toEqual(["action-toast-backdrop ui-fade-out"]);
  expect(backdrop.every((opacity, index) => index === 0 || opacity <= backdrop[index - 1])).toBe(true);
  expect(backdrop.at(-1)).toBe(0);
});

describe("고른 칸의 자리", () => {
  it("SegmentedControl과 Tabs는 고른 칸의 끝과 옮겨 간 방향을 적고, 크기만 바뀌면 방향을 두고 다시 잰다", async () => {
    const page = await open({ theme: "moving" });
    for (const [list, picked, right, left] of [
      [page.getByRole("radiogroup", { name: "주기" }), "input:checked", page.getByText("셋째"), page.getByText("둘째")],
      [page.getByRole("tablist"), "[aria-selected=true]", page.getByRole("tab", { name: "탭 c" }), page.getByRole("tab", { name: "탭 b" })],
    ]) {
      await expectGlide(list, picked, { direction: "1" });
      await right.click();
      await expectGlide(list, picked, { direction: "1" });
      await left.click();
      await expectGlide(list, picked, { direction: "-1" });
      const before = (await glide(list, picked)).at;
      // 앞 칸이 넓어지면 고른 칸은 그대로여도 오른쪽으로 밀린다.
      await button(page, "첫 칸 늘이기").click();
      await expectGlide(list, picked, { direction: "-1" });
      expect((await glide(list, picked)).at).not.toEqual(before);
      await button(page, "첫 칸 늘이기").click();
    }
    // 글꼴이 늦게 온 것처럼, 다시 그리지 않고 앞 칸의 크기만 바뀌어도 따라간다.
    const tabs = page.getByRole("tablist");
    const { at } = await glide(tabs, "[aria-selected=true]");
    await tabs.getByRole("tab").first().evaluate((tab) => { tab.style.paddingLeft = "80px"; });
    await expect.poll(async () => (await glide(tabs, "[aria-selected=true]")).at).not.toEqual(at);
    await expectGlide(tabs, "[aria-selected=true]", { direction: "-1" });
  });

  it("접혀 있던 탭을 펼치면 표시가 0에서 날아오지 않고 그 자리에 나타난다", async () => {
    const page = await open({ theme: "moving" });
    const list = page.locator('[role="tablist"]');
    const markAt = () => list.evaluate((element) => [getComputedStyle(element, "::after").left, element.style.getPropertyValue("--glide-start")]);
    const glides = await countGlides(list, "left");
    const [left, start] = await markAt();
    expect(left).toBe(start);
    await button(page, "탭 접기").click();
    await expect.poll(() => variable(list, "--glide-on")).toBe("0");
    await button(page, "탭 접기").click();
    await expect.poll(() => variable(list, "--glide-on")).toBe("1");
    expect(await markAt()).toEqual([start, start]);
    expect(await glides()).toBe(0);
    // 보이는 채로 옮기면 미끄러진다.
    await page.getByRole("tab", { name: "탭 c" }).click();
    expect(await glides()).toBe(1);
  });

  it("메뉴는 짚은 항목을 적고, 짚은 것이 없다가 짚으면 그 자리에서 나타난다", async () => {
    const page = await open({ theme: "moving" });
    await button(page, "메뉴").click();
    const menu = page.getByRole("menu").first();
    const active = '[role="menuitem"][tabindex="0"]';
    await page.getByRole("menuitem", { name: "복사" }).hover();
    await expectGlide(menu, active, {});
    const glides = await countGlides(menu, "top");
    await page.getByRole("menuitem", { name: "지우기" }).hover();
    await expectGlide(menu, active, { direction: "1" });
    expect(await glides()).toBe(1);
    await page.getByRole("menuitem", { name: "붙이기" }).hover();
    await expectGlide(menu, active, { direction: "-1" });
    await page.mouse.move(5, 995);
    await expect.poll(() => variable(menu, "--glide-on")).toBe("0");
    await glides();
    await page.getByRole("menuitem", { name: "복사" }).hover();
    await expectGlide(menu, active, {});
    expect(await glides()).toBe(0);

    await page.getByRole("menuitem", { name: "더 보기" }).hover();
    const child = page.getByRole("menu", { name: "더 보기" });
    await child.waitFor();
    expect(await variable(child, "--glide-on")).toBe("0");
    await child.getByRole("menuitem", { name: "붙이기" }).hover();
    await expectGlide(child, active, {});
    await page.keyboard.press("ArrowUp");
    await expectGlide(child, active, { direction: "-1" });
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    await expect.poll(() => page.getByRole("menu").count()).toBe(0);

    await page.getByText("오른쪽 클릭").click({ button: "right" });
    await expect.poll(() => page.evaluate(() => document.activeElement.getAttribute("role"))).toBe("menu");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await expectGlide(page.getByRole("menu"), active, { direction: "1" });
  });

  it("Select와 MultiSelect의 목록은 짚은 옵션을 적는다", async () => {
    const page = await open({ theme: "moving" });
    for (const name of ["과일", "검색", "여럿"]) {
      await page.getByRole("combobox", { name, exact: true }).click();
      const list = ui(page, "select-list");
      await list.waitFor();
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowDown");
      await expectGlide(list, "[data-active]", { direction: "1" });
      await page.keyboard.press("ArrowUp");
      await expectGlide(list, "[data-active]", { direction: "-1" });
      await page.keyboard.press("Escape");
      await list.waitFor({ state: "detached" });
    }
  });

  it("--motion-track을 켜지 않은 테마에서는 재지 않고, 테마를 바꾸면 따라간다", async () => {
    const page = await open();
    const [tabs, segments, active] = [page.getByRole("tablist"), page.getByRole("radiogroup", { name: "주기" }), '[role="menuitem"][tabindex="0"]'];
    // SegmentedControl은 테마와 상관없이 스스로 그리는 표시를 옮긴다.
    await page.getByText("셋째").click();
    const gap = () => segments.evaluate((element) => {
      const [mark, cell] = ['[data-ui="segmented-control-indicator"]', "label:has(:checked)"].map((selector) => element.querySelector(selector).getBoundingClientRect());
      return Math.max(Math.abs(mark.left - cell.left), Math.abs(mark.right - cell.right));
    });
    await expect.poll(gap).toBeLessThan(0.6);
    expect(await variable(segments, "--glide-on")).toBe("");
    await page.getByRole("tab", { name: "탭 c" }).click();
    expect(await glide(tabs, "[aria-selected=true]")).toMatchObject({ at: ["", ""], on: "", isGliding: false });
    await button(page, "메뉴").click();
    await page.keyboard.press("ArrowDown");
    await ui(page, "menu").locator(active).waitFor();
    expect(await variable(ui(page, "menu"), "--glide-on")).toBe("");
    await page.evaluate(() => { document.documentElement.dataset.theme = "moving"; });
    await expectGlide(tabs, "[aria-selected=true]", { direction: "1" });
    await expectGlide(ui(page, "menu"), active, { direction: "1" });
  });
});

describe("값", () => {
  it("슬라이더, 음량, 별점, 경계가 지금 값을 적고 소비자의 style을 남긴다", async () => {
    const page = await open();
    for (const name of ["slider", "range-slider", "progress", "level-meter", "rating"])
      expect(await ui(page, name).first().evaluate((element) => [element.style.getPropertyValue("--own"), element.style.opacity]), name).toEqual(["1", "0.99"]);

    expect(await variable(ui(page, "slider"), "--slider-value")).toBe("0.5");
    await ui(page, "slider").focus();
    await page.keyboard.press("End");
    expect(await variable(ui(page, "slider"), "--slider-value")).toBe("1");

    const meter = ui(page, "level-meter");
    expect([await variable(meter, "--level-value"), await variable(meter, "--segment-count")]).toEqual(["0.5", "20"]);
    const segments = await ui(page, "level-meter-segment").evaluateAll((nodes) => nodes.map((node) => [node.style.getPropertyValue("--segment-index"), node.dataset.tone, node.hasAttribute("data-lit")]));
    expect(segments.map(([index]) => Number(index))).toEqual(Array.from({ length: 20 }, (_, index) => index));
    expect([segments[0], segments[15], segments[16], segments[18], segments[19]]).toEqual([["0", "normal", true], ["15", "normal", false], ["16", "warning", false], ["18", "warning", false], ["19", "danger", false]]);

    const rating = page.getByRole("radiogroup", { name: "별점" });
    expect(await variable(rating, "--rating-value")).toBe("2");
    expect(await rating.locator('[data-ui="rating-star"]').evaluateAll((stars) => stars.map((star) => star.style.getPropertyValue("--rating-index")))).toEqual(["0", "1", "2", "3", "4"]);
    await rating.locator("label").nth(3).hover();
    await expect.poll(() => variable(rating, "--rating-value")).toBe("4");
    await page.mouse.move(5, 995);
    await expect.poll(() => variable(rating, "--rating-value")).toBe("2");
    expect(await variable(ui(page, "rating").nth(1), "--rating-value")).toBe("4.3");
    expect(await ui(page, "rating").nth(1).locator('[data-ui="rating-star-fill"]').count()).toBe(5);

    const handle = ui(page, "split-pane-handle");
    expect(await variable(handle, "--split-pane-size")).toBe("180px");
    await handle.focus();
    await page.keyboard.press("ArrowRight");
    expect(await variable(handle, "--split-pane-size")).toBe("196px");
  });

  it("Progress는 멈춰 있다가 늘 때만 출발한 자리를 알린다", async () => {
    const page = await open();
    const bar = ui(page, "progress");
    // 멈춘 시간을 기다리지 않도록 시계를 앞당긴다.
    await page.evaluate(() => { const now = performance.now.bind(performance); let skipped = 0; performance.now = () => now() + skipped; window.skip = (ms) => { skipped += ms; }; });
    const set = async (value, waited = 0) => {
      await page.evaluate(([next, ms]) => { window.skip(ms); window.setProgress(next ?? undefined); }, [value, waited]);
      if (value === null) await expect.poll(() => variable(bar, "--progress-value")).toBe("");
      else await expect.poll(() => variable(bar, "--progress-value")).toBe(String(value / 100));
      return bar.evaluate((element) => [element.dataset.resumed, element.style.getPropertyValue("--progress-resumed-from")]);
    };
    const NONE = [undefined, ""];
    expect(await variable(bar, "--progress-value")).toBe("0");
    expect(await set(30, 1000)).toEqual(NONE); // 처음 0에서 시작
    expect(await set(40)).toEqual(NONE); // 멈추지 않고 이어짐
    expect(await set(50, 1000)).toEqual(["a", "0.4"]);
    expect(await set(60)).toEqual(["a", "0.4"]);
    expect(await set(70, 1000)).toEqual(["b", "0.6"]);
    expect(await set(20, 1000)).toEqual(NONE); // 줄어듦
    expect(await set(25, 1000)).toEqual(["a", "0.2"]);
    expect(await set(null, 1000)).toEqual(NONE); // 진행률을 모름
    expect(await set(35, 1000)).toEqual(NONE);
  });

  it("위로 뒤집혀 열리는 추천 목록은 아래 변에서 자라난다", async () => {
    const page = await open();
    await holdAnimation(page, '[data-ui="suggestion-panel"]', ["ui-pop-in"]);
    await page.getByRole("combobox", { name: "아래 도시" }).press("ArrowDown");
    await page.waitForFunction(() => window.held);
    const read = () => page.locator('[data-ui="suggestion-panel"]').evaluate((node) => { const { top, bottom } = node.getBoundingClientRect(); return { top, bottom }; });
    const start = await read();
    await page.evaluate(() => window.held.finish());
    const end = await read();
    expect(start.top - end.top).toBeGreaterThan(1);
    expect(Math.abs(start.bottom - end.bottom)).toBeLessThan(1);
  });

  it("떠 있는 것은 뒤집힌 뒤의 쪽을 알리고, 팝오버는 닫히는 동안 알린다", async () => {
    const page = await open();
    await button(page, "위 끝").hover();
    await expect.poll(() => ui(page, "tooltip").getAttribute("data-side")).toBe("bottom");
    await page.mouse.move(5, 995);
    await button(page, "메뉴").click();
    await expect.poll(() => ui(page, "menu").getAttribute("data-side")).toBe("bottom");
    await page.keyboard.press("Escape");
    for (const [name, slot, show] of LOWS) {
      await show(page);
      await expect.poll(() => ui(page, slot).getAttribute("data-side"), name).toBe("top");
      if (slot !== "popover") await page.keyboard.press("Escape");
    }
    const popover = ui(page, "popover");
    expect(await popover.getAttribute("data-closing")).toBe(null);
    // 바쁜 기계에서는 다음 장면이 오기 전에 닫는 움직임이 끝날 수 있어 늘린다.
    await page.addStyleTag({ content: '[data-ui="popover"][data-closing] { animation-duration: 600ms !important; }' });
    const closing = await page.getByRole("button", { name: "아래 팝오버" }).evaluate((opener) => { opener.click(); return new Promise((done) => requestAnimationFrame(() => done(document.querySelector('[data-ui="popover"]')?.dataset.closing))); });
    expect(closing).toBe("");
    await popover.waitFor({ state: "detached" });
  });
});

/** 화면의 아래 끝에 있어 위로 뒤집혀 열리는 것들. 이름, 패널, 여는 동작. */
const LOWS = [
  ["아래 메뉴", "menu"],
  ["아래 과일", "select-panel"],
  ["아래 날짜", "picker-panel"],
  ["아래 도시", "suggestion-panel", (page) => page.getByRole("combobox", { name: "아래 도시" }).press("ArrowDown")],
  ["아래 종류", "search-box-panel", (page) => page.locator('[data-ui="search-box-field"]').click()],
  // 닫히는 것까지 보는 테스트가 있어 마지막에 연다.
  ["아래 팝오버", "popover"],
].map(([name, slot, show = (page) => page.locator(`button:is([aria-label="${name}"], :text-is("${name}"))`).click()]) => [name, slot, show]);

it("여는 움직임은 뒤집혀 놓일 쪽이 정해진 뒤에 한 번만 시작한다", async () => {
  const page = await open({ theme: "entering" });
  await page.evaluate(() => {
    window.seen = [];
    // 쪽과, 그때 이미 돌고 있는 움직임의 수.
    const note = (node) => window.seen.push([node.dataset.side, node.getAnimations().length]);
    new MutationObserver((records) => {
      for (const { type, target, addedNodes } of records) {
        if (type === "attributes") note(target);
        else for (const added of addedNodes) for (const node of [added, ...(added.querySelectorAll?.("[data-side]") ?? [])]) if (node.dataset?.side) note(node);
      }
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-side"] });
    document.addEventListener("animationstart", ({ target }) => target.dataset.side && window.seen.push([target.dataset.side, "시작"]));
  });
  const openAndRead = async (act, side) => {
    await act();
    await expect.poll(() => page.evaluate(() => window.seen.some(([, what]) => what === "시작"))).toBe(true);
    await page.waitForTimeout(100);
    const seen = await page.evaluate(() => window.seen.splice(0));
    expect(seen.filter(([, what]) => what === "시작")).toEqual([[side, "시작"]]);
    const before = seen.filter(([at]) => at !== side);
    expect(before.length).toBeGreaterThan(0);
    expect(before.filter(([, count]) => count !== 0)).toEqual([]);
  };
  for (const [, slot, show] of LOWS) {
    await openAndRead(() => show(page), "top");
    await page.keyboard.press("Escape");
    await ui(page, slot).waitFor({ state: "detached" });
    await page.evaluate(() => window.seen.splice(0));
  }
  await openAndRead(() => button(page, "위 끝").hover(), "bottom");
});

/** 닫히는 신호를 준 바로 다음 화면에서 패널을 읽는다. */
const closeAndRead = (page, act) =>
  page.evaluate(async (code) => {
    const panel = document.querySelector('[data-ui="select-panel"]');
    const before = panel.textContent;
    new Function(code)();
    await new Promise(requestAnimationFrame);
    const isLeft = panel.isConnected;
    return {
      isLeft,
      isSame: panel.textContent === before,
      closing: panel.hasAttribute("data-closing"),
      inert: panel.inert,
      names: [panel.id, panel.getAttribute("role"), panel.getAttribute("aria-hidden")],
      active: panel.querySelectorAll("[data-active]").length,
      expanded: document.querySelectorAll('form [aria-expanded="true"], form [aria-controls]').length,
      on: panel.querySelector('[data-ui="select-list"]').style.getPropertyValue("--glide-on"),
    };
  }, act);
/** blur는 타이머를 거쳐 닫혀 다음 화면에 아직 남을 수 있다. Escape는 바로 닫는다. */
const closeTooltip = (page) =>
  page.evaluate(async () => {
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await new Promise(requestAnimationFrame);
    return document.querySelectorAll('[data-ui="tooltip"]').length;
  });
const PRESS_ESCAPE = `document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`;
const pick = (name) => `[...document.querySelectorAll('[role="option"]')].find((node) => node.textContent === "${name}").click()`;
const LEAVING = { isLeft: true, isSame: true, closing: true, inert: true, names: ["", null, "true"], active: 1, expanded: 0, on: "1" };

describe("닫히는 움직임", () => {
  it("닫히는 애니메이션이 없는 테마에서는 바로 사라진다", async () => {
    const page = await open();
    const panel = ui(page, "select-panel");
    await page.getByRole("combobox", { name: "과일", exact: true }).click();
    // 옵션의 색이 바뀌는 중에 골라도 그 전환을 기다리지 않는다.
    await page.getByRole("option", { name: "감" }).hover();
    expect(await closeAndRead(page, pick("감"))).toMatchObject({ isLeft: false });
    await page.getByRole("combobox", { name: "검색" }).click();
    await panel.waitFor();
    expect(await closeAndRead(page, PRESS_ESCAPE)).toMatchObject({ isLeft: false });
    await page.getByRole("combobox", { name: "여럿" }).click();
    await panel.waitFor();
    expect(await closeAndRead(page, PRESS_ESCAPE)).toMatchObject({ isLeft: false });
    await button(page, "위 끝").hover();
    await ui(page, "tooltip").waitFor();
    expect(await closeTooltip(page)).toBe(0);
  });

  it.each(["moving", "fading"])("움직임 줄이기를 켜면 테마(%s)가 넣은 움직임이 있어도 바로 닫힌다", async (theme) => {
    const page = await open({ theme, reducedMotion: "reduce" });
    await button(page, "위 끝").hover();
    await ui(page, "tooltip").waitFor();
    expect(await closeTooltip(page)).toBe(0);
    for (const name of ["과일", "여럿"]) {
      await page.getByRole("combobox", { name, exact: true }).click();
      await ui(page, "select-panel").waitFor();
      expect(await closeAndRead(page, PRESS_ESCAPE), name).toMatchObject({ isLeft: false });
    }
  });

  it("움직임 줄이기를 켜면 고른 칸의 표시는 바로 옮겨 가고 다시 흐르는 진행률은 움직이지 않는다", async () => {
    const page = await open({ theme: "moving", reducedMotion: "reduce" });
    await page.getByRole("tab", { name: "탭 c" }).click();
    expect(await ui(page, "tabs-list").evaluate((list) => getComputedStyle(list, "::after").left === list.style.getPropertyValue("--glide-start"))).toBe(true);
    const animation = (theme) => ui(page, "progress").evaluate((bar, name) => {
      document.documentElement.dataset.theme = name;
      bar.dataset.resumed = "a";
      return getComputedStyle(bar).animationName;
    }, theme);
    expect(await animation("fading")).toBe("none");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    expect(await animation("fading")).toBe("ui-fade-out");
  });

  it("닫히는 애니메이션이 있으면 닫기 직전의 모습으로 남고, 포커스와 값은 바로 바뀐다", async () => {
    const page = await open({ theme: "moving" });
    const panel = ui(page, "select-panel");
    const fruit = page.getByRole("combobox", { name: "과일", exact: true });
    await fruit.click();
    await page.getByRole("option", { name: "감" }).hover();
    await expect.poll(() => variable(ui(page, "select-list"), "--glide-on")).toBe("1");
    expect(await closeAndRead(page, pick("감"))).toEqual(LEAVING);
    expect(await page.evaluate(() => [document.activeElement.getAttribute("aria-label"), document.querySelector("[name=fruit]").value])).toEqual(["과일", "4"]);
    // 닫히는 동안 다시 열면 그 패널이 되살아나고 새 값에서 시작한다.
    await page.keyboard.press("Enter");
    await expect.poll(() => page.evaluate(() => document.activeElement.textContent)).toBe("감");
    await page.waitForTimeout(500);
    expect(await panel.evaluate((node) => [node.inert, node.hasAttribute("data-closing"), node.hasAttribute("data-placing"), node.getAttribute("role"), node.getAttribute("aria-hidden")])).toEqual([false, false, false, "listbox", null]);
    await page.keyboard.press("Escape");
    await page.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "사", bubbles: true })));
    // 닫히는 동안 글자로 찾은 옵션을 비우지 않는다.
    await page.waitForTimeout(100);
    await page.keyboard.press("Enter");
    await expect.poll(() => page.evaluate(() => document.activeElement.textContent)).toBe("사과");
    await page.keyboard.press("Escape");
    await panel.waitFor({ state: "detached" });
  });

  it("검색하던 Select와 MultiSelect는 닫히는 동안 거른 목록과 검색어를 그대로 보인다", async () => {
    const page = await open({ theme: "moving" });
    const panel = ui(page, "select-panel");
    const search = page.getByRole("combobox", { name: "검색" });
    await search.click();
    await search.fill("포");
    await page.keyboard.press("ArrowDown");
    await expect.poll(() => page.getByRole("option").allTextContents()).toEqual(["포도"]);
    expect(await closeAndRead(page, pick("포도"))).toEqual(LEAVING);
    expect(await search.inputValue()).toBe("포도");
    expect(await search.evaluate((node) => node === document.activeElement)).toBe(true);
    // 닫히는 중에 다시 열면 거르지 않은 목록이 나온다.
    await search.click();
    await expect.poll(() => page.getByRole("option").count()).toBe(5);
    await page.keyboard.press("Escape");
    await panel.waitFor({ state: "detached" });

    await page.getByRole("combobox", { name: "여럿" }).click();
    await panel.locator("input").fill("배");
    await page.keyboard.press("ArrowDown");
    await expect.poll(() => variable(ui(page, "select-list"), "--glide-on")).toBe("1");
    expect(await closeAndRead(page, PRESS_ESCAPE)).toEqual(LEAVING);
    expect(await panel.locator("input").inputValue()).toBe("배");
    await panel.waitFor({ state: "detached" });
  });

  it("Menu는 닫히는 동안 짚은 항목의 표시를 남긴다", async () => {
    const page = await open({ theme: "moving" });
    await button(page, "아래 메뉴").click();
    await page.keyboard.press("ArrowDown");
    await expect.poll(() => variable(ui(page, "menu"), "--glide-on")).toBe("1");
    expect(await page.evaluate(async (code) => {
      const menu = document.querySelector('[data-ui="menu"]');
      new Function(code)();
      await new Promise(requestAnimationFrame);
      return [menu.hasAttribute("data-closing"), menu.style.getPropertyValue("--glide-on")];
    }, PRESS_ESCAPE)).toEqual([true, "1"]);
  });

  it("Tooltip은 닫히는 동안 내용만 남기고 설명은 바로 끊는다", async () => {
    const page = await open({ theme: "moving" });
    const tooltip = ui(page, "tooltip");
    const read = () => page.evaluate(async () => {
      await new Promise(requestAnimationFrame);
      const node = document.querySelector('[data-ui="tooltip"]');
      return [node?.textContent, node?.hasAttribute("data-closing"), node?.id, node?.getAttribute("role"), document.querySelectorAll("[aria-describedby]").length];
    });
    await button(page, "위 끝").focus();
    await tooltip.waitFor();
    expect(await read()).toEqual(["위에 자리가 없다", false, expect.stringMatching(/./), "tooltip", 1]);
    await closeTooltip(page);
    expect(await read()).toEqual(["위에 자리가 없다", true, "", null, 0]);
    await tooltip.waitFor({ state: "detached" });
    // 내용이 비어서 닫힐 때도 빈 상자가 되지 않는다.
    await button(page, "이유 비우기").focus();
    await tooltip.waitFor();
    await page.keyboard.press("Enter");
    expect(await read()).toEqual(["이유", true, "", null, 0]);
    await tooltip.waitFor({ state: "detached" });
  });

  it("화면 끝에 뜬 Tooltip의 내용이 길어지면 남은 자리에 갇혀 조금씩 늘지 않고 바로 제 폭이 된다", async () => {
    const page = await open();
    await button(page, "설명 늘이기").focus();
    await ui(page, "tooltip").waitFor();
    const width = await page.evaluate(async () => {
      document.activeElement.click();
      await new Promise(requestAnimationFrame);
      return document.querySelector('[data-ui="tooltip"]').offsetWidth;
    });
    expect(width).toBe(320);
    await expect.poll(async () => { const box = await ui(page, "tooltip").boundingBox(); return Math.round(box.x + box.width); }).toBe(992);
  });
});

describe("바텀시트", () => {
  /** 닫히기 시작한 때부터 사라질 때까지 화면마다 자리와 백드롭을 적는다. */
  const record = (page) => page.evaluate(() => {
    window.leaving = [];
    const sheet = document.querySelector('[data-ui="bottom-sheet"]');
    const backdrop = document.querySelector('[data-ui="bottom-sheet-backdrop"]');
    const read = () => {
      if (sheet.inert && sheet.isConnected) window.leaving.push([performance.now(), sheet.getBoundingClientRect().top, Number(getComputedStyle(backdrop).opacity)]);
      if (sheet.isConnected) requestAnimationFrame(read);
      else window.leaving.push([performance.now(), Infinity, 0]);
    };
    read();
  });
  const top = (page) => ui(page, "bottom-sheet").evaluate((node) => node.getBoundingClientRect().top);

  it.each(["시트", "반응형"])("%s: 끌어 닫으면 놓은 자리에서 이어서 천천히 내려간다", async (name) => {
    const page = await open({ viewport: { width: 400, height: 800 } });
    await button(page, `${name} 열기`).click();
    const sheet = ui(page, "bottom-sheet");
    await sheet.waitFor();
    const home = 800 + 32 - (await sheet.evaluate((node) => node.offsetHeight));
    await expect.poll(async () => Math.round(await top(page))).toBe(home);
    expect(await variable(sheet, "--sheet-pull")).toBe("0px");
    await record(page);

    const handle = await ui(page, "bottom-sheet-handle").boundingBox();
    const drag = async (distance) => {
      await page.mouse.move(200, handle.y + 2);
      await page.mouse.down();
      await page.mouse.move(200, handle.y + 2 + distance, { steps: 8 });
      // 끌린 만큼 적힌다.
      await expect.poll(async () => Math.abs(parseFloat(await variable(sheet, "--sheet-pull")) - ((await top(page)) - home)) < 1 && (await top(page)) > home + distance / 4).toBe(true);
      await page.waitForTimeout(150);
    };
    await drag(60);
    await page.mouse.up();
    await expect.poll(() => variable(sheet, "--sheet-pull")).toBe("0px");
    await drag(160);
    const released = await top(page);
    await page.mouse.up();
    await expect.poll(() => sheet.evaluate((node) => [node.inert, node.style.getPropertyValue("--sheet-pull")])).toEqual([true, "0px"]);
    await sheet.waitFor({ state: "detached" });

    const frames = await page.evaluate(() => window.leaving);
    const seconds = (frames.at(-1)[0] - frames[0][0]) / 1000;
    expect(seconds).toBeGreaterThan(0.33);
    expect(seconds).toBeLessThan(1);
    // 제자리로 튀지 않고 놓은 자리에서 출발한다. 화면이 늦게 그려질수록 되돌아가려던 첫걸음이 섞이므로, 끌린 거리의 3분의 1까지 봐준다.
    expect(frames[0][1]).toBeGreaterThan(released - (released - home) / 3);
    for (const [index, [, y]] of frames.slice(1).entries()) expect(y).toBeGreaterThan(frames[index][1] - 1);
    // 절반쯤 지났을 때 시트도 백드롭도 아직 보인다. 느린 기계는 프레임이 드물어, 그때를 지난 첫 프레임은 거의 끝난 모습일 수 있다.
    const middle = frames.findLast(([time]) => time - frames[0][0] < 220);
    expect(middle[1]).toBeLessThan(720);
    expect(middle[2]).toBeGreaterThan(0.2);
  });

  it("ESC와 X, 백드롭으로 닫아도 같은 시간에 걸쳐 내려간다", async () => {
    const page = await open({ viewport: { width: 400, height: 800 } });
    for (const close of [() => page.keyboard.press("Escape"), () => button(page, "닫기").click(), () => page.mouse.click(200, 20)]) {
      await button(page, "시트 열기").click();
      const sheet = ui(page, "bottom-sheet");
      await sheet.waitFor();
      await expect.poll(async () => { const before = await top(page); await page.waitForTimeout(50); return before - (await top(page)); }).toBe(0);
      await record(page);
      await close();
      await sheet.waitFor({ state: "detached" });
      const frames = await page.evaluate(() => window.leaving);
      expect(frames.at(-1)[0] - frames[0][0]).toBeGreaterThan(330);
    }
  });
});

describe("포커스 링", () => {
  const ring = (locator) => locator.evaluate((element) => { const { boxShadow, outlineStyle } = getComputedStyle(element); return /[1-9]\d*px/.test(boxShadow) || outlineStyle !== "none"; });

  for (const forcedColors of ["none", "active"])
    it(`마우스로 고르면 뜨지 않고 키보드로 옮기면 뜬다${forcedColors === "active" ? " (고대비)" : ""}`, async () => {
      const page = await open({ forcedColors });
      const segments = page.getByRole("radiogroup", { name: "주기" }).locator('[data-ui="segmented-control-option"]');
      await segments.nth(1).click();
      expect(await page.getByRole("radio", { name: "둘째" }).isChecked()).toBe(true);
      expect(await ring(segments.nth(1))).toBe(false);
      await page.keyboard.press("ArrowRight");
      expect(await ring(segments.nth(2))).toBe(true);

      const ways = ui(page, "radio");
      await page.getByRole("radio", { name: "방식 하나" }).click();
      const plain = await ring(ways.nth(0));
      expect(plain).toBe(false);
      await page.keyboard.press("ArrowDown");
      expect(await ring(ways.nth(1))).toBe(true);

      // 손잡이는 브라우저가 그려 값으로 읽을 수 없으므로 찍어서 견준다.
      const range = page.getByRole("group", { name: "구간" });
      const box = await range.boundingBox();
      // 고대비의 윤곽선은 상자 바깥에 그려진다.
      const clip = { x: box.x - 6, y: box.y - 6, width: box.width + 12, height: box.height + 12 };
      const shoot = async () => (await page.screenshot({ clip })).toString("base64");
      const still = await shoot();
      // 겹쳐 그리는 순서에 따라 색과 둥근 가장자리의 점 한두 개가 흔들린다. 링은 수백 점이 바뀐다.
      const isLike = async (expected) =>
        page.evaluate(async (shots) => {
          const [one, other] = await Promise.all(shots.map(async (shot) => {
            const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${shot}`)).blob());
            const context = new OffscreenCanvas(image.width, image.height).getContext("2d");
            context.drawImage(image, 0, 0);
            return context.getImageData(0, 0, image.width, image.height).data;
          }));
          return one.length === other.length && one.filter((value, index) => Math.abs(value - other[index]) >= 16).length < 40;
        }, [expected, await shoot()]);
      const values = () => range.locator("input").evaluateAll((inputs) => inputs.map((input) => input.value));
      const thumb = [box.x + 8 + (box.width - 16) * 0.2, box.y + box.height / 2];
      await page.mouse.move(...thumb);
      await page.mouse.down();
      expect(await range.getAttribute("data-dragging")).toBe("");
      expect(await values()).toEqual(["20", "80"]);
      await expect.poll(() => isLike(still)).toBe(true);
      await page.mouse.up();
      expect(await range.getAttribute("data-dragging")).toBe(null);
      await expect.poll(() => isLike(still)).toBe(true);
      // 창 밖을 누르고 Tab으로 들어온 것은 키보드다.
      await button(page, "구간 앞").click();
      expect(await range.getAttribute("data-by-pointer")).toBe(null);
      await page.keyboard.press("Tab");
      const ringed = await shoot();
      await expect.poll(() => isLike(still)).toBe(false);
      await page.mouse.click(...thumb);
      await expect.poll(() => isLike(still)).toBe(true);
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("ArrowLeft");
      expect(await range.getAttribute("data-by-pointer")).toBe(null);
      // 마우스로 준 포커스를 키를 누른 뒤에 다시 보는지는 브라우저가 정한다.
      if (engine === "chromium") await expect.poll(() => isLike(ringed)).toBe(true);
    });
});
