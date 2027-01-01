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
/** 테마마다 막대는 모양만 다르고 스크롤한 자리를 재는 방식이 같다. */
describe.each(["dither", "riso", "synth", "akira", "resol"])("%s", (theme) => {
  /** 테마를 입힌 화면에 세로로 넘치는 상자 하나를 더한다. `rows`를 적으면 줄을 상자에 바로 넣는다. */
  async function withBox(run, { rows, query = "", ...options } = {}) {
    const page = await fixture.browser.newPage({ viewport: { width: 1200, height: 1100 }, ...options });
    try {
      page.setDefaultTimeout(8000);
      await page.goto(`${fixture.base}tests/fixtures/${theme}.html?${query}`);
      await page.waitForSelector("[data-ready]");
      await page.evaluate((inside) => document.querySelector("[data-ready]").insertAdjacentHTML("afterbegin", `<div id="holder"><div id="box" class="ui-scrollbar" style="height: 200px; width: 100px; overflow: auto">${inside}</div></div>`), rows ?? `<div>${ROWS(50)}</div>`);
      await page.waitForTimeout(300);
      await run(page);
    } finally { await page.close(); }
  }
  /** 스크롤한 자리와 뒤따르는 값의 차이(천분율). 0이면 막대가 멈춘 모양이다. */
  const lag = (page, selector = "#box") => page.evaluate(([name, of]) => {
    const style = getComputedStyle(document.querySelector(name));
    return 1000 * Math.abs(style.getPropertyValue(`--${of}-scroll-y`) - style.getPropertyValue(`--${of}-trail-y`));
  }, [selector, theme]);
  const scroll = (page, selector = "#box", top = 900) => page.evaluate(([name, to]) => { document.querySelector(name).scrollTop = to; }, [selector, top]);
  /** 굴리면 흩어졌다가 멈추면 찬다. `others`는 그동안 그대로다. */
  async function moves(page, selector = "#box", others = []) {
    expect(await lag(page, selector), `${selector}: 가만히 있을 때`).toBe(0);
    await scroll(page, selector);
    await expect.poll(() => lag(page, selector), { interval: 10, message: `${selector}: 굴릴 때` }).toBeGreaterThan(100);
    for (const other of others) expect(await lag(page, other), `${selector}을 굴릴 때 ${other}`).toBe(0);
    await expect.poll(() => lag(page, selector), { message: `${selector}: 멈춘 뒤` }).toBe(0);
  }
  const stays = async (page, selector) => {
    await scroll(page, selector);
    await page.waitForTimeout(100);
    expect(await lag(page, selector), selector).toBe(0);
  };
  const addBoxes = (page, where, ...ids) => page.evaluate(([place, names]) => {
    for (const id of names) document.querySelector(place).insertAdjacentHTML("beforeend", `<div id="${id}" class="ui-scrollbar" style="height: 100px; overflow: auto"><div style="height: 2000px"></div></div>`);
  }, [where, ids]);

  /** Firefox는 스크롤 타임라인을 아직 켜지 않아 막대가 네모로만 있다. resol은 막대 밖의 길에 그려 Chromium에서만 움직인다. */
  describe.skipIf(engine === "firefox" || (theme === "resol" && engine !== "chromium"))("스크롤 막대", () => {
    it("스크롤하는 동안에만 끝이 흩어지고 멈추면 다시 찬다", () => withBox((page) => moves(page)));

    it.each(["chat-message-list", "command-palette", "app-shell-navigation", "accordion-content", "popover", "select-panel", "tabs-panel"])("여는 움직임이나 다른 연출이 있는 %s 안에서도 같다", (name) => withBox(async (page) => {
      await page.evaluate((ui) => {
        const holder = document.querySelector("#holder");
        if (ui === "accordion-content") holder.outerHTML = `<div data-ui="accordion-item" data-expanded><div><div><div data-ui="accordion-content">${holder.innerHTML}</div></div></div></div>`;
        else holder.dataset.ui = ui;
        // 컴포넌트가 그 자리에 적는 여닫는 움직임. 테마가 이것을 이겨야 한다.
        if (ui === "command-palette") holder.className = "ui-motion-drop";
        if (ui === "app-shell-navigation") holder.className = "ui-motion-slide";
      }, name);
      await page.waitForTimeout(900);
      await moves(page);
    }));

    it("탭에 넣은 내용의 맨 바깥이 스크롤 영역을 담고 있어도 같다", () => withBox(async (page) => {
      await page.evaluate(() => { const holder = document.querySelector("#holder"); holder.outerHTML = `<div data-ui="tabs-panel">${holder.outerHTML}</div>`; });
      await page.waitForTimeout(900);
      await moves(page);
    }));

    it("페이지 전체의 막대도 같다", () => withBox(async (page) => {
      await page.evaluate(() => { document.documentElement.classList.add("ui-scrollbar"); document.body.style.minHeight = "4000px"; });
      await page.waitForTimeout(500);
      expect(await lag(page, "body")).toBe(0);
      await page.evaluate(() => window.scrollTo({ top: 1500, behavior: "instant" }));
      await expect.poll(() => lag(page, "body"), { interval: 10 }).toBeGreaterThan(50);
      await expect.poll(() => lag(page, "body")).toBe(0);
    }));

    it("줄이 바로 들어 있는 긴 목록에서는 줄마다 다시 계산하지 않게 흩지 않는다", () => withBox((page) => stays(page, "#box"), { rows: ROWS(120) }));

    it("나란한 둘과 스크롤 영역 바로 안의 하나는 저마다 움직이고, 그 밖의 것은 다른 것을 멈추지 않는다", () => withBox(async (page) => {
      await addBoxes(page, "#holder", "next", "third");
      await addBoxes(page, "#box", "inner", "beside");
      await page.waitForTimeout(300);
      const all = ["#box", "#next", "#inner", "#third", "#beside"];
      for (const one of all.slice(0, 3)) await moves(page, one, all.filter((other) => other !== one));
      for (const one of all.slice(3)) await stays(page, one);
    }));

    it.each(["menu", "suggestion-panel", "picker-panel", "search-box-panel"])("스스로 스크롤하는 창인 %s도 같다", (name) => withBox(async (page) => {
      await page.evaluate((ui) => { const box = document.querySelector("#box"); box.dataset.ui = ui; box.classList.add("ui-motion-pop"); }, name);
      await page.waitForTimeout(900);
      await moves(page);
    }));

    it.each([["모달", "modal"], ["드로어", "drawer"], ["시트", "bottom-sheet"], ["팝오버", "popover"]])("내용이 긴 %s의 막대도 같다", (name, ui) => withBox(async (page) => {
      await page.getByRole("button", { name, exact: true }).click();
      await page.waitForTimeout(1300);
      const isFound = await page.evaluate((one) => {
        const panel = document.querySelector(`[data-ui="${one}"]`);
        const box = [panel, ...panel.querySelectorAll(".ui-scrollbar")].find((node) => node.matches(".ui-scrollbar") && node.scrollHeight > node.clientHeight + 900);
        box?.setAttribute("data-long", "");
        return Boolean(box);
      }, ui);
      expect(isFound, "넘치는 자리").toBe(true);
      await moves(page, "[data-long]");
    }, { query: "tall=1" }));

    it.each([["모달", "modal"], ["팝오버", "popover"]])("스크롤해 둔 %s 창을 닫는 동안 멈춘 막대가 풀리지 않는다", (name, ui) => withBox(async (page) => {
      await page.getByRole("button", { name, exact: true }).click();
      await page.waitForTimeout(1300);
      await page.evaluate((one) => {
        const panel = document.querySelector(`[data-ui="${one}"]`);
        [panel, ...panel.querySelectorAll(".ui-scrollbar")].find((node) => node.matches(".ui-scrollbar") && node.scrollHeight > node.clientHeight + 900).setAttribute("data-long", "");
      }, ui);
      await moves(page, "[data-long]");
      await page.addStyleTag({ content: `[data-ui="${ui}"][data-closing] { animation-duration: 5s !important; }` });
      await page.keyboard.press("Escape");
      await page.locator(`[data-ui="${ui}"][data-closing]`).waitFor();
      for (let frame = 0; frame < 6; frame += 1) { expect(await lag(page, "[data-long]")).toBe(0); await page.waitForTimeout(16); }
    }, { query: "tall=1" }));

    it("여러 줄 입력칸과 `SplitPane`의 두 칸도 같고, 곁 칸의 폭은 그대로 매끄럽게 바뀐다", () => withBox(async (page) => {
      await moves(page, "textarea");
      const panes = ["main", "panel"].map((name) => `[data-ui="split-pane-${name}"]`);
      for (const [index, pane] of panes.entries()) await moves(page, pane, [panes[1 - index]]);
      expect(await page.evaluate((pane) => getComputedStyle(document.querySelector(pane)).transitionProperty, panes[1])).toContain("width, height");
    }, { query: "long=1" }));

    it("페이지 전체의 막대를 켜도 body 바로 안의 상자는 제 스크롤만 따른다", () => withBox(async (page) => {
      await page.evaluate(() => { document.documentElement.classList.add("ui-scrollbar"); document.body.style.minHeight = "4000px"; });
      await addBoxes(page, "body", "direct");
      await page.waitForTimeout(300);
      await page.evaluate(() => window.scrollTo({ top: 1500, behavior: "instant" }));
      await expect.poll(() => lag(page, "body"), { interval: 10 }).toBeGreaterThan(50);
      expect(await lag(page, "#direct")).toBe(0);
      await expect.poll(() => lag(page, "body")).toBe(0);
      await moves(page, "#direct", ["body"]);
    }));

    it("스크롤한 자리가 안에 넣은 다른 테마로 물려지지 않는다", () => withBox(async (page) => {
      await page.evaluate(() => document.querySelector("#box > div").insertAdjacentHTML("beforebegin", '<div data-theme="paper" id="other"><p>글</p></div>'));
      await scroll(page);
      const read = (name) => page.evaluate(([id, of]) => ["first-y", "next-y", "scroll-y"].map((key) => getComputedStyle(document.querySelector(id)).getPropertyValue(`--${of}-${key}`)), [name, theme]);
      await expect.poll(async () => Number((await read("#box"))[0])).toBeGreaterThan(0.1);
      expect(await read("#other")).toEqual(["0", "0", "0"]);
    }));

    it("바로 바깥이 스스로 움직이거나 형제가 많은 상자는 멈춰 있고, 그 바깥 막대를 멈추지 않는다", () => withBox(async (page) => {
      await page.evaluate((rows) => {
        document.head.insertAdjacentHTML("beforeend", "<style>@keyframes app-in { from { opacity: 0; } } .animate-in { animation: app-in 100ms; }</style>");
        document.querySelector("#box").insertAdjacentHTML("afterbegin", `<div class="animate-in"></div><div class="ui-motion-fade"></div><div id="crowd">${rows}</div>`);
      }, ROWS(60));
      await addBoxes(page, "#box > .animate-in", "app");
      await addBoxes(page, "#box > .ui-motion-fade", "library");
      await addBoxes(page, "#crowd", "crowded");
      await page.waitForTimeout(400);
      for (const id of ["#app", "#library", "#crowded"]) await stays(page, id);
      expect(await page.evaluate(() => document.querySelector("#crowd").getAnimations().length)).toBe(0);
      await moves(page);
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
      // riso의 토스트는 가상 요소만 움직인다.
      for (const [ui, withScroll, own] of names) { if (theme !== "riso" || ui !== "toast") expect(own, ui).not.toBe("none"); expect(withScroll, ui).toBe(own); }
    }));

    it("바닥에 닿아도 애니메이션이 끝났다고 알리지 않는다", () => withBox(async (page) => {
      await page.evaluate(() => { window.ended = []; document.querySelector("#holder").addEventListener("animationend", (event) => window.ended.push(event.animationName)); });
      for (const top of [99999, 0]) { await scroll(page, "#box", top); await page.waitForTimeout(200); }
      expect(await page.evaluate(() => window.ended)).toEqual([]);
    }));

    /** 앱이 움직임을 적는 여러 방법. 막대가 없을 때와 끝난 모습이 같아야 한다. */
    const APP = {
      "레이어 밖에": ".app-box { transition: outline-color 200ms; } .app-holder { opacity: 0; animation: app-in 200ms forwards; }",
      "base 레이어의 태그에": "@layer base { body, section { transition: outline-color 200ms; } html, article { opacity: 0; animation: app-in 200ms forwards; } }",
      "utilities 레이어에": "@layer utilities { .app-box { transition: outline-color 200ms; } .app-holder { opacity: 0; animation: app-in 200ms forwards; } }",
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

    it.skipIf(engine !== "chromium")("요소를 하나 넣어도 나머지를 다시 계산하지 않는다", () => withBox(async (page) => {
      await page.evaluate((rows) => document.body.insertAdjacentHTML("beforeend", `<div id="many">${rows}</div><div id="few"></div>`), ROWS(1000));
      await page.waitForTimeout(300);
      await fixture.browser.startTracing(page, { categories: ["disabled-by-default-devtools.timeline", "devtools.timeline"] });
      for (const id of ["few", "many"]) await page.evaluate((name) => { document.getElementById(name).append(document.createElement("p")); document.body.getBoundingClientRect(); }, id);
      const { traceEvents } = JSON.parse((await fixture.browser.stopTracing()).toString());
      const counts = traceEvents.filter(({ name }) => name === "UpdateLayoutTree").map(({ args }) => args.elementCount ?? 0);
      expect(counts.length).toBeGreaterThan(0);
      // 라이브러리의 `[&:has(button)>svg]:hidden`이 화면의 아이콘을 모두 다시 본다. 더한 줄 1000개까지 번지지 않는지만 잰다.
      expect(Math.max(...counts)).toBeLessThan(100);
    }));
  });

  it("움직임을 줄이면 막대가 흩어지지 않는다", () => withBox((page) => stays(page, "#box"), { reducedMotion: "reduce" }));

  /** 막대는 Chromium에서만 헤드리스 사진에 나온다. */
  describe.skipIf(engine !== "chromium")("칠해진 막대", () => {
    it.each([28, 40, 56, 100])("높이가 %spx인 상자에서도 막대가 보이고 끝까지 움직인다", (height) => withBox(async (page) => {
      await page.locator("#box").evaluate((node, tall) => { node.style.height = `${tall}px`; }, height);
      const { x, y } = await page.locator("#box").boundingBox();
      const bar = async () => {
        const { data, width } = PNG.sync.read(await page.screenshot({ clip: { x: x + 80, y, width: 20, height } }));
        const at = (row) => [...data.subarray((row * width + 16) * 4, (row * width + 16) * 4 + 3)];
        const beside = (row) => [...data.subarray((row * width + 2) * 4, (row * width + 2) * 4 + 3)];
        return Array.from({ length: height }, (_, row) => row).filter((row) => at(row).some((value, channel) => Math.abs(value - beside(row)[channel]) > 40));
      };
      const top = await bar();
      expect(top.length).toBeGreaterThanOrEqual(24);
      expect(top.at(-1) - top[0], "끊긴 곳").toBe(top.length - 1);
      await scroll(page, "#box", 99999);
      await page.waitForTimeout(900);
      const bottom = await bar();
      expect(bottom.length).toBe(top.length);
      expect(bottom[0] - top[0]).toBeGreaterThan(2);
    }));
  });
});
