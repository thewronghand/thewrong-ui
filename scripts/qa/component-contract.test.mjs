import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";

let fixture;

beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 30000);

afterAll(() => fixture?.close());

/** 이름이 name인 구역을 연 새 페이지에서 run을 실행한다. 페이지 오류가 있으면 실패한다. */
async function inRegion(name, run) {
  const page = await fixture.browser.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  try {
    await page.goto(`${fixture.base}tests/fixtures/component-contract.html`);
    const region = page.getByRole("region", { name });
    await region.waitFor();
    await run({ page, region });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}

const focusedText = (page) => page.evaluate(() => document.activeElement?.textContent);

describe("Button", () => {
  it("type을 주지 않으면 폼을 제출하지 않는다", () =>
    inRegion("버튼", async ({ region }) => {
      await region.getByRole("button", { name: "기본 버튼" }).click();
      expect(await region.getByTestId("submits").textContent()).toBe("0");
      await region.getByRole("button", { name: "저장" }).click();
      expect(await region.getByTestId("submits").textContent()).toBe("1");
      expect(await region.getByTestId("clicks").textContent()).toBe("1");
    }));

  it("로딩 중에도 포커스를 유지하고 클릭·Enter 제출·부모 클릭을 막는다", () =>
    inRegion("버튼", async ({ page, region }) => {
      const save = region.getByRole("button", { name: "저장" });
      await save.focus();
      // 포커스를 옮기지 않고 로딩으로 바꾼다.
      await region.getByRole("button", { name: "로딩 전환" }).evaluate((element) => element.click());
      const pending = region.locator("[aria-busy=true]");
      await pending.waitFor();
      expect(await pending.evaluate((element) => element === document.activeElement)).toBe(true);
      expect(await pending.getAttribute("aria-disabled")).toBe("true");
      await page.keyboard.press("Enter");
      await pending.dispatchEvent("click");
      await region.getByRole("textbox", { name: "폼 입력" }).press("Enter");
      for (const id of ["submits", "clicks", "parent-clicks"])
        expect(await region.getByTestId(id).textContent(), id).toBe("0");
    }));
});

describe("Field", () => {
  const controls = [
    ["textbox", "이름"],
    ["textbox", "금액"],
    ["textbox", "메모"],
    ["combobox", "국가"],
    ["combobox", "검색 국가"],
    ["combobox", "태그"],
    [null, "날짜"],
    ["textbox", "시각"],
    ["textbox", "인증번호"],
    ["textbox", "직접 연결"],
  ];

  it("id 없이도 라벨이 컨트롤의 이름이 되고 라벨을 누르면 포커스한다", () =>
    inRegion("필드", async ({ region }) => {
      for (const [role, label] of controls) {
        const control = region.getByLabel(label, { exact: true });
        expect(await control.count(), label).toBe(1);
        if (role && label !== "인증번호")
          expect(await region.getByRole(role, { name: label, exact: true }).count(), label).toBe(1);
      }
      await region.getByText("이름", { exact: true }).click();
      expect(await region.getByLabel("이름").evaluate((element) => element === document.activeElement)).toBe(true);
    }));

  it("오류가 생기면 aria-invalid와 메시지 설명을 연결하고 사라지면 해제한다", () =>
    inRegion("필드", async ({ region }) => {
      const states = () =>
        Promise.all(
          controls.slice(0, -1).map(async ([, label]) => {
            const control = region.getByLabel(label, { exact: true });
            return control.evaluate((element) => [
              element.getAttribute("aria-invalid") === "true",
              (element.getAttribute("aria-describedby") ?? "")
                .split(" ")
                .filter(Boolean)
                .map((id) => document.getElementById(id)?.textContent ?? `없는 id ${id}`)
                .join(","),
            ]);
          }),
        );
      const toggle = region.getByRole("button", { name: "오류 전환" });
      expect(await states()).toEqual(controls.slice(0, -1).map(() => [false, ""]));
      await toggle.click();
      expect(await states()).toEqual(controls.slice(0, -1).map(() => [true, "오류 설명"]));
      await toggle.click();
      expect(await states()).toEqual(controls.slice(0, -1).map(() => [false, ""]));
    }));

  it("Field 밖에서는 자체 라벨과 도움말을 연결한다", () =>
    inRegion("필드", async ({ region }) => {
      const description = (locator) =>
        locator.evaluate((element) => document.getElementById(element.getAttribute("aria-describedby"))?.textContent);
      const input = region.getByLabel("자체 라벨", { exact: true });
      expect(await description(input)).toBe("자체 도움말");
      expect(await region.getByRole("textbox", { name: "숨은 라벨", exact: true }).count()).toBe(1);
      const select = region.getByRole("combobox", { name: "숨은 선택 라벨", exact: true });
      expect(await description(select)).toBe("선택 도움말");
    }));
});

describe("Popover 트리거", () => {
  it("버튼을 주면 탭 정지가 하나이고 버튼이 상태를 알린다", () =>
    inRegion("팝오버", async ({ page, region }) => {
      await region.getByRole("button", { name: "앞" }).focus();
      const stops = [];
      for (let index = 0; index < 4; index += 1) {
        await page.keyboard.press("Tab");
        stops.push(await focusedText(page));
      }
      expect(stops).toEqual(["버튼 트리거", "직접 만든 트리거", "글자 트리거", "뒤"]);
    }));

  it("세 종류 모두 키보드로 열리고 ESC로 닫힌다", () =>
    inRegion("팝오버", async ({ page, region }) => {
      for (const name of ["버튼", "직접 만든", "글자"]) {
        const trigger = region.getByRole("button", { name: `${name} 트리거`, exact: true });
        for (const key of ["Enter", "Space"]) {
          await trigger.press(key);
          await page.getByRole("dialog").getByText(`${name} 내용`).waitFor();
          expect(await trigger.getAttribute("aria-expanded")).toBe("true");
          await page.keyboard.press("Escape");
          await page.getByRole("dialog").waitFor({ state: "detached" });
          expect(await trigger.getAttribute("aria-expanded")).toBe("false");
        }
      }
    }));

  it("버튼의 onClick을 유지하고 열림 변화를 알린다", () =>
    inRegion("팝오버", async ({ page, region }) => {
      const trigger = region.getByRole("button", { name: "버튼 트리거" });
      await trigger.click();
      await page.getByRole("dialog").waitFor();
      await trigger.click();
      await page.getByRole("dialog").waitFor({ state: "detached" });
      const log = (await region.locator("output").textContent()).split(",");
      expect(log.filter((entry) => entry === "click")).toHaveLength(2);
      expect(log.filter((entry) => entry !== "click")).toEqual(["true", "false"]);
    }));

  it("open을 주면 요청만 알리고 스스로 바꾸지 않는다", () =>
    inRegion("팝오버", async ({ page, region }) => {
      await region.getByRole("button", { name: "제어 트리거" }).click();
      expect(await region.locator("output").textContent()).toBe("요청 true");
      expect(await page.getByRole("dialog").count()).toBe(0);
      await region.getByRole("button", { name: "제어 전환" }).click();
      await page.getByRole("dialog").getByText("제어 내용").waitFor();
    }));
});

describe("이름 규칙", () => {
  const cases = {
    select: async ({ page, region }) => {
      await region.getByRole("combobox", { name: "선택", exact: true }).click();
      await page.getByRole("option", { name: "둘째 항목" }).click();
      return '"b"';
    },
    multi: async ({ page, region }) => {
      await region.getByRole("combobox", { name: "다중 선택" }).click();
      await page.getByRole("option", { name: "둘째 항목" }).click();
      return '["b"]';
    },
    date: async ({ region }) => {
      await region.getByLabel("날짜 입력", { exact: true }).fill("2026-11-15");
      return '"2026-11-15"';
    },
    time: async ({ region }) => {
      await region.getByLabel("시각 입력", { exact: true }).fill("1230");
      return '"12:30"';
    },
    code: async ({ region }) => {
      await region.getByLabel("코드", { exact: true }).fill("12a3");
      return '"123"';
    },
    segmented: async ({ region }) => {
      await region.getByText("둘째 항목", { exact: true }).last().click();
      return '"b"';
    },
    "date-picker": async ({ page, region }) => {
      await region.getByRole("button", { name: "날짜 열기" }).click();
      await page.getByRole("dialog").getByRole("button", { name: "적용" }).click();
      return '"2026-11-10"';
    },
    range: async ({ page, region }) => {
      await region.getByRole("button", { name: "범위 열기" }).click();
      await page.getByRole("dialog").getByRole("button", { name: "적용" }).click();
      return '{"from":"2026-11-10","to":"2026-11-12"}';
    },
    month: async ({ page, region }) => {
      await region.getByRole("button", { name: "월 열기" }).click();
      await page.getByRole("dialog").getByRole("button", { name: /12월/ }).click();
      return '{"year":2026,"month":12}';
    },
    row: async ({ region }) => {
      await region.getByRole("checkbox", { name: "행 선택" }).dispatchEvent("click");
      return "true";
    },
  };
  for (const [name, act] of Object.entries(cases)) {
    // 날짜 컴포넌트에는 이전 콜백이 없다.
    const hasOldName = !["date", "time", "date-picker", "range", "month"].includes(name);
    it(`${name}: ${hasOldName ? "새 콜백과 이전 콜백에 같은 값을" : "콜백에 값을"} 한 번씩 보낸다`, () =>
      inRegion("이름 규칙", async (context) => {
        const value = await act(context);
        expect(await context.region.locator("output").textContent()).toBe(`${name}:new:${value}${hasOldName ? ` ${name}:old:${value}` : ""}`);
      }));
  }

  for (const name of ["modal", "standard", "drawer"]) {
    it(`${name}: 닫기 버튼과 ESC가 onOpenChange(false)를 보낸다`, () =>
      inRegion("이름 규칙", async ({ page, region }) => {
        for (const close of [
          () => page.getByRole("dialog").getByRole("button", { name: "닫기" }).click(),
          () => page.keyboard.press("Escape"),
        ]) {
          await region.getByRole("button", { name: "기록 지우기" }).click();
          await region.getByRole("button", { name: `${name} 열기` }).click();
          await page.getByRole("dialog", { name }).waitFor();
          await close();
          await page.getByRole("dialog").waitFor({ state: "detached" });
          expect(await region.locator("output").textContent()).toBe(`${name}:close ${name}:open:false`);
        }
      }));
  }
});

describe("접힌 내용", () => {
  /** 처음 버튼에서 Tab을 눌러 "마지막" 버튼에 닿을 때까지 지나는 것들의 이름. */
  const tabThrough = async (page, region) => {
    await region.getByRole("button", { name: "영역 여닫기" }).focus();
    const names = [];
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press("Tab");
      const name = await page.evaluate(() => document.activeElement.getAttribute("aria-label") ?? document.activeElement.textContent);
      if (name === "마지막") return names;
      names.push(name);
    }
    throw new Error(`"마지막" 버튼에 닿지 않습니다: ${names.join(", ")}`);
  };
  const HIDDEN = ["영역 입력", "안쪽 입력", "아코디언 입력", "펼친 행 입력", "조건 지우기"];

  // WebKit은 Tab으로 버튼을 지나지 않아 "마지막" 버튼에 닿지 않는다.
  it.skipIf(engine === "webkit")("접혀 있으면 Tab이 가지 않고, 펼치면 간다", () =>
    inRegion("접힌 내용", async ({ page, region }) => {
      await page.setViewportSize({ width: 400, height: 800 });
      // 화면이 좁아진 것을 컴포넌트가 알아챌 때까지.
      await region.locator("[inert]").getByText("조건 지우기").waitFor({ state: "attached" });
      expect((await tabThrough(page, region)).filter((name) => HIDDEN.includes(name))).toEqual([]);
      await region.getByRole("button", { name: "영역 여닫기" }).click();
      await region.locator("[data-ui=toolbar-summary] button").first().click();
      await region.getByLabel("펼친 행 입력").waitFor();
      expect((await tabThrough(page, region)).filter((name) => HIDDEN.includes(name))).toEqual(HIDDEN);
      // 다시 접으면 바로 빠진다.
      await region.getByRole("button", { name: "영역 여닫기" }).click();
      expect((await tabThrough(page, region)).filter((name) => HIDDEN.includes(name))).toEqual(["조건 지우기"]);
    }));

  it.each(["영역", "안쪽 영역", "행", "아코디언"])("%s을 펼치자마자 안쪽으로 포커스를 옮길 수 있다", (name) =>
    inRegion("펼치며 포커스", async ({ page, region }) => {
      expect(await region.getByLabel(`${name} 칸`, { exact: true }).evaluate((element) => Boolean(element.closest("[inert]")))).toBe(true);
      await region.getByRole("button", { name: `${name} 펼치기`, exact: true }).click();
      expect(await page.evaluate(() => document.activeElement.getAttribute("aria-label"))).toBe(`${name} 칸`);
    }));

  it("넓은 화면에서는 접힌 요약도 모두 보인다", () =>
    inRegion("접힌 내용", async ({ region }) => {
      const button = region.getByRole("button", { name: "조건 지우기" });
      await button.focus();
      expect(await button.evaluate((element) => element === document.activeElement)).toBe(true);
    }));
});
