import { afterAll, beforeAll, describe, expect, it } from "vitest";

import * as themes from "@/themes";

import { startFixtureBrowser } from "./fixture-browser.mjs";

let fixture;
beforeAll(async () => { fixture = await startFixtureBrowser(); }, 60000);
afterAll(() => fixture?.close());

describe("rpg의 16px 글자", () => {
  it("가장 작은 칸에서도 날짜가 잘리지 않고 떠오른 라벨이 값과 겹치지 않는다", async () => {
    const page = await fixture.browser.newPage({ reducedMotion: "reduce" });
    try {
      await page.goto(`${fixture.base}tests/fixtures/theme-fit.html`);
      await page.waitForSelector("[data-ready]");
      expect(await page.evaluate(async () => {
        document.documentElement.dataset.theme = "rpg";
        const fonts = await document.fonts.load(getComputedStyle(document.querySelector("input")).font, "2026. 12. 24.");
        return fonts.length;
      })).toBeGreaterThan(0);

      // 날짜 칸은 넘친 글자를 알려 주지 않으므로 같은 글꼴로 잰 폭과 견준다. 한국어 표기가 가장 길다.
      // 브라우저는 연, 월, 일의 양옆을 1px씩 띄운다.
      const dates = await page.locator('input[type="date"]').evaluateAll((inputs) => inputs.map((input) => {
        const context = document.createElement("canvas").getContext("2d");
        context.font = getComputedStyle(input).font;
        return { name: input.ariaLabel, room: input.clientWidth - context.measureText("2026. 12. 24.").width - 6 };
      }));
      expect(dates).toHaveLength(8);
      expect(dates.filter(({ room }) => room < 0)).toEqual([]);

      // 칸이 부모가 잡은 폭보다 넓으면 옆 버튼을 덮는다.
      const [end, button] = await page.locator('[data-case="묶음 옆"]').evaluate((row) => [
        [...row.querySelectorAll('[data-ui="date-input"]')].at(-1).getBoundingClientRect().right,
        row.querySelector('[data-ui="button"]').getBoundingClientRect().left,
      ]);
      expect(end).toBeLessThanOrEqual(button);

      // 떠오른 라벨과 값은 가운데 사이의 거리가 글자 크기보다 가까우면 겹친다.
      const labels = await page.locator('[data-floated="true"]').evaluateAll((frames) => frames.map((frame) => {
        const middle = (element) => { const { top, height } = element.getBoundingClientRect(); return top + height / 2; };
        const label = frame.querySelector("label");
        const value = frame.querySelector("input, [role=combobox]");
        const size = (element) => parseFloat(getComputedStyle(element).fontSize);
        return { slot: frame.dataset.ui, room: middle(value) - middle(label) - (size(label) + size(value)) / 2 };
      }));
      expect(labels).toHaveLength(3);
      expect(labels.filter(({ room }) => room < 0)).toEqual([]);
    } finally { await page.close(); }
  }, 60000);

  it("컬럼 프리셋의 영어 이름이 버튼 안에서 한 줄로 보인다", async () => {
    const page = await fixture.browser.newPage({ viewport: { width: 1000, height: 800 }, reducedMotion: "reduce" });
    try {
      await page.goto(`${fixture.base}tests/fixtures/theme-fit.html`);
      await page.waitForSelector("[data-ready]");
      const presets = await page.locator('[data-case="영어 프리셋"]').evaluate(async (root) => {
        document.documentElement.dataset.theme = "rpg";
        await document.fonts.load(getComputedStyle(root).font, "Preset");
        return [...root.querySelectorAll("button[aria-pressed]")].map((button) => {
          const range = document.createRange();
          range.selectNodeContents(button);
          const text = range.getBoundingClientRect();
          return { name: button.textContent, fits: text.height <= button.clientHeight && button.scrollWidth <= button.clientWidth };
        });
      });
      expect(presets).toEqual([1, 2, 3].map((num) => ({ name: `Preset ${num}`, fits: true })));
    } finally { await page.close(); }
  }, 60000);

  it("좁은 화면의 검색 필터에서 날짜 범위의 두 칸이 시트 안에 들어간다", async () => {
    const page = await fixture.browser.newPage({ viewport: { width: 360, height: 640 }, reducedMotion: "reduce" });
    try {
      await page.goto(`${fixture.base}tests/fixtures/theme-fit.html`);
      await page.waitForSelector("[data-ready]");
      await page.evaluate(() => { document.documentElement.dataset.theme = "rpg"; });
      await page.getByRole("button", { name: "필터" }).click();
      const body = page.locator('[data-ui="bottom-sheet-body"]');
      await body.getByLabel("종료일", { exact: true }).waitFor();
      const [room, ends] = await body.evaluate((element) => {
        const { right } = element.getBoundingClientRect();
        const end = right - parseFloat(getComputedStyle(element).paddingRight);
        return [element.clientWidth - element.scrollWidth, [...element.querySelectorAll('[data-ui="date-input"]')].map((input) => end - input.getBoundingClientRect().right)];
      });
      expect(room).toBe(0);
      expect(ends).toHaveLength(2);
      for (const left of ends) expect(left).toBeGreaterThanOrEqual(0);
    } finally { await page.close(); }
  }, 60000);
});

describe("표의 페이지 이동 줄", () => {
  const openPaging = async (theme, width = 1300) => {
    const page = await fixture.browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    await page.goto(`${fixture.base}tests/fixtures/theme-fit.html`);
    await page.waitForSelector("[data-ready]");
    await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important }" });
    await page.evaluate(async (name) => {
      if (name) document.documentElement.dataset.theme = name;
      await document.fonts.load(getComputedStyle(document.querySelector("[data-paging]")).font, "1");
    }, theme);
    return page;
  };
  /** 폭을 차례로 바꾸며 줄 밖으로 나간 것과 그때의 번호 개수를 모은다. */
  const sweep = (page, widths) => page.evaluate(async (list) => {
    const rows = [...document.querySelectorAll("[data-paging]")];
    // 번호의 개수와 자리가 네 프레임 동안 그대로일 때까지. 느린 엔진에서는 한 번 재는 데 여러 프레임이 걸린다.
    const settle = async () => {
      let last = "";
      for (let frame = 0, same = 0; frame < 60 && same < 4; frame++) {
        await new Promise(requestAnimationFrame);
        const now = rows.map((row) => { const buttons = row.querySelectorAll("[data-ui=pagination] button"); return `${buttons.length} ${buttons[0].getBoundingClientRect().left}`; }).join();
        same = now === last ? same + 1 : 0;
        last = now;
      }
    };
    const overflowing = [];
    const counts = {};
    for (const width of list) {
      for (const row of rows) row.style.width = `${width}px`;
      await settle();
      for (const isFocused of [false, true])
        for (const row of rows) {
          const hint = [...row.querySelectorAll("button[title]")].find((button) => button.offsetWidth > 0);
          if (isFocused && !hint) continue;
          if (isFocused) { hint.focus({ preventScroll: true }); await settle(); }
          const { left, right } = row.getBoundingClientRect();
          const boxes = [...row.querySelectorAll("nav button, nav input, nav label, [data-ui=pagination] button, [data-beside]")].map((element) => element.getBoundingClientRect()).filter((box) => box.width > 0);
          const out = Math.max(left - Math.min(...boxes.map((box) => box.left)), Math.max(...boxes.map((box) => box.right)) - right);
          if (out > 0.5) overflowing.push(`${row.dataset.paging} ${width}${isFocused ? " 포커스" : ""}: ${out}`);
          // 처음·이전·다음·끝을 뺀 번호.
          if (!isFocused) (counts[row.dataset.paging] ??= []).push(row.querySelectorAll("[data-ui=pagination] button").length - 4);
        }
      document.activeElement.blur();
    }
    return { overflowing, counts };
  }, widths);

  it.each(["", "rpg", "terminal"])("테마 '%s'에서 어떤 폭이든, 키보드 안내가 펼쳐져도 밖으로 넘치지 않는다", async (theme) => {
    const page = await openPaging(theme);
    try {
      const { overflowing, counts } = await sweep(page, Array.from({ length: 29 }, (_, i) => 620 + i * 10));
      expect(Object.keys(counts)).toHaveLength(16);
      expect(overflowing).toEqual([]);
    } finally { await page.close(); }
  }, 120000);

  it("자리가 있으면 번호를 모두 보이고, 좁혔다 넓히면 다시 늘어난다", async () => {
    const page = await openPaging("");
    try {
      const { counts } = await sweep(page, [600, 340, 600, 1200]);
      // 가운데 9개와 양 끝 2개.
      for (const [name, [first, narrow, again, wide]] of Object.entries(counts)) {
        // 네 자리 번호만 있거나 양옆에 버튼이 있는 줄은 600px에 11개가 들어가지 않는다.
        const some = { grow: 9, inline: 9, beside: 7 }[name.split(" ")[1]] ?? 11;
        expect([name, first, again, wide]).toEqual([name, some, some, 11]);
        expect(narrow).toBeLessThan(some);
      }
    } finally { await page.close(); }
  }, 60000);

  it("옆에 요소가 생기거나 넓어지면 번호를 줄이고, 없어지면 되돌린다", async () => {
    const page = await openPaging("");
    try {
      for (const name of ["ko beside", "ko grow", "ko shrink"]) {
        const row = page.locator(`[data-paging="${name}"]`);
        const read = async () => {
          await page.waitForTimeout(200);
          return row.evaluate((element) => ({
            isOut: [...element.querySelectorAll("button, [data-late]")].some((item) => item.getBoundingClientRect().right > element.getBoundingClientRect().right + 0.5),
            count: element.querySelectorAll("[data-ui=pagination] button").length - 4,
          }));
        };
        const before = await read();
        await row.evaluate((element) => element.insertAdjacentHTML("beforeend", '<span data-late style="flex: none; width: 90px">3개 선택</span>'));
        const added = await read();
        await row.locator("[data-late]").evaluate((element) => { element.style.width = "180px"; });
        const widened = await read();
        await row.locator("[data-late]").evaluate((element) => element.remove());
        expect([name, before.isOut, added.isOut, widened.isOut]).toEqual([name, false, false, false]);
        expect(added.count).toBeLessThan(before.count);
        expect(widened.count).toBeLessThan(added.count);
        expect((await read()).count).toBe(before.count);
      }
    } finally { await page.close(); }
  }, 60000);

  it("줄어들 수 있는 글과 나란히 두어도 겹치거나 넘치지 않는다", async () => {
    const page = await openPaging("");
    try {
      const rows = await page.locator("[data-neighbor]").evaluateAll((elements) => elements.map((element) => {
        const buttons = [...element.querySelectorAll("button")].map((button) => button.getBoundingClientRect());
        return {
          name: element.dataset.neighbor,
          isOverlapping: element.querySelector("span").getBoundingClientRect().right > buttons[0].left,
          isOut: buttons.at(-1).right > element.getBoundingClientRect().right + 0.5,
          isFull: buttons.length === 15,
        };
      }));
      expect(rows).toEqual([
        { name: "말줄임", isOverlapping: false, isOut: false, isFull: false },
        { name: "줄바꿈", isOverlapping: false, isOut: false, isFull: false },
        { name: "표의 칸", isOverlapping: false, isOut: false, isFull: false },
        { name: "남는 자리만 쓰는 글", isOverlapping: false, isOut: false, isFull: true },
      ]);
    } finally { await page.close(); }
  }, 60000);

  it("현재 페이지가 범위 밖이어도 넘치거나 겹치지 않는다", async () => {
    const page = await openPaging("");
    try {
      const rows = await page.locator("[data-stray]").evaluateAll((elements) => elements.map((element) => {
        const { left, right } = element.getBoundingClientRect();
        const boxes = [...element.querySelectorAll("[data-ui=pagination] button")].map((button) => button.getBoundingClientRect());
        // 페이지 이동 줄에서는 바로 왼쪽의 키보드 안내와 겹치지 않아야 한다.
        const hint = [...element.querySelectorAll("button[title]")].find((button) => button.offsetWidth > 0);
        const start = hint ? hint.getBoundingClientRect().right : left;
        return { name: element.dataset.stray, isOut: boxes[0].left < start - 0.5 || boxes.at(-1).right > right + 0.5 };
      }));
      expect(rows).toHaveLength(6);
      expect(rows.filter(({ isOut }) => isOut)).toEqual([]);
    } finally { await page.close(); }
  }, 60000);

  it("보이는 번호만큼만 자리를 잡고, 벌리는 정렬도 듣는다", async () => {
    const page = await openPaging("");
    try {
      const gaps = await page.locator("[data-max]").evaluateAll((elements) => elements.map((element) => {
        const buttons = [...element.querySelectorAll("button")].map((button) => button.getBoundingClientRect());
        const box = element.querySelector("[data-ui=pagination]").getBoundingClientRect();
        return Math.max(element.getBoundingClientRect().right - buttons.at(-1).right, box.width - (buttons.at(-1).right - buttons[0].left));
      }));
      expect(gaps).toHaveLength(3);
      expect(Math.max(...gaps)).toBeLessThanOrEqual(1);
      const spread = await page.getByTestId("spread").evaluate((element) => {
        const buttons = [...element.querySelectorAll("button")].map((button) => button.getBoundingClientRect());
        return buttons.at(-1).right - buttons[0].left;
      });
      expect(spread).toBeCloseTo(900, 0);
    } finally { await page.close(); }
  }, 60000);

  it("AccordionTable도 페이지 이동 줄의 prop을 따른다", async () => {
    const page = await openPaging("");
    try {
      const read = (name) => page.locator(`[data-paging="${name}"]`).evaluate((element) => ({
        hasTotal: element.textContent.includes("123,400"),
        jumps: element.querySelectorAll("nav input[type=text], nav input[type=number], nav input[inputmode]").length,
        disabled: [...element.querySelectorAll("[data-ui=pagination] button:disabled")].map((button) => button.ariaLabel),
      }));
      const [on, off] = [await read("ko accordion"), await read("ko accordion-off")];
      expect(on.hasTotal).toBe(true);
      expect(on.jumps).toBeGreaterThan(0);
      expect(on.disabled).toEqual([]);
      expect(off).toEqual({ hasTotal: false, jumps: 0, disabled: ["이전 페이지", "다음 페이지"] });
    } finally { await page.close(); }
  }, 60000);

  it("Pagination에 직접 준 폭을 넘지 않는다", async () => {
    const page = await openPaging("");
    try {
      const { room, count } = await page.getByTestId("own-width").evaluate((row) => {
        const boxes = [...row.querySelectorAll("button")].map((button) => button.getBoundingClientRect());
        return { room: row.getBoundingClientRect().width - (boxes.at(-1).right - boxes[0].left), count: boxes.length - 4 };
      });
      expect(room).toBeGreaterThanOrEqual(0);
      expect(count).toBe(3);
    } finally { await page.close(); }
  }, 60000);

  it.each([0.5, 1.5])("%s배로 그린 자리에서도 번호의 개수가 같다", async (scale) => {
    const page = await openPaging("");
    try {
      const widths = [480, 700, 1000];
      const plain = await sweep(page, widths);
      await page.addStyleTag({ content: `[data-paging] { transform: scale(${scale}); transform-origin: 0 0 }` });
      const scaled = await sweep(page, widths);
      expect(scaled).toEqual(plain);
      expect(plain.overflowing).toEqual([]);
    } finally { await page.close(); }
  }, 60000);

  it.each([480, 660, 880])("폭 %s의 Modal이 열리는 동안 재도 다 열린 뒤 넘치지 않는다", async (width) => {
    const page = await fixture.browser.newPage({ viewport: { width: 1300, height: 900 } });
    try {
      await page.goto(`${fixture.base}tests/fixtures/theme-fit.html`);
      await page.getByRole("button", { name: `표 모달 ${width}` }).click();
      const table = page.locator("[data-modal-paging]");
      await table.waitFor();
      const read = () => table.evaluate(async (element) => {
        // 빈 표의 그림은 끝없이 움직이므로 뺀다.
        const ending = document.getAnimations().filter((animation) => Number.isFinite(animation.effect.getComputedTiming().endTime));
        await Promise.all(ending.map((animation) => animation.finished));
        const { left, right } = element.getBoundingClientRect();
        const boxes = [...element.querySelectorAll("nav button, nav input, nav label")].map((item) => item.getBoundingClientRect()).filter((box) => box.width > 0);
        return { out: Math.max(left - Math.min(...boxes.map((box) => box.left)), Math.max(...boxes.map((box) => box.right)) - right), count: element.querySelectorAll("[data-ui=pagination] button").length };
      });
      const opened = await read();
      expect(opened.count).toBe({ 480: 9, 660: 7, 880: 11 }[width]);
      expect(opened.out).toBeLessThanOrEqual(0.5);
      // 다 열린 뒤 다시 재게 해도 개수가 같다.
      await table.evaluate((element) => { element.style.width = "99.95%"; });
      await page.waitForTimeout(200);
      expect((await read()).count).toBe(opened.count);
    } finally { await page.close(); }
  }, 60000);

  it("폭이 변해 번호를 바꿔도 ResizeObserver 오류를 내지 않는다", async () => {
    const page = await openPaging("");
    try {
      const errors = await page.evaluate(async () => {
        const found = [];
        window.addEventListener("error", (event) => found.push(event.message));
        for (const row of document.querySelectorAll('[data-paging$="footer"], [data-paging$="accordion"]'))
          for (let width = 300; width < 1250; width += 25) {
            row.style.width = `${width}px`;
            for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
          }
        return found;
      });
      expect(errors).toEqual([]);
    } finally { await page.close(); }
  }, 60000);

  it.each(["", "rpg"])("테마 '%s'의 좁은 화면에서도 번호의 글자가 버튼을 넘어 옆 번호와 붙지 않는다", async (theme) => {
    // 처음부터 좁아야 번호가 눌린 채로 시작한다.
    const page = await openPaging(theme, 320);
    try {
      await page.waitForTimeout(200);
      const rows = await page.locator("[data-narrow]").evaluateAll((elements) => elements.map((element) => {
        const buttons = [...element.querySelectorAll("button")].filter((button) => button.textContent);
        const range = document.createRange();
        const spill = Math.max(...buttons.map((button) => { range.selectNodeContents(button); return range.getBoundingClientRect().width - button.getBoundingClientRect().width; }));
        return { name: element.dataset.narrow, spill };
      }));
      expect(rows).toHaveLength(3);
      expect(rows.filter(({ spill }) => spill > 0)).toEqual([]);
      if (theme) return;
      // 자리가 있으면 그만큼 보인다.
      const numbers = await page.locator('[data-narrow="12/40"]').evaluate(async (element) => {
        element.style.width = "328px";
        await new Promise((done) => setTimeout(done, 200));
        return [...element.querySelectorAll("button")].map((button) => button.textContent).filter(Boolean);
      });
      expect(numbers).toEqual(["1", "11", "12", "13", "40"]);
    } finally { await page.close(); }
  }, 60000);
});

/** 여는 예제와 뜨는 것의 이름표. 토스트와 툴팁의 폭은 테마가 정하므로 뺀다. */
const OPENED = [["modal", "modal"], ["responsive-overlay", "modal"], ["confirm-dialog", "modal"], ["drawer", "drawer"], ["bottom-sheet", "bottom-sheet"], ["command-palette", "command-palette"], ["popover", "popover"], ["menu", "menu"]];

describe("떠서 열리는 것의 폭", () => {
  // 움직임을 켠 화면에만 거는 규칙이 자리까지 바꿀 수 있어, 움직임을 줄인 화면만 재면 놓친다.
  it.each(["no-preference", "reduce"])("어떤 테마에서도 기본 테마와 비슷하고, 화면 폭으로 늘어나지 않는다 (움직임: %s)", async (reducedMotion) => {
    const page = await fixture.browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion });
    try {
      for (const [example, ui] of OPENED) {
        await page.goto(`${fixture.base}tests/fixtures/examples.html?only=${example}`);
        await page.locator(`[data-example="${example}/basic"] button`).first().click();
        const panel = page.locator(`[data-ui="${ui}"]`);
        await panel.waitFor();
        const [base, ...widths] = await panel.evaluate((element, names) => names.map((name) => {
          document.documentElement.dataset.theme = name;
          // 여는 도중의 확대와 축소는 세지 않는다.
          return [name, element.offsetWidth];
        }), ["", ...Object.values(themes).map((theme) => theme.name)]);
        expect(widths.length).toBeGreaterThan(5);
        // 글꼴과 테두리의 굵기만큼은 다를 수 있다.
        expect(widths.filter(([, width]) => Math.abs(width / base[1] - 1) > 0.1), `${example}: 기본 테마 ${base[1]}px`).toEqual([]);
      }
    } finally { await page.close(); }
  }, 60000);
});
