import { PNG } from "pngjs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";

let fixture;
beforeAll(async () => {
  // 헤드리스는 스크롤바를 숨긴 채 뜬다. 다른 엔진에는 없는 옵션이다.
  fixture = await startFixtureBrowser(engine === "chromium" ? { ignoreDefaultArgs: ["--hide-scrollbars"] } : undefined);
}, 60000);
afterAll(() => fixture?.close());

const ROWS = (count) => "<p style='height: 40px; margin: 0'>줄</p>".repeat(count);
/** 젤리를 입힌 화면에 세로와 가로로 넘치는 상자 하나를 더한다. `rows`를 적으면 줄을 상자에 바로 넣는다. */
async function withBox(run, { rows, ...options } = {}) {
  const page = await fixture.browser.newPage({ viewport: { width: 1200, height: 1100 }, ...options });
  try {
    page.setDefaultTimeout(8000);
    await page.goto(`${fixture.base}tests/fixtures/jelly.html`);
    await page.waitForSelector("[data-ready]");
    await page.evaluate((inside) => {
      document.querySelector("[data-ready]").insertAdjacentHTML("afterbegin", `<div id="holder"><div id="box" class="ui-scrollbar" style="height: 200px; width: 200px; overflow: auto">${inside}</div></div>`);
    }, rows ?? `<div style="width: 1000px">${ROWS(50)}</div>`);
    await page.waitForTimeout(300);
    await run(page);
  } finally { await page.close(); }
}
/** 스크롤한 자리와 뒤따르는 값의 차이. 0이면 막대가 늘어나지 않았다. */
const lag = (page, axis = "y", selector = "#box") => page.evaluate(([name, along]) => {
  const style = getComputedStyle(document.querySelector(name));
  return Math.abs(style.getPropertyValue(`--jelly-scroll-${along}`) - style.getPropertyValue(`--jelly-trail-${along}`));
}, [selector, axis]);
const scroll = (page, to) => page.evaluate((place) => document.querySelector("#box").scrollTo(place), to);

/** Firefox는 스크롤 타임라인을 아직 켜지 않아 막대가 움직이지 않는다. */
describe.skipIf(engine === "firefox")("젤리의 스크롤 막대", () => {
  it.each([["세로", "y", { top: 900 }], ["가로", "x", { left: 500 }]])("%s로 스크롤하면 늘어났다가 멈추면 돌아온다", (_, axis, to) => withBox(async (page) => {
    expect(await lag(page, axis), "가만히 있을 때").toBe(0);
    await scroll(page, to);
    await expect.poll(() => lag(page, axis), { interval: 10 }).toBeGreaterThan(0.1);
    expect(await lag(page, axis === "y" ? "x" : "y"), "다른 방향").toBe(0);
    await expect.poll(() => lag(page, axis)).toBe(0);
  }));

  it("여는 움직임이나 다른 연출이 있는 창 안에서도, 창 자신이 스크롤해도 같다", () => withBox(async (page) => {
    const holders = ["select-panel", "popover", "command-palette", "app-shell-navigation", "chat-message-list", "accordion-content"];
    /** 컴포넌트가 그 자리에 적는 여닫는 움직임. 테마가 이것을 이겨야 한다. */
    const classes = { "command-palette": "ui-motion-drop", "app-shell-navigation": "ui-motion-slide", menu: "ui-motion-pop", "suggestion-panel": "ui-motion-pop" };
    const scrollers = ["menu", "suggestion-panel", "picker-panel", "search-box-panel"];
    await page.evaluate(([holders, scrollers, classes]) => {
      const holder = document.querySelector("#holder");
      const add = (id, holderUi, boxUi) => {
        const copy = holder.cloneNode(true);
        const box = copy.firstElementChild;
        if (holderUi) copy.dataset.ui = holderUi;
        if (boxUi) box.dataset.ui = boxUi;
        if (holderUi && classes[holderUi]) copy.classList.add(classes[holderUi]);
        if (boxUi && classes[boxUi]) box.classList.add(classes[boxUi]);
        copy.removeAttribute("id");
        box.id = id;
        holder.after(copy);
      };
      for (const name of holders) add(name, name, name === "select-panel" && "select-list");
      for (const name of scrollers) add(name, undefined, name);
    }, [holders, scrollers, classes]);
    await page.waitForTimeout(1200);
    for (const name of [...holders, ...scrollers]) {
      expect(await lag(page, "y", `#${name}`), `${name}: 가만히 있을 때`).toBe(0);
      await page.evaluate((id) => document.getElementById(id).scrollTo({ top: 900 }), name);
      await expect.poll(() => lag(page, "y", `#${name}`), { interval: 10, message: `${name}: 굴릴 때` }).toBeGreaterThan(0.1);
    }
    for (const name of [...holders, ...scrollers]) await expect.poll(() => lag(page, "y", `#${name}`), { message: `${name}: 멈춘 뒤` }).toBe(0);
  }));

  it("감싼 창이 여는 움직임을 덮지 않는다", () => withBox(async (page) => {
    const names = await page.evaluate(() => ["modal", "drawer", "bottom-sheet", "popover", "select-panel", "command-palette", "tooltip", "toast"].map((ui) => {
      const panel = Object.assign(document.createElement("div"), { innerHTML: '<div class="ui-scrollbar"></div>', className: ui === "toast" ? "ui-toast" : "" });
      panel.dataset.ui = ui;
      document.querySelector("[data-ready]").append(panel);
      const withScroll = getComputedStyle(panel).animationName;
      panel.replaceChildren();
      return [ui, withScroll, getComputedStyle(panel).animationName];
    }));
    for (const [ui, withScroll, own] of names) { expect(own, ui).not.toBe("none"); expect(withScroll, ui).toBe(own); }
  }));

  it("페이지 전체의 막대도 같다", () => withBox(async (page) => {
    await page.evaluate(() => { document.documentElement.classList.add("ui-scrollbar"); document.body.style.minHeight = "4000px"; });
    await page.waitForTimeout(300);
    expect(await lag(page, "y", "body")).toBe(0);
    await page.evaluate(() => window.scrollTo({ top: 1500, behavior: "instant" }));
    await expect.poll(() => lag(page, "y", "body"), { interval: 10 }).toBeGreaterThan(0.1);
    await expect.poll(() => lag(page, "y", "body")).toBe(0);
  }));

  it("줄이 바로 들어 있는 긴 목록에서는 줄마다 다시 계산하지 않게 움직이지 않는다", () => withBox(async (page) => {
    await scroll(page, { top: 900 });
    await page.waitForTimeout(60);
    expect(await lag(page)).toBe(0);
  }, { rows: ROWS(120) }));

  it("나란한 형제가 많은 상자는 형제마다 다시 계산하지 않게 멈춰 있고, 그 바깥 막대를 멈추지 않는다", () => withBox(async (page) => {
    await page.evaluate((rows) => document.querySelector("#box").insertAdjacentHTML("afterbegin", `<div id="crowd">${rows}</div>`), ROWS(120));
    await addTall(page, "#crowd", "crowded");
    await page.waitForTimeout(300);
    await page.evaluate(() => document.querySelector("#crowded").scrollTo({ top: 900 }));
    await page.waitForTimeout(60);
    expect(await lag(page, "y", "#crowded")).toBe(0);
    expect(await page.evaluate(() => document.querySelector("#crowd").getAnimations().length)).toBe(0);
    await eachMoves(page, ["#box"]);
  }));

  it.each([1, 2])("안내한 조건으로 거르면, 스크롤 영역이 %s개인 창의 `finished`를 모두 기다릴 수 있다", (count) => withBox(async (page) => {
    await page.evaluate(() => document.querySelector("#holder").insertAdjacentHTML("afterend", '<div id="closing" style="transition: opacity 150ms"></div>'));
    await addTall(page, "#closing", ...["one", "two"].slice(0, count));
    await page.waitForTimeout(300);
    const result = await page.evaluate(async () => {
      const panel = document.querySelector("#closing");
      panel.style.opacity = "0";
      const all = panel.getAnimations({ subtree: true });
      const ending = all.filter((animation) => animation.timeline === document.timeline && Number.isFinite(animation.effect?.getComputedTiming().endTime));
      return [all.length > ending.length, ending.length, await Promise.race([Promise.all(ending.map(({ finished }) => finished)).then(() => "끝남"), new Promise((done) => setTimeout(done, 1500, "안 끝남"))])];
    });
    expect(result).toEqual([true, 1, "끝남"]);
  }));

  it.skipIf(engine !== "chromium").each([["있는", true], ["없는", false]])("스크롤바가 %s 화면에서 요소를 하나 넣어도 나머지를 다시 계산하지 않는다", (_, hasBox) => withBox(async (page) => {
    await page.evaluate(([rows, keeps]) => {
      if (!keeps) for (const box of document.querySelectorAll(".ui-scrollbar")) box.classList.remove("ui-scrollbar");
      document.body.insertAdjacentHTML("beforeend", `<div id="many">${rows}</div><div id="few"></div>`);
    }, [ROWS(1000), hasBox]);
    await page.waitForTimeout(300);
    await fixture.browser.startTracing(page, { categories: ["disabled-by-default-devtools.timeline", "devtools.timeline"] });
    for (const id of ["few", "many"]) await page.evaluate((name) => { document.getElementById(name).append(document.createElement("p")); document.body.getBoundingClientRect(); }, id);
    const { traceEvents } = JSON.parse((await fixture.browser.stopTracing()).toString());
    const counts = traceEvents.filter(({ name }) => name === "UpdateLayoutTree").map(({ args }) => args.elementCount ?? 0);
    expect(counts.length).toBeGreaterThan(0);
    expect(Math.max(...counts)).toBeLessThan(50);
  }));

  /** 하나씩 굴려 저마다 늘어나고, 굴리지 않은 것은 그대로인지 본다. */
  async function eachMoves(page, selectors) {
    for (const own of selectors) {
      await page.evaluate((name) => document.querySelector(name).scrollTo({ top: 900 }), own);
      await expect.poll(() => lag(page, "y", own), { interval: 10, message: `${own}: 굴릴 때` }).toBeGreaterThan(0.1);
      for (const other of selectors) if (other !== own) expect(await lag(page, "y", other), `${own}을 굴릴 때 ${other}`).toBe(0);
      await expect.poll(() => lag(page, "y", own), { message: `${own}: 멈춘 뒤` }).toBe(0);
    }
  }
  const addTall = (page, where, ...ids) => page.evaluate(([place, names]) => {
    for (const id of names) document.querySelector(place).insertAdjacentHTML("beforeend", `<div id="${id}" class="ui-scrollbar" style="height: 100px; overflow: auto"><div style="height: 2000px"></div></div>`);
  }, [where, ids]);

  it("나란한 둘과 스크롤 영역 바로 안의 것이 저마다 움직이고, 셋째는 다른 것을 멈추지 않는다", () => withBox(async (page) => {
    await addTall(page, "#holder", "next", "third");
    await addTall(page, "#box", "inner");
    await page.waitForTimeout(300);
    await eachMoves(page, ["#box", "#next", "#inner"]);
    await page.evaluate(() => document.querySelector("#third").scrollTo({ top: 900 }));
    await page.waitForTimeout(60);
    expect(await lag(page, "y", "#third")).toBe(0);
  }));

  it("SplitPane의 두 칸이 저마다 움직이고, 손잡이를 끌 때는 막대가 늘어나지 않는다", () => withBox(async (page) => {
    const panes = ["main", "panel"].map((name) => `[data-ui="split-pane-${name}"]`);
    await eachMoves(page, panes);
    const handle = page.locator('[data-ui="split-pane-handle"]');
    await handle.scrollIntoViewIfNeeded();
    const { x, y, width, height } = await handle.boundingBox();
    await page.mouse.move(x + width / 2, y + height / 2);
    await page.mouse.down();
    for (let step = 1; step <= 5; step += 1) {
      await page.mouse.move(x + width / 2 + step * 8, y + height / 2);
      for (const pane of panes) expect(await lag(page, "y", pane), pane).toBe(0);
    }
    await page.mouse.up();
    await page.waitForTimeout(40);
    for (const pane of panes) expect(await lag(page, "y", pane), `놓은 뒤 ${pane}`).toBe(0);
    expect(await page.evaluate((pane) => getComputedStyle(document.querySelector(pane)).transitionProperty, panes[1])).toContain("width, height");
  }));

  it("바닥에 닿아도 애니메이션이 끝났다고 알리지 않는다", () => withBox(async (page) => {
    await page.evaluate(() => { window.ended = []; document.querySelector("#holder").addEventListener("animationend", (event) => window.ended.push(event.animationName)); });
    await scroll(page, { top: 99999 });
    await page.waitForTimeout(200);
    await scroll(page, { top: 0 });
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.ended)).toEqual([]);
  }));

  /** 앱이 움직임을 적는 여러 방법. 막대가 없을 때와 끝난 모습이 같아야 한다. */
  const APP = {
    "레이어 밖에": ".app-box { transition: outline-color 200ms; } .app-holder { opacity: 0; animation: app-in 200ms forwards; }",
    "base 레이어의 태그에": "@layer base { body, section { transition: outline-color 200ms; } html, article { opacity: 0; animation: app-in 200ms forwards; } }",
    "utilities 레이어에": "@layer utilities { .app-box { transition: outline-color 200ms; } .app-holder { opacity: 0; animation: app-in 200ms forwards; } }",
    "낱개 속성으로": ".app-box { transition-property: outline-color; transition-duration: 200ms; } .app-holder { opacity: 0; animation-name: app-in; animation-duration: 200ms; animation-fill-mode: forwards; }",
    "낱개 속성으로 둘씩": ".app-box { transition-property: color, outline-color; transition-duration: 200ms; } .app-holder { opacity: 0; animation-name: app-other, app-in; animation-duration: 200ms; animation-fill-mode: forwards; }",
    "전환의 시간만": ".app-box { transition-duration: 200ms; } .app-holder { opacity: 0; animation: app-in 200ms forwards; }",
  };
  it.each(Object.entries(APP))("앱이 %s 적은 전환과 애니메이션을 덮지 않는다", (_, css) => withBox(async (page) => {
    const [own, withScroll] = await page.evaluate(async (style) => {
      document.head.insertAdjacentHTML("beforeend", `<style>@keyframes app-other { to { scale: 1; } } @keyframes app-in { to { opacity: 0.5; } } ${style}</style>`);
      const { body, documentElement: root } = document;
      const look = async (name) => {
        body.insertAdjacentHTML("beforeend", `<article class="app-holder"><section class="app-box ${name}"></section></article>`);
        const holder = body.lastElementChild;
        body.classList.add("app-box");
        root.classList.add("app-holder", ...(name ? [name] : []));
        await new Promise((done) => setTimeout(done, 100));
        const boxes = [body, holder.firstElementChild];
        for (const box of boxes) box.style.outlineColor = "rgb(1, 2, 3)";
        const moving = boxes.map((box) => box.getAnimations().filter((one) => one.transitionProperty === "outline-color").map((one) => `${one.effect.getTiming().duration} ${one.effect.getTiming().easing}`).join());
        await new Promise((done) => setTimeout(done, 400));
        const seen = [moving, [root, holder].map((node) => getComputedStyle(node).opacity)];
        for (const box of boxes) box.style.outlineColor = "";
        holder.remove();
        body.classList.remove("app-box");
        root.classList.remove("app-holder", "ui-scrollbar");
        await new Promise((done) => setTimeout(done, 300));
        return seen;
      };
      return [await look(""), await look("ui-scrollbar")];
    }, css);
    expect(own).toEqual([["200 ease", "200 ease"], ["0.5", "0.5"]]);
    expect(withScroll).toEqual(own);
  }));

  it("바로 바깥이 스스로 움직이는 상자는 멈춰 있고, 그 바깥 막대를 멈추지 않는다", () => withBox(async (page) => {
    await page.evaluate(() => {
      document.head.insertAdjacentHTML("beforeend", "<style>@keyframes app-in { from { opacity: 0; } } .animate-in { animation: app-in 100ms; }</style>");
      document.querySelector("#box").insertAdjacentHTML("afterbegin", '<div class="animate-in"></div><div class="ui-motion-fade"></div>');
    });
    await addTall(page, "#box > .animate-in", "app");
    await addTall(page, "#box > .ui-motion-fade", "library");
    await page.waitForTimeout(400);
    await eachMoves(page, ["#box"]);
  }));
});

it("움직임을 줄이면 막대가 늘어나지 않는다", () => withBox(async (page) => {
  await scroll(page, { top: 900 });
  await page.waitForTimeout(60);
  expect(await lag(page)).toBe(0);
}, { reducedMotion: "reduce" }));

/** 막대는 Chromium에서만 헤드리스 사진에 나온다. */
describe.skipIf(engine !== "chromium")("칠해진 막대", () => {
  /** 세로 막대가 놓이는 14px 폭에서 바탕이 아닌 픽셀이 있는 줄마다 그 폭을 센다. */
  async function rows(page) {
    const { x, y } = await page.locator("#box").boundingBox();
    const { data, width, height } = PNG.sync.read(await page.screenshot({ clip: { x: x + 186, y, width: 14, height: 186 } }));
    const isPink = (index) => data[index * 4] - data[index * 4 + 1] > 40;
    return Array.from({ length: height }, (_, row) => Array.from({ length: width }, (_, column) => column).filter((column) => isPink(row * width + column)).length).filter(Boolean);
  }
  const freeze = (page, start, end) => page.addStyleTag({ content: `#box::-webkit-scrollbar-thumb:vertical { --jelly-start: ${start} !important; --jelly-end: ${end} !important; }` })
    // 스크롤바는 다시 만들어야 새 규칙을 읽는다.
    .then(() => page.locator("#box").evaluate((node) => { node.style.overflow = "hidden"; node.getBoundingClientRect(); node.style.overflow = "auto"; }));

  it.each(["light", "dark"])("%s에서 멈춰 있으면 끝이 둥근 10px 막대이고, 움직임을 줄여도 굵기가 같다", (mode) => Promise.all([undefined, "reduce"].map((reducedMotion) => withBox(async (page) => {
    await page.evaluate((isDark) => document.documentElement.classList.toggle("dark", isDark), mode === "dark");
    const widths = await rows(page);
    expect(Math.max(...widths)).toBe(10);
    expect(widths[0]).toBeLessThan(9);
    expect(widths.at(-1)).toBeLessThan(9);
  }, { reducedMotion }))));

  it("늘어나면 가늘고 길어지고, 방울은 `--splash-drops`가 0이면 떨어지지 않는다", () => withBox(async (page) => {
    const still = await rows(page);
    await freeze(page, 1, 0);
    const pulled = await rows(page);
    expect(Math.max(...pulled)).toBeLessThan(Math.max(...still) - 2);
    expect(pulled.length).toBeGreaterThan(still.length);
    await page.evaluate(() => document.documentElement.style.setProperty("--splash-drops", "0"));
    await freeze(page, 1, 0);
    expect((await rows(page)).length).toBeLessThan(pulled.length - 4);
  }));

  it.each([28, 40, 56, 70, 100])("높이가 %spx인 상자에서도 끊기지 않은 막대가 끝까지 움직인다", (height) => withBox(async (page) => {
    await page.locator("#box").evaluate((node, tall) => { node.style.height = `${tall}px`; node.style.overflowX = "hidden"; }, height);
    const { x, y } = await page.locator("#box").boundingBox();
    const bar = async () => {
      const { data, width } = PNG.sync.read(await page.screenshot({ clip: { x: x + 186, y, width: 14, height } }));
      const pink = Array.from({ length: height }, (_, row) => row).filter((row) => data[(row * width + 7) * 4] - data[(row * width + 7) * 4 + 1] > 40);
      expect(pink.at(-1) - pink[0], "끊긴 곳").toBe(pink.length - 1);
      return pink;
    };
    const top = await bar();
    expect(top.length).toBeGreaterThanOrEqual(18);
    await scroll(page, { top: 99999 });
    await page.waitForTimeout(1600);
    const bottom = await bar();
    expect(bottom.length).toBe(top.length);
    expect(bottom[0] - top[0]).toBeGreaterThan(2);
  }));

  it.each([[2, false], [3, true], [4, true], [12, true]])("%s줄 입력칸의 막대도 자리가 있으면 늘어나며 방울이 떨어지고, 멈추면 끊기지 않는다", (count, isMoving) => withBox(async (page) => {
    await page.evaluate((lines) => {
      document.querySelector("#holder").insertAdjacentHTML("beforebegin", `<div data-ui="textarea" style="width: 200px"><textarea id="field" class="ui-scrollbar" rows="${lines}" style="display: block; width: 200px; line-height: 24px; resize: none">${"글\n".repeat(60)}</textarea></div>`);
    }, count);
    await page.waitForTimeout(300);
    const { x, y } = await page.locator("#field").boundingBox();
    /** 막대가 몇 조각으로 보이는지 센다. */
    const pieces = async () => {
      const { data, width, height } = PNG.sync.read(await page.screenshot({ clip: { x: x + 186, y, width: 14, height: count * 24 } }));
      const pink = Array.from({ length: height }, (_, row) => (row * width + 7) * 4).map((index) => data[index] - data[index + 1] > 40);
      return pink.filter((isPink, row) => isPink && !pink[row - 1]).length;
    };
    expect(await pieces()).toBe(1);
    // 뒤따르는 값을 거의 멈춰 두고 늘어난 채로 찍는다.
    await page.addStyleTag({ content: "html #field { transition: --jelly-trail-y 60s linear; }" });
    await page.evaluate(() => { document.querySelector("#field").scrollTop = 700; });
    await page.waitForTimeout(100);
    expect(await lag(page, "y", "#field")).toBeGreaterThan(0.1);
    expect(await pieces()).toBe(isMoving ? 3 : 1);
  }));

  it("이어 그린 자리에 실금이 없다", () => withBox(async (page) => {
    for (const pulled of [0.23, 0.5, 0.77]) {
      await freeze(page, pulled, 0);
      const { x, y } = await page.locator("#box").boundingBox();
      const { data, width, height } = PNG.sync.read(await page.screenshot({ clip: { x: x + 186, y, width: 14, height: 186 } }));
      const middle = Array.from({ length: height }, (_, row) => (row * width + 7) * 4).map((index) => `${data[index]},${data[index + 1]},${data[index + 2]}`);
      const solid = middle.map((color, row) => (color === middle[40] ? row : -1)).filter((row) => row >= 17);
      expect(solid.at(-1) - solid[0], `${pulled}`).toBe(solid.length - 1);
    }
  }));

  const shot = async (page, clip) => { const { data, width } = PNG.sync.read(await page.screenshot({ clip })); return (x, y) => [...data.subarray((y * width + x) * 4, (y * width + x) * 4 + 3)]; };
  it("오른쪽에서 왼쪽으로 쓰는 화면의 가로 막대도 지나온 쪽이 늘어난다", () => withBox(async (page) => {
    await page.evaluate(() => { document.querySelector("#box").dir = "rtl"; });
    await page.addStyleTag({ content: "#box { --splash-drops: 0; }" });
    const { x, y } = await page.locator("#box").boundingBox();
    // 왼쪽으로 굴리는 도중의 값으로 붙잡는다. 진행은 오른쪽 끝에서부터 센다.
    await page.addStyleTag({ content: "#box::-webkit-scrollbar-thumb:horizontal { --jelly-scroll-x: 0.6 !important; --jelly-trail-x: 0.4 !important; }" });
    await page.locator("#box").evaluate((node) => { node.style.overflow = "hidden"; node.getBoundingClientRect(); node.style.overflow = "auto"; });
    const { data, width, height } = PNG.sync.read(await page.screenshot({ clip: { x, y: y + 186, width: 200, height: 14 } }));
    const thickness = Array.from({ length: width }, (_, column) => Array.from({ length: height }, (_, row) => (row * width + column) * 4).filter((at) => data[at] - data[at + 1] > 40).length).filter(Boolean);
    // 뾰족한 끝은 다섯 칸 안쪽에서도 가늘다.
    expect(thickness.at(-6)).toBeLessThan(thickness[5]);
  }));

  it.each(["light", "dark"])("%s에서 페이지의 두 막대가 만나는 모서리는 페이지 바탕과 같다", (mode) => withBox(async (page) => {
    await page.evaluate((isDark) => {
      document.documentElement.classList.toggle("dark", isDark);
      document.documentElement.classList.add("ui-scrollbar");
      document.documentElement.style.background = isDark ? "#181516" : "#faf7f6";
      document.body.style.cssText = "width: 3000px; height: 3000px";
    }, mode === "dark");
    const at = await shot(page, { x: 1186, y: 1086, width: 14, height: 14 });
    expect(at(7, 7)).toEqual(mode === "dark" ? [24, 21, 22] : [250, 247, 246]);
  }));

  it.each([["jelly", "light"], ["jelly", "dark"], [undefined, "light"], [undefined, "dark"]])("고대비 모드에서 페이지 막대가 보인다 (%s, %s)", (theme, mode) => withBox(async (page) => {
    await page.evaluate(([name, isDark]) => {
      if (!name) delete document.documentElement.dataset.theme;
      document.documentElement.classList.toggle("dark", isDark);
      document.documentElement.classList.add("ui-scrollbar");
      document.body.style.height = "3000px";
    }, [theme, mode === "dark"]);
    const at = await shot(page, { x: 1184, y: 0, width: 16, height: 1100 });
    expect(at(11, 100)).not.toEqual(at(11, 1090));
  }, { forcedColors: "active", colorScheme: mode }));
});
