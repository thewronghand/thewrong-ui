import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { chromium } from "playwright";
import { createServer } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

let server;
let browser;
let base;

function executablePath() {
  if (existsSync(chromium.executablePath())) return chromium.executablePath();
  // macOS에서는 Chromium 본체 없이 설치된 Playwright headless shell도 사용한다.
  // 둘 다 없으면 기본 경로로 실행해 README의 Chromium 설치 안내에 맞게 오류를 노출한다.
  const cache = join(homedir(), "Library/Caches/ms-playwright");
  const dirs = existsSync(cache) ? readdirSync(cache)
    .filter((name) => name.startsWith("chromium_headless_shell-"))
    .sort((a, b) => Number(b.split("-")[1]) - Number(a.split("-")[1])) : [];
  for (const dir of dirs) {
    for (const arch of ["mac-arm64", "mac-x64"]) {
      const candidate = join(cache, dir, `chrome-headless-shell-${arch}`, "chrome-headless-shell");
      if (existsSync(candidate)) return candidate;
    }
  }
  return undefined;
}

beforeAll(async () => {
  server = await createServer({
    configFile: false,
    plugins: [react(), tailwindcss()],
    resolve: { alias: { "@": resolve(process.cwd(), "src") }, dedupe: ["react", "react-dom"] },
    server: { host: "127.0.0.1", port: 0 },
    logLevel: "silent",
  });
  await server.listen();
  base = server.resolvedUrls.local[0];
  browser = await chromium.launch({ executablePath: executablePath() });
}, 30000);

afterAll(async () => {
  await browser?.close();
  await server?.close();
});

async function open() {
  const page = await browser.newPage();
  await page.goto(`${base}tests/fixtures/consumer-interaction.html`);
  await page.getByRole("tablist", { name: "유지 탭" }).waitFor();
  return page;
}

describe("실제 컴포넌트 상태 전이", () => {
  it("테이블 체크박스와 현재 단계의 포커스 띠는 실제 배경과 색이 맞는다", async () => {
    const page = await open();
    try {
      await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important }" });
      await page.keyboard.press("Shift");
      const section = page.getByRole("region", { name: "포커스 띠" });
      const table = section.getByRole("table").last();
      for (const mode of ["light", "dark"]) {
        await page.evaluate((dark) => document.documentElement.classList.toggle("dark", dark), mode === "dark");
        for (const selector of ["thead input[type=checkbox]", "tbody tr:nth-child(1) input[type=checkbox]", "tbody tr:nth-child(2) input[type=checkbox]"]) {
          const input = table.locator(selector);
          for (const hover of [false, true]) {
            await page.mouse.move(0, 0);
            await input.focus();
            if (hover) await input.locator("..").hover();
            const colors = await input.evaluate((element) => {
              const marker = getComputedStyle(element.nextElementSibling);
              const row = getComputedStyle(element.closest("th, tr"));
              const canvas = document.createElement("canvas");
              const context = canvas.getContext("2d");
              const normalize = (color) => { context.fillStyle = color; return context.fillStyle; };
              return [normalize(marker.getPropertyValue("--tw-ring-offset-color")), normalize(row.backgroundColor), marker.boxShadow, element.matches(":focus-visible")];
            });
            expect(colors[0]).toBe(colors[1]);
            expect(colors[2]).toContain("4px");
            expect(colors[3]).toBe(true);
          }
        }
        for (const name of [/첫 단계/, /다음 단계/]) {
          const step = section.getByRole("button", { name });
          await step.focus();
          const ring = await step.evaluate((element) => {
            const marker = getComputedStyle(element.firstElementChild);
            return [marker.getPropertyValue("--tw-ring-color").trim(), marker.getPropertyValue("--color-focus-primary").trim(), marker.boxShadow];
          });
          expect(ring[0]).toBe(ring[1]);
          expect(ring[2]).toContain("4px");
        }
        await section.getByLabel("포커스 코드").focus();
        const slot = section.locator("[data-code-slot][data-active]");
        const codeRing = await slot.evaluate((element) => {
          const style = getComputedStyle(element);
          return [style.getPropertyValue("--tw-ring-offset-color").trim(), style.getPropertyValue("--color-bg-surface").trim(), style.boxShadow];
        });
        expect(codeRing[0]).toBe(codeRing[1]);
        expect(codeRing[2]).toContain("4px");
        for (const target of [section.getByLabel(/페이지 번호 입력/), section.getByRole("button", { name: "키보드로 페이지 이동 활성화" })]) {
          await target.focus();
          const outline = await target.evaluate((element) => {
            const style = getComputedStyle(element);
            const canvas = document.createElement("canvas");
            const context = canvas.getContext("2d");
            context.fillStyle = style.getPropertyValue("--color-focus-primary").trim();
            const expected = context.fillStyle;
            context.fillStyle = style.outlineColor;
            return [context.fillStyle, expected, style.outlineWidth, style.outlineOffset];
          });
          expect(outline[0]).toBe(outline[1]);
          expect(outline[2]).toBe("2px");
          expect(outline[3]).toBe("2px");
        }
        const widthInput = section.getByRole("textbox", { name: "name 컬럼 너비 (px)" });
        await widthInput.focus();
        const widthRing = await widthInput.evaluate((element) => {
          const style = getComputedStyle(element);
          const box = element.getBoundingClientRect();
          let clipped = false;
          for (let parent = element.parentElement; parent && parent !== document.documentElement; parent = parent.parentElement) {
            const ancestor = getComputedStyle(parent);
            if (ancestor.overflowX === "visible" && ancestor.overflowY === "visible" && !ancestor.contain.includes("paint")) continue;
            const area = parent.getBoundingClientRect();
            const left = area.left + parent.clientLeft;
            const top = area.top + parent.clientTop;
            if (box.left - 4 < left - 0.5 || box.right + 4 > left + parent.clientWidth + 0.5 || box.top - 4 < top - 0.5 || box.bottom + 4 > top + parent.clientHeight + 0.5) clipped = true;
          }
          return [style.getPropertyValue("--tw-ring-offset-color").trim(), style.getPropertyValue("--color-bg-surface").trim(), style.boxShadow, clipped];
        });
        expect(widthRing[0]).toBe(widthRing[1]);
        expect(widthRing[2]).toContain("4px");
        expect(widthRing[3]).toBe(false);
      }
    } finally { await page.close(); }
  });

  it("primary 채움 버튼의 포커스 띠는 배경색에 맞게 바꿀 수 있다", async () => {
    const page = await open();
    try {
      await page.evaluate(() => document.documentElement.classList.add("dark"));
      const section = page.getByRole("region", { name: "포커스 띠" });
      for (const [name, token] of [["기본 띠", "--color-bg-surface"], ["페이지색 띠", "--color-bg-page"]]) {
        const button = section.getByRole("button", { name });
        await page.keyboard.press("Shift");
        await button.focus();
        const colors = await button.evaluate((element, background) => {
          const style = getComputedStyle(element);
          return [style.getPropertyValue("--tw-ring-offset-color").trim(), style.getPropertyValue(background).trim()];
        }, token);
        expect(colors[0]).toBe(colors[1]);
      }
    } finally { await page.close(); }
  });

  it("스타일 계층에서 폭 유틸이 슬라이더와 선택 컨테이너에 적용된다", async () => {
    const page = await open();
    try {
      const width = (selector) => page.locator(selector).evaluate((element) => element.getBoundingClientRect().width);
      expect(await width('[aria-label="슬라이더"]')).toBe(128);
      for (const id of ["single-width", "multi-width"]) {
        expect(await width(`#${id}`)).toBe(160);
        expect(await width(`#${id} button`)).toBe(160);
      }
      expect(await width("#input-width")).toBe(160);
      expect(await page.locator("#input-width").getAttribute("class")).toBe("w-40 marker");
      expect(await page.locator("#input-default").getAttribute("class")).toBe("w-full marker");
    } finally { await page.close(); }
  });
  it("유지 탭은 입력을 보존하고 기본 탭은 전환 시 입력을 초기화한다", async () => {
    const page = await open();
    try {
      for (const [name, expected] of [["유지", "입력값"], ["기본", ""]]) {
        const section = page.getByRole("region", { name, exact: true });
        await section.getByLabel("첫 입력").fill("입력값");
        await section.getByRole("tab", { name: "둘째 탭" }).click();
        await section.getByRole("tab", { name: "첫 탭" }).click();
        expect(await section.getByLabel("첫 입력").inputValue()).toBe(expected);
      }
    } finally { await page.close(); }
  });

  it("제어 정렬은 부모 적용 전에는 변경되지 않고 재마운트 및 서버 정렬에도 일치한다", async () => {
    const page = await open();
    try {
      const section = page.getByRole("region", { name: "제어 정렬" });
      const header = section.getByRole("columnheader", { name: /날짜/ });
      const names = () => section.locator("tbody tr td:first-child").allTextContents();
      expect(await header.getAttribute("aria-sort")).toBe("ascending");
      expect(await names()).toEqual(["이름", "늦음", "없음"]);
      await header.getByRole("button").click();
      expect(await section.locator("output").textContent()).toBe("desc");
      expect(await header.getAttribute("aria-sort")).toBe("ascending");
      expect(await names()).toEqual(["이름", "늦음", "없음"]);
      await section.getByRole("button", { name: "적용" }).click();
      expect(await header.getAttribute("aria-sort")).toBe("descending");
      expect(await names()).toEqual(["늦음", "이름", "없음"]);
      await section.getByRole("button", { name: "다시 마운트" }).click();
      expect(await header.getAttribute("aria-sort")).toBe("descending");
      expect(await names()).toEqual(["늦음", "이름", "없음"]);
      const serverSection = page.getByRole("region", { name: "서버 정렬" });
      expect(await serverSection.getByRole("columnheader", { name: /날짜/ }).getAttribute("aria-sort")).toBe("descending");
      expect(await serverSection.locator("tbody tr td:first-child").allTextContents()).toEqual(["늦음", "없음", "이름"]);
    } finally { await page.close(); }
  });
});

describe("Select 항목 액션", () => {
  const AXE = resolve(process.cwd(), "node_modules/axe-core/axe.min.js");
  const parts = (page, kind) => {
    const root = page.getByTestId(kind === "search" ? "action-search" : "action-plain");
    return {
      trigger: root.getByRole("combobox", { name: kind === "search" ? "검색 액션 선택" : "액션 선택", exact: true }),
      value: root.getByTestId("value"),
      log: root.getByTestId("log"),
      listbox: page.getByRole("listbox"),
      actionOf: (name) => page.getByRole("option", { name, exact: true }).locator("[data-select-option-action]"),
    };
  };
  const activeLabel = (page, kind) => page.evaluate((searchable) => {
    const trigger = document.querySelector(`[data-testid="${searchable ? "action-search" : "action-plain"}"] [role=combobox][aria-label$="액션 선택"]`);
    const id = searchable ? trigger.getAttribute("aria-activedescendant") : document.activeElement?.id;
    return document.getElementById(id ?? "")?.querySelector(".truncate")?.textContent ?? null;
  }, kind === "search");

  it("액션 버튼 클릭은 onAction만 부르고 선택·닫힘·포커스 이동을 일으키지 않는다", async () => {
    const page = await open();
    try {
      const s = parts(page, "plain");
      await s.trigger.click();
      await s.listbox.waitFor();
      // 행 위 마우스 이동은 기존 hover 활성화로 옵션에 포커스를 옮기므로, 버튼 위에 올린 뒤의 포커스를 기준으로 삼는다.
      await s.actionOf("선택 가능 항목").hover();
      const focusedBefore = await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 80));
      await s.actionOf("선택 가능 항목").click();
      expect(await s.log.textContent()).toBe("갱신");
      expect(await s.value.textContent()).toBe("없음");
      expect(await s.listbox.isVisible()).toBe(true);
      expect(await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 80))).toBe(focusedBefore);
      // 비활성 옵션의 액션도 동작하고, 진행 표시가 같은 행에 나타난다.
      await s.actionOf("미설치 항목").click();
      expect(await s.log.textContent()).toBe("갱신,설치");
      expect(await s.listbox.isVisible()).toBe(true);
      expect(await page.getByRole("option", { name: /미설치 항목/ }).textContent()).toContain("37%");
      // 액션만 비활성이면 아무 일도 없다(선택도 일어나지 않는다).
      await s.actionOf("막힌 액션 항목").click();
      expect(await s.log.textContent()).toBe("갱신,설치");
      expect(await s.value.textContent()).toBe("없음");
      expect(await s.listbox.isVisible()).toBe(true);
      // 행 클릭 선택은 그대로다.
      await page.getByRole("option", { name: "선택 가능 항목", exact: true }).click();
      expect(await s.value.textContent()).toBe("c");
      expect(await s.listbox.count()).toBe(0);
    } finally { await page.close(); }
  });

  it("비검색형 키보드: 액션 있는 비활성 옵션에 닿고 Shift+Enter로 실행, Enter 선택은 유지된다", async () => {
    const page = await open();
    try {
      await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important }" });
      const s = parts(page, "plain");
      await s.trigger.focus();
      await page.keyboard.press("ArrowDown");
      await s.listbox.waitFor();
      const seen = [await activeLabel(page, "plain")];
      for (let i = 0; i < 5; i += 1) {
        await page.keyboard.press("ArrowDown");
        seen.push(await activeLabel(page, "plain"));
      }
      // 막힌 항목(d)과 액션까지 막힌 항목(g)은 건너뛰고, 실행 가능한 액션이 있는 미설치 항목(b)은 탐색에 포함된다.
      expect(seen).toEqual(["기본 항목", "미설치 항목", "선택 가능 항목", "잔고 항목", "막힌 액션 항목", "기본 항목"]);
      await page.keyboard.press("ArrowDown");
      expect(await activeLabel(page, "plain")).toBe("미설치 항목");
      // 비활성+액션 옵션도 활성 배경과 단축키 힌트가 보인다(힌트는 활성 행에만).
      const installing = page.getByRole("option", { name: "미설치 항목", exact: true });
      expect(await installing.evaluate((element) => getComputedStyle(element).backgroundColor)).not.toBe("rgba(0, 0, 0, 0)");
      expect(await installing.locator("[data-select-option-action-hint]").textContent()).toBe("⇧↵");
      expect(await page.locator("[data-select-option-action-hint]").count()).toBe(1);
      await page.keyboard.press("Enter");
      expect(await s.value.textContent()).toBe("없음");
      expect(await s.listbox.isVisible()).toBe(true);
      await page.keyboard.press("Shift+Enter");
      expect(await s.log.textContent()).toBe("설치");
      expect(await s.listbox.isVisible()).toBe(true);
      await page.keyboard.press("ArrowDown");
      expect(await activeLabel(page, "plain")).toBe("선택 가능 항목");
      await page.keyboard.press("Shift+Enter");
      expect(await s.log.textContent()).toBe("설치,갱신");
      expect(await s.value.textContent()).toBe("없음");
      await page.keyboard.press("Enter");
      expect(await s.value.textContent()).toBe("c");
      expect(await s.listbox.count()).toBe(0);
      // 액션이 비활성인 옵션이 활성일 때는 힌트가 없다.
      await s.trigger.focus();
      await page.keyboard.press("ArrowDown");
      await s.listbox.waitFor();
      while (await activeLabel(page, "plain") !== "막힌 액션 항목") await page.keyboard.press("ArrowDown");
      expect(await page.locator("[data-select-option-action-hint]").count()).toBe(0);
    } finally { await page.close(); }
  });

  it("검색형 키보드: 입력 포커스를 유지한 채 Shift+Enter로 실행하고 Enter로 선택한다", async () => {
    const page = await open();
    try {
      const s = parts(page, "search");
      await s.trigger.click();
      await s.listbox.waitFor();
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowDown");
      expect(await activeLabel(page, "search")).toBe("미설치 항목");
      await page.keyboard.press("Shift+Enter");
      expect(await s.log.textContent()).toBe("설치");
      expect(await s.listbox.isVisible()).toBe(true);
      expect(await s.trigger.evaluate((element) => element === document.activeElement)).toBe(true);
      await page.keyboard.press("ArrowDown");
      expect(await activeLabel(page, "search")).toBe("선택 가능 항목");
      await page.keyboard.press("Shift+Enter");
      expect(await s.log.textContent()).toBe("설치,갱신");
      expect(await s.value.textContent()).toBe("없음");
      await page.keyboard.press("Enter");
      expect(await s.value.textContent()).toBe("c");
      expect(await s.listbox.count()).toBe(0);
      // 검색형 액션 버튼 클릭도 입력 포커스를 뺏지 않는다.
      await s.trigger.click();
      await s.listbox.waitFor();
      await s.actionOf("선택 가능 항목").click();
      expect(await s.log.textContent()).toBe("설치,갱신,갱신");
      expect(await s.listbox.isVisible()).toBe(true);
      expect(await s.trigger.evaluate((element) => element === document.activeElement)).toBe(true);
    } finally { await page.close(); }
  });

  it("옵션 이름은 라벨·trailing 문자열만 담고 액션은 설명·단축키로 노출하며 axe 위반이 없다", async () => {
    const page = await open();
    try {
      const s = parts(page, "plain");
      await s.trigger.click();
      await s.listbox.waitFor();
      const option = page.getByRole("option", { name: "미설치 항목", exact: true });
      expect(await option.getAttribute("aria-keyshortcuts")).toBe("Shift+Enter");
      expect(await option.evaluate((element) => document.getElementById(element.getAttribute("aria-describedby"))?.textContent)).toBe("설치: Shift+Enter");
      const blocked = page.getByRole("option", { name: "막힌 액션 항목", exact: true });
      expect(await blocked.evaluate((element) => document.getElementById(element.getAttribute("aria-describedby"))?.textContent)).toBe("삭제 사용할 수 없음");
      expect(await blocked.getAttribute("aria-keyshortcuts")).toBeNull();
      expect(await page.getByRole("option", { name: "잔고 항목 ₩ 1,000", exact: true }).count()).toBe(1);
      expect(await page.getByRole("option", { name: "기본 항목", exact: true }).getAttribute("aria-describedby")).toBeNull();
      await page.addScriptTag({ path: AXE });
      const violations = await page.evaluate(async () => {
        const result = await window.axe.run(document.querySelector("[role=listbox]"));
        return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`);
      });
      expect(violations).toEqual([]);
    } finally { await page.close(); }
  });

  it("터치 탭도 onAction만 부르고 선택·닫힘을 일으키지 않는다", async () => {
    const context = await browser.newContext({ hasTouch: true });
    const page = await context.newPage();
    try {
      await page.goto(`${base}tests/fixtures/consumer-interaction.html`);
      const s = parts(page, "plain");
      await s.trigger.tap();
      await s.listbox.waitFor();
      await s.actionOf("선택 가능 항목").tap();
      expect(await s.log.textContent()).toBe("갱신");
      expect(await s.value.textContent()).toBe("없음");
      expect(await s.listbox.isVisible()).toBe(true);
      await s.actionOf("미설치 항목").tap();
      expect(await s.log.textContent()).toBe("갱신,설치");
      expect(await page.getByRole("option", { name: /미설치 항목/ }).textContent()).toContain("37%");
      expect(await s.listbox.isVisible()).toBe(true);
      await page.getByRole("option", { name: "기본 항목", exact: true }).tap();
      expect(await s.value.textContent()).toBe("a");
      expect(await s.listbox.count()).toBe(0);
    } finally { await context.close(); }
  });

  it("MultiSelect는 action·status를 그리지 않는다", async () => {
    const page = await open();
    try {
      await page.getByRole("combobox", { name: "다중 액션 선택" }).click();
      await page.getByRole("listbox").waitFor();
      expect(await page.getByRole("option").count()).toBeGreaterThan(0);
      expect(await page.locator("[data-select-option-action], [data-select-option-action-hint]").count()).toBe(0);
      expect(await page.locator("[role=option][aria-keyshortcuts]").count()).toBe(0);
    } finally { await page.close(); }
  });

  it("액션 없는 비활성 옵션은 hover해도 활성 배경이 없다", async () => {
    const page = await open();
    try {
      await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important }" });
      const s = parts(page, "plain");
      await s.trigger.click();
      await s.listbox.waitFor();
      const blocked = page.getByRole("option", { name: "막힌 항목", exact: true });
      await blocked.hover();
      expect(await blocked.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
      // 실행 가능한 액션이 있는 비활성 옵션은 hover로 활성되면 배경이 생긴다.
      const installing = page.getByRole("option", { name: "미설치 항목", exact: true });
      await installing.hover();
      expect(await installing.evaluate((element) => getComputedStyle(element).backgroundColor)).not.toBe("rgba(0, 0, 0, 0)");
    } finally { await page.close(); }
  });

  it("Shift+Enter를 누르고 있어도(키 반복) onAction은 한 번만 실행된다", async () => {
    const page = await open();
    try {
      const s = parts(page, "search");
      await s.trigger.click();
      await s.listbox.waitFor();
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowDown");
      expect(await activeLabel(page, "search")).toBe("선택 가능 항목");
      await page.keyboard.down("Shift");
      for (let i = 0; i < 4; i += 1) await page.keyboard.down("Enter");
      await page.keyboard.up("Enter");
      await page.keyboard.up("Shift");
      expect(await s.log.textContent()).toBe("갱신");
      expect(await s.listbox.isVisible()).toBe(true);
    } finally { await page.close(); }
  });
});

describe("Select 목록 축소 후 키보드 탐색", () => {
  // aria-activedescendant(검색형) 또는 포커스(일반)가 가리키는 옵션이 DOM에 실제로 있는지.
  const target = (page, name) => page.evaluate((label) => {
    const trigger = document.querySelector(`[aria-label="${label}"]`);
    const id = label === "축소 검색" ? trigger.getAttribute("aria-activedescendant") : document.activeElement?.id;
    const element = id ? document.getElementById(id) : null;
    return { exists: Boolean(element && element.getAttribute("role") === "option"), text: element?.textContent ?? null };
  }, name);

  it("검색 필터로 1개만 남아도 화살표가 실재 옵션에 머물고 Enter로 선택된다", async () => {
    const page = await open();
    try {
      const root = page.getByTestId("shrink");
      const input = root.getByRole("combobox", { name: "축소 검색" });
      await input.click();
      await page.getByRole("listbox").waitFor();
      await input.fill("an");
      expect(await page.getByRole("option").count()).toBe(1);
      for (let i = 0; i < 4; i += 1) {
        await page.keyboard.press("ArrowDown");
        expect(await target(page, "축소 검색")).toEqual({ exists: true, text: "banana" });
      }
      for (let i = 0; i < 3; i += 1) {
        await page.keyboard.press("ArrowUp");
        expect(await target(page, "축소 검색")).toEqual({ exists: true, text: "banana" });
      }
      await page.keyboard.press("Enter");
      expect(await root.getByTestId("value").textContent()).toBe("banana");
    } finally { await page.close(); }
  });

  it("일반 Select도 options가 줄어든 뒤 다시 열면 화살표가 실재 옵션에 머물고 Enter로 선택된다", async () => {
    const page = await open();
    try {
      const root = page.getByTestId("shrink");
      const trigger = root.getByRole("combobox", { name: "축소 일반" });
      await trigger.click();
      await page.getByRole("listbox").waitFor();
      expect(await page.getByRole("option").count()).toBe(6);
      await page.keyboard.press("Escape");
      await root.getByRole("button", { name: "목록 줄이기", exact: true }).click();
      await trigger.focus();
      await page.keyboard.press("ArrowDown");
      await page.getByRole("listbox").waitFor();
      expect(await page.getByRole("option").count()).toBe(1);
      // 다시 열 때 첫 옵션으로 포커스가 간다(포커스 이동은 비동기라 기다린다).
      await expect.poll(() => target(page, "축소 일반")).toEqual({ exists: true, text: "apple" });
      for (let i = 0; i < 4; i += 1) {
        await page.keyboard.press("ArrowDown");
        expect(await target(page, "축소 일반")).toEqual({ exists: true, text: "apple" });
      }
      await page.keyboard.press("ArrowUp");
      expect(await target(page, "축소 일반")).toEqual({ exists: true, text: "apple" });
      await page.keyboard.press("Enter");
      expect(await root.getByTestId("value").textContent()).toBe("apple");
    } finally { await page.close(); }
  });

  it("일반 Select가 열린 채로 options가 줄어도 화살표가 실재 옵션에 머물고 Enter로 선택된다", async () => {
    const page = await open();
    try {
      const root = page.getByTestId("shrink");
      const trigger = root.getByRole("combobox", { name: "축소 일반" });
      await root.getByRole("button", { name: "잠시 후 목록 줄이기" }).click();
      await trigger.focus();
      await page.keyboard.press("ArrowDown");
      await page.getByRole("listbox").waitFor();
      await expect.poll(() => target(page, "축소 일반")).toEqual({ exists: true, text: "apple" });
      // 열린 상태에서 비동기로 options가 1개로 준다(활성 옵션 apple은 남는다).
      await expect.poll(() => page.getByRole("option").count()).toBe(1);
      for (let i = 0; i < 4; i += 1) {
        await page.keyboard.press("ArrowDown");
        expect(await target(page, "축소 일반")).toEqual({ exists: true, text: "apple" });
      }
      await page.keyboard.press("ArrowUp");
      expect(await target(page, "축소 일반")).toEqual({ exists: true, text: "apple" });
      await page.keyboard.press("Enter");
      expect(await root.getByTestId("value").textContent()).toBe("apple");
    } finally { await page.close(); }
  });
});
