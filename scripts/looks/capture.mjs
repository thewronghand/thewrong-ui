import { readFileSync } from "node:fs";
import { errors } from "playwright";

import { launchBrowser } from "../qa/browser.mjs";
import { openCell, readParts } from "./open-cell.mjs";
import { copy, isBlank, readPng } from "./pixels.mjs";

/** 달력의 오늘 표시처럼 날짜에 기대는 모양이 날마다 달라지지 않게 멈춰 두는 시각. */
const NOW = new Date("2026-12-24T10:00:00");
/** 화면을 다 그린 뒤 흘려보내는 시간(ms). 늦게 뜨는 말풍선은 뜨고, 로딩 예제는 아직 로딩 중이다. */
const SETTLE = 1000;
/** CSS 1px을 찍는 픽셀 수. */
export const SCALE = 2;
/** All states는 칸이 많아 1배로 찍는다. 2배로 찍으면 비교하는 시간의 대부분을 여기서 쓴다. */
export const STATES_SCALE = 1;
/** 잘라 낼 때 둘레에 남기는 여백(px). 그림자와 테두리에 걸친 제목이 들어온다. */
const MARGIN = 12;
const DEFAULT_LOOK = { theme: "default", mode: "light" };
/** 칸 사이의 거리(px). 한 칸의 그림자가 번져도 옆 칸의 사진에 들어가지 않는다. */
const GAP = 96;
const SHEET_WIDTH = 2400;
/** 브라우저가 한 장으로 찍을 수 있는 높이(그림의 픽셀). */
const MAX_SHEET_HEIGHT = 16384;
/** 여는 것을 찍는 화면의 크기(px). */
const OPEN_VIEWPORT = { width: 800, height: 640 };
export const UNITS = ".board > [data-cell], .wall > *";
const SHEETS = ".states > [data-sheet]";

/** 누르는 대신 다르게 여는 것. */
const GESTURES = {
  tooltip: (cell) => cell.getByRole("button").hover({ timeout: 5000 }),
  "info-tooltip": (cell) => cell.getByRole("button").hover({ timeout: 5000 }),
  "context-menu": (cell) => cell.locator("> div").click({ button: "right", timeout: 5000 }),
};
const press = async (cell) => {
  const popup = cell.locator("[aria-haspopup]");
  await ((await popup.count()) > 0 ? popup : cell.locator("button, input")).first().click({ timeout: 5000 });
};

/** 여는 컴포넌트. 새 오버레이를 더하면 저절로 들어온다. */
const OVERLAYS = JSON.parse(readFileSync(new URL("../../docs/manifest.json", import.meta.url), "utf8"))
  .entries.filter(({ category }) => category === "오버레이")
  .map(({ name }) => name);

/** 전체 목록과 카드만 남기고, 칸을 저마다의 크기로 놓는다. */
const HOME_LAYOUT = `
  html { scrollbar-gutter: auto !important; }
  header, :has(> .board) > :not(.board, .wall) { display: none !important; }
  .board, .wall { display: flex !important; flex-wrap: wrap; align-items: flex-start; border: 0 !important; }
  .board > section { flex-grow: 0 !important; }
  .wall > * { width: 340px; margin: 0 !important; }
`;
/** 모든 상태의 장만 남긴다. 칸이 수백 개라 `:has()`를 쓰면 스타일을 다시 셀 때마다 0.1초씩 걸려 한 장에 20초가 넘는다. 화면의 폭이 달라도 줄이 같은 곳에서 넘어가게 폭을 정해 둔다. */
const STATES_LAYOUT = `
  html { scrollbar-gutter: auto !important; }
  header, main > * > :not(.states-tabs), .states-tabs > * > [role="tablist"] { display: none !important; }
  /* 모양을 바꾸면 색이 서서히 바뀐다. 다 끝난 뒤에 찍어도 물려받은 색은 그때부터 또 바뀌기 시작해 찍을 때마다 조금씩 다르다. */
  *, ::before, ::after { transition: none !important; }
  /* 화면보다 넓은 장도 밀지 않고 다 보이게, 저마다 내용만큼의 폭을 준다. */
  .states > section { border: 0 !important; padding: 0 !important; width: max-content; }
  .states > section > div { overflow: visible !important; }
`;
/** 찍을 것을 치워 두는 자리. 크기가 그대로라 다시 재거나 그리지 않는다. */
const AWAY = "-99999px";

/** 바뀌지 않은 글자가 다르게 찍히지 않게 하는 옵션. */
const CAMERA_ARGS = [
  "--disable-font-subpixel-positioning", // 없으면 같은 글꼴의 높이를 페이지에 따라 다르게 반올림해, 글자가 가끔 1px씩 오르내린다.
  "--disable-lcd-text", // 없으면 놓인 자리에 따라 글자 가장자리에 색이 번지기도 하고 안 번지기도 한다.
];
export const launchCamera = () => launchBrowser({ args: CAMERA_ARGS });

/** 지금 모양에 쓰는 글꼴을 다 받을 때까지 기다린다. 배치를 먼저 시켜야 새로 필요한 글꼴을 받기 시작한다. */
const waitForFonts = (page) =>
  page.evaluate(() => {
    document.body.getBoundingClientRect();
    return document.fonts.ready.then(() => undefined);
  });

/**
 * 멈춘 시계를 나눠서 흘려보낸다. React는 실제 시간으로 그리므로, 한 번에 흘려보내면
 * 뒤늦게 그려진 것이 나타나는 움직임의 첫 모습에 멈춘다.
 */
async function settle(page, time = SETTLE) {
  for (let step = 0; step < 10; step++) await page.clock.runFor(time / 10);
}

/** 소개 사이트의 한 화면을 시계를 멈춘 채 연다. `ready`가 나올 때까지 그린다. */
async function openPage(browser, base, { theme, mode }, viewport, { hash = "", ready, layout, scale = SCALE }) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: scale, reducedMotion: "reduce" });
  // 멈추기 전까지는 시계가 흐른다. 바쁜 기계에서 멈출 시각을 지나치지 않게 넉넉히 앞에서 시작한다.
  await page.clock.install({ time: new Date(NOW.getTime() - 60000) });
  await page.clock.pauseAt(new Date(NOW.getTime() + 1000));
  await page.goto(`${base}?theme=${theme}&mode=${mode}${hash}`);
  // 멈춘 시계로는 React가 화면을 바꾸지 못하므로, 다 그릴 때까지 조금씩 흘려보낸다.
  const deadline = Date.now() + 30000;
  while ((await page.locator(ready).count()) === 0) {
    if (Date.now() > deadline) throw new Error(`소개 화면${hash}이 뜨지 않습니다: ${theme} ${mode}`);
    await page.clock.runFor(50);
  }
  const applied = await page.evaluate(() => document.documentElement.dataset.theme ?? "default");
  if (applied !== theme) throw new Error(`테마가 적용되지 않았습니다: ${theme} 대신 ${applied}`);
  await page.addStyleTag({ content: layout });
  await waitForFonts(page);
  await settle(page);
  return page;
}
const openHome = (browser, base, look, viewport) => openPage(browser, base, look, viewport, { ready: ".wall > *", layout: HOME_LAYOUT });
/** All states의 탭을 기본 모양으로 연다. 무거운 테마로 바로 열면 칸이 수백 개인 탭은 1분이 넘게 걸리므로, 모양은 연 뒤에 `setLook`으로 바꾼다. */
const openStates = (browser, base, viewport, tab) => openPage(browser, base, DEFAULT_LOOK, viewport, { hash: `#states--${tab}`, ready: "[data-sheet]", layout: STATES_LAYOUT, scale: STATES_SCALE });

/** 연 것을 닫지 않고 모양만 바꾼다. 사이트의 `LookProvider`가 하는 일과 같다. */
async function setLook(page, { theme, mode }) {
  await page.evaluate(([name, isDark]) => {
    const root = document.documentElement;
    if (name === "default") root.removeAttribute("data-theme");
    else root.dataset.theme = name;
    root.classList.toggle("dark", isDark);
    root.style.colorScheme = isDark ? "dark" : "light";
  }, [theme, mode === "dark"]);
  await waitForFonts(page);
  // 토스트가 사라지지 않을 만큼만 흘려보낸다.
  await page.clock.runFor(50);
}

/**
 * 모든 상태의 장을 찍는다. 넓어서 압축에 가장 오래 걸리므로, 크기 대신 빠르기를 고르는 크로미움의 옵션을 쓴다.
 * Playwright는 이 옵션을 넘기지 못한다. 움직이는 것은 Playwright처럼 끝까지 보내고, 끝없이 도는 것은 처음으로 되돌린다.
 */
async function shootSheet(page, height) {
  await page.evaluate(() => {
    for (const animation of document.getAnimations()) {
      if (animation.effect?.getComputedTiming().endTime === Infinity) animation.cancel();
      else animation.finish();
    }
  });
  const session = await page.context().newCDPSession(page);
  const { data } = await session.send("Page.captureScreenshot", { format: "png", optimizeForSpeed: true, clip: { x: 0, y: 0, width: SHEET_WIDTH, height, scale: 1 } });
  await session.detach();
  return Buffer.from(data, "base64");
}

const shoot = (page, options) => page.screenshot({ animations: "disabled", caret: "hide", ...options });

/**
 * 여는 버튼에 붙어 뜬 것을 늘 같은 자리로 옮긴다. 자리가 밀리면 바뀌지 않은 메뉴도 그림자와 아이콘의 픽셀이 달라진다.
 * 옮긴 자리가 마우스 밑이어도 마우스를 올린 모양이 되지 않게 한다. 화면에 붙는 토스트나 모달은 여기 들지 않는다.
 */
const pinPopup = (page) =>
  page.evaluate(() => {
    const popup = [...document.querySelectorAll("[data-floating-ui-portal] *")].find((element) => {
      const { width, height } = element.getBoundingClientRect();
      return getComputedStyle(element).position !== "static" && width > 1 && height > 1; // 포커스를 받으려고 둔 1px짜리는 건너뛴다.
    });
    popup?.setAttribute("data-looks-pinned", "");
  });

/** 옮긴 것이 화면 밖으로 나가면 잘린 곳이 바뀌어도 모르므로 멈춘다. */
async function assertPopupFits(page, name) {
  const isCut = await page.evaluate(() => {
    const box = document.querySelector("[data-looks-pinned]")?.getBoundingClientRect();
    return box !== undefined && (box.right > innerWidth || box.bottom > innerHeight);
  });
  if (isCut) throw new Error(`${name}: 뜬 것이 화면보다 커서 다 찍히지 않습니다. OPEN_VIEWPORT를 늘려 주세요.`);
}

/** 뜬 것이 다 나타날 때까지 기다린다. 늦게 그려질 수 있어 시계를 흘려보내며 실제 시간도 준다. */
async function waitForOpen(page, cell) {
  const deadline = Date.now() + 5000;
  let [isOpen, last] = [false, undefined];
  while (Date.now() < deadline) {
    await settle(page, 500);
    // 스피드 다이얼처럼 칸 안에서 열리면 칸째로 찍고, 아니면 뜬 것만 남긴다.
    const isInside = await cell.evaluate((element) => element.hasAttribute("data-opens-inside") || [...element.querySelectorAll('[aria-expanded="true"][aria-controls]')].some((button) => element.contains(document.getElementById(button.getAttribute("aria-controls")))));
    await page.evaluate((isHidden) => document.documentElement.toggleAttribute("data-cell-hidden", isHidden), !isInside);
    const shot = await shoot(page);
    isOpen = isInside || !isBlank(readPng(shot));
    if (isOpen && last?.equals(shot)) break;
    last = shot;
  }
  return isOpen;
}

/** 사이트에서 고를 수 있는 테마. */
export async function readThemes(browser, base) {
  const page = await openHome(browser, base, { theme: "default", mode: "light" }, { width: 1280, height: 720 });
  const themes = await page.locator('header [aria-label="Theme"] input').evaluateAll((inputs) => inputs.map((input) => input.value));
  await page.close();
  if (themes.length === 0) throw new Error("소개 화면에서 테마 목록을 찾지 못했습니다.");
  return themes;
}

/** 전체 목록의 칸과 카드의 이름, 크기를 읽는다. 옆 칸이 늘리지 않은 저마다의 크기다. */
export async function openUnits(browser, base, look) {
  const page = await openHome(browser, base, look, { width: SHEET_WIDTH, height: 900 });
  const units = await page.evaluate((selector) => {
    const readTexts = (element) => {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      const texts = [];
      while (walker.nextNode()) texts.push(walker.currentNode.data.trim());
      return texts.filter(Boolean);
    };
    const used = new Set();
    const nameCard = (element) => {
      let text = "글자 없는 카드";
      for (const [index, part] of readTexts(element).entries()) {
        if (index > 0 && text.length + part.length > 40) break;
        text = index > 0 ? `${text} · ${part}` : part;
      }
      let name = text;
      for (let n = 2; used.has(name); n++) name = `${text} (${n})`;
      used.add(name);
      return name;
    };
    return [...document.querySelectorAll(selector)].map((element) => {
      const { width, height } = element.getBoundingClientRect();
      const name = element.dataset.cell;
      return { place: name ? "전체 목록" : "카드", name: name ?? nameCard(element), width: Math.ceil(width), height: Math.ceil(height) };
    });
  }, UNITS);
  return { page, units, selector: UNITS, scale: SCALE };
}

/** All states의 탭. 이 페이지가 없던 때의 사이트면 `null`이다. */
export async function readStateTabs(browser, base) {
  const ready = "[data-state-tabs], main :is(p, .wall)";
  const page = await openPage(browser, base, { theme: "default", mode: "light" }, { width: 1280, height: 720 }, { hash: "#states", ready, layout: STATES_LAYOUT });
  const tabs = await page.evaluate(() => document.querySelector("[data-state-tabs]")?.dataset.stateTabs ?? null);
  await page.close();
  return tabs?.split(" ") ?? null;
}

/**
 * All states의 탭 하나를 연다. 모양은 `readSheets`가 바꾼다.
 * 찍을 때마다 화면을 늘리면 모두 다시 그리므로 처음부터 한 장의 높이로 연다.
 */
export const openStateTab = (browser, base, tab) => openStates(browser, base, { width: SHEET_WIDTH, height: MAX_SHEET_HEIGHT }, tab);

/** 연 탭을 그 모양으로 바꾸고 컴포넌트마다 한 장의 크기를 읽는다. */
export async function readSheets(page, look) {
  await page.evaluate((selector) => {
    document.body.style.height = "";
    for (const sheet of document.querySelectorAll(selector)) sheet.removeAttribute("style");
  }, SHEETS);
  await setLook(page, look);
  await settle(page);
  const units = await page.locator(SHEETS).evaluateAll((sheets) =>
    sheets.map((sheet) => {
      const { width, height } = sheet.getBoundingClientRect();
      return { place: "모든 상태", name: sheet.getAttribute("aria-label"), width: Math.ceil(width), height: Math.ceil(height) };
    }),
  );
  return { page, units, selector: SHEETS, scale: STATES_SCALE };
}

/** 크기가 정해진 칸을 왼쪽 위부터 채운 자리(`slots`)와, 모두 담는 종이의 높이(`height`). */
export function pack(sizes) {
  let [x, y, row] = [MARGIN, MARGIN, 0];
  const slots = sizes.map(({ width, height }) => {
    if (x + width + MARGIN > SHEET_WIDTH) [x, y, row] = [MARGIN, y + row + GAP, 0];
    const slot = { x, y };
    x += width + GAP;
    row = Math.max(row, height);
    return slot;
  });
  return { slots, height: y + row + MARGIN };
}

/** 한 장에 담을 수 있는 만큼씩 나눈다. `pack`을 묶음마다 부르면 된다. */
export function splitSheets(sizes) {
  const groups = [[]];
  sizes.forEach((_, index) => {
    const group = [...groups.at(-1), index];
    if (groups.at(-1).length > 0 && pack(group.map((member) => sizes[member])).height * STATES_SCALE >= MAX_SHEET_HEIGHT) groups.push([index]);
    else groups[groups.length - 1] = group;
  });
  return groups;
}

/**
 * 칸을 정한 자리에 놓고 한 장으로 찍는다. 자리가 없는(`undefined`) 칸은 치워 두고 찍지 않는다. `crop()`은 칸마다 잘라 낸 그림을 돌려준다.
 * 종이의 높이가 다르면 바뀌지 않은 칸도 다르게 그려질 수 있으므로 앞뒤에 같은 높이를 준다.
 * `shootAlone()`은 다른 칸을 모두 치우고 칸 하나만 맨 위에 놓아 다시 찍는다. 종이를 그 칸만큼 줄여야 한다. 큰 종이째로 찍으면 한 번에 1초 가까이 걸린다.
 */
export async function shootUnits({ page, units, selector, scale }, { slots, height }) {
  await page.evaluate(
    ([found, places, sheetHeight]) => {
      document.body.style.height = `${sheetHeight}px`;
      document.querySelectorAll(found).forEach((element, index) => {
        const { left, top, width } = places[index];
        Object.assign(element.style, { position: "absolute", left, top: `${top}px`, width: `${width}px` });
      });
    },
    [selector, units.map(({ width }, index) => ({ left: slots[index] ? `${slots[index].x}px` : AWAY, top: slots[index]?.y ?? 0, width })), height],
  );
  await page.clock.runFor(200);
  const image = selector === SHEETS ? await shootSheet(page, height) : await shoot(page, { fullPage: true });
  /** 그림에서 칸이 차지하는 네모(px). */
  const readBox = (index) => ({ x: slots[index].x - MARGIN, y: slots[index].y - MARGIN, width: units[index].width + MARGIN * 2, height: units[index].height + MARGIN * 2 });
  return {
    image,
    async shootAlone(index, paperHeight) {
      const { width, height: unitHeight } = units[index];
      await page.evaluate(
        ([found, shown, start, away, bodyHeight]) => {
          document.body.style.height = `${bodyHeight}px`;
          document.querySelectorAll(found).forEach((element, i) => Object.assign(element.style, i === shown ? { left: start, top: start } : { left: away, top: "0px" }));
        },
        [selector, index, `${MARGIN}px`, AWAY, paperHeight + MARGIN * 2],
      );
      return readPng(await shoot(page, { fullPage: true, clip: { x: 0, y: 0, width: width + MARGIN * 2, height: unitHeight + MARGIN * 2 } }));
    },
    crop() {
      const sheet = readPng(image);
      if (sheet.height >= MAX_SHEET_HEIGHT) throw new Error("칸이 많아 한 장에 다 담기지 않습니다. SHEET_WIDTH를 늘려 주세요.");
      return units.map((_, index) => {
        if (!slots[index]) return undefined;
        const { x, y, width, height } = readBox(index);
        return copy(sheet, x * scale, y * scale, width * scale, height * scale);
      });
    },
  };
}

/** 열 수 있는 칸의 이름. 오버레이 묶음과, 누르면 무언가 뜬다고 알리는(`aria-haspopup`) 칸이다. */
export async function readOpenable(browser, base) {
  const page = await openHome(browser, base, { theme: "default", mode: "light" }, OPEN_VIEWPORT);
  const names = await page.evaluate(
    (overlays) =>
      [...document.querySelectorAll(".board > [data-cell]")]
        .filter((cell) => overlays.includes(cell.dataset.cell) || cell.querySelector("[aria-haspopup]:not([inert] *)"))
        .map((cell) => cell.dataset.cell),
    OVERLAYS,
  );
  await page.close();
  return names;
}

/** 그 탭에서 열 수 있는 칸의 이름. */
export async function readOpenableStates(browser, base, tab) {
  const page = await openStates(browser, base, OPEN_VIEWPORT, tab);
  const names = await page.locator("[data-opens]").evaluateAll((cells) => cells.map((cell) => cell.dataset.state));
  await page.close();
  return names;
}

/** 전체 목록에서 칸 하나를 찾아 여는 법. */
const FROM_HOME = {
  open: openHome,
  selectCell: (name) => `.board > [data-cell="${name}"]`,
  isolate: (cell) => `.wall, .board > :not(${cell}) { display: none !important; } .board > section { position: fixed; left: 280px; top: 200px; }`,
  press: (cell, name) => (GESTURES[name] ?? press)(cell),
};
/** All states의 탭에서 칸 하나를 찾아 여는 법. 여는 버튼이 칸마다 달라 칸에 적힌 대로 누른다. */
const fromStates = (tab) => ({
  open: (browser, base, _look, viewport) => openStates(browser, base, viewport, tab),
  selectCell: (name) => `[data-state="${name}"]`,
  isolate: (cell) => `.states > section:not([data-looks-kept]), .states-row:not([data-looks-kept]), .states-row > :not([data-looks-kept]), .states > section > a, ${cell} > a { display: none !important; } ${cell} { position: fixed; left: 200px; top: 200px; }`,
  press: (cell) => openCell(cell),
});

const OPEN_LAYOUT = `
  /* 나타나는 움직임을 도중에 끝내면, 다 끝난 뒤에도 투명도가 끝나기 전 그대로 찍히는 일이 있다. */
  *, ::before, ::after { animation-duration: 0s !important; animation-delay: 0s !important; }
  [data-cell-hidden] main { opacity: 0; }
  [data-looks-pinned] { inset: 40px auto auto 40px !important; transform: none !important; }
  [data-looks-pinned], [data-looks-pinned] * { pointer-events: none !important; }
`;

/** 열린 페이지에서 칸 하나만 남기고 연 채로 모양을 바꿔 가며 찍는다. */
async function shootOpened(page, source, looks, name) {
  const cell = page.locator(source.selectCell(name));
  await page.clock.runFor(200);
  try {
    await source.press(cell, name);
  } catch (error) {
    if (error instanceof errors.TimeoutError) return null; // 누를 것이 없거나 가려져 있다.
    throw error;
  }
  if (!(await waitForOpen(page, cell))) return null;
  await pinPopup(page);
  // 모달처럼 화면을 덮는 것은 놓인 자리도 모양이다.
  const isCovering = await page.evaluate(() => {
    const corner = document.elementFromPoint(1, 1);
    return corner !== null && corner !== document.documentElement && corner !== document.body && corner.closest("main") === null;
  });
  const shots = [];
  for (const look of looks) {
    await setLook(page, look);
    await assertPopupFits(page, name);
    shots.push(await shoot(page));
  }
  return { isCovering, shots };
}

/**
 * 칸 하나만 남긴다. 앞서 남긴 칸이 있으면 이 칸으로 바꾼다.
 * 모두 보이게 되돌렸다가 다시 감추지 않는다. 칸이 수백 개인 탭에서는 다시 나타난 것이 저마다 폭을 재느라 수십 초 동안 멎는다.
 */
async function isolateCell(page, source, name) {
  const selector = source.selectCell(name);
  await page.locator(selector).evaluate((element, css) => {
    document.documentElement.removeAttribute("data-cell-hidden");
    for (const marker of ["data-looks-kept", "data-looks-pinned"]) for (const node of document.querySelectorAll(`[${marker}]`)) node.removeAttribute(marker);
    for (let node = element; node !== document.body; node = node.parentElement) node.setAttribute("data-looks-kept", "");
    const style = document.querySelector("style[data-looks-isolated]") ?? document.createElement("style");
    style.setAttribute("data-looks-isolated", "");
    style.textContent = css;
    document.head.append(style);
  }, source.isolate(selector) + OPEN_LAYOUT);
}

/**
 * 칸 하나를 연 채로 모양을 바꿔 가며 찍는다. `tab`을 주면 전체 목록이 아니라 All states의 그 탭에서 찾는다.
 * 모양마다 PNG를 하나씩 `shots`에 담고, 열리지 않으면 `null`이다.
 * 뜬 것이 칸 밖에 있으면 그것만 남긴다. 그래야 여는 버튼만 바뀐 것이 뜬 것까지 바뀐 것으로 보이지 않는다.
 */
export async function captureOpen(browser, base, looks, name, tab) {
  const source = tab === undefined ? FROM_HOME : fromStates(tab);
  const page = await source.open(browser, base, looks[0], OPEN_VIEWPORT);
  try {
    await isolateCell(page, source, name);
    return await shootOpened(page, source, looks, name);
  } finally {
    await page.close();
  }
}

/** 연 것을 닫고 처음으로 돌아왔는지 본다. 토스트는 시간이 지나면 닫힌다. */
async function closeOpened(page, before) {
  await page.mouse.move(0, 0);
  await page.keyboard.press("Escape");
  await page.evaluate(() => document.activeElement?.blur());
  for (let second = 0; second < 6; second++) {
    await settle(page);
    if ((await page.evaluate(readParts)) === before) return true;
  }
  return false;
}

/**
 * All states의 탭 하나를 열어 두고 칸을 차례로 찍는다. 탭을 여는 데 오래 걸려 `captureOpen`을 칸마다 부르면 몇 배가 걸린다.
 * 앞의 칸이 처음으로 돌아오지 않았으면 다음 칸은 새로 연 탭에서 찍는다.
 */
export function openStateCells(browser, base, looks, tab) {
  const source = fromStates(tab);
  let page;
  const close = async () => {
    await page?.close();
    page = undefined;
  };
  return {
    close,
    async capture(name) {
      page ??= await source.open(browser, base, looks[0], OPEN_VIEWPORT);
      await isolateCell(page, source, name);
      await settle(page, 200);
      const before = await page.evaluate(readParts);
      const result = await shootOpened(page, source, looks, name);
      await setLook(page, DEFAULT_LOOK);
      if (result === null || !(await closeOpened(page, before))) await close();
      return result;
    },
  };
}
