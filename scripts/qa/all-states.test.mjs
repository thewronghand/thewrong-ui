import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createServer } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { findLabelProblems } from "../../site/states/coverage.ts";
import { GROUPS } from "../../site/states/index.ts";
import { openCell, readParts } from "../looks/open-cell.mjs";
import { launchBrowser } from "./browser.mjs";

/** All states에서 볼 수 없는 이름표와 까닭. `* closing`은 그 상태 모두다. */
const EXCEPTIONS = {
  "* closing": "닫히는 동안에만 있다",
  "* gliding": "고른 자리로 미끄러지는 동안에만 있다",
  "* dragging": "끄는 동안에만 있다",
  "* side:": "뜬 것이 놓일 자리에 따라 정해진다",
  "chat-message new": "더한 말이 떠오르는 동안에만 있고, 처음 그린 것에는 붙지 않는다",
  "chip new": "더한 칩이 나타나는 동안에만 있고, 처음 그린 것에는 붙지 않는다",
  "file-input-item new": "더한 파일이 나타나는 동안에만 있고, 처음 그린 것에는 붙지 않는다",
  "app-shell-backdrop": "768px보다 좁은 화면에서만 뜬다",
  "app-shell-navigation": "768px보다 좁은 화면에서만 뜬다",
  "icon-button appearance:link": "글자가 없는 버튼이라 IconButton의 타입이 link를 막는다",
  "picker-grid picked": "창을 연 뒤 날이나 달을 골라야 붙는다. 기본 모양은 같다",
  "picker-grid turn:previous": "이전 달로 넘긴 뒤에만 있다. 넘어오는 방향만 next와 다르다",
};

const root = resolve(import.meta.dirname, "../..");
const recorded = JSON.parse(readFileSync(resolve(root, "tests/fixtures/style-slots.json"), "utf8"));

/** 화면에 나온 이름표를 `window.labels`에 모은다. 잠깐 나왔다 사라지는 것도 놓치지 않게 지켜본다. */
function collectLabels() {
  window.labels = new Set();
  const read = (element) => {
    const name = element.getAttribute("data-ui");
    if (name === null) return;
    window.labels.add(name);
    for (const { name: key, value } of element.attributes) {
      if (!key.startsWith("data-") || key === "data-ui") continue;
      const state = key.slice("data-".length);
      window.labels.add(value === "" || value === "true" ? `${name} ${state}` : `${name} ${state}:${value}`);
    }
  };
  const readAll = (node) => {
    if (!(node instanceof Element)) return;
    read(node);
    node.querySelectorAll("[data-ui]").forEach(read);
  };
  new MutationObserver((records) => {
    for (const { type, target, addedNodes } of records) {
      if (type === "attributes") read(target);
      else addedNodes.forEach(readAll);
    }
  }).observe(document, { subtree: true, childList: true, attributes: true });
}

/**
 * 오늘을 12월 28일로 둔다. 달력을 열고 아래로 한 번 내려가면 다음 달로 넘어가는 날이다(`turn:next`). 돌리는 날의 날짜를 쓰면 달의 마지막 주에만 통과한다.
 * Playwright의 `page.clock`은 타이머까지 바꿔 닫히지 않는 칸이 생기므로 날짜만 옮긴다.
 */
function pinToday() {
  const ahead = new Date(2026, 11, 28, 12).getTime() - Date.now();
  const RealDate = Date;
  window.Date = class extends RealDate {
    constructor(...parts) { if (parts.length > 0) super(...parts); else super(RealDate.now() + ahead); }
    static now() { return RealDate.now() + ahead; }
  };
}

/** 사라질 때까지 두면 닫히는 것. 닫는 버튼이 없다. */
const isTimed = (name) => /^(toast-provider|copyable-text)/.test(name);
/** 눌러서 바뀐 채로 남는 것. 닫을 것이 없다. */
const isKept = (name) => name.startsWith("error-boundary");
/** 일부러 오류를 내 보는 칸이라 React가 그 오류를 콘솔에 적는다. */
const isIntended = (text) => text.includes("Could not read the price.");

/** 이름표와 주소는 브라우저마다 다르지 않으므로 Chromium에서만 돌린다. 그래서 `test:browser:shared`에 없다. */
describe("All states", () => {
  let server;
  let browser;
  beforeAll(async () => {
    // React의 경고는 개발용으로 띄워야 나온다. 설정이 다른 서버는 의존성 캐시를 지우고 새로 만들므로, 함께 도는 다른 테스트의 것과 나눈다.
    server = await createServer({ configFile: resolve(root, "site/vite.config.ts"), cacheDir: resolve(root, "node_modules/.vite-site"), server: { host: "127.0.0.1", port: 0 }, logLevel: "silent" });
    await server.listen();
    browser = await launchBrowser();
  }, 60000);
  afterAll(async () => {
    await browser?.close();
    await server?.close();
  });

  const waitForParts = (page, before, isSame, timeout) =>
    page.waitForFunction(([parts, wanted]) => (window.readParts() === parts) === wanted, [before, isSame], { timeout }).then(() => true, () => false);

  /** ESC로 닫고, 그것을 막은 창이나 포커스가 밖에 있으면 ESC를 받지 않는 안내는 안의 버튼으로 닫는다. */
  async function closeCell(page, name, before) {
    await page.mouse.move(0, 0);
    await page.keyboard.press("Escape");
    await page.evaluate(() => document.activeElement?.blur());
    if (isKept(name) || (await waitForParts(page, before, true, isTimed(name) ? 15000 : 1500))) return [];
    const done = page.getByRole("button", { name: /^(Done|Cancel|Keep|Close guide)$/ }).last();
    if ((await done.count()) > 0) await done.click();
    return (await waitForParts(page, before, true, 5000)) ? [] : [`${name}: 닫히지 않습니다`];
  }

  /** 열 수 있는 칸을 하나씩 열고 닫아, 열리지 않거나 닫히지 않는 칸을 돌려준다. */
  async function openCells(page) {
    const stuck = [];
    for (const cell of await page.locator("[data-opens]").all()) {
      const name = await cell.getAttribute("data-state");
      const before = await page.evaluate(readParts);
      await openCell(cell);
      if (!(await waitForParts(page, before, false, 5000))) stuck.push(`${name}: 열리지 않습니다`);
      // 목록은 짚은 항목에도 이름표가 있다.
      else await page.keyboard.press("ArrowDown");
      stuck.push(...(await closeCell(page, name, before)));
    }
    return stuck;
  }

  it("모든 이름표가 나오고, 여는 칸은 모두 열리고 닫히며, 경고가 없다", { timeout: 600000 }, async () => {
    const seen = new Set();
    const problems = [];
    const stuck = [];
    const visit = async ({ id }) => {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      page.on("console", (message) => ["error", "warning"].includes(message.type()) && !isIntended(message.text()) && problems.push(`${id}: ${message.text()}`));
      page.on("pageerror", (error) => problems.push(`${id}: ${error.message}`));
      await page.addInitScript(pinToday);
      await page.addInitScript(collectLabels);
      await page.addInitScript(`window.readParts = ${readParts}`);
      // 젤리는 창이 뜰 때 방울이 튀는(`splash`) 하나뿐인 테마다.
      await page.goto(`${server.resolvedUrls.local[0]}?theme=jelly#states--${id}`);
      await page.locator("[data-state]").first().waitFor({ timeout: 60000 });
      await page.waitForTimeout(500);
      expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
      stuck.push(...(await openCells(page)));
      for (const label of await page.evaluate(() => [...window.labels])) seen.add(label);
      await page.close();
    };
    await Promise.all(GROUPS.map(visit));
    expect(stuck).toEqual([]);
    expect(problems).toEqual([]);
    expect(findLabelProblems(recorded, seen, EXCEPTIONS).join("\n")).toBe("");
  });

  it("칸의 주소로 들어가면 그 칸을 보여 주고, 탭과 뒤로 가기가 주소를 따른다", { timeout: 60000 }, async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
    const readPlace = () =>
      page.evaluate(() => {
        const shown = document.querySelector("[data-shown]");
        const box = shown?.getBoundingClientRect();
        return {
          hash: location.hash,
          tab: document.querySelector('[role="tab"][aria-selected="true"]').textContent,
          shown: shown?.getAttribute("data-state") ?? null,
          isVisible: box ? box.top >= 0 && box.bottom <= innerHeight : null,
          isOverflowing: document.documentElement.scrollWidth > innerWidth,
        };
      });
    const cell = "toggle-button--pressed--disabled";
    const place = { hash: `#states--${cell}`, tab: "Forms", shown: cell, isVisible: true, isOverflowing: false };
    await page.goto(`${server.resolvedUrls.local[0]}#states--${cell}`);
    await page.locator("[data-shown]").waitFor({ timeout: 60000 });
    await expect.poll(readPlace).toEqual(place);

    await page.locator('[data-state="toggle-button--default"] > a').click();
    await expect.poll(readPlace).toEqual({ ...place, hash: "#states--toggle-button--default", shown: "toggle-button--default" });
    await page.getByRole("tab", { name: "Dates", exact: true }).click();
    await expect.poll(readPlace).toEqual({ hash: "#states--dates", tab: "Dates", shown: null, isVisible: null, isOverflowing: false });
    await page.goBack();
    await page.goBack();
    await expect.poll(readPlace).toEqual(place);
    await page.close();
  });

  it("모든 탭에서 한 줄의 칸은 나란하고 이름표가 겹치지 않으며, 좁은 화면에서도 페이지가 옆으로 밀리지 않는다", { timeout: 90000 }, async () => {
    const readProblems = (bodyNames) => {
      const problems = [];
      for (const row of document.querySelectorAll(".states-row")) {
        const side = row.closest("[data-top-aligned]") ? "top" : "bottom";
        const cells = [...row.querySelectorAll(":scope > [data-state]")];
        const [first] = cells;
        const slug = row.closest("[data-sheet]").dataset.sheet;
        const bodies = [];
        const start = first.firstElementChild.getBoundingClientRect()[side];
        cells.forEach((cell, index) => {
          const name = cell.dataset.state;
          const tags = [...cell.querySelectorAll(":scope > a > span")].map((tag) => tag.getBoundingClientRect());
          if (Math.abs(cell.firstElementChild.getBoundingClientRect()[side] - start) > 1) problems.push(`${name}: 줄에서 어긋납니다`);
          // 라벨이나 목록이 붙어 칸의 높이가 달라져도, 크기가 같은 본체는 같은 높이에 있어야 한다.
          for (const part of [slug, ...bodyNames]) {
            const body = cell.querySelector(`[data-ui="${part}"]`)?.getBoundingClientRect();
            if (!body) continue;
            const same = bodies.find((other) => other.part === part && Math.abs(other.height - body.height) < 1);
            if (same && Math.abs(same.top - body.top) > 1) problems.push(`${name}: ${part}의 높이가 옆 칸과 ${Math.round(body.top - same.top)}px 다릅니다`);
            else bodies.push({ part, top: body.top, height: body.height });
          }
          const next = cells[index + 1]?.getBoundingClientRect().left ?? Infinity;
          if (tags.some(({ right }) => right > next)) problems.push(`${name}: 이름표가 옆 칸과 겹칩니다`);
        });
      }
      scrollTo({ left: 500, top: 0, behavior: "instant" });
      if (scrollX > 0) problems.push(`페이지가 옆으로 ${scrollX}px 밀립니다`);
      return problems;
    };
    /** 사이트는 여는 데만 몇 초씩 걸리므로, 한 화면에서 탭을 옮겨 가며 잰다. */
    const visit = async ([theme, width]) => {
      const page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: "reduce" });
      await page.goto(`${server.resolvedUrls.local[0]}?theme=${theme}#states--${GROUPS[0].id}`);
      const found = [];
      for (const { id, label, sheets } of GROUPS) {
        await page.evaluate((hash) => { location.hash = hash; }, `#states--${id}`);
        await page.getByRole("tab", { name: label, exact: true, selected: true }).waitFor({ timeout: 60000 });
        await expect.poll(() => page.locator("[data-sheet]").count()).toBe(sheets.length);
        // 폭을 재서 그리는 것이 자리를 잡고, 새로 쓰인 글꼴이 올 때까지 기다린다.
        await page.evaluate(async () => {
          for (let frame = 0; frame < 2; frame += 1) await new Promise(requestAnimationFrame);
          await document.fonts.ready;
        });
        const problems = await page.evaluate(readProblems, ["input", "textarea", "date-input", "select-trigger", "search-box-field"]);
        found.push(...problems.map((problem) => `${theme} ${width}px ${id} ${problem}`));
      }
      await page.close();
      return found;
    };
    // 검색 상자처럼 좁은 화면에서 접히는 것이 있어 넓은 화면도 본다.
    expect((await Promise.all([["default", 1440], ["default", 390], ["rpg", 390]].map(visit))).flat()).toEqual([]);
  });

  it("비활성인 피커의 여는 버튼은 눌리지 않는다", { timeout: 60000 }, async () => {
    const page = await browser.newPage();
    await page.goto(`${server.resolvedUrls.local[0]}#states--dates`);
    await page.locator("[data-state]").first().waitFor({ timeout: 60000 });
    const disabled = await page.locator('[data-state$="-picker--disabled"] button').evaluateAll((buttons) => buttons.map((button) => [button.closest("[data-state]").dataset.state, button.disabled]));
    expect(disabled.sort()).toEqual(["date", "date-range", "month", "month-range", "time"].map((name) => [`${name}-picker--disabled`, true]));
    await page.close();
  });

  it("불러오는 표를 머리글 밑으로 스크롤해도 표의 가림막이 머리글을 덮지 않는다", { timeout: 60000 }, async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(`${server.resolvedUrls.local[0]}#states--mini-table`);
    const cell = page.locator('[data-state="mini-table--isFetching"]');
    await cell.waitFor({ timeout: 60000 });
    // 가림막은 누르는 것을 받지 않아 `elementFromPoint`로는 보이지 않는다. 받게 해 놓고 찾는다.
    await page.addStyleTag({ content: '[data-state="mini-table--isFetching"] * { pointer-events: auto !important; }' });
    const isHeaderOnTop = await cell.evaluate((element) => {
      const { top, left, width } = element.getBoundingClientRect();
      scrollBy({ top, behavior: "instant" });
      return document.elementFromPoint(left + width / 2, 28)?.closest("header") !== null;
    });
    expect(isHeaderOnTop).toBe(true);
    await page.close();
  });
});
