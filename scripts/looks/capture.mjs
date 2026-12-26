import { readFileSync } from "node:fs";
import { errors } from "playwright";

import { launchBrowser } from "../qa/browser.mjs";
import { copy, isBlank, readPng } from "./pixels.mjs";

/** 달력의 오늘 표시처럼 날짜에 기대는 모양이 날마다 달라지지 않게 멈춰 두는 시각. */
const NOW = new Date("2026-12-24T10:00:00");
/** 화면을 다 그린 뒤 흘려보내는 시간(ms). 늦게 뜨는 말풍선은 뜨고, 로딩 예제는 아직 로딩 중이다. */
const SETTLE = 1000;
/** CSS 1px을 찍는 픽셀 수. */
export const SCALE = 2;
/** 잘라 낼 때 둘레에 남기는 여백(px). 그림자와 테두리에 걸친 제목이 들어온다. */
const MARGIN = 12;
/** 칸 사이의 거리(px). 한 칸의 그림자가 번져도 옆 칸의 사진에 들어가지 않는다. */
const GAP = 96;
const SHEET_WIDTH = 2400;
/** 브라우저가 한 장으로 찍을 수 있는 높이(그림의 픽셀). */
const MAX_SHEET_HEIGHT = 16384;
/** 여는 것을 찍는 화면의 크기(px). */
const OPEN_VIEWPORT = { width: 800, height: 640 };
export const UNITS = ".board > [data-cell], .wall > *";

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

const LAYOUT = `
  html { scrollbar-gutter: auto !important; }
  header, :has(> .board) > :not(.board, .wall) { display: none !important; }
  .board, .wall { display: flex !important; flex-wrap: wrap; align-items: flex-start; border: 0 !important; }
  .board > section { flex-grow: 0 !important; }
  .wall > * { width: 340px; margin: 0 !important; }
`;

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

async function openHome(browser, base, { theme, mode }, viewport) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: SCALE, reducedMotion: "reduce" });
  await page.clock.install({ time: NOW });
  await page.clock.pauseAt(new Date(NOW.getTime() + 1000));
  await page.goto(`${base}?theme=${theme}&mode=${mode}`);
  // 멈춘 시계로는 React가 화면을 바꾸지 못하므로, 다 그릴 때까지 조금씩 흘려보낸다.
  const deadline = Date.now() + 30000;
  while ((await page.locator(".wall > *").count()) === 0) {
    if (Date.now() > deadline) throw new Error(`소개 화면이 뜨지 않습니다: ${theme} ${mode}`);
    await page.clock.runFor(50);
  }
  const applied = await page.evaluate(() => document.documentElement.dataset.theme ?? "default");
  if (applied !== theme) throw new Error(`테마가 적용되지 않았습니다: ${theme} 대신 ${applied}`);
  await page.addStyleTag({ content: LAYOUT });
  await waitForFonts(page);
  await settle(page);
  return page;
}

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
    const isInside = await cell.evaluate((element) => [...element.querySelectorAll('[aria-expanded="true"][aria-controls]')].some((button) => element.contains(document.getElementById(button.getAttribute("aria-controls")))));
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
  return { page, units };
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

/**
 * 칸을 정한 자리에 놓고 한 장으로 찍는다. `crop()`은 칸마다 잘라 낸 그림을 돌려준다.
 * 종이의 높이가 다르면 바뀌지 않은 칸도 다르게 그려질 수 있으므로 앞뒤에 같은 높이를 준다.
 * `shootAlone()`은 다른 칸을 모두 치우고 같은 자리의 칸 하나만 다시 찍는다. 다 쓰면 `close()`로 닫는다.
 */
export async function shootUnits({ page, units }, { slots, height }) {
  await page.evaluate(
    ([selector, places, sheetHeight]) => {
      document.body.style.height = `${sheetHeight}px`;
      document.querySelectorAll(selector).forEach((element, index) => {
        const { x, y, width } = places[index];
        Object.assign(element.style, { position: "absolute", left: `${x}px`, top: `${y}px`, width: `${width}px` });
      });
    },
    [UNITS, units.map(({ width }, index) => ({ ...slots[index], width })), height],
  );
  await page.clock.runFor(200);
  const image = await shoot(page, { fullPage: true });
  /** 그림에서 칸이 차지하는 네모(px). */
  const readBox = (index) => ({ x: slots[index].x - MARGIN, y: slots[index].y - MARGIN, width: units[index].width + MARGIN * 2, height: units[index].height + MARGIN * 2 });
  return {
    image,
    close: () => page.close(),
    async shootAlone(index) {
      await page.evaluate(
        ([selector, shown]) => document.querySelectorAll(selector).forEach((element, i) => element.style.setProperty("display", i === shown ? "" : "none", "important")),
        [UNITS, index],
      );
      return readPng(await shoot(page, { fullPage: true, clip: readBox(index) }));
    },
    crop() {
      const sheet = readPng(image);
      if (sheet.height >= MAX_SHEET_HEIGHT) throw new Error("칸이 많아 한 장에 다 담기지 않습니다. SHEET_WIDTH를 늘려 주세요.");
      return units.map((_, index) => {
        const { x, y, width, height } = readBox(index);
        return copy(sheet, x * SCALE, y * SCALE, width * SCALE, height * SCALE);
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

/**
 * 칸 하나를 연 채로 모양을 바꿔 가며 찍는다. 모양마다 PNG를 하나씩 `shots`에 담고, 열리지 않으면 `null`이다.
 * 뜬 것이 칸 밖에 있으면 그것만 남긴다. 그래야 여는 버튼만 바뀐 것이 뜬 것까지 바뀐 것으로 보이지 않는다.
 */
export async function captureOpen(browser, base, looks, name) {
  const page = await openHome(browser, base, looks[0], OPEN_VIEWPORT);
  try {
    const cell = page.locator(`.board > [data-cell="${name}"]`);
    await page.addStyleTag({
      content: `.wall, .board > :not([data-cell="${name}"]) { display: none !important; }
        .board > section { position: fixed; left: 280px; top: 200px; }
        [data-cell-hidden] main { opacity: 0; }
        [data-looks-pinned] { inset: 40px auto auto 40px !important; transform: none !important; }
        [data-looks-pinned], [data-looks-pinned] * { pointer-events: none !important; }`,
    });
    await page.clock.runFor(200);
    try {
      await (GESTURES[name] ?? press)(cell);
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
  } finally {
    await page.close();
  }
}
