import { createRequire } from "node:module";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";
import { shootClip } from "./painted.mjs";

const AXE = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const DESKTOP = { width: 1000, height: 800 };
const MOBILE = { width: 390, height: 800 };
/** 페이지의 오늘. fixture의 기간 가운데에 두어, 언제 돌려도 기간 안의 오늘을 검사한다. */
const TODAY = "2026-12-25T12:00:00";
const THEMES = ["default", "quiet", "high-contrast", "carrot", "harbor", "ink", "terminal", "rpg", "paper", "jelly", "dither", "riso", "gum", "synth", "resol"];

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());

/** 새 페이지에서 run을 실행한다. 페이지 오류가 있으면 실패한다. */
async function onPage(run, { viewport = DESKTOP, ...options } = {}) {
  const page = await fixture.browser.newPage({ viewport, reducedMotion: "reduce", ...options });
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  try {
    await page.clock.setFixedTime(TODAY);
    await page.goto(`${fixture.base}tests/fixtures/dates.html`);
    await page.waitForSelector("[data-ready]");
    await run(page);
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}

const button = (page, name) => page.getByRole("button", { name, exact: true });
const focused = (page) => page.evaluate(() => document.activeElement.getAttribute("aria-label") ?? document.activeElement.textContent);
const valueOf = async (page, name) => JSON.parse(await page.getByTestId(name).textContent());
const dialog = (page) => page.getByRole("dialog").last();
const closed = (page) => page.getByRole("dialog").waitFor({ state: "detached" });
async function open(page, name) {
  await button(page, name).focus();
  await page.keyboard.press("Enter");
  await dialog(page).waitFor();
}
/** 누를 때마다 포커스가 놓인 칸을 읽는다. */
async function press(page, ...keys) {
  for (const key of keys) await page.keyboard.press(key);
  return focused(page);
}

describe("키보드", () => {
  it("고른 날에서 시작해 화살표로 옮기고 Enter로 고른다", () =>
    onPage(async (page) => {
      await open(page, "하루");
      await expect.poll(() => focused(page)).toBe("2026년 12월 24일 목요일");
      expect(await press(page, "ArrowRight")).toBe("2026년 12월 25일 금요일");
      expect(await press(page, "ArrowDown")).toBe("2027년 1월 1일 금요일");
      expect(await press(page, "PageUp")).toBe("2026년 12월 1일 화요일");
      expect(await press(page, "Shift+PageDown")).toBe("2027년 12월 1일 수요일");
      expect(await press(page, "Shift+PageUp", "Home")).toBe("2026년 11월 29일 일요일");
      expect(await press(page, "End")).toBe("2026년 12월 5일 토요일");
      await page.keyboard.press("Enter");
      await button(page, "적용").click();
      await closed(page);
      expect(await valueOf(page, "하루")).toBe("2026-12-05");
      await expect.poll(() => focused(page)).toBe("하루");
    }));

  it("Tab은 날짜 가운데 한 칸에만 멈춘다", () =>
    onPage(async (page) => {
      for (const [name, stops] of [["하루", 1], ["기간", 1], ["월", 1], ["월 기간", 1]]) {
        await open(page, name);
        expect(await dialog(page).locator('[role="gridcell"] [tabindex="0"]').count(), name).toBe(stops);
        await page.keyboard.press("Escape");
        await closed(page);
      }
      await open(page, "하루");
      await expect.poll(() => focused(page)).toBe("2026년 12월 24일 목요일");
      expect(await press(page, "Tab")).toBe("닫기");
      expect(await press(page, "Tab")).toBe("적용");
    }));

  it("기간은 두 달 사이를 건너가고 보이는 달을 넘으면 함께 넘어간다", () =>
    onPage(async (page) => {
      await open(page, "기간");
      await expect.poll(() => focused(page)).toBe("2026년 12월 24일 목요일");
      expect(await press(page, "PageDown")).toBe("2027년 1월 24일 일요일");
      await dialog(page).getByRole("grid", { name: "2026년 12월" }).waitFor();
      await page.keyboard.press("Enter");
      expect(await press(page, "PageDown")).toBe("2027년 2월 24일 수요일");
      expect(await dialog(page).getByRole("grid", { name: "2026년 12월" }).count()).toBe(0);
      await page.keyboard.press("Enter");
      await button(page, "적용").click();
      expect(await valueOf(page, "기간")).toEqual({ from: "2027-01-24", to: "2027-02-24" });
    }));

  it("제목을 눌러 월을 고르면 날짜로 돌아온다", () =>
    onPage(async (page) => {
      await open(page, "하루");
      // 달력은 열리고 한 프레임 뒤에 고른 날로 포커스를 옮긴다. 그 전에 제목에 포커스하면 빼앗긴다.
      await expect.poll(() => focused(page)).toBe("2026년 12월 24일 목요일");
      await button(page, "2026. 12.").focus();
      await page.keyboard.press("Enter");
      await expect.poll(() => focused(page)).toBe("2026년 12월");
      // ESC는 달력을 닫지 않고 날짜로 돌아간다.
      expect(await press(page, "Escape")).toBe("2026년 12월 24일 목요일");
      await button(page, "2026. 12.").click();
      await expect.poll(() => focused(page)).toBe("2026년 12월");
      expect(await press(page, "PageDown", "ArrowLeft")).toBe("2027년 11월");
      expect(await press(page, "Enter")).toBe("2027년 11월 24일 수요일");
    }));

  it("낮은 화면에서도 적용 버튼까지 내려갈 수 있다", () =>
    onPage(
      async (page) => {
        await open(page, "하루");
        await button(page, "적용").click({ timeout: 3000 });
        await closed(page);
      },
      { viewport: { width: 800, height: 340 } },
    ));

  it("낮은 화면에서도 포커스한 날이 가려지지 않는다", async () => {
    for (const viewport of [{ width: 800, height: 280 }, { width: 390, height: 340 }])
      for (const reducedMotion of ["reduce", "no-preference"])
        await onPage(
          async (page) => {
            await page.evaluate(() => window.scrollTo(0, 40));
            await open(page, "하루");
            const isVisible = () =>
              page.evaluate(() => {
                const cell = document.activeElement.getBoundingClientRect();
                const middle = cell.top + cell.height / 2;
                return document.activeElement.role !== "dialog" && document.activeElement.contains(document.elementFromPoint(cell.left + cell.width / 2, middle));
              });
            await expect.poll(() => focused(page)).toBe("2026년 12월 24일 목요일");
            await expect.poll(isVisible).toBe(true);
            expect(await press(page, "ArrowDown")).toBe("2026년 12월 31일 목요일");
            await expect.poll(isVisible).toBe(true);
            expect(await page.evaluate(() => window.scrollY)).toBe(40);
          },
          { viewport, reducedMotion },
        );
  });

  it("해가 두 자리인 날에서 월을 골라도 해가 바뀌지 않는다", () =>
    onPage(async (page) => {
      await open(page, "두 자리 해");
      await button(page, "0026. 12.").click();
      await expect.poll(() => focused(page)).toBe("26년 12월");
      expect(await press(page, "ArrowLeft", "Enter")).toBe("0026년 11월 24일 화요일");
    }));

  it("월 피커도 화살표로 옮기고 min 앞으로는 가지 않는다", () =>
    onPage(async (page) => {
      await open(page, "월");
      await expect.poll(() => focused(page)).toBe("2026년 12월");
      expect(await press(page, "ArrowRight")).toBe("2027년 1월");
      expect(await press(page, "PageUp")).toBe("2026년 3월");
      expect(await press(page, "ArrowLeft")).toBe("2026년 3월");
      expect(await button(page, "이전 해").getAttribute("aria-disabled")).toBe("true");
      await page.keyboard.press("Enter");
      await closed(page);
      expect(await valueOf(page, "월")).toEqual({ year: 2026, month: 3 });
    }));

  it("월 기간은 두 해를 오가며 고른다", () =>
    onPage(async (page) => {
      await open(page, "월 기간");
      await expect.poll(() => focused(page)).toBe("2026년 10월");
      await page.keyboard.press("Enter");
      expect(await press(page, "End", "ArrowRight")).toBe("2027년 1월");
      await dialog(page).getByRole("grid", { name: "2026년" }).waitFor();
      await page.keyboard.press("Enter");
      await button(page, "적용").click();
      expect(await valueOf(page, "월 기간")).toEqual({ from: { year: 2026, month: 10 }, to: { year: 2027, month: 1 } });
    }));

  it("모달 안에서 ESC는 피커만 닫는다", () =>
    onPage(async (page) => {
      await button(page, "모달").click();
      await open(page, "모달 날짜");
      await expect.poll(() => focused(page)).toBe("2026년 12월 24일 목요일");
      await page.keyboard.press("Escape");
      await expect.poll(() => page.getByRole("dialog").count()).toBe(1);
      await expect.poll(() => focused(page)).toBe("모달 날짜");
    }));

  it("열어도 페이지가 스크롤되지 않는다", () =>
    onPage(async (page) => {
      await button(page, "아래쪽").scrollIntoViewIfNeeded();
      const before = await page.evaluate(() => window.scrollY);
      expect(before).toBeGreaterThan(0);
      await open(page, "아래쪽");
      await expect.poll(() => focused(page)).toBe("2026년 12월 24일 목요일");
      expect(await page.evaluate(() => window.scrollY)).toBe(before);
    }));
});

describe("넘기기", () => {
  const tabStop = (page) => dialog(page).locator('[role="gridcell"] [tabindex="0"]').getAttribute("aria-label");

  it("버튼으로 달이나 해를 넘겨도 Tab으로 들어갈 칸이 남는다", () =>
    onPage(async (page) => {
      await open(page, "하루");
      await button(page, "다음 달").click();
      expect(await tabStop(page)).toBe("2027년 1월 24일 일요일");
      await button(page, "이전 달").click();
      await button(page, "이전 달").click();
      expect(await tabStop(page)).toBe("2026년 11월 24일 화요일");
      await page.keyboard.press("Escape");
      await open(page, "월");
      await button(page, "다음 해").click();
      expect(await tabStop(page)).toBe("2027년 12월");
      // min이 3월이라 그대로 넘길 수 있다.
      await button(page, "이전 해").click();
      expect(await tabStop(page)).toBe("2026년 12월");
    }));

  it("max가 있으면 고를 수 있는 달과 해가 끝에 오게 연다", () =>
    onPage(async (page) => {
      await open(page, "끝난 기간");
      expect(await dialog(page).getByRole("grid").evaluateAll((grids) => grids.map((grid) => grid.ariaLabel))).toEqual(["2026년 11월", "2026년 12월"]);
      await page.keyboard.press("Escape");
      await open(page, "끝난 월 기간");
      expect(await dialog(page).getByRole("grid").evaluateAll((grids) => grids.map((grid) => grid.ariaLabel))).toEqual(["2025년", "2026년"]);
    }));

  it("한쪽에서 월을 고르다 다른 쪽 날짜를 누르면 그 날짜에 포커스가 남는다", () =>
    onPage(async (page) => {
      await open(page, "기간");
      await button(page, "2026. 12.").click();
      await button(page, "2027년 1월 13일 수요일").click();
      expect(await focused(page)).toBe("2027년 1월 13일 수요일");
      expect(await press(page, "ArrowRight")).toBe("2027년 1월 14일 목요일");
    }));
});

describe("버튼", () => {
  it("직접 붙인 ref와 onClick을 그대로 쓴다", () =>
    onPage(async (page) => {
      await button(page, "ref로 포커스").click();
      expect(await focused(page)).toBe("직접 붙인 것");
      await page.keyboard.press("Enter");
      await dialog(page).waitFor();
      expect(await valueOf(page, "누른 횟수")).toBe(1);
      expect(await button(page, "직접 붙인 것").getAttribute("aria-expanded")).toBe("true");
    }));

  it("열어 둔 채 막히면 닫히고, 다시 풀려도 저절로 열리지 않는다", () =>
    onPage(async (page) => {
      const toggle = () => page.getByTestId("막기 전환").evaluate((node) => node.click());
      await open(page, "직접 붙인 것");
      await toggle();
      await closed(page);
      await toggle();
      expect(await button(page, "직접 붙인 것").isEnabled()).toBe(true);
      await page.waitForTimeout(100);
      expect(await page.getByRole("dialog").count()).toBe(0);
    }));
});

describe("고르자마자 여는 모달", () => {
  for (const [label, viewport] of [["popover", DESKTOP], ["시트", MOBILE]])
    for (const name of ["날짜", "기간", "월", "월 기간", "시각"])
      it(`${label}, ${name}: 포커스가 모달에 머물고, 닫으면 피커의 버튼으로 돌아온다`, () =>
        onPage(
          async (page) => {
            await open(page, `${name} 고르고 모달`);
            if (name === "월") await dialog(page).getByRole("button", { name: "2026년 12월" }).click();
            else await button(page, "적용").click();
            const modal = page.getByRole("dialog", { name: "고른 뒤 모달" });
            await modal.waitFor();
            await expect.poll(() => page.getByRole("dialog").count()).toBe(1);
            await page.waitForTimeout(300); // 포커스를 되돌리는 일은 피커가 사라진 뒤에 일어난다.
            expect(await modal.evaluate((node) => node.contains(document.activeElement))).toBe(true);
            await page.keyboard.press("Escape");
            await closed(page);
            await expect.poll(() => focused(page)).toBe(`${name} 고르고 모달`);
          },
          { viewport },
        ));

  it("고르면서 피커의 버튼이 사라져도 포커스가 모달에 머문다", () =>
    onPage(async (page) => {
      await open(page, "고르면 사라지는 버튼");
      await button(page, "적용").click();
      const modal = page.getByRole("dialog", { name: "고른 뒤 모달" });
      await modal.waitFor();
      await expect.poll(() => page.getByRole("dialog").count()).toBe(1);
      await page.waitForTimeout(300);
      expect(await modal.evaluate((node) => node.contains(document.activeElement))).toBe(true);
    }));
});

describe("날짜 제한", () => {
  it("min과 max 밖으로 옮기지 않고, 빠진 날은 지나가되 고르지 않는다", () =>
    onPage(async (page) => {
      await open(page, "제한");
      await expect.poll(() => focused(page)).toBe("2026년 12월 24일 목요일");
      expect(await press(page, "ArrowRight", "Enter")).toBe("2026년 12월 25일 금요일");
      expect(await dialog(page).getByRole("gridcell", { selected: true }).textContent()).toBe("24");
      expect(await press(page, "PageUp")).toBe("2026년 12월 10일 목요일");
      expect(await button(page, "이전 달").getAttribute("aria-disabled")).toBe("true");
      expect(await press(page, "PageDown", "PageDown")).toBe("2027년 1월 20일 수요일");
      expect(await button(page, "다음 달").getAttribute("aria-disabled")).toBe("true");
      await button(page, "2027년 1월 21일 목요일").click({ force: true });
      await button(page, "적용").click();
      expect(await valueOf(page, "제한")).toBe("2026-12-24");
    }));

  it("고를 수 없는 값이 들어 있으면 적용할 수 없다", () =>
    onPage(async (page) => {
      await open(page, "막힌 값");
      expect(await button(page, "적용").isDisabled()).toBe(true);
      await button(page, "2026년 12월 24일 목요일").click();
      expect(await button(page, "적용").isDisabled()).toBe(false);
    }));

  it("disabled는 버튼도 막는다", () =>
    onPage(async (page) => {
      expect(await button(page, "막힌 버튼").isDisabled()).toBe(true);
    }));
});

describe("DateInput", () => {
  it("폼에 이름과 값을 보내고, disabled면 빠지고 readOnly면 보낸다", () =>
    onPage(async (page) => {
      await button(page, "보내기").click();
      expect(await valueOf(page, "보낸 값")).toEqual({ visit: "2026-12-24", fixed: "2026-12-24" });
      expect(await button(page, "비활성 날짜 달력에서 선택").isDisabled()).toBe(true);
      expect(await button(page, "읽기 전용 날짜 달력에서 선택").isDisabled()).toBe(true);
    }));

  it("고를 수 없는 날을 직접 치면 제출하지 못한다", () =>
    onPage(async (page) => {
      const input = page.getByLabel("방문일", { exact: true });
      for (const date of ["2026-12-25", "2026-12-09", "2027-01-21"]) {
        await input.fill(date);
        expect(await valueOf(page, "방문일")).toBe(date);
        expect(await input.evaluate((node) => node.checkValidity()), date).toBe(false);
      }
      await button(page, "보내기").click();
      expect(await page.getByTestId("보낸 값").textContent()).toBe("");
      await input.fill("2026-12-26");
      await button(page, "보내기").click();
      expect((await valueOf(page, "보낸 값")).visit).toBe("2026-12-26");
    }));

  it("달력도 같은 제한을 따르고 고른 날을 입력에 넣는다", () =>
    onPage(async (page) => {
      await button(page, "달력에서 날짜 선택").click();
      expect(await button(page, "2026년 12월 25일 금요일").getAttribute("aria-disabled")).toBe("true");
      await button(page, "2026년 12월 28일 월요일").click();
      await button(page, "적용").click();
      expect(await page.getByLabel("방문일", { exact: true }).inputValue()).toBe("2026-12-28");
    }));
});

describe("TimePicker", () => {
  it("목록이 닫힌 칸에서 Backspace와 Delete로 고른 시각을 지운다", () =>
    onPage(async (page) => {
      await open(page, "시각");
      const hour = dialog(page).getByRole("combobox").first();
      for (const key of ["Backspace", "Delete"]) {
        await hour.click();
        await page.getByRole("option", { name: "09", exact: true }).click();
        await expect.poll(() => page.getByRole("option").count()).toBe(0);
        expect(await hour.inputValue()).toBe("09");
        await hour.press(key);
        await expect.poll(() => hour.inputValue()).toBe("");
      }
    }));

  it("X로 칸을 비워도 포커스를 잃지 않고, 빈 칸에는 화살표가 돌아온다", () =>
    onPage(async (page) => {
      await open(page, "초까지");
      const minute = dialog(page).getByRole("combobox").nth(1);
      const box = minute.locator("xpath=..");
      const arrow = box.locator(":scope > svg");
      const clear = box.getByRole("button", { name: "선택 지우기" });
      expect(await arrow.isVisible()).toBe(false);
      await clear.click();
      await expect.poll(() => minute.inputValue()).toBe("");
      expect(await focused(page)).toBe("초까지");
      expect(await page.getByRole("option").count()).toBe(0);
      expect(await arrow.isVisible()).toBe(true);
      await minute.click();
      await page.keyboard.type("4");
      await clear.click();
      expect(await minute.evaluate((node) => node === document.activeElement)).toBe(true);
      await page.keyboard.type("07");
      expect(await minute.inputValue()).toBe("07");
    }));

  it.each([["PC", DESKTOP], ["좁은 휴대폰", { width: 320, height: 640 }]])("%s: 초까지 있는 세 칸에서도 숫자가 잘리지 않는다", (_, viewport) =>
    onPage(async (page) => {
      for (const theme of THEMES) {
        await setTheme(page, theme);
        await open(page, "초까지");
        const clipped = await dialog(page).getByRole("combobox").evaluateAll((nodes) => nodes.filter((node) => node.scrollWidth > node.clientWidth).length);
        expect(clipped, theme).toBe(0);
        await page.keyboard.press("Escape");
        await closed(page);
      }
    }, { viewport }));

  it("펼친 목록에서 ESC를 누르면 목록만 닫고, 한 번 더 누르면 피커를 닫는다", () =>
    onPage(async (page) => {
      await open(page, "시각");
      await dialog(page).getByRole("combobox").first().click();
      await page.getByRole("option", { name: "14", exact: true }).waitFor();
      await page.keyboard.press("Escape");
      await expect.poll(() => page.getByRole("option").count()).toBe(0);
      expect(await button(page, "적용").count()).toBe(1);
      await page.keyboard.press("Escape");
      await expect.poll(() => button(page, "적용").count()).toBe(0);
    }));
});

describe("모바일 시트", () => {
  it("고른 날에서 시작하고 포커스를 시트 안에 가두었다가 돌려준다", () =>
    onPage(
      async (page) => {
        await open(page, "하루");
        expect(await dialog(page).getAttribute("data-ui")).toBe("bottom-sheet");
        await expect.poll(() => focused(page)).toBe("2026년 12월 24일 목요일");
        for (let count = 0; count < 8; count++) {
          await page.keyboard.press("Tab");
          expect(await page.evaluate(() => Boolean(document.activeElement.closest('[role="dialog"]')))).toBe(true);
        }
        await page.keyboard.press("Escape");
        await closed(page);
        expect(await focused(page)).toBe("하루");
      },
      { viewport: MOBILE },
    ));

  it("모달 안에서는 popover로 열고 칸이 표시보다 좁아지지 않는다", () =>
    onPage(
      async (page) => {
        await button(page, "모달").click();
        for (const name of ["모달 날짜", "모달 월"]) {
          await open(page, name);
          expect(await dialog(page).getAttribute("data-ui"), name).toBe("picker-panel");
          const { width } = await dialog(page).getByRole("gridcell").first().boundingBox();
          expect(width, name).toBeGreaterThanOrEqual(36);
          await page.keyboard.press("Escape");
        }
      },
      { viewport: MOBILE },
    ));
});

const MOVING = { reducedMotion: "no-preference" };
const setTheme = (page, theme) => page.evaluate((name) => { document.documentElement.dataset.theme = name; }, theme);
/** 바쁜 기계에서도 닫히는 도중을 볼 수 있게 닫는 시간을 늘린다. */
const slowClosing = (page) => page.addStyleTag({ content: '[data-ui="picker-panel"][data-closing] { animation-duration: 20s !important }' });
const panel = (page) => page.locator('[data-ui="picker-panel"]');
const endClosing = (page) => panel(page).evaluate((node) => { for (const animation of node.getAnimations()) animation.finish(); });
const PICKERS = ["하루", "기간", "월", "월 기간", "시각"];

describe("닫힘", () => {
  it.each(PICKERS)("%s: 테마의 닫는 움직임이 끝날 때까지 남고, 그동안 눌리지 않으며 포커스는 이미 버튼에 있다", (name) =>
    onPage(async (page) => {
      await setTheme(page, "jelly");
      await slowClosing(page);
      await open(page, name);
      const place = await panel(page).boundingBox();
      await page.keyboard.press("Escape");
      await expect.poll(() => focused(page)).toBe(name);
      const read = () => panel(page).evaluate((node, { x, y, width, height }) => ({ closing: node.dataset.closing, inert: node.inert, isHit: node.contains(document.elementFromPoint(x + width / 2, y + 20)) || node.contains(document.elementFromPoint(x + width / 2, y + height / 2)) }), place);
      expect(await read()).toEqual({ closing: "", inert: true, isHit: false });
      await page.waitForTimeout(200);
      expect(await read()).toEqual({ closing: "", inert: true, isHit: false });
      await endClosing(page);
      await panel(page).waitFor({ state: "detached" });
      expect(await focused(page)).toBe(name);
    }, MOVING));

  it("닫는 움직임이 없는 테마에서는 바로 사라진다", () =>
    onPage(async (page) => {
      for (const name of PICKERS) {
        await open(page, name);
        const left = await page.evaluate(() => {
          document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
          return new Promise((done) => { requestAnimationFrame(() => done(document.querySelectorAll('[data-ui="picker-panel"]').length)); });
        });
        expect(left, name).toBe(0);
        await expect.poll(() => focused(page)).toBe(name);
      }
    }, MOVING));

  // 창은 자리를 인라인 transform으로 잡는다. 닫는 움직임이 그것을 덮거나 줄이면 화면 왼쪽 위로 날아간다. gum은 버튼 쪽으로 4px 가라앉는다.
  it.each(["jelly", "dither", "riso", "gum", "synth", "resol"])("%s: 닫히는 동안 연 버튼 쪽에 붙어 있다", (theme) =>
    onPage(async (page) => {
      await setTheme(page, theme);
      await slowClosing(page);
      await open(page, "월");
      await panel(page).evaluate((node) => Promise.all(node.getAnimations().filter(({ timeline, effect }) => timeline === document.timeline && Number.isFinite(effect.getComputedTiming().endTime)).map(({ finished }) => finished)).then(() => undefined));
      const before = await panel(page).boundingBox();
      await page.keyboard.press("Escape");
      await page.locator('[data-ui="picker-panel"][data-closing]').waitFor();
      for (const progress of [0, 0.5, 0.95]) {
        await panel(page).evaluate((node, at) => { for (const animation of node.getAnimations().filter(({ timeline }) => timeline === document.timeline)) { animation.pause(); animation.currentTime = animation.effect.getComputedTiming().endTime * at; } }, progress);
        const { x, y, width } = await panel(page).boundingBox();
        expect(Math.abs(y - before.y), `${progress} 위`).toBeLessThan(5);
        expect(Math.abs(x + width / 2 - before.x - before.width / 2), `${progress} 가운데`).toBeLessThan(5);
      }
    }, MOVING));

  it.each([["popover", DESKTOP], ["시트", MOBILE]])("%s: 닫히는 도중에 다시 열면 내용이 새것이고 포커스가 칸에 간다", (_, viewport) =>
    onPage(async (page) => {
      await setTheme(page, "jelly");
      await slowClosing(page);
      for (const [name, start, year] of [["하루", "2026년 12월 24일 목요일", "2027년 12월"], ["월", "2026년 12월", "2027년"]]) {
        await open(page, name);
        await expect.poll(() => focused(page)).toBe(start);
        await page.keyboard.press("Shift+PageDown");
        await dialog(page).getByRole("grid", { name: year, exact: true }).waitFor();
        const wasClosing = await button(page, name).evaluate(async (opener) => {
          document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
          await new Promise((done) => { requestAnimationFrame(done); });
          const isClosing = document.querySelectorAll('[role="dialog"][data-closing]').length;
          opener.click();
          return isClosing;
        });
        expect(wasClosing, name).toBe(1);
        await expect.poll(() => focused(page), name).toBe(start);
        expect(await page.getByRole("dialog").count()).toBe(1);
        expect(await dialog(page).evaluate((node) => [node.dataset.closing, node.inert])).toEqual([undefined, false]);
        await page.keyboard.press("Escape");
        if (viewport === DESKTOP) await endClosing(page);
        await closed(page);
      }
    }, { ...MOVING, viewport }));

  it.each([["popover", DESKTOP], ["시트", MOBILE]])("%s: 월 피커에서 고른 칸이 닫히는 동안 고른 모습이다", (_, viewport) =>
    onPage(async (page) => {
      await setTheme(page, "jelly");
      await slowClosing(page);
      await open(page, "월");
      const read = await button(page, "2026년 6월").evaluate(async (cell) => {
        cell.click();
        await new Promise((done) => { requestAnimationFrame(done); });
        const closing = cell.closest('[role="dialog"][data-closing]');
        return [...closing.querySelectorAll('[data-ui="picker-month"][data-selected]:has(> [data-ui="picker-month-marker"][data-selected])')].map((node) => node.ariaLabel);
      });
      expect(read).toEqual(["2026년 6월"]);
      await expect.poll(() => focused(page)).toBe("월");
      expect(await valueOf(page, "월")).toEqual({ year: 2026, month: 6 });
    }, { ...MOVING, viewport }));
});

describe("넘긴 방향", () => {
  /** act로 넘긴 뒤 격자마다 적힌 방향과, 앞의 것이 남은 줄, 들어오는 움직임이 돌지 않는 줄의 수를 읽는다. */
  async function readTurn(page, act) {
    await page.evaluate(() => { window.before = new Set(document.querySelectorAll('[data-ui="picker-row"]')); });
    await act();
    await page.evaluate(() => new Promise((done) => { requestAnimationFrame(() => requestAnimationFrame(done)); }));
    return page.evaluate(() => {
      const rows = [...document.querySelectorAll('[data-ui="picker-row"]')];
      return {
        turns: [...document.querySelectorAll('[data-ui="picker-grid"]')].map((grid) => grid.dataset.turn ?? null),
        kept: rows.filter((row) => window.before.has(row)).length,
        still: rows.filter((row) => row.getAnimations().length === 0).length,
      };
    });
  }
  const animateRows = (page) => page.addStyleTag({ content: '[data-ui="picker-grid"][data-turn] [data-ui="picker-row"] { animation: ui-fade-in 20s }' });
  const all = (turn, count) => ({ turns: Array(count).fill(turn), kept: 0, still: 0 });

  it("달을 넘기면 두 달 모두 방향이 붙고, 겹치는 주까지 모든 줄이 새로 들어온다", () =>
    onPage(async (page) => {
      await animateRows(page);
      await open(page, "기간");
      await expect.poll(() => focused(page)).toBe("2026년 12월 24일 목요일");
      expect(await page.locator('[data-ui="picker-grid"][data-turn]').count()).toBe(0);
      expect(await readTurn(page, () => button(page, "다음 달").click())).toEqual(all("next", 2));
      expect(await focused(page)).toBe("다음 달");
      expect(await readTurn(page, () => button(page, "다음 달").click())).toEqual(all("next", 2));
      expect(await readTurn(page, () => button(page, "이전 달").click())).toEqual(all("previous", 2));
      await page.keyboard.press("Escape");
      await open(page, "하루");
      await expect.poll(() => focused(page)).toBe("2026년 12월 24일 목요일");
      expect(await readTurn(page, () => page.keyboard.press("PageDown"))).toEqual(all("next", 1));
      expect(await focused(page)).toBe("2027년 1월 24일 일요일");
      // 같은 달 안에서 옮길 때는 돌던 움직임을 건드리지 않는다.
      const moved = await readTurn(page, () => page.keyboard.press("ArrowLeft"));
      expect([moved.turns, moved.kept]).toEqual([["next"], 6]);
      await dialog(page).locator("[aria-expanded]").click();
      expect(await readTurn(page, () => button(page, "2027년 3월").click())).toEqual(all("next", 1));
      expect(await focused(page)).toBe("2027년 3월 23일 화요일");
    }, MOVING));

  it("해를 넘겨도 같다", () =>
    onPage(async (page) => {
      await animateRows(page);
      await open(page, "월 기간");
      await expect.poll(() => focused(page)).toBe("2026년 10월");
      expect(await page.locator('[data-ui="picker-grid"][data-turn]').count()).toBe(0);
      expect(await readTurn(page, () => button(page, "다음 해").click())).toEqual(all("next", 2));
      expect(await readTurn(page, () => button(page, "이전 해").click())).toEqual(all("previous", 2));
      await page.keyboard.press("Escape");
      await open(page, "월");
      await expect.poll(() => focused(page)).toBe("2026년 12월");
      expect(await readTurn(page, () => page.keyboard.press("ArrowRight"))).toEqual(all("next", 1));
      expect(await focused(page)).toBe("2027년 1월");
    }, MOVING));

  it("앞뒤 달의 날을 눌러 넘어가면 방향이 없고 누른 칸이 그대로 남아 고른 것이 된다", () =>
    onPage(async (page) => {
      await open(page, "하루");
      await button(page, "다음 달").click();
      expect(await page.locator('[data-ui="picker-grid"]').getAttribute("data-turn")).toBe("next");
      const cell = await button(page, "2026년 12월 31일 목요일").elementHandle();
      await cell.click();
      await dialog(page).getByRole("grid", { name: "2026년 12월" }).waitFor();
      expect(await cell.evaluate((node) => [node.isConnected, node.dataset.selected, node === document.activeElement])).toEqual([true, "", true]);
      expect(await page.locator('[data-ui="picker-grid"]').getAttribute("data-turn")).toBe(null);
    }));

  it("월 고르기를 열었다 그냥 닫거나 같은 달을 고르면 방향이 없다", () =>
    onPage(async (page) => {
      const turn = () => page.locator('[data-ui="picker-grid"]').getAttribute("data-turn");
      await open(page, "하루");
      for (const key of ["Escape", "Enter"]) {
        await button(page, "다음 달").click();
        expect(await turn()).toBe("next");
        await dialog(page).locator("[aria-expanded]").click();
        await expect.poll(() => focused(page)).toMatch(/^2027년 \d월$/);
        expect(await turn()).toBe(null);
        await page.keyboard.press(key);
        await expect.poll(() => focused(page)).toMatch(/24일/);
        expect(await turn(), key).toBe(null);
      }
    }));
});

describe("월 칸을 직접 꾸민 앱의 테마", () => {
  const [HOVER, SELECTED, CURRENT, BETWEEN] = [[0xfb, 0x71, 0x85], [0x0f, 0x76, 0x6e], [0xfd, 0xe0, 0x47], [0xcc, 0xfb, 0xf1]];
  const [PLAIN, FROM, INSIDE, THIS_MONTH] = ["2026년 6월", "2026년 10월", "2026년 11월", "2026년 12월"];
  const BASE = [0xe0, 0xf2, 0xfe];
  const all = [[[FROM, SELECTED], [INSIDE, BETWEEN], [THIS_MONTH, BETWEEN]], [[PLAIN, HOVER], [INSIDE, BETWEEN]], CURRENT];
  // [테마, 그대로 둔 칸의 색, 가리킨 칸의 색, 기간 밖으로 나온 이번 달의 색]
  it.each([
    ["app-all", ...all],
    ["app-image", ...all],
    ["app-current", [[THIS_MONTH, CURRENT]], [], CURRENT],
    ["app-token", [[FROM, SELECTED]], [[PLAIN, HOVER]], HOVER],
    ["app-line", [[FROM, SELECTED], [INSIDE, BETWEEN]], [], BETWEEN],
    ["app-outline", [[FROM, HOVER], [THIS_MONTH, CURRENT]], [], CURRENT],
    ["app-mark", [[FROM, HOVER]], [], CURRENT],
    ["app-base", [[PLAIN, BASE], [FROM, SELECTED], [INSIDE, BASE], [THIS_MONTH, BASE]], [], BASE],
  ])("%s: 적은 색이 화면에 보인다", (theme, still, hovered, alone) =>
    onPage(async (page) => {
      await setTheme(page, theme);
      /** 글자를 피해 칸의 왼쪽 가운데에 칠해진 색을 읽는다. */
      const readColor = async (name) => {
        const { x, y, height } = await button(page, name).boundingBox();
        const { data } = await shootClip(page, { x: Math.round(x + 6), y: Math.round(y + height / 2), width: 1, height: 1 });
        return [...data.subarray(0, 3)];
      };
      await open(page, "월 기간");
      for (const [name, color] of still) expect(await readColor(name), name).toEqual(color);
      for (const [name, color] of hovered) {
        await button(page, name).hover();
        await expect.poll(() => readColor(name), `${name} 가리킴`).toEqual(color);
      }
      // 기간을 앞으로 옮겨 이번 달을 비운다.
      await button(page, "2026년 5월").click();
      await expect.poll(() => readColor(THIS_MONTH), "기간 밖의 이번 달").toEqual(alone);
    }));
});

describe("기간의 시작과 끝", () => {
  /** 시작이나 끝이 붙은 칸과 띠. */
  const readEnds = (page) => dialog(page).locator('[data-ui="picker-grid"]').evaluateAll((grids) =>
    grids.flatMap((grid) => [...grid.querySelectorAll("[data-start], [data-end]")]).map((node) => `${node.dataset.ui} ${node.textContent || node.parentElement.textContent}${"start" in node.dataset ? " start" : ""}${"end" in node.dataset ? " end" : ""}`));

  it("두 끝이 모두 정해졌을 때만 칸과 띠에 붙는다", () =>
    onPage(async (page) => {
      await open(page, "기간");
      expect(await readEnds(page)).toEqual(["picker-day 24 start", "picker-day-band 24 start", "picker-day 26 end", "picker-day-band 26 end"]);
      await button(page, "2026년 12월 15일 화요일").click();
      expect(await readEnds(page)).toEqual([]);
      await button(page, "2026년 12월 15일 화요일").click();
      expect(await readEnds(page)).toEqual(["picker-day 15 start end"]);
      await page.keyboard.press("Escape");
      await open(page, "월 기간");
      expect(await readEnds(page)).toEqual(["picker-month 10월 start", "picker-month-band 10월 start", "picker-month 2월 end", "picker-month-band 2월 end"]);
      await button(page, "2026년 5월").click();
      expect(await readEnds(page)).toEqual([]);
      await button(page, "2026년 5월").click();
      expect(await readEnds(page)).toEqual(["picker-month 5월 start end"]);
    }));

  /** 격자마다 띠의 "순서/길이". 앞뒤 달의 날은 뺀다. */
  const readOrder = (page) => dialog(page).locator('[data-ui="picker-grid"]').evaluateAll((grids) =>
    grids.map((grid) => [...grid.querySelectorAll(':not([data-outside]) > [data-ui$="-band"]')].map((band) => `${band.style.getPropertyValue("--band-index")}/${band.style.getPropertyValue("--band-count")}`)));
  const count = (from, to, total) => Array.from({ length: to - from }, (_, index) => `${from + index}/${total}`);

  it("띠가 보이는 기간 안의 순서와 길이를 알리고, 줄과 달과 해가 바뀌어도 이어서 센다", () =>
    onPage(async (page) => {
      await open(page, "기간");
      await button(page, "2026년 12월 24일 목요일").click();
      await button(page, "2027년 1월 5일 화요일").click();
      expect(await readOrder(page)).toEqual([count(0, 8, 13), count(8, 13, 13)]);
      await page.keyboard.press("Escape");
      await closed(page);
      await open(page, "월 기간");
      expect(await readOrder(page)).toEqual([count(0, 3, 5), count(3, 5, 5)]);
    }));

  it("긴 기간의 뒤쪽만 보이면 보이는 첫 칸부터 센다", () =>
    onPage(async (page) => {
      await open(page, "기간");
      await button(page, "2026년 12월 1일 화요일").click();
      for (let turns = 0; turns < 5; turns++) await button(page, "다음 달").click();
      await button(page, "2027년 6월 30일 수요일").click();
      // 5월의 첫 줄에는 4월 25일부터 보인다.
      expect(await readOrder(page)).toEqual([count(6, 37, 67), count(37, 67, 67)]);
      await button(page, "이전 달").click();
      // 4월과 5월. 3월 28일부터 6월 5일까지 보인다.
      expect(await readOrder(page)).toEqual([count(4, 34, 70), count(34, 65, 70)]);
      await page.keyboard.press("Escape");
      await closed(page);
      await open(page, "월 기간");
      await button(page, "2026년 5월").click();
      for (let turns = 0; turns < 2; turns++) await button(page, "다음 해").click();
      await button(page, "2029년 3월").click();
      expect(await readOrder(page)).toEqual([count(0, 12, 15), count(12, 15, 15)]);
    }));

  it("보이는 격자에서 고른 뒤에만 picked가 붙고, 넘기면 떨어진다", () =>
    onPage(async (page) => {
      const readPicked = () => dialog(page).locator('[data-ui="picker-grid"]').evaluateAll((grids) => grids.map((grid) => "picked" in grid.dataset));
      for (const [name, first, last, next, previous] of [
        ["기간", "2026년 12월 15일 화요일", "2027년 1월 5일 화요일", "다음 달", "이전 달"],
        ["월 기간", "2026년 5월", "2027년 3월", "다음 해", "이전 해"],
      ]) {
        await open(page, name);
        expect(await readPicked(), `${name} 열기`).toEqual([false, false]);
        await button(page, next).click();
        await button(page, previous).click();
        await button(page, first).click();
        await button(page, last).click();
        expect(await readPicked(), `${name} 고르기`).toEqual([true, true]);
        await button(page, next).click();
        expect(await readPicked(), `${name} 다음`).toEqual([false, false]);
        await button(page, previous).click();
        expect(await readPicked(), `${name} 이전`).toEqual([false, false]);
        await page.keyboard.press("Escape");
        await closed(page);
      }
    }));

  it("두 달의 월 고르기를 번갈아 열어도, 날짜로 돌아온 달에 picked와 turn이 남지 않는다", () =>
    onPage(async (page) => {
      const title = (month) => dialog(page).getByRole("button", { name: `2026. ${month}.` });
      for (const [first, second] of [["11", "12"], ["12", "11"]]) {
        await open(page, "기간");
        await button(page, "이전 달").click();
        await button(page, "2026년 11월 5일 목요일").click();
        await button(page, "2026년 12월 20일 일요일").click();
        await title(first).click();
        await title(second).click();
        const grid = dialog(page).getByRole("grid", { name: `2026년 ${first}월`, exact: true });
        expect(await grid.locator('[data-ui="picker-day-band"]').count(), `${first}월`).toBeGreaterThan(0);
        expect(await grid.evaluate(({ dataset }) => [dataset.picked, dataset.turn]), `${first}월`).toEqual([undefined, undefined]);
        await page.keyboard.press("Escape");
        await page.keyboard.press("Escape");
        await closed(page);
      }
    }));

  it("synth의 띠는 1년을 골라도 고른 순간부터 차고, 달을 넘기면 이미 차 있다", () =>
    onPage(async (page) => {
      await page.evaluate(() => { document.documentElement.dataset.theme = "synth"; });
      /** 띠에 걸린 움직임의 [첫 시작, 끝](ms). */
      const readFill = () => dialog(page).locator('[data-ui="picker-grid"]').first().evaluate((grid) => {
        const times = [...grid.parentElement.parentElement.querySelectorAll('[data-ui="picker-day-band"]')].flatMap((band) => band.getAnimations()).map(({ effect }) => effect.getComputedTiming());
        return times.length === 0 ? null : [Math.min(...times.map(({ delay }) => delay)), Math.round(Math.max(...times.map(({ endTime }) => endTime)))];
      });
      await open(page, "기간");
      await button(page, "2026년 12월 1일 화요일").click();
      for (let turns = 0; turns < 11; turns++) await button(page, "다음 달").click();
      // 다 돈 움직임은 목록에서 빠지므로 세워 두고 읽는다.
      await page.addStyleTag({ content: '[data-ui="picker-day-band"] { animation-play-state: paused !important }' });
      await button(page, "2027년 11월 15일 월요일").click();
      expect(await readFill()).toEqual([0, 460]);
      await button(page, "이전 달").click();
      expect(await dialog(page).locator('[data-ui="picker-day-band"]').count()).toBeGreaterThan(30);
      expect(await readFill()).toBeNull();
    }, { reducedMotion: "no-preference" }));

  it("고를 수 없는 날을 누르면 picked가 붙지 않는다", () =>
    onPage(async (page) => {
      await open(page, "제한");
      await button(page, "2026년 12월 25일 금요일").click({ force: true });
      expect(await dialog(page).locator('[data-ui="picker-grid"]').getAttribute("data-picked")).toBeNull();
    }));

  it("하나만 고르는 피커에는 붙지 않는다", () =>
    onPage(async (page) => {
      for (const name of ["하루", "월"]) {
        await open(page, name);
        expect(await dialog(page).locator("[data-selected]").count(), name).toBeGreaterThan(0);
        expect(await readEnds(page), name).toEqual([]);
        await page.keyboard.press("Escape");
        await closed(page);
      }
    }));
});

// WebKit에는 고대비 모드가 없다.
describe.skipIf(engine === "webkit")("고대비 모드", () => {
  it.each(["light", "dark"])("모든 테마에서 고른 날짜와 달이 강조색 위에 읽힌다 (%s)", (colorScheme) =>
    onPage(async (page) => {
      await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important }" });
      const found = [];
      for (const [name, cell] of [["하루", "picker-day"], ["월", "picker-month"]]) {
        await open(page, name);
        found.push(...await dialog(page).locator(`[data-ui="${cell}"][data-selected]`).evaluate((element, [themes, name]) => {
          const probe = document.createElement("i");
          probe.style.cssText = "forced-color-adjust: none; background: Highlight; color: HighlightText";
          document.body.append(probe);
          const expected = getComputedStyle(probe);
          const surface = element.querySelector('[data-ui$="-marker"]');
          const text = element.lastElementChild;
          return themes.flatMap((theme) => {
            document.documentElement.dataset.theme = theme;
            const isRead = getComputedStyle(surface).backgroundColor === expected.backgroundColor && getComputedStyle(text).color === expected.color;
            return isRead ? [] : [`${theme} ${name}`];
          });
        }, [THEMES, name]));
        await page.keyboard.press("Escape");
        await closed(page);
      }
      expect(found).toEqual([]);
    }, { forcedColors: "active", colorScheme }));
});

describe("axe", () => {
  const check = async (page, name) => {
    const violations = await page.evaluate(async () => {
      // floating-ui가 Safari의 VoiceOver 때문에 이름 없는 버튼으로 두는 포커스 지킴이는 뺀다. 포커스를 받으면 바로 다른 곳으로 넘긴다.
      const target = { include: [document], exclude: ["[data-floating-ui-focus-guard]"] };
      const result = await window.axe.run(target, {
        rules: {
          region: { enabled: false },
          // 보이는 "24"와 이름 "24일"을 다른 낱말로 본다. 한국어 이름에는 맞지 않는 실험 규칙이다.
          "label-content-name-mismatch": { enabled: false },
        },
      });
      return result.violations.map(({ id, impact, nodes }) => `${impact} ${id}: ${nodes.map((node) => node.html.slice(0, 160)).join(" | ")}`);
    });
    expect(violations, name).toEqual([]);
  };
  const names = ["하루", "제한", "기간", "월", "월 기간", "시각"];
  for (const [label, options] of [["넓은 화면", {}], ["모바일", { viewport: MOBILE }], ["다크", { dark: true }]])
    it(`${label}: 닫혀 있을 때와 열었을 때 걸리는 것이 없다`, () =>
      onPage(async (page) => {
        if (options.dark) {
          await page.evaluate(() => document.documentElement.classList.add("dark"));
          await page.waitForTimeout(300); // 색이 바뀌는 중에는 대비가 낮게 재진다.
        }
        await page.addScriptTag({ path: AXE });
        await check(page, "닫힘");
        for (const name of names) {
          await open(page, name);
          await check(page, name);
          await page.keyboard.press("Escape");
          await closed(page);
        }
        await open(page, "하루");
        await button(page, "2026. 12.").click();
        await check(page, "월 고르기");
      }, options.viewport ? { viewport: options.viewport } : {}));

  it("모든 테마에서 기간 안의 오늘과 앞뒤 달의 날짜를 읽을 수 있다", () =>
    onPage(async (page) => {
      // rpg의 창은 그러데이션이라 axe가 재지 못한다. 바탕의 단색으로 잰다.
      // paper의 고른 날은 동그라미 그림 뒤로 형광펜이 글자의 반만 지난다. 글자 전체가 형광펜 위에 있는 것으로 잰다.
      // riso는 고른 날을 가상 요소의 두 동그라미가 겹친 색으로 칠한다.
      // dither는 고른 날의 면을 가상 요소로 칠하고 훑는 면을 그림으로 깐다. 다 켜진 색으로 잰다.
      // resol은 고른 날의 면을 가상 요소로 채우고 오늘에 밑줄을 그림으로 긋는다.
      // synth는 띠의 위아래 선과 고른 날의 해를 그림으로 그린다. 글자 밑에 깔리는 색으로 잰다.
      await page.addStyleTag({ content: `*, *::before, *::after { transition: none !important }
        [data-ui="picker-panel"] { background-image: none !important }
        [data-theme="paper"] [data-ui="picker-day-marker"][data-selected] { background: var(--color-bg-muted) !important }
        [data-theme="dither"] [data-ui="picker-day-marker"] { background-image: none !important }
        [data-theme="dither"] [data-ui="picker-day-marker"][data-selected] { background: var(--color-primary) !important }
        [data-theme="synth"] [data-ui="picker-day-band"] { background: var(--color-bg-muted) !important }
        [data-theme="synth"] [data-ui="picker-day"][data-current] > :last-child { background: none !important }
        [data-theme="synth"] [data-ui="picker-day-marker"]::before { content: none !important }
        [data-theme="synth"] [data-ui="picker-day-marker"][data-selected] { background: #ff8a55 !important }
        [data-theme="resol"] [data-ui="picker-day"][data-current] > :last-child { background: none !important }
        [data-theme="resol"] [data-ui="picker-day-marker"]::before { content: none !important }
        [data-theme="resol"] [data-ui="picker-day-marker"][data-selected] { background: var(--resol-solid) !important }
        [data-theme="riso"] [data-ui="picker-day-marker"]::before, [data-theme="riso"] [data-ui="picker-day-marker"]::after { content: none !important }
        [data-theme="riso"] [data-ui="picker-day-marker"][data-selected] { background: var(--riso-over) !important }` });
      await page.addScriptTag({ path: AXE });
      await open(page, "달을 넘는 기간");
      const inRange = dialog(page).locator('[data-ui="picker-day"][data-between]');
      expect(await inRange.and(page.locator("[data-current]:not([data-outside])")).allTextContents()).toEqual(["25"]);
      // 12월 끝의 1, 2일과 1월 앞의 27~31일.
      expect(await inRange.and(page.locator("[data-outside]")).allTextContents()).toEqual(["1", "2", "27", "28", "29", "30", "31"]);
      const found = [];
      for (const theme of THEMES)
        for (const isDark of [false, true]) {
          const nodes = await page.evaluate(async ([name, dark]) => {
            const root = document.documentElement;
            if (name !== "default") root.dataset.theme = name;
            root.classList.toggle("dark", dark);
            // 그대로 두면 axe가 한 자리 날짜와, 구분선을 ::before로 그린 둘째 달을 재지 않고 넘어간다.
            const checks = { "color-contrast": { options: { ignoreLength: true, ignorePseudo: true } } };
            const { violations, incomplete } = await window.axe.run('[role="grid"]', { runOnly: ["color-contrast"], checks });
            return [...violations, ...incomplete].flatMap(({ nodes }) => nodes.map((node) => ({ text: node.html.replace(/<[^>]*>/g, ""), ...node.any[0].data })));
          }, [theme, isDark]);
          found.push(...nodes.map(({ text, fgColor, bgColor }) => `${theme} ${isDark ? "dark" : "light"} ${text}: ${fgColor}/${bgColor}`));
        }
      // carrot의 주황 바탕과 흰 글자는 알고 정한 색이다(accessibility.test.mjs의 EXCEPTIONS).
      expect(found.filter((item) => !(item.startsWith("carrot") && item.endsWith("#ffffff/#ff6600")))).toEqual([]);
    }));
});
