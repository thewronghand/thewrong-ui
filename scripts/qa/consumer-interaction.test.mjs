import { resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";

let fixture;
let browser;
let base;

beforeAll(async () => {
  fixture = await startFixtureBrowser();
  ({ browser, base } = fixture);
}, 30000);

afterAll(() => fixture?.close());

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

  describe("Slider 스냅과 값 툴팁", () => {
    async function openSlider(name) {
      const page = await open();
      const slider = page.getByRole("slider", { name, exact: true });
      await slider.scrollIntoViewIfNeeded();
      const box = await slider.boundingBox();
      // 네이티브 thumb 중심은 양 끝에서 반지름(8px)만큼 안쪽에서 움직인다.
      const at = (value, padding = 0) => box.x + padding + 8 + ((value + 30) / 36) * (box.width - padding * 2 - 16);
      const y = box.y + box.height / 2;
      const value = async () => Number(await slider.inputValue());
      const tooltip = () => page.evaluate(async () => {
        // React는 pointermove 갱신을 미룬다. 느린 기계에서는 두 프레임 안에도 끝나지 않으므로, 읽은 값은 expect.poll로 확인한다.
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        const node = document.querySelector("[aria-hidden=true].z-floating");
        if (!node) return null;
        const rect = node.getBoundingClientRect();
        return { text: node.textContent, center: rect.left + rect.width / 2, bottom: rect.bottom };
      });
      return { page, slider, box, at, y, value, tooltip };
    }

    it("끌어서 0에 붙인 뒤 손을 떼면 방향키로 한 칸씩 벗어난다", async () => {
      for (const name of ["스냅 음량", "전파 막힌 음량"]) {
        const { page, at, y, value } = await openSlider(name);
        try {
          await page.mouse.move(at(-10), y);
          await page.mouse.down();
          await page.mouse.move(at(-0.5), y, { steps: 4 });
          expect(await value()).toBe(0);
          await page.mouse.move(at(3), y, { steps: 4 });
          expect(await value()).toBe(3);
          await page.mouse.move(at(0.5), y, { steps: 4 });
          expect(await value()).toBe(0);
          await page.mouse.up();
          await page.keyboard.press("ArrowRight");
          expect(await value()).toBe(0.5);
          await page.keyboard.press("ArrowLeft");
          await page.keyboard.press("ArrowLeft");
          expect(await value()).toBe(-0.5);
        } finally { await page.close(); }
      }
    });

    it("올려 둘 때 보인 값과 눌렀을 때 값이 같고 툴팁은 그 위치 위에 뜬다", async () => {
      const { page, box, at, y, value, tooltip } = await openSlider("스냅 음량");
      try {
        for (const target of [-25, -3, -0.5, 0.5, 5]) {
          await page.mouse.move(at(target), y);
          const center = at(Math.abs(target) < 1 ? 0 : target);
          await expect.poll(async () => Math.abs((await tooltip())?.center - center)).toBeLessThan(1.5);
          const shown = await tooltip();
          expect(shown.bottom).toBeLessThanOrEqual(box.y);
          await page.mouse.down();
          await page.mouse.up();
          expect(shown.text).toBe(`${await value()} dB`);
        }
      } finally { await page.close(); }
    });

    it("끄는 동안에는 입력 밖에서도 현재 값을 보이고 밖에서 놓으면 사라진다", async () => {
      for (const name of ["스냅 음량", "전파 막힌 음량"]) {
        const { page, at, y, box, value, tooltip } = await openSlider(name);
        try {
          await page.mouse.move(at(-20), y);
          await page.mouse.down();
          await page.mouse.move(at(-5), box.y - 60, { steps: 4 });
          expect(await value()).toBe(-5);
          await expect.poll(async () => (await tooltip())?.text).toBe("-5 dB");
          await page.mouse.up();
          await expect.poll(tooltip).toBeNull();
        } finally { await page.close(); }
      }
    });

    it("끄는 동안에는 포인터 자리가 아니라 소비자가 정한 현재 값을 보이고, 도중에 꺼지면 사라진다", async () => {
      const { page, slider, at, y, value, tooltip } = await openSlider("상한 음량");
      try {
        await page.mouse.move(at(-20), y);
        await page.mouse.down();
        await page.mouse.move(at(0), y, { steps: 4 });
        expect(await value()).toBe(-10);
        await expect.poll(async () => (await tooltip())?.text).toBe("-10 dB");
        await page.mouse.up();
        await page.keyboard.press("ArrowLeft");
        await expect.poll(async () => (await tooltip())?.text).toBe("-10.5 dB");
        await slider.press("l");
        await expect.poll(tooltip).toBeNull();
      } finally { await page.close(); }
    });

    it("valueTooltip을 켜지 않으면 올리거나 끌거나 키보드로 움직여도 툴팁이 없다", async () => {
      const { page, at, y, value, tooltip } = await openSlider("툴팁 없는 음량");
      try {
        await page.mouse.move(at(-5), y);
        await expect.poll(tooltip).toBeNull();
        await page.mouse.down();
        await page.mouse.move(at(-3), y, { steps: 3 });
        expect(await value()).toBe(-3);
        await expect.poll(tooltip).toBeNull();
        await page.mouse.up();
        await page.keyboard.press("ArrowRight");
        await expect.poll(tooltip).toBeNull();
      } finally { await page.close(); }
    });

    it("키보드 포커스 중에는 현재 값을 보이고 포인터가 지나가도 남으며 Escape와 blur로 사라진다", async () => {
      const { page, slider, at, y, box, tooltip } = await openSlider("스냅 음량");
      try {
        await page.keyboard.press("Shift");
        await slider.focus();
        await expect.poll(async () => (await tooltip())?.text).toBe("-10 dB");
        await page.keyboard.press("ArrowRight");
        await expect.poll(async () => (await tooltip())?.text).toBe("-9.5 dB");
        await page.mouse.move(at(-20), y);
        await expect.poll(async () => (await tooltip())?.text).toBe("-20 dB");
        await page.mouse.move(at(-20), box.y - 60);
        await expect.poll(async () => (await tooltip())?.text).toBe("-9.5 dB");
        await page.keyboard.press("Escape");
        await expect.poll(tooltip).toBeNull();
        await page.keyboard.press("ArrowRight");
        await expect.poll(async () => (await tooltip())?.text).toBe("-9 dB");
        await page.getByRole("button", { name: "슬라이더 밖" }).focus();
        await expect.poll(tooltip).toBeNull();
      } finally { await page.close(); }
    });

    it("마우스로 누른 뒤 값과 상관없는 키를 눌러도 포인터가 떠나면 사라지고 창을 바꿨다 돌아와도 뜨지 않는다", async () => {
      const { page, slider, at, y, box, tooltip } = await openSlider("스냅 음량");
      // 창이 포커스를 잃으면 activeElement는 그대로인 채 blur가 온다.
      const switchWindow = () => slider.evaluate((node) => {
        node.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
        node.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
      });
      try {
        await page.mouse.click(at(-20), y);
        await page.keyboard.press("a");
        // 브라우저가 :focus-visible을 켜는 경우를 본다. Firefox는 켜지 않는다.
        if (engine !== "firefox") expect(await slider.evaluate((node) => node.matches(":focus-visible"))).toBe(true);
        await page.mouse.move(at(-20), box.y - 60);
        await expect.poll(tooltip).toBeNull();
        await switchWindow();
        await expect.poll(tooltip).toBeNull();
        await page.mouse.move(at(-20), y);
        await page.mouse.down();
        await page.mouse.move(at(-15), box.y - 60, { steps: 4 });
        await page.keyboard.press("a");
        await page.mouse.up();
        await expect.poll(tooltip).toBeNull();
        await page.keyboard.press("ArrowRight");
        await expect.poll(async () => (await tooltip())?.text).toBe("-14.5 dB");
        await switchWindow();
        await expect.poll(async () => (await tooltip())?.text).toBe("-14.5 dB");
        await page.mouse.click(at(-20), y);
        await page.mouse.move(at(-20), box.y - 60);
        await expect.poll(tooltip).toBeNull();
        await page.keyboard.press("ArrowRight");
        await expect.poll(async () => (await tooltip())?.text).toBe("-19.5 dB");
        await page.keyboard.press("Escape");
        await page.mouse.move(at(-20), y);
        await page.mouse.move(at(-20), box.y - 60);
        await expect.poll(tooltip).toBeNull();
      } finally { await page.close(); }
    });

    it("방향키로 띄운 툴팁은 다른 키를 누르거나 초점이 떠나면 사라지고 그 뒤 포인터가 지나가도 남지 않는다", async () => {
      const { page, slider, at, y, box, tooltip } = await openSlider("스냅 음량");
      const passOver = async () => {
        await page.mouse.move(at(-20), y);
        await expect.poll(async () => (await tooltip())?.text).toBe("-20 dB");
        await page.mouse.move(at(-20), box.y - 60);
      };
      try {
        await slider.focus();
        await page.keyboard.press("ArrowRight");
        await expect.poll(async () => (await tooltip())?.text).toBe("-9.5 dB");
        await page.keyboard.press("Shift");
        await expect.poll(async () => (await tooltip())?.text).toBe("-9.5 dB");
        await page.keyboard.press("a");
        await expect.poll(tooltip).toBeNull();
        await passOver();
        await expect.poll(tooltip).toBeNull();
        await page.keyboard.press("ArrowRight");
        await expect.poll(async () => (await tooltip())?.text).toBe("-9 dB");
        await page.getByRole("button", { name: "슬라이더 밖" }).evaluate((node) => node.focus({ preventScroll: true }));
        await expect.poll(tooltip).toBeNull();
        await passOver();
        await expect.poll(tooltip).toBeNull();
      } finally { await page.close(); }
    });

    it("포인터가 떠나면 사라지고 꺼진 슬라이더에서는 뜨지 않는다", async () => {
      const { page, at, y, box, tooltip } = await openSlider("스냅 음량");
      try {
        await page.mouse.move(at(-20), y);
        await expect.poll(tooltip).not.toBeNull();
        await page.mouse.move(at(-20), box.y - 60);
        await expect.poll(tooltip).toBeNull();
        for (const name of ["꺼진 음량", "꺼진 묶음 음량"]) {
          const off = await page.getByRole("slider", { name, exact: true }).boundingBox();
          await page.mouse.move(off.x + 100, off.y + off.height / 2);
          await page.mouse.down();
          await expect.poll(tooltip).toBeNull();
          await page.mouse.up();
        }
      } finally { await page.close(); }
    });

    it("여백을 준 슬라이더도 올려 둔 위치와 눌렀을 때 값이 맞는다", async () => {
      const { page, at, y, value, tooltip } = await openSlider("여백 음량");
      try {
        for (const target of [-29, 2]) {
          await page.mouse.move(at(target, 24), y);
          await expect.poll(async () => Math.abs((await tooltip())?.center - at(target, 24))).toBeLessThan(1.5);
          const shown = await tooltip();
          await page.mouse.down();
          await page.mouse.up();
          expect(await value()).toBe(target);
          expect(shown.text).toBe(`${target} dB`);
        }
      } finally { await page.close(); }
    });

    it("눈금은 0의 thumb 중심에 있고 소비자 이벤트 핸들러도 불린다", async () => {
      const { page, slider, at, y, box } = await openSlider("스냅 음량");
      try {
        await page.mouse.move(at(-20), y);
        await page.mouse.down();
        await page.mouse.up();
        await page.keyboard.press("ArrowRight");
        await page.mouse.move(at(-20), box.y - 60);
        await page.getByRole("button", { name: "슬라이더 밖" }).focus();
        expect((await page.getByTestId("slider-events").textContent()).trim().split(" ")).toEqual(["move", "down", "focus", "key", "leave", "blur"]);
        const mark = await slider.evaluate((element) => {
          const style = getComputedStyle(element);
          const [, percent, px] = style.backgroundPosition.match(/calc\(([\d.]+)% ([+-] [\d.]+)px\)/);
          const size = parseFloat(style.backgroundSize);
          return { image: style.backgroundImage, center: (Number(percent) / 100) * (element.clientWidth - size) + Number(px.replace(" ", "")) + size / 2 };
        });
        expect(mark.image).toContain("linear-gradient");
        expect(Math.abs(box.x + mark.center - at(0))).toBeLessThan(0.5);
      } finally { await page.close(); }
    });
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
      // 키보드로 열면 activeIndex는 즉시 정해지지만 첫 옵션으로의 DOM 포커스 이동은 다음 프레임에 일어난다
      // (floating-ui, develop부터 같은 동작). 실제 포커스가 옮겨진 뒤에 다음 키를 누른다.
      await expect.poll(() => activeLabel(page, "plain")).toBe("기본 항목");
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
      // 권장 흐름: 액션이 빠지고 status("37%")로 바뀐 비활성 옵션도 활성인 동안 활성 배경을 유지한다.
      const progressing = page.getByRole("option", { name: "미설치 항목 37%", exact: true });
      expect(await activeLabel(page, "plain")).toBe("미설치 항목");
      expect(await progressing.evaluate((element) => getComputedStyle(element).backgroundColor)).not.toBe("rgba(0, 0, 0, 0)");
      // status가 false인 옵션은 빈 상태 자리를 만들지 않는다.
      expect(await page.getByRole("option", { name: "기본 항목", exact: true }).locator("span").count()).toBe(0);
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
      // 방금 고른 항목에서 시작한다.
      await expect.poll(() => activeLabel(page, "plain")).toBe("선택 가능 항목");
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
      await expect.poll(() => installing.evaluate((element) => getComputedStyle(element).backgroundColor)).not.toBe("rgba(0, 0, 0, 0)");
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
  // 활성 옵션(activeIndex)이 DOM에 실제로 있는지. 검색형은 aria-activedescendant 대상,
  // 일반은 activeIndex가 반영되는 tabindex="0" 옵션이 정확히 하나이고 그 옵션이 포커스를 가졌는지로 본다
  // (포커스만 보면 activeIndex가 빈 칸으로 가도 이전 옵션에 포커스가 남아 통과할 수 있다).
  const target = (page, name) => page.evaluate((label) => {
    const trigger = document.querySelector(`[aria-label="${label}"]`);
    let element = null;
    if (label === "축소 검색") {
      const id = trigger.getAttribute("aria-activedescendant");
      element = id ? document.getElementById(id) : null;
    } else {
      const active = document.querySelectorAll('[role=listbox] [role=option][tabindex="0"]');
      element = active.length === 1 && active[0] === document.activeElement ? active[0] : null;
    }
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

describe("플로팅 라벨(labelMode)", () => {
  // 라벨 세로 중심이 프레임 위 테두리에 있으면 떠오른 상태, 프레임 세로 가운데면 쉬는 상태.
  // 노치: legend 안 사본(span)의 오른쪽 끝이 떠오른 라벨 오른쪽 끝과 맞고, 쉬는 동안은 폭이 0에 가깝다.
  const geometry = (page, name) => page.evaluate((labelText) => {
    const label = [...document.querySelectorAll("[data-testid=floating] label")].find((element) => element.textContent === labelText);
    const frame = label.closest("[data-floating-label]");
    const legend = frame.querySelector("legend");
    const copy = legend.firstElementChild;
    const l = label.getBoundingClientRect();
    const f = frame.getBoundingClientRect();
    const g = legend.getBoundingClientRect();
    const c = copy.getBoundingClientRect();
    const center = l.top + l.height / 2;
    return {
      state: Math.abs(center - f.top) < 2 ? "floated" : Math.abs(center - (f.top + f.height / 2)) < 2 ? "resting" : `other:${center - f.top}/${f.height}`,
      fontSize: getComputedStyle(label).fontSize,
      insideField: l.left >= f.left && l.right <= f.right,
      notchOpen: g.width > 1,
      notchMatchesLabel: Math.abs(Math.min(c.right, g.right) - l.right) < 2,
      outline: getComputedStyle(frame.querySelector("fieldset")).borderTopColor,
      frameFloated: frame.dataset.floated,
    };
  }, name);
  // 시맨틱 색 변수를 실제 계산값(rgb)으로 — 유틸 클래스 생성 여부와 무관하게 비교한다.
  const colorOf = (page, variable) => page.evaluate((name) => {
    const probe = document.createElement("div");
    probe.style.color = `var(${name})`;
    document.body.append(probe);
    const value = getComputedStyle(probe).color;
    probe.remove();
    return value;
  }, variable);
  const noTransition = (page) => page.addStyleTag({ content: "*, *::before, *::after { transition: none !important }" });

  it("Select: 값이 없으면 필드 안에서 쉬고, 포커스·열림·값이 있으면 위 테두리 노치로 떠오른다", async () => {
    const page = await open();
    try {
      await noTransition(page);
      const root = page.getByTestId("floating");
      // label for 연결로 접근성 이름이 유지된다(getByRole이 이름으로 찾음).
      const trigger = root.getByRole("combobox", { name: "보컬 모델" });
      const resting = await geometry(page, "보컬 모델");
      expect(resting).toMatchObject({ state: "resting", fontSize: "14px", insideField: true, notchOpen: false, frameFloated: "false" });
      expect(resting.outline).toBe(await colorOf(page, "--color-border-subtle"));
      // 쉬는 동안 placeholder는 그리지 않는다(라벨이 그 자리를 대신).
      expect(await trigger.locator("span").first().textContent()).toBe("");
      await trigger.focus();
      const focused = await geometry(page, "보컬 모델");
      expect(focused).toMatchObject({ state: "floated", fontSize: "12px", notchOpen: true, notchMatchesLabel: true, frameFloated: "true" });
      expect(focused.outline).toBe(await colorOf(page, "--color-border-primary"));
      expect(await trigger.locator("span").first().textContent()).toBe("모델 선택");
      await trigger.click();
      await page.getByRole("listbox").waitFor();
      expect((await geometry(page, "보컬 모델")).state).toBe("floated");
      await page.getByRole("option", { name: "banana" }).click();
      expect(await root.getByTestId("floating-value").textContent()).toBe("banana");
      await page.locator("body").click({ position: { x: 1, y: 1 } });
      expect(await trigger.evaluate((element) => element === document.activeElement)).toBe(false);
      expect(await geometry(page, "보컬 모델")).toMatchObject({ state: "floated", notchOpen: true, notchMatchesLabel: true });
      // 배경 띠 없이 노치로 테두리를 끊는다 — 라벨 배경은 투명.
      expect(await page.locator('[data-testid=floating] label:text-is("보컬 모델")').evaluate((element) => getComputedStyle(element).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
    } finally { await page.close(); }
  });

  it("Select·MultiSelect는 필드 가장자리 패딩을 눌러도 트리거가 받는다(일반은 열리고 검색형은 입력에 포커스)", async () => {
    const page = await open();
    try {
      await noTransition(page);
      const edge = (text) => page.locator(`[data-testid=floating] label:text-is("${text}")`).evaluate((label) => {
        const frame = label.closest("[data-floating-label]");
        frame.scrollIntoView({ block: "center" });
        const box = frame.getBoundingClientRect();
        return { x: box.left + 3, y: box.top + box.height / 2 };
      });
      for (const text of ["보컬 모델", "다중 모델"]) {
        const point = await edge(text);
        await page.mouse.click(point.x, point.y);
        await page.getByRole("listbox").waitFor();
        await page.keyboard.press("Escape");
        await page.getByRole("listbox").waitFor({ state: "detached" });
      }
      const point = await edge("검색 모델");
      await page.mouse.click(point.x, point.y);
      expect(await page.getByTestId("floating").getByRole("combobox", { name: "검색 모델" }).evaluate((element) => element === document.activeElement)).toBe(true);
    } finally { await page.close(); }
  });

  it("Select 검색형도 같은 규칙으로 떠오르고 입력 placeholder는 쉬는 동안 없다", async () => {
    const page = await open();
    try {
      await noTransition(page);
      const input = page.getByTestId("floating").getByRole("combobox", { name: "검색 모델" });
      expect((await geometry(page, "검색 모델")).state).toBe("resting");
      expect(await input.getAttribute("placeholder")).toBeNull();
      await input.click();
      expect((await geometry(page, "검색 모델")).state).toBe("floated");
      expect(await input.getAttribute("placeholder")).toBe("검색");
      await input.fill("ki");
      await page.getByRole("option", { name: "kiwi" }).click();
      await page.locator("body").click({ position: { x: 1, y: 1 } });
      expect((await geometry(page, "검색 모델")).state).toBe("floated");
      expect(await input.inputValue()).toBe("kiwi");
    } finally { await page.close(); }
  });

  it("값이 있는 비활성은 떠오른 상태로 그리고 floatingLabelFilled면 라벨 뒤를 필드색으로 채우며, box 외 variant는 labelOption대로 그린다", async () => {
    const page = await open();
    try {
      await noTransition(page);
      expect(await geometry(page, "비활성 모델")).toMatchObject({ state: "floated", notchOpen: true });
      const bg = (text) => page.locator(`[data-testid=floating] label:text-is("${text}")`).evaluate((element) => getComputedStyle(element).backgroundColor);
      expect(await bg("비활성 모델")).toBe("rgba(0, 0, 0, 0)");
      expect(await bg("채움 모델")).toBe(await colorOf(page, "--color-bg-disabled"));
      const line = await page.evaluate(() => {
        const label = [...document.querySelectorAll("[data-testid=floating] label")].find((element) => element.textContent === "라인 모델");
        const trigger = document.getElementById(label.htmlFor);
        return { above: label.getBoundingClientRect().bottom <= trigger.getBoundingClientRect().top, framed: Boolean(trigger.closest("[data-floating-label]")) };
      });
      expect(line).toEqual({ above: true, framed: false });
    } finally { await page.close(); }
  });

  it("조상의 이름 없는 .group 안 다른 입력에 포커스해도 라벨·테두리는 쉬는 상태를 유지한다", async () => {
    const page = await open();
    try {
      await noTransition(page);
      const before = await geometry(page, "보컬 모델");
      await page.getByRole("textbox", { name: "조상 그룹 입력" }).focus();
      const after = await geometry(page, "보컬 모델");
      expect(after).toEqual(before);
      expect(after.state).toBe("resting");
      const trigger = page.getByTestId("floating").getByRole("combobox", { name: "보컬 모델" });
      expect(await trigger.locator("span").first().textContent()).toBe("");
      await trigger.focus();
      expect((await geometry(page, "보컬 모델")).state).toBe("floated");
    } finally { await page.close(); }
  });

  it("쉬는 라벨 글자는 트리거 텍스트 영역 안에서 말줄임해 suffix·아이콘·badge 슬롯과 겹치지 않는다", async () => {
    const page = await open();
    try {
      await noTransition(page);
      // measured: Select·MultiSelect는 텍스트 영역 실측 폭 + 라벨 여백으로 상한을 정하므로 말줄임 중 글자 영역 오른쪽 끝이
      // 텍스트 영역 끝과 맞아야 한다(넘치면 슬롯과 겹침, 모자라면 상한 계산이 라벨 여백과 어긋남).
      // Input은 측정 없이 입력 칸 폭(max-w-full)이 상한이라 겹치지 않기만 보면 된다.
      // "여백 토큰" 두 개는 조상에서 --spacing-control-pad-mini를 4px로 바꾼 필드 — 라벨 여백과 상한이 같은 변수를 따라야 한다.
      const cases = [
        ["슬롯과 함께 쓰는 아주 긴 플로팅 라벨 텍스트", true],
        ["검색 슬롯과 함께 쓰는 아주 긴 플로팅 라벨 텍스트", true],
        ["슬롯과 함께 쓰는 아주 긴 입력 플로팅 라벨", false],
        ["여백 토큰을 바꾼 아주 긴 플로팅 라벨 텍스트", true],
        ["여백 토큰을 바꾼 검색 아주 긴 플로팅 라벨 텍스트", true],
      ];
      for (const [text, measured] of cases) {
        const result = await page.locator(`[data-testid=floating] label:text-is("${text}")`).evaluate((label) => {
          const target = document.getElementById(label.htmlFor);
          const textArea = target.tagName === "INPUT" ? target : target.querySelector("span");
          const style = getComputedStyle(label);
          const l = label.getBoundingClientRect();
          const t = textArea.getBoundingClientRect();
          return {
            // 라벨 상자의 좌우 여백(px-control-pad-mini)을 뺀 글자 영역 기준.
            contentLeft: l.left + parseFloat(style.paddingLeft) - t.left,
            contentRight: l.right - parseFloat(style.paddingRight) - t.right,
            truncated: label.scrollWidth > label.clientWidth,
            padding: style.paddingLeft,
          };
        });
        if (measured) expect(Math.abs(result.contentRight)).toBeLessThanOrEqual(0.5);
        else expect(result.contentRight).toBeLessThanOrEqual(0.5);
        expect(result.padding).toBe(text.startsWith("여백 토큰") ? "4px" : "8px");
        expect(Math.abs(result.contentLeft)).toBeLessThanOrEqual(0.5);
        expect(result.truncated).toBe(true);
      }
    } finally { await page.close(); }
  });

  it("MultiSelect도 같은 노치 계약으로 떠오른다", async () => {
    const page = await open();
    try {
      await noTransition(page);
      const trigger = page.getByTestId("floating").getByRole("combobox", { name: "다중 모델" });
      expect(await geometry(page, "다중 모델")).toMatchObject({ state: "resting", notchOpen: false });
      expect(await trigger.locator("span").first().textContent()).toBe("");
      await trigger.focus();
      expect(await geometry(page, "다중 모델")).toMatchObject({ state: "floated", notchOpen: true, notchMatchesLabel: true });
      expect(await trigger.locator("span").first().textContent()).toBe("여러 개 선택");
      await trigger.click();
      await page.getByRole("option", { name: "cherry" }).click();
      await page.keyboard.press("Escape");
      await page.locator("body").click({ position: { x: 1, y: 1 } });
      expect((await geometry(page, "다중 모델")).state).toBe("floated");
    } finally { await page.close(); }
  });

  it("Input: 포커스·값이 있으면 떠오르고 placeholder는 포커스됐고 값이 없을 때만 보이며, prefix가 있으면 노치가 prefix까지 덮는다", async () => {
    const page = await open();
    try {
      await noTransition(page);
      const input = page.getByTestId("floating").getByRole("textbox", { name: "입력 모델" });
      expect(await geometry(page, "입력 모델")).toMatchObject({ state: "resting", fontSize: "14px", notchOpen: false });
      expect(await input.getAttribute("placeholder")).toBeNull();
      await input.focus();
      expect(await geometry(page, "입력 모델")).toMatchObject({ state: "floated", fontSize: "12px", notchOpen: true, notchMatchesLabel: true });
      expect(await input.getAttribute("placeholder")).toBe("이름 입력");
      await input.fill("홍길동");
      expect(await input.getAttribute("placeholder")).toBeNull();
      await page.locator("body").click({ position: { x: 1, y: 1 } });
      expect((await geometry(page, "입력 모델")).state).toBe("floated");
      // prefix 있는 필드: 떠오른 라벨은 prefix 뒤(입력 칸 시작)에 있고, 노치는 prefix부터 라벨 끝까지 열린다.
      await page.getByTestId("floating").getByRole("textbox", { name: "금액" }).focus();
      expect(await geometry(page, "금액")).toMatchObject({ state: "floated", notchOpen: true, notchMatchesLabel: true });
      const notch = await page.locator('[data-testid=floating] label:text-is("금액")').evaluate((label) => {
        const frame = label.closest("[data-floating-label]");
        const prefix = frame.querySelector(":scope > span").getBoundingClientRect();
        const legend = frame.querySelector("legend").getBoundingClientRect();
        return { prefixCovered: legend.left <= prefix.left, labelAfterPrefix: label.getBoundingClientRect().left + parseFloat(getComputedStyle(label).paddingLeft) >= prefix.right };
      });
      expect(notch).toEqual({ prefixCovered: true, labelAfterPrefix: true });
    } finally { await page.close(); }
  });
});

describe("Tooltip 여러 줄·빈 내용", () => {
  async function description(page, name) {
    const cdp = await page.context().newCDPSession(page);
    const { root } = await cdp.send("DOM.getDocument", { depth: -1 });
    const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector: `[data-tooltip-probe="${name}"]` });
    const { node } = await cdp.send("DOM.describeNode", { nodeId });
    await cdp.send("Accessibility.enable");
    const { nodes } = await cdp.send("Accessibility.getFullAXTree");
    await cdp.detach();
    return nodes.find((item) => item.backendDOMNodeId === node.backendNodeId)?.description?.value ?? null;
  }

  it("문자열은 한 줄 모양을 유지하고 ReactNode는 최대 폭 안에서 여러 줄로 그리며 그 내용이 설명으로 낭독된다", async () => {
    const page = await open();
    try {
      const section = page.getByRole("region", { name: "툴팁" });
      for (const name of ["한 줄", "여러 줄"]) {
        await section.getByRole("button", { name }).evaluate((element, probe) => element.setAttribute("data-tooltip-probe", probe), name);
      }
      await section.getByRole("button", { name: "한 줄" }).hover();
      const single = page.getByRole("tooltip");
      await single.waitFor();
      const singleStyle = await single.evaluate((element) => ({ whiteSpace: getComputedStyle(element).whiteSpace, fontSize: getComputedStyle(element).fontSize, height: element.getBoundingClientRect().height }));
      expect(singleStyle.whiteSpace).toBe("nowrap");
      expect(singleStyle.fontSize).toBe("12px");
      // 한 줄 툴팁의 트리거는 aria-describedby로 툴팁을 가리킨다(기존과 같음).
      expect(await single.textContent()).toBe("한 줄 툴팁 내용입니다");
      await page.mouse.move(0, 0);
      await single.waitFor({ state: "detached" });

      // 키보드 포커스로도 열린다. 내용(ul/li)의 텍스트가 설명으로 계산된다.
      await section.getByRole("button", { name: "여러 줄" }).focus();
      const multi = page.getByRole("tooltip");
      await multi.waitFor();
      const box = await multi.evaluate((element) => ({ whiteSpace: getComputedStyle(element).whiteSpace, width: element.getBoundingClientRect().width, height: element.getBoundingClientRect().height, items: element.querySelectorAll("li").length }));
      expect(box.whiteSpace).toBe("normal");
      expect(box.width).toBeLessThanOrEqual(320);
      expect(await multi.evaluate((element) => getComputedStyle(element).maxWidth)).toBe("320px");
      expect(box.items).toBe(3);
      expect(box.height).toBeGreaterThan(singleStyle.height * 2);
      // 설명은 포커스를 받은 버튼에 이어진다. ReactNode 내용의 텍스트가 설명으로 계산된다.
      // 접근성 트리는 Chromium의 CDP로만 읽는다.
      if (engine !== "chromium") return;
      const described = await description(page, "여러 줄");
      for (const text of ["보컬 제거 품질이 높다", "약 900MB를 내려받는다", "GPU가 없으면 느리다"]) expect(described).toContain(text);
    } finally { await page.close(); }
  });

  it("빈 내용(공백 문자열·null)은 hover·포커스에도 열리지 않고 트리거에 설명 연결을 붙이지 않는다", async () => {
    const page = await open();
    try {
      const section = page.getByRole("region", { name: "툴팁" });
      for (const name of ["빈 툴팁", "없는 툴팁"]) {
        const button = section.getByRole("button", { name });
        await button.hover();
        await button.focus();
        await page.waitForTimeout(300);
        expect(await page.getByRole("tooltip").count()).toBe(0);
        expect(await button.getAttribute("aria-describedby")).toBeNull();
        await page.mouse.move(0, 0);
      }
      // 대조: 내용이 있는 툴팁은 같은 조작으로 열린다.
      await section.getByRole("button", { name: "한 줄" }).hover();
      await page.getByRole("tooltip").waitFor();
    } finally { await page.close(); }
  });

  it("숫자 0은 React가 그리는 값이라 빈 내용이 아니다 — 열리고 0을 보여 주며 설명이 연결된다", async () => {
    const page = await open();
    try {
      const button = page.getByRole("region", { name: "툴팁" }).getByRole("button", { name: "영 툴팁" });
      await button.hover();
      const tooltip = page.getByRole("tooltip");
      await tooltip.waitFor();
      expect(await tooltip.textContent()).toBe("0");
      const describedBy = await button.getAttribute("aria-describedby");
      expect(describedBy).toBe(await tooltip.getAttribute("id"));
    } finally { await page.close(); }
  });

  it("원래 있던 설명을 남기고, 닫히면 툴팁 설명만 뗀다", async () => {
    const page = await open();
    try {
      const button = page.getByRole("region", { name: "툴팁" }).getByRole("button", { name: "설명 있는 버튼" });
      await button.focus();
      const id = await page.getByRole("tooltip").getAttribute("id");
      expect(await button.getAttribute("aria-describedby")).toBe(`own-description ${id}`);
      await page.keyboard.press("Escape");
      await page.getByRole("tooltip").waitFor({ state: "detached" });
      expect(await button.getAttribute("aria-describedby")).toBe("own-description");
    } finally { await page.close(); }
  });

  it("안에 버튼이 여럿이면 포커스된 버튼에, 없으면 감싼 span에 설명을 잇는다", async () => {
    const page = await open();
    try {
      const section = page.getByRole("region", { name: "툴팁" });
      const [first, second] = [section.getByRole("button", { name: "묶음 첫째" }), section.getByRole("button", { name: "묶음 둘째" })];
      await second.focus();
      const tooltip = page.getByRole("tooltip");
      expect(await second.getAttribute("aria-describedby")).toBe(await tooltip.getAttribute("id"));
      expect(await first.getAttribute("aria-describedby")).toBeNull();
      await second.blur();
      await tooltip.waitFor({ state: "detached" });
      expect(await second.getAttribute("aria-describedby")).toBeNull();

      const text = section.getByText("글자만", { exact: true });
      await text.hover();
      await tooltip.waitFor();
      expect(await text.getAttribute("aria-describedby")).toBe(await tooltip.getAttribute("id"));
    } finally { await page.close(); }
  });
});

describe("UnstyledButton", () => {
  async function openSection() {
    const page = await open();
    const section = page.getByRole("region", { name: "모양 없는 버튼" });
    return { page, section };
  }

  it("배경·테두리·여백을 입히지 않고 부모의 글꼴·크기·굵기·색을 상속한다", async () => {
    const { page, section } = await openSection();
    try {
      const style = await section.getByRole("button", { name: "기본 모양" }).evaluate((element) => {
        const s = getComputedStyle(element);
        return [s.backgroundColor, s.borderTopWidth, s.padding, s.fontFamily, s.fontSize, s.fontWeight, s.color, s.boxShadow];
      });
      expect(style).toEqual(["rgba(0, 0, 0, 0)", "0px", "0px", "Georgia", "19px", "700", "rgb(10, 120, 60)", "none"]);
    } finally { await page.close(); }
  });

  it("폼 안에서 기본은 제출하지 않고 type을 주면 제출한다", async () => {
    const { page, section } = await openSection();
    try {
      const button = section.getByRole("button", { name: "기본 모양" });
      await button.click();
      expect(await button.getAttribute("aria-pressed")).toBe("true");
      expect(await section.getByTestId("unstyled-submitted").textContent()).toBe("0");
      await section.getByRole("button", { name: "보내기" }).click();
      expect(await section.getByTestId("unstyled-submitted").textContent()).toBe("1");
    } finally { await page.close(); }
  });

  it("키보드 포커스에만 토큰 색 링을 그리고 inset은 안쪽에 그린다", async () => {
    const { page, section } = await openSection();
    try {
      const ring = (locator) => locator.evaluate((element) => {
        const s = getComputedStyle(element);
        return { shadow: s.boxShadow, color: s.getPropertyValue("--tw-ring-color").trim(), token: s.getPropertyValue("--color-focus-primary").trim(), outline: s.outlineStyle };
      });
      const outside = section.getByRole("button", { name: "기본 모양" });
      await outside.click();
      expect((await ring(outside)).shadow).toBe("none");
      const handle = section.getByRole("button", { name: "끌기 손잡이" });
      await page.keyboard.press("Tab");
      expect(await handle.evaluate((element) => element === document.activeElement)).toBe(true);
      const inset = await ring(handle);
      expect(inset.shadow).toMatch(/0px 0px 0px 2px inset/);
      await page.keyboard.press("Shift+Tab");
      const focused = await ring(outside);
      expect(focused.shadow).toMatch(/0px 0px 0px 2px/);
      expect(focused.shadow).not.toMatch(/0px 0px 0px 2px inset/);
      for (const result of [inset, focused]) {
        expect(result.color).toBe(result.token);
        expect(result.outline).toBe("none");
      }
    } finally { await page.close(); }
  });

  it("className으로 배치·크기·커서를 정하고 포인터·키·포커스 처리기를 그대로 전달한다", async () => {
    const { page, section } = await openSection();
    try {
      const handle = section.getByRole("button", { name: "끌기 손잡이" });
      await handle.scrollIntoViewIfNeeded();
      const layout = await handle.evaluate((element) => {
        const s = getComputedStyle(element);
        return [s.position, element.offsetLeft, element.offsetWidth, element.offsetHeight, s.cursor];
      });
      expect(layout).toEqual(["absolute", 8, 12, 40, "col-resize"]);
      const box = await handle.boundingBox();
      await page.mouse.move(box.x + 6, box.y + 20);
      await page.mouse.down();
      // 손잡이 밖으로 나가도 포인터를 잡고 있어 move·up이 온다.
      await page.mouse.move(box.x + 80, box.y + 20);
      await page.mouse.up();
      await page.keyboard.press("ArrowRight");
      expect(await section.getByTestId("unstyled-events").textContent()).toBe("down,focus,move,up,key");
    } finally { await page.close(); }
  });

  it("비활성이면 커서가 바뀌고 눌러도 실행하지 않는다", async () => {
    const { page, section } = await openSection();
    try {
      const button = section.getByRole("button", { name: "꺼진 모양" });
      expect(await button.evaluate((element) => getComputedStyle(element).cursor)).toBe("not-allowed");
      await button.click({ force: true });
      expect(await section.getByTestId("unstyled-events").textContent()).toBe("");
    } finally { await page.close(); }
  });
});

describe("EditableText", () => {
  async function openSection() {
    const page = await open();
    const section = page.getByRole("region", { name: "편집 글자" });
    const log = () => section.getByTestId("editable-log").textContent();
    const focusedName = () => page.evaluate(() => document.activeElement.getAttribute("aria-label") ?? document.activeElement.textContent);
    return { page, section, log, focusedName };
  }

  it("누르면 값이 든 입력칸이 자동 포커스로 열리고, Enter로 확정하면 새 글자로 포커스가 돌아온다", async () => {
    const { page, section, log, focusedName } = await openSection();
    try {
      await section.getByRole("button", { name: "곡 제목: 원래 제목, 수정" }).click();
      const input = section.getByRole("textbox", { name: "곡 제목" });
      expect(await input.inputValue()).toBe("원래 제목");
      expect(await focusedName()).toBe("곡 제목");
      expect(await input.getAttribute("maxlength")).toBe("10");
      await page.keyboard.press("End");
      await page.keyboard.type("!");
      expect(await section.getByTestId("editable-draft").textContent()).toBe("원래 제목!");
      await page.keyboard.press("Enter");
      await section.getByRole("button", { name: "곡 제목: 원래 제목!, 수정" }).waitFor();
      expect(await input.count()).toBe(0);
      expect(await focusedName()).toBe("곡 제목: 원래 제목!, 수정");
      expect(await log()).toBe("열림,제목:원래 제목!,닫힘");
    } finally { await page.close(); }
  });

  it("다른 곳을 누르면 한 번만 확정하고 누른 곳의 포커스를 빼앗지 않는다", async () => {
    const { page, section, log, focusedName } = await openSection();
    try {
      await section.getByRole("button", { name: /^곡 제목/ }).click();
      await section.getByRole("textbox", { name: "곡 제목" }).fill("새 제목");
      await page.getByRole("region", { name: "모양 없는 버튼" }).getByRole("button", { name: "기본 모양" }).click();
      await section.getByRole("button", { name: "곡 제목: 새 제목, 수정" }).waitFor();
      expect(await focusedName()).toBe("기본 모양");
      expect(await log()).toBe("열림,제목:새 제목,닫힘");
    } finally { await page.close(); }
  });

  it("Escape는 확정하지 않고 원래 글자로 돌아가며 다시 열면 고치던 글자가 남지 않는다", async () => {
    const { page, section, log, focusedName } = await openSection();
    try {
      await section.getByRole("button", { name: /^곡 제목/ }).click();
      await section.getByRole("textbox", { name: "곡 제목" }).fill("버릴 제목");
      await page.keyboard.press("Escape");
      expect(await focusedName()).toBe("곡 제목: 원래 제목, 수정");
      await page.keyboard.press("Enter");
      expect(await section.getByRole("textbox", { name: "곡 제목" }).inputValue()).toBe("원래 제목");
      expect(await log()).toBe("열림,닫힘,열림");
    } finally { await page.close(); }
  });

  it("고치지 않고 확정하면 onCommit을 부르지 않는다", async () => {
    const { page, section, log } = await openSection();
    try {
      await section.getByRole("button", { name: /^곡 제목/ }).click();
      await page.keyboard.press("Enter");
      expect(await log()).toBe("열림,닫힘");
    } finally { await page.close(); }
  });

  it("한글 조합 중 Enter·Escape는 무시한다", async () => {
    const { page, section, log } = await openSection();
    try {
      await section.getByRole("button", { name: /^곡 제목/ }).click();
      const input = section.getByRole("textbox", { name: "곡 제목" });
      await input.fill("조합 중");
      for (const key of ["Enter", "Escape"]) {
        await input.evaluate((element, pressed) => element.dispatchEvent(new KeyboardEvent("keydown", { key: pressed, bubbles: true, cancelable: true, isComposing: true })), key);
      }
      expect(await input.inputValue()).toBe("조합 중");
      expect(await log()).toBe("열림");
    } finally { await page.close(); }
  });

  it("Enter를 누른 채 있어도 편집이 다시 열리거나 닫히지 않는다", async () => {
    const { page, section, log } = await openSection();
    try {
      await section.getByRole("button", { name: /^곡 제목/ }).focus();
      for (let i = 0; i < 3; i++) await page.keyboard.down("Enter");
      await page.keyboard.up("Enter");
      expect(await log()).toBe("열림");
      for (let i = 0; i < 3; i++) await page.keyboard.down("Enter");
      await page.keyboard.up("Enter");
      expect(await log()).toBe("열림,닫힘");
    } finally { await page.close(); }
  });

  it("빈 값은 placeholder를 흐린 색으로 보이고 이름에 넣는다", async () => {
    const { page, section } = await openSection();
    try {
      const view = section.getByRole("button", { name: "가수: 가수 추가, 수정" });
      expect(await view.textContent()).toBe("가수 추가");
      const color = await view.evaluate((element) => {
        const probe = document.createElement("span");
        probe.style.color = "var(--color-fg-subtle)";
        document.body.append(probe);
        const expected = getComputedStyle(probe).color;
        probe.remove();
        return [getComputedStyle(element).color, expected];
      });
      expect(color[0]).toBe(color[1]);
      await view.click();
      const input = section.getByRole("textbox", { name: "가수" });
      expect(await input.getAttribute("placeholder")).toBe("가수 추가");
      await input.fill("새 가수");
      await page.keyboard.press("Enter");
      expect(await section.getByRole("button", { name: "가수: 새 가수, 수정" }).textContent()).toBe("새 가수");
    } finally { await page.close(); }
  });

  it("넘치는 글자는 최대 폭에서 말줄임하고 입력칸 폭은 containerProps를 따른다", async () => {
    const { page, section } = await openSection();
    try {
      await section.getByRole("button", { name: /^곡 제목/ }).click();
      const input = section.getByRole("textbox", { name: "곡 제목" });
      expect(await input.evaluate((element) => element.parentElement.parentElement.getBoundingClientRect().width)).toBe(192);
      await input.fill("아주아주아주긴제목이");
      await page.keyboard.press("Enter");
      const view = await section.getByRole("button", { name: /^곡 제목/ }).evaluate((element) => ({ width: element.getBoundingClientRect().width, clipped: element.scrollWidth > element.clientWidth, overflow: getComputedStyle(element).textOverflow }));
      expect(view).toEqual({ width: 44, clipped: true, overflow: "ellipsis" });
    } finally { await page.close(); }
  });

  it("저장하는 동안 읽기 전용으로 기다리고, 실패하면 고친 글자를 둔 채 편집을 유지하고, 성공하면 닫는다", async () => {
    const { page, section, log, focusedName } = await openSection();
    try {
      await section.getByRole("button", { name: "느린 곡 이름 느린 제목 바꾸기" }).click();
      const input = section.getByRole("textbox", { name: "느린 곡" });
      await input.fill("고친 제목");
      await page.keyboard.press("Enter");
      expect(await input.getAttribute("aria-busy")).toBe("true");
      expect(await input.evaluate((element) => element.readOnly)).toBe(true);
      // 기다리는 동안의 Enter·Escape·포커스 이탈은 다시 저장하거나 취소하지 않는다.
      await page.keyboard.press("Enter");
      await page.keyboard.press("Escape");
      await section.getByRole("button", { name: "저장 실패" }).click();
      await expect.poll(() => input.getAttribute("aria-busy")).toBeNull();
      expect(await input.inputValue()).toBe("고친 제목");
      expect(await log()).toBe("저장:고친 제목");
      await input.focus();
      await page.keyboard.press("Enter");
      await section.getByRole("button", { name: "저장 끝내기" }).click();
      await section.getByRole("button", { name: "느린 곡 이름 고친 제목 바꾸기" }).waitFor();
      expect(await log()).toBe("저장:고친 제목,저장:고친 제목");
      // 저장을 기다리는 사이 다른 곳으로 옮긴 포커스는 그대로 둔다.
      expect(await focusedName()).toBe("저장 끝내기");
    } finally { await page.close(); }
  });

  it("onCommit이 reject하면 편집을 유지하고 오류를 삼키지 않는다", async () => {
    const { page, section } = await openSection();
    try {
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message.replace(/^Error: /, ""))); // WebKit은 앞에 종류를 붙인다.
      await section.getByRole("button", { name: /^오류 곡/ }).click();
      const input = section.getByRole("textbox", { name: "오류 곡" });
      await input.fill("고친 제목");
      await page.keyboard.press("Enter");
      await expect.poll(() => errors).toEqual(["저장 오류"]);
      expect(await input.inputValue()).toBe("고친 제목");
      expect(await input.getAttribute("aria-busy")).toBeNull();
    } finally { await page.close(); }
  });

  it("닫힐 때 호출부가 다른 곳에 포커스를 줘도 취소한 글자를 확정하거나 두 번 확정하지 않는다", async () => {
    const { page, section, log, focusedName } = await openSection();
    try {
      const opener = section.getByRole("button", { name: "돌려주는 곡 고치기" });
      const input = section.getByRole("textbox", { name: "돌려주는 곡" });
      await opener.click();
      await input.fill("버릴 글자");
      await page.keyboard.press("Escape");
      await input.waitFor({ state: "detached" });
      expect(await focusedName()).toBe("돌려주는 곡 고치기");
      expect(await log()).toBe("닫힘");
      await opener.click();
      await page.keyboard.press("Enter");
      await input.waitFor({ state: "detached" });
      expect(await log()).toBe("닫힘,닫힘");
      await opener.click();
      await input.fill("새 글자");
      await page.keyboard.press("Enter");
      await input.waitFor({ state: "detached" });
      expect(await log()).toBe("닫힘,닫힘,확정:새 글자,닫힘");
    } finally { await page.close(); }
  });

  it("호출부가 닫지 않으면 입력칸으로 돌아온 뒤의 포커스 이탈은 다시 확정한다", async () => {
    const { page, section, log } = await openSection();
    try {
      await section.getByRole("button", { name: /^안 닫는 곡/ }).click();
      const input = section.getByRole("textbox", { name: "안 닫는 곡" });
      await input.fill("고친 글자");
      await page.keyboard.press("Escape");
      await input.blur();
      expect(await log()).toBe("");
      await input.focus();
      await input.blur();
      await expect.poll(log).toBe("안 닫힘:고친 글자");
    } finally { await page.close(); }
  });

  it("저장하는 사이 밖에서 닫고 새로 연 편집은 앞 저장이 끝나도 닫히지 않는다", async () => {
    const { page, section } = await openSection();
    try {
      const toggle = section.getByRole("button", { name: "느린 곡 여닫기" });
      const input = section.getByRole("textbox", { name: "느린 곡" });
      await toggle.click();
      await input.fill("첫 저장");
      await page.keyboard.press("Enter");
      expect(await input.getAttribute("aria-busy")).toBe("true");
      await toggle.click();
      await input.waitFor({ state: "detached" });
      await toggle.click();
      await input.fill("둘째 편집");
      // 포커스를 옮기지 않고 앞 저장을 끝낸다.
      await section.getByRole("button", { name: "저장 끝내기" }).evaluate((element) => element.click());
      await page.waitForTimeout(300);
      expect(await input.inputValue()).toBe("둘째 편집");
      expect(await input.getAttribute("aria-busy")).toBeNull();
    } finally { await page.close(); }
  });

  it("저장하는 동안 disabled를 켜도 포커스를 잃지 않고 글자로 돌아온다", async () => {
    const { page, section, focusedName } = await openSection();
    try {
      await section.getByRole("button", { name: /^잠그는 곡/ }).click();
      await section.getByRole("textbox", { name: "잠그는 곡" }).fill("잠근 제목");
      await page.keyboard.press("Enter");
      await section.getByRole("button", { name: "잠그는 곡: 잠근 제목, 수정" }).waitFor();
      expect(await focusedName()).toBe("잠그는 곡: 잠근 제목, 수정");
    } finally { await page.close(); }
  });

  it("보기 글자는 누른 채인 Enter 말고 다른 키의 기본 동작을 막지 않는다", async () => {
    const { page, section } = await openSection();
    try {
      const prevented = await section.getByRole("button", { name: /^곡 제목/ }).evaluate((element) =>
        ["Enter", "Tab", "ArrowDown"].map((key) => !element.dispatchEvent(new KeyboardEvent("keydown", { key, repeat: true, bubbles: true, cancelable: true }))));
      expect(prevented).toEqual([true, false, false]);
    } finally { await page.close(); }
  });

  it("비활성이면 열리지 않는다", async () => {
    const { page, section } = await openSection();
    try {
      const view = section.getByRole("button", { name: /^꺼진 곡/ });
      expect(await view.isDisabled()).toBe(true);
      await view.click({ force: true });
      expect(await section.getByRole("textbox", { name: "꺼진 곡" }).count()).toBe(0);
    } finally { await page.close(); }
  });

  it("editing을 밖에서 열고 닫을 수 있고, 밖에서 닫으면 확정하지 않으며 포커스는 글자로 돌아온다", async () => {
    const { page, section, log, focusedName } = await openSection();
    try {
      await section.getByRole("button", { name: "밖에서 열기" }).click();
      expect(await focusedName()).toBe("제어 곡");
      await section.getByRole("textbox", { name: "제어 곡" }).fill("버릴 글자");
      await section.getByRole("button", { name: "밖에서 닫기" }).click();
      expect(await focusedName()).toBe("제어 곡: 제어 제목, 수정");
      expect(await log()).toBe("");
      await page.keyboard.press("Enter");
      expect(await section.getByRole("textbox", { name: "제어 곡" }).inputValue()).toBe("제어 제목");
    } finally { await page.close(); }
  });

  it("모달 안에서 Escape는 편집만 취소하고 모달은 닫지 않는다", async () => {
    const { page, section } = await openSection();
    try {
      await section.getByRole("button", { name: "편집 모달 열기" }).click();
      const dialog = page.getByRole("dialog");
      await dialog.getByRole("button", { name: /^모달 곡/ }).click();
      await dialog.getByRole("textbox", { name: "모달 곡" }).fill("버릴 글자");
      await page.keyboard.press("Escape");
      await dialog.getByRole("button", { name: "모달 곡: 모달 제목, 수정" }).waitFor();
      // 같은 Escape가 모달까지 갔다면 닫히는 애니메이션 뒤 사라진다.
      await page.waitForTimeout(500);
      expect(await dialog.count()).toBe(1);
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "detached" });
    } finally { await page.close(); }
  });

  it("모달 안에서 한글 조합 중 Escape나 누른 채인 Escape도 모달을 닫지 않는다", async () => {
    const { page, section, log } = await openSection();
    try {
      await section.getByRole("button", { name: "편집 모달 열기" }).click();
      const dialog = page.getByRole("dialog");
      await dialog.getByRole("button", { name: /^모달 곡/ }).click();
      const input = dialog.getByRole("textbox", { name: "모달 곡" });
      await input.fill("조합 중");
      await input.evaluate((element) => element.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true, isComposing: true })));
      await page.waitForTimeout(500);
      expect(await input.inputValue()).toBe("조합 중");
      for (let i = 0; i < 3; i++) await page.keyboard.down("Escape");
      await page.keyboard.up("Escape");
      await dialog.getByRole("button", { name: "모달 곡: 모달 제목, 수정" }).waitFor();
      await page.waitForTimeout(500);
      expect(await dialog.count()).toBe(1);
      expect(await log()).toBe("");
    } finally { await page.close(); }
  });
});

describe("Select 키보드로 열 때 시작 위치", () => {
  // 초점(활성) 옵션의 글자. 일반형은 DOM 포커스, 검색형은 aria-activedescendant 대상을 본다.
  // 일반형도 aria-activedescendant가 먼저 바뀌고 포커스는 다음 프레임에 옮겨 간다. 그 사이에 누른 Enter는 옵션에 닿지 않는다.
  const activeLabel = (page, name) => page.evaluate((label) => {
    const trigger = document.querySelector(`[role=combobox][aria-label="${label}"]`);
    const focused = document.activeElement?.getAttribute("role") === "option" ? document.activeElement : null;
    const id = trigger.matches("input") ? trigger.getAttribute("aria-activedescendant") : null;
    return (focused ?? (id ? document.getElementById(id) : null))?.textContent ?? null;
  }, name);
  const openSection = async (name, region = "고른 값") => {
    const page = await open();
    const section = page.getByRole("region", { name: region });
    const trigger = section.getByRole("combobox", { name, exact: true });
    await trigger.scrollIntoViewIfNeeded();
    await trigger.focus();
    return {
      page,
      trigger,
      value: (key) => section.getByTestId(`preselected-${key}`).textContent(),
      text: (testId) => section.getByTestId(testId).textContent(),
      // 열린 패널을 닫거나 포커스를 옮기지 않고 누른다.
      press: (button) => section.getByRole("button", { name: button }).evaluate((element) => element.click()),
    };
  };
  const expectActive = (page, name, label) => expect.poll(() => activeLabel(page, name)).toBe(label);

  it.each([
    ["고른 일반", "plain", "Enter"],
    ["고른 일반", "plain", "Space"],
    ["고른 일반", "plain", "ArrowDown"],
    ["고른 일반", "plain", "ArrowUp"],
    ["고른 검색", "search", "ArrowDown"],
    ["고른 검색", "search", "ArrowUp"],
  ])("%s(%s): %s로 열면 고른 항목에서 시작하고 바로 Enter를 눌러도 값이 그대로다", async (name, key, openKey) => {
    const { page, value } = await openSection(name);
    try {
      await page.keyboard.press(openKey);
      await expectActive(page, name, "cherry");
      await page.keyboard.press("Enter");
      await page.getByRole("listbox").waitFor({ state: "detached" });
      expect(await value(key)).toBe("cherry");
      // 다시 열어 움직이면 고른 항목의 다음 항목으로 간다.
      await page.keyboard.press("ArrowDown");
      await expectActive(page, name, "cherry");
      await page.keyboard.press("ArrowDown");
      await expectActive(page, name, "grape");
      await page.keyboard.press("Enter");
      await expect.poll(() => value(key)).toBe("grape");
    } finally { await page.close(); }
  });

  // 느린 기기에서는 포커스가 목록으로 옮겨 가기 전에 다음 키가 온다. 프레임을 넘기지 않고 연달아 보내 재현한다.
  it.each([
    ["고른 일반", "고른 값", ["ArrowDown", "ArrowDown"], "grape"],
    ["고른 일반", "고른 값", ["ArrowDown", "ArrowUp"], "banana"],
    ["고른 일반", "고른 값", ["ArrowDown", "ArrowDown", "ArrowDown"], "kiwi"],
    ["다중 모델", "플로팅 라벨", ["ArrowDown", "ArrowDown"], "banana"],
  ])("%s(%s): 한 프레임 안에 %j를 눌러도 %s로 간다", async (name, region, keys, label) => {
    const page = await open();
    try {
      await page.getByRole("region", { name: region }).getByRole("combobox", { name, exact: true }).focus();
      const labels = await page.evaluate(async (sequence) => {
        for (const key of sequence) {
          document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
          // React의 동기 갱신은 마이크로태스크에서 끝난다. 여기서는 프레임 콜백이 끼어들지 않는다.
          for (let i = 0; i < 20; i++) await Promise.resolve();
        }
        const now = document.activeElement.textContent;
        await new Promise((done) => setTimeout(done, 200));
        return [now, document.activeElement.textContent];
      }, keys);
      expect(labels).toEqual([label, label]);
    } finally { await page.close(); }
  });

  // 전체 선택이 한 프레임이라도 늦으면 먼저 친 글자가 선택돼 다음 글자에 덮인다("grape"가 "rape"가 된다).
  it("검색형을 연 직후 화면이 늦게 그려져도 친 글자가 사라지지 않는다", async () => {
    const page = await browser.newPage();
    try {
      await page.addInitScript(() => {
        const next = window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame = (callback) => next(() => setTimeout(() => callback(performance.now()), 120));
      });
      await page.goto(`${base}tests/fixtures/consumer-interaction.html`);
      const trigger = page.getByRole("region", { name: "고른 값" }).getByRole("combobox", { name: "고른 검색", exact: true });
      await trigger.focus();
      await page.keyboard.press("ArrowDown");
      // 고른 라벨("cherry")이 선택돼 있어 첫 글자가 통째로 덮어쓴다.
      await page.keyboard.type("grape", { delay: 60 });
      await page.waitForTimeout(200); // 늦게 온 프레임 콜백까지 지나게 한다.
      expect(await trigger.inputValue()).toBe("grape");
      await page.keyboard.type("s");
      expect(await trigger.inputValue()).toBe("grapes");
    } finally { await page.close(); }
  });

  it("연 채로 onSearchChange가 생겨도 친 글자가 사라지지 않는다", async () => {
    const page = await browser.newPage();
    try {
      await page.goto(`${base}tests/fixtures/consumer-interaction.html`);
      const region = page.getByRole("region", { name: "고른 값" });
      const trigger = region.getByRole("combobox", { name: "검색을 나중에 켜는 칸", exact: true });
      await trigger.focus();
      await page.keyboard.press("ArrowDown");
      await region.getByRole("button", { name: "검색 켜기" }).evaluate((element) => element.click());
      await page.keyboard.type("grape", { delay: 30 });
      expect(await trigger.inputValue()).toBe("grape");
    } finally { await page.close(); }
  });

  it("검색어를 고치기 시작하면 고른 항목이 아니라 결과의 첫 항목에서 시작한다", async () => {
    const { page, value } = await openSection("고른 검색");
    try {
      await page.keyboard.press("ArrowDown");
      await expectActive(page, "고른 검색", "cherry");
      // a가 든 apple·banana·grape만 남는다. 고치는 동안은 활성 항목이 없다.
      await page.keyboard.type("a");
      await expectActive(page, "고른 검색", null);
      await page.keyboard.press("ArrowDown");
      await expectActive(page, "고른 검색", "apple");
      // 고른 항목이 결과에 남아 있어도(r → cherry·grape) 저절로 활성이 되지 않는다.
      await page.keyboard.press("ControlOrMeta+A");
      await page.keyboard.type("r");
      await expect.poll(() => page.getByRole("option").count()).toBe(2);
      expect(await activeLabel(page, "고른 검색")).toBe(null);
      // 다 지우면 전체 목록의 첫 항목부터다.
      await page.keyboard.press("Backspace");
      await expect.poll(() => page.getByRole("option").count()).toBe(5);
      expect(await activeLabel(page, "고른 검색")).toBe(null);
      await page.keyboard.press("ArrowDown");
      await expectActive(page, "고른 검색", "apple");
      // 닫았다 열면 다시 고른 항목이다.
      await page.keyboard.press("Escape");
      await page.getByRole("listbox").waitFor({ state: "detached" });
      await page.keyboard.press("ArrowDown");
      await expectActive(page, "고른 검색", "cherry");
      expect(await value("search")).toBe("cherry");
    } finally { await page.close(); }
  });

  it("검색형을 연 채 값을 지우면 지운 항목이 활성으로 남지 않는다", async () => {
    const { page, trigger, value } = await openSection("고른 검색");
    try {
      await page.keyboard.press("ArrowDown");
      await expectActive(page, "고른 검색", "cherry");
      // 트리거 안의 X를 누른다(같은 구역의 다른 Select에도 X가 있다).
      await trigger.locator("xpath=..").getByRole("button", { name: "선택 지우기" }).click();
      await expect.poll(() => value("search")).toBe("");
      await expectActive(page, "고른 검색", null);
      await page.getByRole("combobox", { name: "고른 검색" }).focus();
      await page.keyboard.press("ArrowDown");
      await expectActive(page, "고른 검색", "apple");
    } finally { await page.close(); }
  });

  it.each(["고른 일반", "고른 검색"])("%s: 닫힌 채 X를 눌러도 트리거에 포커스가 남는다", async (name) => {
    const { page, trigger } = await openSection(name);
    try {
      await page.keyboard.press("Escape");
      await trigger.focus();
      const clear = trigger.locator(name === "고른 검색" ? "xpath=.." : "xpath=.").getByRole("button", { name: "선택 지우기" });
      await clear.click();
      await expect.poll(() => clear.count()).toBe(0);
      expect(await trigger.evaluate((node) => node === document.activeElement)).toBe(true);
    } finally { await page.close(); }
  });

  it("닫힌 채 글자로 찾은 항목이 있으면 그 항목에서 시작한다", async () => {
    const { page, value } = await openSection("고른 일반");
    try {
      await page.keyboard.press("g");
      await page.keyboard.press("Enter");
      await expectActive(page, "고른 일반", "grape");
      await page.keyboard.press("Enter");
      await expect.poll(() => value("plain")).toBe("grape");
    } finally { await page.close(); }
  });

  it("글자로 찾은 뒤 Backspace로 값을 지우면 찾은 위치도 지운다", async () => {
    const { page, value } = await openSection("고른 일반");
    try {
      await page.keyboard.press("g");
      await page.keyboard.press("Backspace");
      await expect.poll(() => value("plain")).toBe("");
      await page.keyboard.press("Enter");
      await expectActive(page, "고른 일반", "apple");
    } finally { await page.close(); }
  });

  it.each(["Backspace", "Delete"])("비활성이면 트리거 안에서 %s를 눌러도 값을 지우지 않는다", async (key) => {
    const page = await open();
    try {
      const section = page.getByRole("region", { name: "비활성 지우기" });
      const value = () => section.getByTestId("disabled-clear").textContent();
      const pressInside = async (badge) => {
        await section.getByText(badge, { exact: true }).focus();
        await page.keyboard.press(key);
      };
      expect(await section.getByRole("button", { name: /지우기/ }).count()).toBe(0);
      await pressInside("단일 배지");
      await pressInside("다중 배지");
      // 활성으로 바꾸면 같은 자리에서 지워진다. 키가 트리거까지 닿는지 함께 확인한다.
      await section.getByRole("button", { name: "활성으로 바꾸기" }).click();
      expect(await value()).toBe("cherry,apple,cherry");
      await pressInside("단일 배지");
      await expect.poll(value).toBe(",apple,cherry");
      await pressInside("다중 배지");
      await expect.poll(value).toBe("");
    } finally { await page.close(); }
  });

  it("서버 검색으로 목록이 바뀌어도 MultiSelect가 먼저 고른 값과 이름을 지킨다", async () => {
    const { page, trigger, text } = await openSection("서버에서 여럿 고르기", "서버 검색");
    try {
      const pick = (name) => page.getByRole("option", { name, exact: true }).click();
      const search = page.locator('[data-ui="select-panel"]').getByPlaceholder("검색...");
      await trigger.click();
      await pick("apple");
      await search.fill("grape");
      await pick("grape");
      expect(await text("remote-value")).toBe("apple,grape");
      expect(await trigger.textContent()).toBe("apple, grape");
      // 전체 선택과 해제도 보이는 옵션만 바꾼다.
      await search.fill("cherry");
      await page.getByRole("button", { name: /전체 선택/ }).click();
      expect(await text("remote-value")).toBe("apple,grape,cherry");
      await page.getByRole("button", { name: /전체 해제/ }).click();
      expect(await text("remote-value")).toBe("apple,grape");
      // 닫으면 첫 목록으로 돌아가고 grape는 거기에 없다. 이름과 차례는 그대로다.
      await page.keyboard.press("Escape");
      await page.getByRole("listbox").waitFor({ state: "detached" });
      expect(await trigger.textContent()).toBe("apple, grape");
      await trigger.click();
      await pick("banana");
      await pick("apple");
      expect(await text("remote-value")).toBe("grape,banana");
      await search.fill("grape");
      await pick("grape");
      expect(await text("remote-value")).toBe("banana");
      expect(await trigger.textContent()).toBe("banana");
    } finally { await page.close(); }
  });

  it("검색형 Select는 clearable일 때만 Backspace와 Delete로 값을 지운다", async () => {
    const { page, trigger } = await openSection("비울 수 없는 검색", "비울 수 없는 칸");
    try {
      for (const key of ["Backspace", "Delete"]) {
        await page.keyboard.press(key);
        expect(await trigger.inputValue()).toBe("cherry");
      }
      // 연 뒤 검색어를 다 지우고 한 번 더 눌러도 값은 남는다.
      await page.keyboard.press("ArrowDown");
      await page.getByRole("listbox").waitFor();
      await page.keyboard.press("Backspace");
      await expect.poll(() => trigger.inputValue()).toBe("");
      await page.keyboard.press("Backspace");
      await page.keyboard.press("Escape");
      await page.getByRole("listbox").waitFor({ state: "detached" });
      expect(await trigger.inputValue()).toBe("cherry");
    } finally { await page.close(); }
  });

  it("마우스로 열어도 고른 항목에서 시작하고 긴 목록은 그 항목이 보이게 스크롤한다", async () => {
    const { page, trigger } = await openSection("고른 긴 목록");
    try {
      await trigger.click();
      await expectActive(page, "고른 긴 목록", "30번");
      const visible = () => page.getByRole("option", { name: "30번", exact: true }).evaluate((element) => {
        const item = element.getBoundingClientRect();
        const list = element.parentElement.getBoundingClientRect();
        return item.top >= list.top && item.bottom <= list.bottom;
      });
      await expect.poll(visible).toBe(true);
    } finally { await page.close(); }
  });

  it("옮긴 뒤 옵션이 앞에 추가돼도 옮긴 항목에 머문다", async () => {
    const { page, press, text } = await openSection("늘어나는 일반", "바뀌는 목록");
    try {
      await page.keyboard.press("Enter");
      await expectActive(page, "늘어나는 일반", "cherry");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowDown");
      await expectActive(page, "늘어나는 일반", "kiwi");
      await press("앞에 추가");
      await page.getByRole("option", { name: "new" }).waitFor();
      await page.waitForTimeout(200);
      expect(await activeLabel(page, "늘어나는 일반")).toBe("kiwi");
      await page.keyboard.press("Enter");
      await expect.poll(() => text("changing-value")).toBe("kiwi");
    } finally { await page.close(); }
  });

  it("이어 받은 쪽에 고른 항목이 들어와도 옮긴 위치와 스크롤을 유지한다", async () => {
    const { page, text } = await openSection("이어 받는 목록", "바뀌는 목록");
    try {
      await page.keyboard.press("ArrowDown");
      await expectActive(page, "이어 받는 목록", "0번");
      for (let i = 0; i < 17; i++) await page.keyboard.press("ArrowDown");
      await expectActive(page, "이어 받는 목록", "17번");
      await expect.poll(() => text("paged-pages")).toBe("2");
      await page.waitForTimeout(300);
      expect(await activeLabel(page, "이어 받는 목록")).toBe("17번");
      expect(await text("paged-pages")).toBe("2");
    } finally { await page.close(); }
  });

  it("고른 항목을 맨 뒤에 보존해도 다음 쪽을 잇달아 요청하지 않는다", async () => {
    const { page, text } = await openSection("뒤에 보존한 목록", "바뀌는 목록");
    try {
      await page.keyboard.press("ArrowDown");
      await page.getByRole("listbox").waitFor();
      await page.waitForTimeout(1000);
      // 고른 항목이 끝에 있어 여는 순간 한 번은 요청한다.
      expect(Number(await text("tail-pages"))).toBeLessThanOrEqual(2);
    } finally { await page.close(); }
  });

  it("빈 목록으로 연 뒤 옵션이 늦게 와도 고른 항목에서 시작하고, 지우면 활성으로 남지 않는다", async () => {
    const { page, press, text } = await openSection("늦게 오는 검색", "바뀌는 목록");
    try {
      await page.keyboard.press("ArrowDown");
      await page.getByRole("listbox").waitFor();
      await press("옵션 도착");
      await expectActive(page, "늦게 오는 검색", "cherry");
      await page.keyboard.press("Backspace");
      await expect.poll(() => text("late-value")).toBe("");
      await expectActive(page, "늦게 오는 검색", null);
      await page.keyboard.press("ArrowDown");
      await expectActive(page, "늦게 오는 검색", "apple");
    } finally { await page.close(); }
  });

  it("빈 목록으로 연 뒤 다음 장면이 그려지기 전에 옵션이 와도 고른 항목에서 시작한다", async () => {
    const { page, text } = await openSection("늦게 오는 검색", "바뀌는 목록");
    try {
      await page.evaluate(async () => {
        // React의 동기 갱신은 마이크로태스크에서 끝난다. 여기서는 프레임 콜백이 끼어들지 않는다.
        const flush = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); };
        document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }));
        await flush();
        [...document.querySelectorAll("button")].find((button) => button.textContent === "옵션 도착").click();
        await flush();
      });
      await page.waitForTimeout(200);
      expect(await activeLabel(page, "늦게 오는 검색")).toBe("cherry");
      // 다음 화살표도 고른 항목에서 이어진다.
      await page.keyboard.press("ArrowUp");
      await expectActive(page, "늦게 오는 검색", "banana");
      await page.keyboard.press("ArrowDown");
      await expectActive(page, "늦게 오는 검색", "cherry");
      await page.keyboard.press("Enter");
      await page.getByRole("listbox").waitFor({ state: "detached" });
      expect(await text("late-value")).toBe("cherry");
    } finally { await page.close(); }
  });

  it("화면이 낮아 패널이 줄어도 목록의 처음과 끝까지 스크롤된다", async () => {
    const { page, trigger } = await openSection("고른 긴 목록");
    try {
      await page.setViewportSize({ width: 800, height: 320 });
      await trigger.scrollIntoViewIfNeeded();
      await trigger.click();
      await expectActive(page, "고른 긴 목록", "30번");
      const shown = (name) => page.getByRole("option", { name, exact: true }).evaluate((element) => {
        const item = element.getBoundingClientRect();
        const panel = element.closest("[role=listbox]").getBoundingClientRect();
        return item.top >= panel.top && item.bottom <= panel.bottom;
      });
      await expect.poll(() => shown("30번")).toBe(true);
      const box = await page.getByRole("listbox").boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      // Firefox는 휠 한 번에 한 화면까지만 움직여 열 번 가까이 굴려야 한다. 느린 CI에서는 기본 5초를 넘긴다.
      const wheelTo = (delta, name) => expect.poll(async () => {
        if (await shown(name)) return true;
        await page.mouse.wheel(0, delta);
        return false;
      }, { interval: 300, timeout: 20000 }).toBe(true);
      await wheelTo(-5000, "0번");
      await wheelTo(5000, "39번");
    } finally { await page.close(); }
  }, 60000);

  it("고른 항목이 비활성이면 고를 수 있는 첫 항목에서 시작한다", async () => {
    const { page } = await openSection("고른 비활성");
    try {
      await page.keyboard.press("Enter");
      await expectActive(page, "고른 비활성", "apple");
    } finally { await page.close(); }
  });
});

describe("DecimalInput 화살표 키", () => {
  async function focusStep(name) {
    const page = await open();
    const section = page.getByRole("region", { name: "숫자 단계" });
    const input = section.getByRole("textbox", { name, exact: true });
    await input.focus();
    return { page, section, input };
  }

  it("step만큼, Shift는 10배만큼 바꾸고 경계에서는 알리지 않고 멈춘다", async () => {
    const { page, section, input } = await focusStep("단계");
    try {
      for (const key of ["ArrowUp", "ArrowDown", "ArrowDown", "Shift+ArrowUp"]) await page.keyboard.press(key);
      for (let count = 0; count < 4; count += 1) await page.keyboard.press("Shift+ArrowUp");
      expect(await input.inputValue()).toBe("20");
      for (let count = 0; count < 5; count += 1) await page.keyboard.press("Shift+ArrowDown");
      expect(await input.inputValue()).toBe("3");
      expect(await section.locator("output").textContent()).toBe("5.5,5,4.5,9.5,14.5,19.5,20,15,10,5,3");
    } finally { await page.close(); }
  });

  it("지운 칸과 범위 밖 초안에서도 이어 가고, 누른 뒤 벗어나도 값이 남는다", async () => {
    const { page, input } = await focusStep("단계");
    try {
      await input.fill("");
      await page.keyboard.press("ArrowUp");
      expect(await input.inputValue()).toBe("3");
      await input.fill("1");
      await page.keyboard.press("ArrowUp");
      expect(await input.inputValue()).toBe("3");
      await page.keyboard.press("ArrowUp");
      await input.blur();
      expect(await input.inputValue()).toBe("3.5");
    } finally { await page.close(); }
  });

  it("숫자로 제어하거나 제어하지 않아도 바뀐다", async () => {
    for (const [name, expected] of [["숫자 제어", "7"], ["비제어", "3"]]) {
      const { page, input } = await focusStep(name);
      try {
        await page.keyboard.press("ArrowUp");
        await page.keyboard.press("ArrowUp");
        expect(await input.inputValue()).toBe(expected);
      } finally { await page.close(); }
    }
  });

  it("읽기 전용, 호출부가 막은 키, 다른 조합 키에서는 바꾸지 않는다", async () => {
    for (const name of ["읽기 전용 단계", "막은 단계"]) {
      const { page, input } = await focusStep(name);
      try {
        await page.keyboard.press("ArrowUp");
        expect(await input.inputValue()).toBe("1");
      } finally { await page.close(); }
    }
    const { page, input } = await focusStep("비제어");
    try {
      for (const key of ["Alt+ArrowUp", "Control+ArrowUp", "Meta+ArrowUp"]) await page.keyboard.press(key);
      expect(await input.inputValue()).toBe("1");
    } finally { await page.close(); }
  });

  it("경계와 크기가 같은 표기나 숫자가 아닌 값에서는 알리지 않고 오류도 내지 않는다", async () => {
    for (const [name, value] of [["경계 표기", "20.00"], ["숫자 아님", "NaN"]]) {
      const { page, section, input } = await focusStep(name);
      const errors = [];
      page.on("pageerror", (error) => errors.push(String(error)));
      try {
        await page.keyboard.press("ArrowUp");
        expect(await input.inputValue()).toBe(value);
        expect(await section.locator("output").textContent()).toBe("없음");
        expect(errors).toEqual([]);
      } finally { await page.close(); }
    }
  });

  it("빈 칸에서 최솟값으로 내려가도 알린다", async () => {
    const { page, input } = await focusStep("비제어");
    try {
      await input.fill("");
      await page.keyboard.press("ArrowDown");
      expect(await input.inputValue()).toBe("0");
    } finally { await page.close(); }
  });

  it("소수점까지만 남은 초안에서 최솟값으로 내려가면 벗어나도 남는다", async () => {
    for (const [name, typed, expected] of [["단계", "3.5", "3"], ["비제어", "0.5", "0"]]) {
      const { page, input } = await focusStep(name);
      try {
        await input.fill(typed);
        await page.keyboard.press("End");
        await page.keyboard.press("Backspace");
        await page.keyboard.press("ArrowDown");
        await input.blur();
        expect(await input.inputValue()).toBe(expected);
      } finally { await page.close(); }
    }
  });
});

describe("고르자마자 모달을 여는 Select", () => {
  for (const name of ["골라서 모달 열기", "검색해서 모달 열기"]) {
    for (const by of ["마우스", "키보드"]) {
      it(`${name}: ${by}로 골라도 포커스가 모달에 머물고 닫으면 트리거로 돌아온다`, async () => {
        const page = await open();
        try {
          const trigger = page.getByRole("combobox", { name, exact: true });
          const isOnTrigger = () => trigger.evaluate((element) => element === document.activeElement);
          if (by === "마우스") {
            await trigger.click();
            await page.getByRole("option").nth(1).click();
          } else {
            await trigger.focus();
            await page.keyboard.press("ArrowDown");
            await page.getByRole("option").first().waitFor();
            await page.keyboard.press("ArrowDown");
            await page.keyboard.press("Enter");
          }
          const dialog = page.getByRole("dialog", { name: `${name} 확인` });
          await dialog.waitFor();
          await page.getByRole("listbox").waitFor({ state: "detached" });
          // 포커스를 되돌리는 일은 패널이 사라진 뒤에 일어난다.
          await page.waitForTimeout(300);
          expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true);
          await page.keyboard.press("Escape");
          await dialog.waitFor({ state: "detached" });
          await expect.poll(isOnTrigger).toBe(true);
        } finally { await page.close(); }
      });
    }

    it(`${name}: 고르지 않고 Esc로 닫으면 트리거로 돌아온다`, async () => {
      const page = await open();
      try {
        const trigger = page.getByRole("combobox", { name, exact: true });
        await trigger.click();
        await page.getByRole("option").first().waitFor();
        await page.keyboard.press("Escape");
        await page.getByRole("listbox").waitFor({ state: "detached" });
        await expect.poll(() => trigger.evaluate((element) => element === document.activeElement)).toBe(true);
      } finally { await page.close(); }
    });
  }
});
