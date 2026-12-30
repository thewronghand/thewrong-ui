import { createRequire } from "node:module";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";

const AXE = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const DESKTOP = { width: 1000, height: 800 };
const MOBILE = { width: 390, height: 800 };
/** 페이지의 오늘. fixture의 기간 가운데에 두어, 언제 돌려도 기간 안의 오늘을 검사한다. */
const TODAY = "2026-12-25T12:00:00";
const THEMES = ["default", "quiet", "high-contrast", "carrot", "harbor", "ink", "terminal", "rpg", "paper", "jelly", "dither", "riso", "gum"];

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
          const surface = element.querySelector('[data-ui="picker-day-marker"]') ?? element;
          const text = element.lastElementChild ?? element;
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
      await page.addStyleTag({ content: `*, *::before, *::after { transition: none !important }
        [data-ui="picker-panel"] { background-image: none !important }
        [data-theme="paper"] [data-ui="picker-day-marker"][data-selected] { background: var(--color-bg-muted) !important }
        [data-theme="dither"] [data-ui="picker-day-marker"] { background-image: none !important }
        [data-theme="dither"] [data-ui="picker-day-marker"][data-selected] { background: var(--color-primary) !important }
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
