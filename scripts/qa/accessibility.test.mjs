import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { PNG } from "pngjs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";

const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const THEMES = ["default", "quiet", "high-contrast", "carrot", "harbor", "ink", "terminal", "rpg", "paper", "jelly", "dither", "riso", "gum", "synth", "akira", "resol"];

/** 알고 남긴 것. 이유 없이 더하지 않는다. */
const EXCEPTIONS = [
  {
    reason: "carrot의 주황 바탕과 흰 글자는 2.9:1을 알고 정한 색이다. 대비를 높인 설정에서는 더 진한 주황을 쓴다.",
    matches: ({ theme, example, rule, colors }) => (theme === "carrot" || example === "theme-scope/basic") && rule === "color-contrast" && colors === "#ffffff/#ff6600",
  },
];

/** 페이지 안에서 찍은 PNG(base64)의 픽셀을 읽는 `readImage`. */
const IMAGE_READER = `window.readImage = async (data) => {
  const image = await createImageBitmap(await (await fetch("data:image/png;base64," + data)).blob());
  const context = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height }).getContext("2d");
  context.drawImage(image, 0, 0);
  return context;
};`;

let fixture;

beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);

afterAll(() => fixture?.close());

async function openExamples(options) {
  const page = await fixture.browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce", ...options });
  await page.goto(`${fixture.base}tests/fixtures/examples.html`, { timeout: 60000 });
  await page.waitForSelector("[data-ready]", { state: "attached", timeout: 60000 });
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important }" });
  return page;
}

// 테마의 규칙은 컴포넌트의 상태 클래스보다 세다. 평소 모양을 바꾸다가 상태의 색까지 덮으면 상태가 보이지 않는다.
it("모든 테마에서 오류, 끌어다 놓는 중, 호버, 읽기 전용, 모르는 진행률이 평소와 달라 보인다", async () => {
  const page = await fixture.browser.newPage({ viewport: { width: 1000, height: 1000 }, reducedMotion: "reduce" });
  try {
    await page.goto(`${fixture.base}tests/fixtures/theme-states.html`);
    await page.waitForSelector("[data-ready]");
    await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important }" });
    const at = (slot, state) => `[data-case="${slot}"] [data-state="${state}"] [data-ui="${slot}"]`;
    /** 평소와 칠이 같은 테마를 모은다. 테마를 바꾸면 화면 전체를 다시 계산해 느리므로, 볼 것을 모두 넘겨 한 번에 돈다. akira의 호버는 바닥에 까는 그림의 폭이라 `backgroundSize`도 본다. */
    const findSame = (cases) =>
      page.evaluate(([themes, pairs]) => {
        const paint = (selector, properties) => { const style = getComputedStyle(document.querySelector(selector)); return properties.map((property) => style[property]).join(); };
        return themes.flatMap((theme) => ["light", "dark"].flatMap((mode) => {
          document.documentElement.dataset.theme = theme;
          document.documentElement.classList.toggle("dark", mode === "dark");
          return pairs.flatMap(({ plain, changed, properties, name }) => (paint(plain, properties) === paint(changed, properties) ? [`${theme} ${mode} ${name}`] : []));
        }));
      }, [THEMES, cases.map(([slot, state, properties = ["color", "backgroundColor", "backgroundImage", "backgroundSize", "borderTopColor"]]) => ({ plain: at(slot, "평소"), changed: at(slot, state), properties, name: `${slot} ${state}` }))]);

    await page.locator(at("file-input", "끌기")).dispatchEvent("dragenter");
    await page.waitForSelector(`${at("file-input", "끌기")}[data-dragging]`);
    const found = [];
    for (const slot of ["file-input", "chip"]) {
      await page.locator(at(slot, "호버")).hover();
      found.push(...await findSame([[slot, "호버"]]));
    }
    found.push(...await findSame([["file-input", "오류"], ["file-input", "끌기"], ["segmented-code-input-cell", "오류"], ["segmented-code-input-cell", "비활성"], ["progress-bar", "모름"], ["time-input", "읽기 전용"]]));
    // 테두리를 먹선으로 바꾼 paper의 보조 버튼은 비활성에서 테두리도 흐려져야 한다.
    // 고른 채 비활성인 토글 버튼은 다른 테마에서 모두 활성과 같다. 컴포넌트의 문제라 여기서는 paper만 본다.
    found.push(...(await findSame([["button", "비활성", ["borderTopColor"]], ["toggle-button", "비활성"]])).filter((name) => name.startsWith("paper")));
    // 알고 남긴 것. 고치면 여기서 지운다.
    expect(found).toEqual(["rpg light file-input 호버", "rpg dark file-input 호버"]);
  } finally { await page.close(); }
}, 60000);

// 계산한 값은 달라도 그림에 가리거나 바탕에 묻혀 화면은 그대로일 수 있다. 찍어서 견준다.
it("paper에서 큰 입력칸의 테두리, 고른 동그란 체크 칸, 지우는 버튼과 완전일치 토글의 포커스가 화면에 보인다", async () => {
  const page = await fixture.browser.newPage({ viewport: { width: 1000, height: 2400 }, reducedMotion: "reduce" });
  try {
    await page.goto(`${fixture.base}tests/fixtures/theme-states.html`);
    await page.waitForSelector("[data-ready]");
    await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important }" });
    await page.keyboard.press("Shift");
    const same = [];
    for (const mode of ["light", "dark"]) {
      await page.evaluate((isDark) => { document.documentElement.dataset.theme = "paper"; document.documentElement.classList.toggle("dark", isDark); }, mode === "dark");
      const at = (name, state) => page.locator(`[data-case="${name}"] [data-state="${state}"]`);
      // 글자색도 상태를 따르므로 왼쪽 테두리만 찍는다.
      const edge = async (name, state) => {
        const box = await at(name, state).locator('[data-ui="input"]').boundingBox();
        return page.screenshot({ clip: { x: box.x - 3, y: box.y + 8, width: 6, height: box.height - 16 } });
      };
      for (const name of ["input-big", "input-hero"]) {
        const plain = await edge(name, "평소");
        for (const state of ["오류", "비활성"]) if (plain.equals(await edge(name, state))) same.push(`${mode} ${name} ${state}`);
        await at(name, "평소").locator("input").focus();
        if (plain.equals(await edge(name, "평소"))) same.push(`${mode} ${name} 포커스`);
      }
      const [unchecked, checked] = await Promise.all(["평소", "고름"].map((state) => at("checkbox", state).locator('[data-ui="checkbox"]').screenshot()));
      if (unchecked.equals(checked)) same.push(`${mode} 체크 칸 고름`);
      for (const state of ["버튼", "아이콘 버튼"]) {
        const button = at("danger", state).getByRole("button");
        await page.evaluate(() => document.activeElement?.blur());
        const plain = await button.screenshot();
        await button.focus();
        if (plain.equals(await button.screenshot())) same.push(`${mode} ${state} 포커스`);
      }
      // 아이콘에 그린 선은 테마의 mask에 잘려도 계산된 값은 그대로다.
      const exactMatch = at("exact-match", "평소").locator("label");
      const unfocused = await exactMatch.screenshot();
      await exactMatch.locator("input").focus();
      if (unfocused.equals(await exactMatch.screenshot())) same.push(`${mode} 완전일치 토글 포커스`);
    }
    expect(same).toEqual([]);
  } finally { await page.close(); }
}, 60000);

describe("컴포넌트 예제의 접근성", () => {
  it.concurrent.each(THEMES)("%s 테마에서 axe가 새로 찾는 문제가 없다", async (theme) => {
    const page = await openExamples();
    try {
      expect(await page.locator("[data-failed]").allTextContents()).toEqual([]);
      await page.addScriptTag({ content: axeSource });
      const found = [];
      for (const mode of ["light", "dark"]) {
        await page.evaluate(([name, isDark]) => {
          const root = document.documentElement;
          if (name !== "default") root.dataset.theme = name;
          root.classList.toggle("dark", isDark);
        }, [theme, mode === "dark"]);
        const nodes = await page.evaluate(async () => {
          const { violations } = await window.axe.run(document, {
            runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
            // 아이콘과 숨긴 글자까지 이름과 견주는 실험 규칙이라 끈다.
            rules: { "label-content-name-mismatch": { enabled: false } },
          });
          return violations.flatMap(({ id, nodes }) => nodes.map((node) => {
            const data = node.any[0]?.data;
            return {
              rule: id,
              example: document.querySelector(node.target[0])?.closest("[data-example]")?.dataset.example ?? "",
              colors: data?.fgColor ? `${data.fgColor}/${data.bgColor}` : "",
              html: node.html.slice(0, 120),
            };
          }));
        });
        found.push(...nodes.map((node) => ({ theme, mode, ...node })));
      }
      expect(found.filter((item) => !EXCEPTIONS.some(({ matches }) => matches(item)))).toEqual([]);
    } finally { await page.close(); }
  }, 120000);

  it("비활성 Checkbox는 활성과 다르게 보인다", async () => {
    const page = await openExamples();
    try {
      const box = await page.locator('input[type="checkbox"]:enabled + [data-ui="checkbox"]').first().elementHandle();
      const setInput = (state) => box.evaluate((element, next) => Object.assign(element.previousElementSibling, next), state);
      for (const checked of [false, true]) {
        await setInput({ checked, disabled: false });
        const enabled = await box.screenshot();
        await setInput({ disabled: true });
        expect((await box.screenshot()).equals(enabled)).toBe(false);
      }
    } finally { await page.close(); }
  });
});

const FOCUS_TARGETS = "a[href], button, input, select, textarea, [tabindex]";

/** 예제 하나만 남기고 숨긴다. 폭을 재서 그리는 컴포넌트(Pagination)는 다시 보일 때 새로 그리므로, 요소가 숨기기 전의 수(`count`)로 돌아오기를 기다린다. */
async function showOnly(page, section, count) {
  const id = await section.evaluate(async (element) => {
    document.querySelector("[data-looking]")?.removeAttribute("data-looking");
    element.setAttribute("data-looking", "");
    await new Promise((resolve) => { requestAnimationFrame(() => requestAnimationFrame(resolve)); });
    return element.dataset.example;
  });
  await page.waitForFunction(([element, targets, total]) => element.querySelectorAll(targets).length === total, [section, FOCUS_TARGETS, count], { timeout: 10000 })
    .catch((cause) => { throw new Error(`${id}: 요소의 수가 숨기기 전(${count}개)으로 돌아오지 않음`, { cause }); });
}

/** 두 사진이 눈으로 보기에 같은가. Chromium은 포커스 표시가 없어도 픽셀 몇 개의 색을 7단계까지 다르게 칠한다. 가장 옅은 포커스 표시는 46단계 다르다. */
const looksSame = (before, after) => before.width === after.width && before.height === after.height && before.data.every((value, index) => Math.abs(value - after.data[index]) <= 16);

/** 예제마다 키보드로 닿는 요소를 하나씩 포커스하고, 화면이 그대로인 것을 돌려준다. */
async function findInvisibleFocus(page) {
  await page.keyboard.press("Shift");
  const invisible = [];
  let checked = 0;
  const sections = await page.locator("[data-example]").elementHandles();
  const counts = await Promise.all(sections.map(async (section) => (await section.$$(FOCUS_TARGETS)).length));
  // WebKit에서는 Playwright가 한 장 찍을 때마다 화면 전체의 스타일을 다시 계산하게 한다. 예제를 모두 두면 한 장에 0.5초가 걸린다.
  await page.addStyleTag({ content: "[data-example]:not([data-looking]) { display: none !important }" });
  for (const [index, section] of sections.entries()) {
    if (counts[index] === 0) continue;
    await showOnly(page, section, counts[index]);
    const targets = await section.$$(FOCUS_TARGETS);
    await page.evaluate(() => document.activeElement?.blur());
    const shoot = async () => PNG.sync.read(await section.screenshot());
    const before = await shoot();
    for (const target of targets) {
      const label = await target.evaluate((element) => {
        if (element.tabIndex < 0 || element.matches(":disabled, [type=hidden]") || element.getClientRects().length === 0) return null;
        // 본문으로 건너뛰는 링크는 포커스하면 예제 밖, 화면 맨 위에 뜬다.
        if (element.matches(".sr-only")) return null;
        element.focus({ preventScroll: true });
        if (document.activeElement !== element) return null;
        return `${element.closest("[data-example]").dataset.example}: ${element.outerHTML.slice(0, 120)}`;
      });
      if (label === null) continue;
      checked += 1;
      if (looksSame(before, await shoot())) invisible.push(label);
    }
  }
  expect(checked).toBeGreaterThan(100);
  return invisible;
}

describe("키보드 포커스", () => {
  it.concurrent("모든 예제에서 보인다", async () => {
    const page = await openExamples();
    try {
      expect(await findInvisibleFocus(page)).toEqual([]);
    } finally { await page.close(); }
  }, 120000);

  it.concurrent.skipIf(engine === "webkit")("고대비 모드에서도 보인다", async () => {
    const page = await openExamples({ forcedColors: "active" });
    try {
      expect(await findInvisibleFocus(page)).toEqual([]);
    } finally { await page.close(); }
  }, 120000);
});

// 화면이 조금이라도 바뀌었는지만 보면 슬라이드의 둥근 귀퉁이로 새어 나온 선도 통과한다. 네 변의 가운데에서 바뀐 픽셀의 대비를 잰다.
// 고대비 모드의 색은 사용자가 고르므로(Firefox의 기본 강조색은 흰 바탕과 3:1이 안 된다) 대비 대신 색이 바뀌었는지만 본다.
it.each(engine === "webkit" ? ["none"] : ["none", "active"])("모든 테마에서 Carousel의 포커스 선이 슬라이드에 가리지 않는다 (forced-colors: %s)", async (forcedColors) => {
  const page = await fixture.browser.newPage({ viewport: { width: 420, height: 200 }, reducedMotion: "reduce", forcedColors });
  try {
    await page.goto(`${fixture.base}tests/fixtures/examples.html?only=carousel`);
    await page.waitForSelector("[data-ready]", { state: "attached" });
    await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important }" });
    await page.keyboard.press("Shift");
    await page.addScriptTag({ content: IMAGE_READER });
    const track = page.locator('[data-ui="carousel"] [role="group"][tabindex="0"]');
    const hidden = [];
    for (const theme of THEMES) for (const mode of ["light", "dark"]) {
      await page.evaluate(([name, isDark]) => { document.documentElement.dataset.theme = name; document.documentElement.classList.toggle("dark", isDark); }, [theme, mode === "dark"]);
      await track.blur();
      const { x, y, width, height } = await track.boundingBox();
      const before = await page.screenshot();
      await track.focus();
      const after = await page.screenshot();
      const middle = { x: Math.round(x + width / 2), y: Math.round(y + height / 2) };
      // 변마다 선이 걸치는 안팎 2px씩, 길이 10px.
      const strips = {
        위: [middle.x - 5, Math.round(y) - 2, 10, 4],
        아래: [middle.x - 5, Math.round(y + height) - 2, 10, 4],
        왼쪽: [Math.round(x) - 2, middle.y - 5, 4, 10],
        오른쪽: [Math.round(x + width) - 2, middle.y - 5, 4, 10],
      };
      const clear = await page.evaluate(async ([images, strips, isForced]) => {
        const [before, after] = await Promise.all(images.map(window.readImage));
        const luminance = (pixels, index) => [0.2126, 0.7152, 0.0722].reduce((sum, weight, channel) => {
          const value = pixels[index + channel] / 255;
          return sum + weight * (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
        }, 0);
        return Object.fromEntries(Object.entries(strips).map(([side, strip]) => {
          const [old, next] = [before, after].map((context) => context.getImageData(...strip).data);
          let count = 0;
          for (let index = 0; index < old.length; index += 4) {
            const [low, high] = [luminance(old, index), luminance(next, index)].sort((a, b) => a - b);
            const isChanged = [0, 1, 2].some((channel) => Math.abs(old[index + channel] - next[index + channel]) > 40);
            if (isForced ? isChanged : (high + 0.05) / (low + 0.05) >= 3) count += 1;
          }
          return [side, count];
        }));
      }, [[before, after].map((png) => png.toString("base64")), strips, forcedColors === "active"]);
      // 40px 가운데 절반이면 굵기 2px의 선이 끊기지 않고 보인다.
      for (const [side, count] of Object.entries(clear)) if (count < 20) hidden.push(`${theme} ${mode} ${side} ${count}`);
    }
    expect(hidden).toEqual([]);
  } finally { await page.close(); }
}, 60000);

it("오류 상태의 입력칸은 모양마다 포커스를 표시한다", async () => {
  const page = await fixture.browser.newPage({ reducedMotion: "reduce" });
  try {
    await page.goto(`${fixture.base}tests/fixtures/forced-colors.html`);
    await page.waitForSelector("[data-ready]", { state: "attached" });
    await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important }" });
    await page.keyboard.press("Shift");
    const same = [];
    for (const field of await page.locator('[data-case^="오류"] :is(input, textarea, button):not([tabindex="-1"])').all()) {
      const box = field.locator("xpath=ancestor::*[@data-case]");
      await page.evaluate(() => document.activeElement?.blur());
      const before = await box.screenshot();
      await field.focus();
      if ((await box.screenshot()).equals(before)) same.push(await field.evaluate((element) => element.outerHTML.slice(0, 200)));
    }
    expect(same).toEqual([]);
  } finally { await page.close(); }
}, 60000);

// WebKit에는 고대비 모드가 없다.
describe.skipIf(engine === "webkit")("고대비 모드", () => {
  it("모든 테마에서 입력칸의 오류, Chip과 FileInput의 호버, 끌어다 놓는 중이 평소와 달라 보인다", async () => {
    // 화면보다 긴 자리를 찍으면 Chromium이 고대비 모드를 끄므로 한 화면에 모두 놓는다.
    const page = await fixture.browser.newPage({ viewport: { width: 1300, height: 2400 }, forcedColors: "active", reducedMotion: "reduce" });
    try {
      await page.goto(`${fixture.base}tests/fixtures/theme-states.html`);
      await page.waitForSelector("[data-ready]");
      await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important } [data-ready] { display: grid; grid-template-columns: repeat(3, 400px) }" });
      await page.addScriptTag({ content: IMAGE_READER });
      const at = (name, state) => `[data-case="${name}"] [data-state="${state}"]`;
      const HOVERS = [["chip", "호버"], ["file-input", "호버"], ["file-input", "오류 호버"]];
      const invalid = await page.locator('[data-state="오류"]').evaluateAll((nodes) => nodes.map((node) => node.parentElement.dataset.case));
      expect(invalid.length).toBeGreaterThan(15);
      for (const state of ["끌기", "오류 끌기"]) {
        await page.locator(`${at("file-input", state)} [data-ui]`).first().dispatchEvent("dragenter");
        await page.waitForSelector(`${at("file-input", state)} [data-dragging]`);
      }
      // 끌면 아이콘도 올라간다. 테두리만 견준다.
      await page.addStyleTag({ content: '[data-ui="file-input"] svg { translate: none !important }' });
      const same = [];
      for (const theme of THEMES) {
        await page.evaluate((name) => { document.documentElement.dataset.theme = name; }, theme);
        expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(2400);
        const shots = {};
        for (const [name, target] of [["평소", null], ...HOVERS.map(([name, state]) => [`${name} ${state}`, at(name, state)])]) {
          if (target) await page.locator(`${target} [data-ui]`).first().hover();
          else await page.mouse.move(1299, 2399);
          shots[name] = (await page.screenshot()).toString("base64");
        }
        const pairs = [
          ...invalid.map((name) => [`${name} 오류`, ["평소", at(name, "평소")], ["평소", at(name, "오류")]]),
          ["file-input 끌기", ["평소", at("file-input", "평소")], ["평소", at("file-input", "끌기")]],
          ["file-input 오류 끌기", ["평소", at("file-input", "오류")], ["평소", at("file-input", "오류 끌기")]],
          ...HOVERS.map(([name, state]) => [`${name} ${state}`, ["평소", at(name, state)], [`${name} ${state}`, at(name, state)]]),
        ];
        same.push(...await page.evaluate(async ([shots, pairs, theme]) => {
          const images = Object.fromEntries(await Promise.all(Object.entries(shots).map(async ([name, data]) => [name, await window.readImage(data)])));
          const read = ([shot, selector], { width, height }) => {
            const { left, top } = document.querySelector(selector).getBoundingClientRect();
            return images[shot].getImageData(Math.round(left), Math.round(top), Math.round(width), Math.round(height)).data;
          };
          return pairs.flatMap(([name, plain, changed]) => {
            const size = document.querySelector(plain[1]).getBoundingClientRect();
            const [before, after] = [read(plain, size), read(changed, size)];
            let count = 0;
            for (let index = 0; index < before.length; index += 4) if ([0, 1, 2].some((channel) => Math.abs(before[index + channel] - after[index + channel]) > 40)) count += 1;
            return count < 30 ? [`${theme} ${name} ${count}`] : [];
          });
        }, [shots, pairs, theme]));
      }
      expect(same).toEqual([]);
    } finally { await page.close(); }
  }, 60000);

  it("그림으로 그린 테두리와 화살표 자리가 시스템 색을 따른다", async () => {
    const page = await openExamples({ forcedColors: "active" });
    try {
      await page.evaluate(() => { document.documentElement.dataset.theme = "rpg"; });
      const { images, bars, rows } = await page.evaluate(() => {
        const canvas = getComputedStyle(document.body).backgroundColor;
        const rows = [...document.querySelectorAll(':is([data-ui="side-nav-item"]:not([data-current]), [data-ui="tree-view-item"]:not([data-selected]))')];
        return {
          images: [...document.querySelectorAll("[data-ui]")].filter((element) => getComputedStyle(element).borderImageSource !== "none").map((element) => element.dataset.ui),
          bars: [false, true].flatMap((isDisabled) => {
            for (const element of rows) element.toggleAttribute("data-disabled", isDisabled);
            return rows.filter((element) => getComputedStyle(element).borderLeftColor !== canvas).map((element) => `${element.dataset.ui} ${isDisabled}`);
          }),
          rows: rows.filter((element) => getComputedStyle(element).borderLeftWidth === "14px").length,
        };
      });
      expect(images).toEqual([]);
      expect(bars).toEqual([]);
      expect(rows).toBeGreaterThan(0);
    } finally { await page.close(); }
  }, 60000);

  it.each(["rpg", "paper"])("%s 테마가 고른 항목의 글자 뒤에 깐 그림을 뺀다", async (theme) => {
    const page = await openExamples({ forcedColors: "active" });
    try {
      await page.evaluate((name) => { document.documentElement.dataset.theme = name; }, theme);
      const { seen, painted } = await page.evaluate(() => {
        const picked = [...document.querySelectorAll("[data-ui]:is([data-selected], [data-current], [data-pressed], [data-active], [data-between])")]
          .filter((element) => element.textContent.trim() || ["picker-day-marker", "picker-month-marker", "picker-month-band"].includes(element.dataset.ui));
        return {
          seen: picked.length,
          painted: picked.filter((element) => getComputedStyle(element).backgroundImage.includes("url(")).map((element) => element.dataset.ui),
        };
      });
      expect(seen).toBeGreaterThan(5);
      expect(painted).toEqual([]);
    } finally { await page.close(); }
  }, 60000);

  it("paper의 도장 테두리에 입힌 결이 시스템 색으로 그린 테두리를 덮지 않는다", async () => {
    const page = await openExamples({ forcedColors: "active" });
    try {
      await page.evaluate(() => { document.documentElement.dataset.theme = "paper"; });
      const edges = await page.locator('[data-ui="badge"][data-variant="weak"]').evaluateAll((badges) => badges.map((badge) => {
        const { content, backgroundColor } = getComputedStyle(badge, "::before");
        return `${getComputedStyle(badge).borderTopStyle} ${content} ${backgroundColor}`;
      }));
      expect(edges.length).toBeGreaterThan(0);
      for (const edge of edges) expect(edge).toMatch(/^solid "".* rgba\(.*, 0\)$/);
    } finally { await page.close(); }
  }, 60000);

  // 글자 위아래의 빈 공간까지 셈하면 글꼴에 따라 글자가 칸의 위쪽으로 치우친다.
  it("단축키의 글자를 대문자 높이로 칸의 가운데에 놓는다", async () => {
    const page = await openExamples();
    try {
      const keys = await page.locator('[data-ui="kbd-key"]').evaluateAll((nodes) => CSS.supports("text-box", "trim-both cap alphabetic") && nodes.map((node) => {
        const [box, letters] = [node, node.firstElementChild].map((element) => element.getBoundingClientRect());
        return { offset: Math.abs(box.top + box.height / 2 - letters.top - letters.height / 2), ratio: letters.height / Number.parseFloat(getComputedStyle(node).fontSize) };
      }));
      if (!keys) return;
      expect(keys.length).toBeGreaterThan(0);
      for (const { offset, ratio } of keys) {
        expect(offset).toBeLessThan(0.5);
        expect(ratio).toBeLessThan(1);
      }
    } finally { await page.close(); }
  }, 60000);

  it("모든 테마에서 비활성 표시가 흐려지지 않고, 고른 탭의 줄이 목록의 밑줄보다 굵고, NumberInput 안쪽과 띄운 라벨 자리에 선이 없다", async () => {
    const page = await fixture.browser.newPage({ forcedColors: "active", reducedMotion: "reduce" });
    try {
      await page.goto(`${fixture.base}tests/fixtures/forced-colors.html`);
      await page.waitForSelector("[data-ready]", { state: "attached" });
      const broken = await page.evaluate((themes) => {
        const at = (name, slot) => document.querySelector(`[data-case="${name}"] [data-ui="${slot}"]`);
        const dot = at("비활성 라디오", "radio-dot");
        const thumb = at("비활성 스위치", "switch-thumb");
        const tab = document.querySelector('[data-case="탭"] [data-ui="tabs-tab"][data-selected]');
        const field = document.querySelector('[data-case="숫자 라벨"] [data-ui="number-input"] [data-ui="input"]');
        const floating = [...document.querySelectorAll('[data-case$="띄운 라벨"] [data-ui][data-floating]')];
        const probe = Object.assign(document.createElement("i"), { style: "color: Canvas; forced-color-adjust: none" });
        document.body.append(probe);
        const canvas = getComputedStyle(probe).color;
        if (floating.length !== 7) return [`띄운 라벨 ${floating.length}개`];
        return themes.flatMap((theme) => {
          document.documentElement.dataset.theme = theme;
          const { borderBottomWidth, borderBottomStyle } = getComputedStyle(tab);
          const checks = {
            라디오: getComputedStyle(dot).opacity === "1",
            스위치: getComputedStyle(thumb).opacity === "1",
            탭: Number.parseFloat(borderBottomWidth) >= 2 && borderBottomStyle !== "none",
            숫자칸: getComputedStyle(field, "::before").content === "none",
            // 선은 안쪽의 fieldset이 라벨 자리를 비우고 그린다. 바깥 상자의 테두리가 보이면 라벨을 가로지른다.
            "띄운 라벨": floating.every((node) => getComputedStyle(node).borderTopColor === canvas && getComputedStyle(node.querySelector("fieldset")).borderTopColor !== canvas),
          };
          return Object.entries(checks).filter(([, isFine]) => !isFine).map(([name]) => `${theme} ${name}`);
        });
      }, THEMES);
      expect(broken).toEqual([]);
    } finally { await page.close(); }
  }, 60000);

  // 덧그린 선은 칸 밖으로 조금 나간다. 칸이 안쪽을 자르거나, 테두리를 비운 칸에 선이 생기거나, 둥근 칸에 네모난 선을 그리면 모양이 깨진다.
  it("paper에서 덧그린 테두리는 잘리지 않고, 칸의 모양을 따르고, 테두리가 없는 칸에는 생기지 않는다", async () => {
    const page = await openExamples();
    try {
      const { drawn, round, broken } = await page.evaluate(() => {
        document.documentElement.dataset.theme = "paper";
        const drawn = [...document.querySelectorAll("[data-ui]")].filter((node) => getComputedStyle(node, "::before").maskImage !== "none");
        const isRound = (node) => {
          const radius = getComputedStyle(node).borderTopLeftRadius;
          return Number.parseFloat(radius) >= (radius.endsWith("%") ? 50 : node.offsetHeight / 2);
        };
        const round = drawn.filter(isRound);
        const broken = drawn.flatMap((node) => {
          const isAngular = isRound(node) && decodeURIComponent(getComputedStyle(node, "::before").maskImage).includes("M0 0H100V100H0z");
          const { overflow, borderTopWidth, borderBottomWidth } = getComputedStyle(node);
          const isClipped = overflow !== "visible";
          const isStray = borderTopWidth === "0px" && borderBottomWidth === "0px" && !getComputedStyle(node, "::before").borderTopColor.endsWith(", 0)");
          return isClipped || isStray || isAngular ? [`${node.dataset.ui} ${isClipped ? "잘림" : isStray ? "없던 선" : "둥근 칸에 네모난 선"}`] : [];
        });
        const names = (nodes) => [...new Set(nodes.map((node) => node.dataset.ui))];
        return { drawn: names(drawn), round: names(round), broken };
      });
      expect(drawn).toEqual(expect.arrayContaining(["button", "input", "number-input", "select", "checkbox", "badge"]));
      expect(round).toEqual(expect.arrayContaining(["checkbox", "radio-indicator"]));
      expect(broken).toEqual([]);
    } finally { await page.close(); }
  }, 60000);

  /** 보이는 픽셀을 Canvas, Highlight, 그 밖으로 나누어 센다. clear는 그 밖에서 바탕과의 대비가 3:1 이상인 것이다. */
  async function countColors(page, locator) {
    const png = (await locator.screenshot()).toString("base64");
    return page.evaluate(async (data) => {
      const probe = document.createElement("i");
      probe.style.forcedColorAdjust = "none";
      document.body.append(probe);
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      const rgb = (color) => {
        probe.style.color = color;
        context.fillStyle = getComputedStyle(probe).color;
        context.fillRect(0, 0, 1, 1);
        return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
      };
      const [base, highlight] = [rgb("Canvas"), rgb("Highlight")];
      probe.remove();
      const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
      canvas.width = image.width;
      canvas.height = image.height;
      context.drawImage(image, 0, 0);
      const pixels = context.getImageData(0, 0, image.width, image.height).data;
      const isNear = (index, color) => color.every((value, channel) => Math.abs(pixels[index + channel] - value) < 8);
      const luminance = (channels) => channels.map((value) => value / 255).map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
        .reduce((sum, value, channel) => sum + value * [0.2126, 0.7152, 0.0722][channel], 0);
      const isClear = (index) => {
        const [low, high] = [luminance(base), luminance([...pixels.slice(index, index + 3)])].sort((a, b) => a - b);
        return (high + 0.05) / (low + 0.05) >= 3;
      };
      const counts = { highlight: 0, other: 0, clear: 0 };
      for (let index = 0; index < pixels.length; index += 4) {
        if (isNear(index, highlight)) counts.highlight += 1;
        else if (!isNear(index, base)) {
          counts.other += 1;
          if (isClear(index)) counts.clear += 1;
        }
      }
      return counts;
    }, png);
  }

  const ON = {
    "켜진 스위치": 'input:checked:enabled + [data-ui="switch"]',
    "고른 체크박스": 'input:checked:enabled + [data-ui="checkbox"]',
    "고른 묶음 체크박스": 'input:checked:enabled + [data-ui="checkbox-group-box"]',
    "고른 표 체크박스": 'input:checked:enabled + [data-ui="table-checkbox"]',
    "고른 라디오": 'input:checked:enabled + [data-ui="radio"] [data-ui="radio-dot"]',
    "진행 막대": '[data-ui="progress"]',
    "켜진 음량 칸": '[data-ui="level-meter-segment"][data-lit]',
    "슬라이더": '[data-ui="slider"]',
    "범위 슬라이더": '[data-ui="range-slider"]',
    "지금 장": '[data-ui="carousel-indicator"][data-current]',
    "고른 탭": '[data-ui="tabs-tab"][data-selected]',
    "고른 칸": '[data-ui="segmented-control"]',
    "눌린 버튼": '[data-ui="toggle-button"][data-pressed]',
    "고른 칩": '[data-ui="chip"][data-selected]',
    "고른 목록 항목": '[data-ui="list-item"][data-selected]',
    "지금 메뉴": '[data-ui="side-nav-item"][data-current]',
    "고른 가지": '[data-ui="tree-view-item"][data-selected]',
    "지금 쪽": '[data-ui="pagination-button"][data-current]',
    "지금 단계": '[data-ui="stepper-marker"][data-status="current"]',
  };
  const OFF = {
    "꺼진 스위치": 'input:not(:checked):enabled + [data-ui="switch"]',
    "고르지 않은 체크박스": 'input:not(:checked):enabled + [data-ui="checkbox"]',
    "고르지 않은 라디오": 'input:not(:checked):enabled + [data-ui="radio"] [data-ui="radio-indicator"]',
    "꺼진 음량 칸": '[data-ui="level-meter-segment"]:not([data-lit])',
    "다른 장": '[data-ui="carousel-indicator"]:not([data-current])',
    "자리표시": '[data-ui="skeleton"]',
    "상태 점": '[data-ui="status-dot-mark"]',
    "구분선": '[data-ui="divider"] > [aria-hidden]',
  };

  it.each(["light", "dark"])("켜진 것은 강조색으로, 꺼진 것은 윤곽으로 보인다 (%s)", async (colorScheme) => {
    const page = await openExamples({ forcedColors: "active", colorScheme });
    try {
      const hidden = [];
      for (const [name, selector] of Object.entries(ON)) {
        const { highlight } = await countColors(page, page.locator(selector).first());
        if (highlight < 8) hidden.push(name);
      }
      for (const [name, selector] of Object.entries(OFF)) {
        const { highlight, other } = await countColors(page, page.locator(selector).first());
        if (other < 8 || highlight > 0) hidden.push(name);
      }
      expect(hidden).toEqual([]);
      const dot = await page.locator(ON["고른 라디오"]).first().boundingBox();
      expect(dot.width).toBeCloseTo(dot.height, 1);
    } finally { await page.close(); }
  }, 60000);

  // 앱의 다크는 클래스로 켜므로 기기의 고대비와 어긋날 수 있다. 시스템 색으로 바꾸지 않은 선은 그때 바탕에 묻힌다.
  it.each([["light", true], ["dark", false]])("앱의 모드가 기기와 반대여도 꺼진 것의 윤곽이 보인다 (기기 %s)", async (colorScheme, isDark) => {
    const page = await openExamples({ forcedColors: "active", colorScheme });
    try {
      const hidden = [];
      await page.evaluate((dark) => document.documentElement.classList.toggle("dark", dark), isDark);
      for (const theme of ["default", "terminal", "rpg", "paper", "jelly", "dither", "riso", "gum", "synth", "akira", "resol"]) {
        await page.evaluate((name) => { document.documentElement.dataset.theme = name; }, theme);
        for (const slot of ["checkbox", "checkbox-group-box", "table-checkbox", "switch"]) {
          // 일부만 고른 칸은 강조색으로 채워진다.
          const { clear } = await countColors(page, page.locator(`input:not(:checked, :indeterminate):enabled + [data-ui="${slot}"]`).first());
          if (clear < 40) hidden.push(`${theme} ${slot} ${clear}`);
        }
      }
      expect(hidden).toEqual([]);
    } finally { await page.close(); }
  }, 60000);

  it("테마가 색을 정해도 시스템 색으로 보인다", async () => {
    const page = await openExamples({ forcedColors: "active" });
    try {
      const wrong = [];
      for (const theme of THEMES.slice(1)) {
        await page.evaluate((name) => { document.documentElement.dataset.theme = name; }, theme);
        for (const name of ["켜진 스위치", "진행 막대", "켜진 음량 칸", "슬라이더", "고른 칸", "눌린 버튼", "지금 메뉴"]) {
          const { highlight } = await countColors(page, page.locator(ON[name]).first());
          if (highlight < 8) wrong.push(`${theme} ${name}`);
        }
      }
      expect(wrong).toEqual([]);
    } finally { await page.close(); }
  }, 60000);

  it.each(["terminal", "rpg"])("아이콘을 바꾼 %s 테마에서도 고른 항목의 아이콘이 남는다", async (theme) => {
    const page = await openExamples({ forcedColors: "active" });
    try {
      await page.evaluate((name) => { document.documentElement.dataset.theme = name; }, theme);
      const icons = await page.locator('[data-ui="toggle-button"][data-pressed] [data-icon], [data-ui="side-nav-item"][data-current] [data-icon]')
        .evaluateAll((elements) => elements.map((element) => [getComputedStyle(element).backgroundColor, getComputedStyle(element.closest("[data-ui]:not([data-icon])")).color]));
      expect(icons.length).toBeGreaterThan(1);
      for (const [fill, text] of icons) expect(fill).toBe(text);
    } finally { await page.close(); }
  }, 60000);

  it.each(["light", "dark"])("함께 쓰인 상태와 겹쳐 놓은 컴포넌트도 읽힌다 (%s)", async (colorScheme) => {
    const page = await fixture.browser.newPage({ forcedColors: "active", colorScheme, reducedMotion: "reduce" });
    try {
      await page.goto(`${fixture.base}tests/fixtures/forced-colors.html`);
      await page.waitForSelector("[data-ready]", { state: "attached" });
      const at = (name) => page.locator(`[data-case="${name}"]`);

      // 고른 채 비활성이면 강조색으로 채우지 않는다. 채우면 GrayText 글자를 읽을 수 없다.
      for (const name of ["비활성 토글", "비활성 칩", "비활성 세그먼트", "비활성 가지"]) {
        const { highlight, other } = await countColors(page, at(name));
        expect(highlight, name).toBe(0);
        expect(other, name).toBeGreaterThan(50);
      }
      for (const name of ["점", "로딩 점", "가린 번호", "시트 손잡이"]) expect((await countColors(page, at(name))).other, name).toBeGreaterThan(4);

      // 창을 나누는 선은 늘 보이고, 포커스하면 강조색이 붙는다.
      for (const name of ["옆으로 나눈 경계", "위아래로 나눈 경계"]) {
        const handle = at(name).getByRole("separator");
        expect((await countColors(page, handle)).other, name).toBeGreaterThan(30);
        expect((await countColors(page, at(name))).highlight, name).toBe(0);
        await handle.focus();
        expect((await countColors(page, at(name))).highlight, name).toBeGreaterThan(30);
        await handle.blur();
      }

      // 채운 바탕 위의 상태 점은 글자와 같은 색으로 남는다.
      const [fill, text] = await at("고른 항목의 점").locator('[data-ui="status-dot-mark"]')
        .evaluate((element) => [getComputedStyle(element).backgroundColor, getComputedStyle(element.closest('[data-ui="side-nav-item"]')).color]);
      expect(fill).toBe(text);

      // 지금 프리셋만 채우고, 저장하지 않은 변경은 점으로 남긴다.
      const presets = at("프리셋").locator("[aria-pressed]");
      expect((await countColors(page, presets.nth(0))).highlight).toBe(0);
      expect((await countColors(page, presets.nth(1))).highlight).toBeGreaterThan(50);
      expect((await countColors(page, at("프리셋").locator(".bg-error"))).other).toBeGreaterThan(8);

      // 포커스가 없을 때는 윤곽선이 없어야 포커스와 구분된다.
      for (const trigger of await at("띄운 라벨").getByRole("combobox").all())
        expect(await trigger.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe("none");
      for (const slot of ["chat-typing", "modal-sub-view", "app-shell-navigation"])
        expect(await at("그림자로만 떠 있던 판").locator(`[data-ui="${slot}"]`).evaluate((element) => getComputedStyle(element).outlineStyle), slot).toBe("solid");

      // 포커스하면 누르는 자리에만 강조색 윤곽선이 생긴다. 둘레의 틀까지 그리면 강조색을 덮는다.
      await page.keyboard.press("Shift");
      const floating = at("띄운 라벨").getByRole("combobox").first();
      await floating.focus();
      expect(await floating.evaluate((element) => [element, element.closest("[data-floating-label]")].map((node) => getComputedStyle(node).outlineStyle))).toEqual(["solid", "none"]);

      const dial = at("펼치는 버튼");
      await dial.getByRole("button", { name: "만들기" }).focus();
      await page.keyboard.press("Enter");
      const items = dial.getByRole("menuitem");
      await expect.poll(() => items.nth(0).evaluate((element) => element === document.activeElement)).toBe(true);
      const outlineOf = (item) => item.locator('[data-ui="speed-dial-action"]').evaluate((element) => getComputedStyle(element).outlineStyle);
      expect([await outlineOf(items.nth(0)), await outlineOf(items.nth(1))]).toEqual(["solid", "none"]);
      await page.keyboard.press("Escape");

      const [ink, paper] = await at("바뀐 낱말").locator("mark").first()
        .evaluate((element) => [getComputedStyle(element).color, getComputedStyle(element).backgroundColor]);
      expect(ink).not.toBe(paper);

      // 고른 값이 고를 수 없는 날이면 강조색으로 채우지 않는다.
      for (const [name, cell] of [["지난 날", "picker-day"], ["지난 달", "picker-month"]]) {
        await page.getByRole("button", { name, exact: true }).click();
        const chosen = page.locator(`[data-ui="${cell}"][data-selected]`);
        await chosen.waitFor();
        expect((await countColors(page, chosen)).highlight, name).toBe(0);
        await page.keyboard.press("Escape");
        await page.getByRole("dialog").waitFor({ state: "detached" });
      }

      // 앱의 입력 옆에 둔 활성 버튼과, 한쪽 버튼만 비활성인 입력의 라벨은 그대로다.
      const colorOf = (locator) => locator.evaluate((element) => getComputedStyle(element).color);
      const plain = await colorOf(at("보통 글자").locator("span"));
      expect(await colorOf(at("비활성 입력 옆").getByRole("button"))).toBe(await colorOf(at("활성 버튼").getByRole("button")));
      expect(await colorOf(at("숫자 라벨").getByText("수량"))).toBe(plain);
      expect(await colorOf(at("비활성 체크박스").getByText("라벨"))).not.toBe(plain);
      await page.keyboard.press("Shift");
      await at("입력 옆").locator("input").focus();
      expect(await at("입력 옆").getByRole("button").evaluate((element) => getComputedStyle(element).outlineStyle)).toBe("none");
    } finally { await page.close(); }
  });
});
