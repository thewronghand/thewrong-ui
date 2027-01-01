import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { build } from "vite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { launchBrowser } from "../qa/browser.mjs";
import { captureOpen, launchCamera, openStateCells, openUnits, readThemes, splitSheets, UNITS } from "./capture.mjs";
import { compareSites, pairUnits } from "./compare.mjs";
import { copy, isAlike, isSame, isSlight, readPng, trim, writePng } from "./pixels.mjs";
import { describeLooks, hasNews, writeReport, writeSummary } from "./report.mjs";
import { serveSite } from "./serve.mjs";

const root = resolve(import.meta.dirname, "../..");
const paint = (width, height, boxes) => {
  const image = copy({ width: 0, height: 0 }, 0, 0, width, height);
  image.data.fill(255);
  for (const [x, y, w, h] of boxes) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) image.data.set([0, 0, 0, 255], (j * width + i) * 4);
  return image;
};

describe("그림 비교", () => {
  it("뜬 자리가 옮겨져도 모양이 같으면 같고, 1px만 달라도 다르다", () => {
    const [a, moved, taller] = [paint(60, 60, [[10, 10, 20, 8]]), paint(60, 60, [[25, 31, 20, 8]]), paint(60, 60, [[10, 10, 20, 9]])].map((image) => trim(image, 4));
    expect([a.width, a.height]).toEqual([28, 16]);
    expect(isSame(a, moved)).toBe(true);
    expect(isSame(a, taller)).toBe(false);
  });

  it("찍을 때마다 다른 가장자리의 몇 픽셀은 눈으로 같다고 보고, 넓게 조금 다르거나 뚜렷하게 다르면 다르다고 본다", () => {
    const usual = paint(20, 20, []);
    const shade = (count, amount) => {
      const image = paint(20, 20, []);
      for (let index = 0; index < count; index++) image.data[index * 4] -= amount;
      return image;
    };
    expect([shade(400, 2), shade(8, 16)].map((image) => isAlike(usual, image))).toEqual([true, true]);
    expect([shade(9, 3), shade(1, 17), paint(20, 21, [])].map((image) => isAlike(usual, image))).toEqual([false, false, false]);
    // 다시 찍어 볼 만큼 조금 다른 것.
    expect([shade(9, 3), shade(1, 17), paint(20, 21, [])].map((image) => isSlight(usual, image))).toEqual([true, true, false]);
  });
});

describe("칸 짝짓기", () => {
  const card = (name) => ({ place: "카드", name });
  const names = (pairs) => pairs.map(({ before, after }) => [before?.name, after?.name]);

  it("글이 바뀐 카드는 차례대로 짝짓는다", () => {
    expect(names(pairUnits([card("a"), card("b"), card("c")], [card("a"), card("B"), card("c")]))).toEqual([["a", "a"], ["b", "B"], ["c", "c"]]);
  });

  it("사이에 새 카드가 끼어도 나머지는 제 짝을 찾는다", () => {
    expect(names(pairUnits([card("a"), card("b")], [card("a"), card("new"), card("b")]))).toEqual([["a", "a"], [undefined, "new"], ["b", "b"]]);
  });

  it("이름이 바뀐 컴포넌트는 다른 컴포넌트와 짝짓지 않는다", () => {
    const cell = (name) => ({ place: "전체 목록", name });
    expect(names(pairUnits([cell("old")], [cell("new")]))).toEqual([[undefined, "new"], ["old", undefined]]);
  });
});

describe("장 나누기", () => {
  it("한 장의 높이를 넘으면 나누고, 넘는 것 하나는 혼자 둔다", () => {
    const sheet = (height) => ({ width: 1140, height });
    // 둘씩 나란히 놓으므로 7000 넷은 한 장에 들어간다.
    expect(splitSheets([7000, 7000, 7000, 7000, 7000].map(sheet))).toEqual([[0, 1, 2, 3], [4]]);
    expect(splitSheets([20000, 100].map(sheet))).toEqual([[0], [1]]);
  });
});

describe("알림", () => {
  const looks = ["default", "rpg"].flatMap((theme) => ["light", "dark"].map((mode) => ({ theme, mode })));
  const empty = { looks, isEveryTheme: true, changes: [], unopened: [], addedThemes: [], removedThemes: [] };
  const image = writePng(paint(4, 4, []));
  const change = (look, name = "button") => ({ place: "전체 목록", name, look, before: image, after: image });

  it("바뀐 테마를 짧게 적는다", () => {
    expect(describeLooks(looks.map((look) => change(look)), empty)).toBe("모든 테마");
    expect(describeLooks(looks.map((look) => change(look)), { ...empty, isEveryTheme: false })).toBe("default, rpg");
    expect(describeLooks([looks[1], looks[2], looks[3]].map((look) => change(look)), empty)).toBe("default 다크, rpg");
  });

  it("바뀐 곳이 없어도 비교하지 못한 것이 있으면 알린다", () => {
    expect(hasNews(empty)).toBe(false);
    expect(writeSummary(empty)).toBe("### 모양이 바뀐 곳 없음\n");
    const unopened = { ...empty, unopened: [{ name: "menu", sides: ["PR"] }] };
    expect(hasNews(unopened)).toBe(true);
    expect(writeSummary(unopened)).toMatch(/확인할 것 1개\n\n- menu: PR에서 눌러도 열리지 않아/);
    expect(hasNews({ ...empty, addedThemes: ["neon"] })).toBe(true);
    expect(hasNews({ ...empty, removedThemes: ["ink"] })).toBe(true);
    expect(hasNews({ ...empty, changes: [change(looks[0])] })).toBe(true);
  });

  it("한쪽에 없는 페이지는 실패가 아니라 비교하지 않았다고 알린다", () => {
    const missing = { ...empty, missing: [{ name: "모든 상태", side: "main" }] };
    expect(hasNews(missing)).toBe(true);
    expect(writeSummary(missing)).toContain("- 모든 상태: main에 없어 비교하지 않음");
  });

  it("모든 상태의 그림은 줄이지 않는다", () => {
    const wide = writePng(paint(1200, 40, []));
    const draw = (place) => writeReport({ ...empty, changes: [{ place, name: "Button", look: looks[0], before: wide, after: wide }] });
    expect(draw("모든 상태")).toContain("width:1200px;height:40px");
    // 전체 목록은 2배로 찍어 좁힌다.
    expect(draw("전체 목록")).toMatch(/width:4[34]\d(\.\d+)?px/);
  });

  it("카드의 글이 표나 HTML을 깨뜨리지 않는다", () => {
    const result = { ...empty, changes: [change(looks[0], "a | <b>")] };
    expect(writeSummary(result)).toContain("| 전체 목록 | a &#124; &#60;b&#62; | 바뀜 | default 라이트 |");
    expect(writeReport(result)).toContain("a | &#60;b&#62;");
  });
});

describe("소개 사이트 비교", () => {
  const folder = mkdtempSync(join(tmpdir(), "looks-test-"));
  const cleanups = [() => rmSync(folder, { recursive: true, force: true })];
  const sites = {};
  let browser;

  /** 소개 사이트를 빌드해 연다. css는 컴포넌트를 고친 것을 흉내 낸다. */
  async function openSite(name, css, replaceMain = (code) => code) {
    const outDir = join(folder, name);
    const edit = { name: "edit", enforce: "pre", transform: (code, id) => (id.endsWith("/site/style.css") ? `${code}\n${css}` : id.endsWith("/site/main.tsx") ? replaceMain(code) : undefined) };
    await build({ configFile: join(root, "site/vite.config.ts"), build: { outDir }, plugins: [edit], logLevel: "silent" });
    const site = await serveSite(outDir);
    cleanups.unshift(site.close);
    return site.url;
  }

  /** 고치기 전의 사이트에서 고친 컴포넌트가 보이는 칸과 카드. */
  async function readUnitsWith(selector) {
    const { page, units } = await openUnits(browser, sites.before, { theme: "default", mode: "light" });
    const isFound = await page.locator(UNITS).evaluateAll((elements, found) => elements.map((element) => [element, ...element.querySelectorAll("*")].some((part) => part.matches(found) && part.checkVisibility())), selector);
    await page.close();
    return units.filter((_, index) => isFound[index]);
  }

  beforeAll(async () => {
    sites.before = await openSite("before", "");
    sites.resized = await openSite("resized", '[data-ui="badge"] { padding-block: 6px !important; } [data-ui="textarea"] { min-height: 120px !important; } [data-ui="icon-button"] { height: 36.5px !important; width: 32px !important; } [data-cell="context-menu"] > :first-child { margin-bottom: 60px !important; } [data-ui="picker-panel"] { min-width: 790px !important; }');
    sites.after = await openSite("after", '[data-ui="badge"] { padding-block: 5px !important; } [data-ui="alert"] { box-shadow: 0 8px 40px red !important; } .wall > :last-child { min-height: 400px; } [data-theme="rpg"] [data-ui="menu"] { padding: 20px !important; } [data-cell="popover"] button { pointer-events: none; } [data-ui="picker-panel"] button[aria-label*="ext"] { background: red !important; }');
    sites.stated = await openSite("stated", '[data-state="modal-actions--actions=disabled"] button { letter-spacing: 1px !important; }');
    sites.without = await openSite("without", "", (code) => code.replace('page === "states"', "false"));
    // GitHub의 리눅스처럼 글자 가장자리에 색을 넣는 설정에서도 바뀌지 않은 글자는 똑같이 찍혀야 한다.
    const fonts = join(folder, "fonts.conf");
    writeFileSync(fonts, '<fontconfig><include ignore_missing="yes">/etc/fonts/fonts.conf</include><match target="font"><edit name="rgba" mode="assign"><const>rgb</const></edit></match><match target="pattern"><edit name="rgba" mode="assign"><const>rgb</const></edit></match></fontconfig>');
    vi.stubEnv("FONTCONFIG_FILE", fonts);
    browser = await launchCamera();
    vi.unstubAllEnvs();
    cleanups.unshift(() => browser.close());
  }, 90000);
  afterAll(async () => {
    for (const cleanup of cleanups) await cleanup();
  });

  // 테마 여럿을 찍는 두 테스트는 GitHub의 느린 기계에서 70~90초 걸린다.
  it("고친 것이 든 칸과 카드, 열린 모양만 고친 테마에서 나온다", { timeout: 180000 }, async () => {
    const result = await compareSites(browser, sites, { only: { themes: ["default", "rpg"], modes: ["light"], open: ["menu", "select", "popover"] } });
    const names = (place) => [...new Set(result.changes.filter((change) => change.place === place).map(({ name }) => name))];
    const looksOf = (place, name) => result.changes.filter((change) => change.place === place && change.name === name).map(({ look }) => `${look.theme} ${look.mode}`);

    expect(result.unopened).toEqual([{ name: "popover", sides: ["PR"] }]);
    expect(looksOf("전체 목록", "badge")).toEqual(["default light", "rpg light"]);
    // 커진 배지가 자리를 밀거나, 알림의 그림자가 번지거나, 맨 끝의 카드(알림이 들어 있다)가 종이를 늘려도 그것이 없는 칸은 나오지 않는다.
    const edited = await readUnitsWith('[data-ui="badge"], [data-ui="alert"]');
    const expected = (place) => edited.filter((unit) => unit.place === place).map(({ name }) => name);
    expect(expected("카드").length).toBeGreaterThan(1);
    expect(names("전체 목록").sort()).toEqual(expected("전체 목록").sort());
    expect(names("카드").sort()).toEqual(expected("카드").sort());
    expect(names("열린 모양")).toEqual(["menu"]);
    expect(looksOf("열린 모양", "menu")).toEqual(["rpg light"]);

    const badge = result.changes.find(({ name }) => name === "badge");
    expect(readPng(badge.after).height).toBeGreaterThan(readPng(badge.before).height);
  });

  it("한 칸의 크기가 바뀌어도 그것이 없는 칸은 나오지 않는다", { timeout: 90000 }, async () => {
    const { changes } = await compareSites(browser, { before: sites.before, after: sites.resized }, { only: { themes: ["default"], modes: ["light"], open: [] } });
    const edited = await readUnitsWith('[data-ui="badge"], [data-ui="textarea"], [data-ui="icon-button"], [data-cell="context-menu"]');
    expect(changes.map(({ name }) => name).sort()).toEqual(edited.map(({ name }) => name).sort());
  });

  it("여는 곳의 크기나 자리만 바뀌면 열린 모양은 나오지 않는다", { timeout: 180000 }, async () => {
    const result = await compareSites(browser, { before: sites.before, after: sites.resized }, { only: { themes: ["carrot", "harbor", "terminal"], modes: ["light"], open: ["menu", "context-menu"] } });
    expect(result.changes.map(({ name }) => name)).toEqual(expect.arrayContaining(["menu", "context-menu"]));
    expect(result.changes.filter(({ place }) => place === "열린 모양").map(({ name }) => name)).toEqual([]);
    expect(result.unopened).toEqual([]);
  });

  it("가장 넓은 달력도 오른쪽 끝까지 찍고, 화면보다 커지면 멈춘다", { timeout: 90000 }, async () => {
    const look = [{ theme: "rpg", mode: "light" }];
    // 고친 사이트는 오른쪽 끝에 있는 다음 해 버튼의 배경만 다르다.
    const [usual, painted] = await Promise.all([captureOpen(browser, sites.before, look, "month-range-picker"), captureOpen(browser, sites.after, look, "month-range-picker")]);
    expect(painted.shots[0].equals(usual.shots[0])).toBe(false);
    await expect(captureOpen(browser, sites.resized, look, "month-range-picker")).rejects.toThrow("month-range-picker: 뜬 것이 화면보다 커서");
  });

  it("늦게 그려지는 대화상자도 다 열린 모습으로 찍는다", { timeout: 90000 }, async () => {
    const look = [{ theme: "default", mode: "light" }];
    // 누른 뒤로는 React가 이어서 그릴 때마다 실제 시간으로 0.4초씩 늦춘다.
    const slow = {
      async newPage(options) {
        const page = await browser.newPage(options);
        await page.addInitScript(() => {
          const { setTimeout } = window;
          const { postMessage } = MessagePort.prototype;
          let isPressed = false;
          addEventListener("pointerdown", () => (isPressed = true), true);
          MessagePort.prototype.postMessage = function (...args) {
            if (isPressed) setTimeout.call(window, () => postMessage.apply(this, args), 400);
            else postMessage.apply(this, args);
          };
        });
        return page;
      },
    };
    const [usual, late] = await Promise.all([captureOpen(browser, sites.before, look, "confirm-dialog"), captureOpen(slow, sites.before, look, "confirm-dialog")]);
    expect(late?.shots[0].equals(usual.shots[0])).toBe(true);
  });

  it("테마를 바꿔도 머리글의 자리와 모양은 그대로이고, 모드는 페이지를 따른다", { timeout: 60000 }, async () => {
    // 테마마다 폭이 다른 스크롤바를 보이게 띄운다.
    const visible = await launchBrowser({ ignoreDefaultArgs: ["--hide-scrollbars"] });
    cleanups.unshift(() => visible.close());
    const page = await visible.newPage({ reducedMotion: "reduce" });
    const readHeader = () =>
      page.evaluate(() => {
        const button = document.querySelector('header [aria-label^="Switch to"]');
        const { backgroundColor, fontFamily } = getComputedStyle(document.querySelector(".site-header"));
        return { right: button.getBoundingClientRect().right, radius: getComputedStyle(button).borderRadius, backgroundColor, fontFamily };
      });
    const colors = [];
    for (const mode of ["light", "dark"]) {
      const [scrollbars, headers] = [new Set(), []];
      for (const theme of ["default", "jelly", "rpg"]) {
        await page.goto(`${sites.before}?theme=${theme}&mode=${mode}`);
        await page.locator(".wall > *").first().waitFor();
        scrollbars.add(await page.evaluate(() => innerWidth - document.documentElement.clientWidth));
        // 1536부터 테마를 한 줄로 늘어놓는다. 테마가 늘어 머리글보다 넓어지면 페이지가 옆으로 밀린다.
        for (const width of [600, 1280, 1536]) {
          await page.setViewportSize({ width, height: 800 });
          expect(await page.locator(".site-header").evaluate((header) => header.scrollWidth - header.clientWidth), `${theme} ${width}`).toBe(0);
          headers.push({ width, ...(await readHeader()) });
        }
      }
      expect(scrollbars.size).toBe(3);
      expect(headers.slice(3)).toEqual([...headers.slice(0, 3), ...headers.slice(0, 3)]);
      colors.push(headers[0].backgroundColor);
    }
    expect(colors[0]).not.toBe(colors[1]);
  });

  it("모든 상태는 고친 컴포넌트의 장과 그것을 연 칸만 나오고, 고친 것이 없으면 아무것도 나오지 않는다", { timeout: 240000 }, async () => {
    const only = { themes: ["default", "rpg"], modes: ["light"], home: false, open: [], tabs: ["overlays", "utilities"], openStates: ["menu--default", "drawer--default", "tooltip--default"] };
    const readStates = async (after) => {
      const { changes, unopened, missing } = await compareSites(browser, { before: sites.before, after }, { only, hasStates: true });
      expect({ unopened, missing }).toEqual({ unopened: [], missing: [] });
      return changes.map(({ place, name, look }) => `${place} ${name} ${look.theme}`);
    };
    expect(await readStates(sites.before)).toEqual([]);
    // 메뉴의 안쪽 여백은 rpg에서만 고쳤고, 닫힌 메뉴는 그대로다.
    expect(await readStates(sites.after)).toEqual(["상태별 열린 모양 menu--default rpg"]);
    expect(await readStates(sites.stated)).toEqual(["모든 상태 ModalActions default", "모든 상태 ModalActions rpg"]);
  });

  it("잠깐만 보이는 것을 열어도 마지막 테마까지 열린 채로 찍는다", { timeout: 240000 }, async () => {
    // 같은 모양을 처음과 맨 뒤에 찍어, 그사이 스무 번 넘게 모양을 바꿔도 닫히지 않는지 본다.
    const look = { theme: "default", mode: "light" };
    const themes = await readThemes(browser, sites.before);
    const looks = [look, ...themes.flatMap((theme) => ["light", "dark"].map((mode) => ({ theme, mode }))), look];
    const shoot = async ([name, tab]) => [name, (await captureOpen(browser, sites.before, looks, name, tab)).shots];
    for (const [name, shots] of await Promise.all([["copyable-text--iconOnly", "forms"], ["toast-provider--default", "overlays"]].map(shoot))) expect(shots.at(-1).equals(shots[0]), name).toBe(true);
  });

  // 아래 두 테스트가 막는 멎음은 화면이 바뀔 때마다 전체를 다시 계산하는 테마에서만 났다. 지금 테마에는 그런 것이 없어 고친 것을 되돌려도 통과하므로, 그런 테마를 더하면 `synth`를 그것으로 바꾼다.
  it("칸이 많은 탭에서 무거운 테마를 찍은 뒤에도 다음 칸을 바로 연다", { timeout: 120000 }, async () => {
    const looks = ["default", "synth"].map((theme) => ({ theme, mode: "light" }));
    const cells = openStateCells(browser, sites.before, looks, "data");
    for (const name of ["column-preset-selector--default", "search-box--field=select"]) expect((await cells.capture(name))?.shots.length, name).toBe(2);
    await cells.close();
  });

  it("칸이 많은 탭에서 무거운 테마 다음의 테마도 멎지 않고 비교한다", { timeout: 120000 }, async () => {
    const { changes, looks } = await compareSites(browser, { before: sites.before, after: sites.before }, { only: { themes: ["synth", "terminal"], modes: ["light"], home: false, open: [], tabs: ["data"], openStates: [] }, hasStates: true });
    expect(looks.map(({ theme }) => theme)).toEqual(["synth", "terminal"]);
    expect(changes).toEqual([]);
  });

  it("All states가 없던 때의 사이트와는 비교하지 않는다고 알린다", { timeout: 90000 }, async () => {
    const { changes, missing } = await compareSites(browser, { before: sites.without, after: sites.before }, { only: { themes: ["rpg"], modes: ["dark"], open: [] }, hasStates: true });
    expect(changes).toEqual([]);
    expect(missing).toEqual([{ name: "모든 상태", side: "main" }]);
  });

  it("없는 테마를 고르면 쓸 수 있는 이름을 알려 주며 멈춘다", async () => {
    await expect(compareSites(browser, sites, { only: { themes: ["rpg", " terminal"] } })).rejects.toThrow('없는 테마: " terminal". 쓸 수 있는 이름: default,');
    await expect(compareSites(browser, sites, { only: { themes: ["rgp"] } })).rejects.toThrow('없는 테마: "rgp"');
  });

  it("고친 것이 없으면 아무것도 나오지 않는다", { timeout: 90000 }, async () => {
    const { changes, unopened, looks } = await compareSites(browser, { before: sites.before, after: sites.before }, { only: { themes: ["rpg"], modes: ["dark"], open: ["modal", "speed-dial"] } });
    expect(looks).toEqual([{ theme: "rpg", mode: "dark" }]);
    expect(changes.map(({ place, name, look }) => `${place} ${name} ${look.theme} ${look.mode}`)).toEqual([]);
    expect(unopened).toEqual([]);
  });
});
