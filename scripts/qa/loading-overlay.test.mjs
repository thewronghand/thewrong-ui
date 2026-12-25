import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { startFixtureBrowser } from "./fixture-browser.mjs";

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());
afterEach(() => Promise.all(fixture.browser.contexts().map((context) => context.close())));

async function open(options, search = "") {
  const page = await fixture.browser.newPage({ viewport: { width: 1000, height: 700 }, ...options });
  page.setDefaultTimeout(8000);
  await page.goto(`${fixture.base}tests/fixtures/loading-overlay.html${search}`);
  await page.waitForSelector("[data-ready]", { state: "attached" });
  return page;
}
const setLoading = (page, loading) => page.evaluate((value) => window.setLoading(value), loading);
/** 불러오는 중으로 만들고 모달을 연다. */
async function openModal(page, kind) {
  await setLoading(page, true);
  await page.getByRole("button", { name: `모달 ${kind}`, exact: true }).click();
  return page.getByRole("dialog");
}
/** 지금 포커스한 요소의 이름. 덮개면 "덮개"다. */
const focused = (page) => page.evaluate(() => {
  const active = document.activeElement;
  return active.getAttribute("role") === "status" ? "덮개" : active.getAttribute("aria-label") ?? active.textContent;
});
const cover = (scope) => scope.locator('[data-ui="loading-overlay"]');

it("덮개가 그려지기 전부터 본문을 누르거나 칠 수 없다", async () => {
  const page = await open();
  const dialog = await openModal(page, "form");
  const name = page.locator('[aria-label="이름"]');
  const box = await name.boundingBox();
  await page.mouse.click(box.x + 5, box.y + 5);
  await page.keyboard.type("가나다");
  expect(await name.inputValue()).toBe("");
  await cover(dialog).waitFor();
  await page.mouse.click(box.x + 5, box.y + 5);
  await page.keyboard.type("가나다");
  expect(await name.inputValue()).toBe("");
  expect(await dialog.getByRole("status").textContent()).toBe("불러오는 중");
});

it("덮인 동안 Tab은 닫기와 취소만 돌고 저장은 비활성이다", async () => {
  const page = await open();
  const dialog = await openModal(page, "form");
  await cover(dialog).waitFor();
  expect(await focused(page)).toBe("닫기");
  const stops = [];
  for (let index = 0; index < 4; index++) {
    await page.keyboard.press("Tab");
    stops.push(await focused(page));
  }
  expect(stops).toEqual(["취소", "닫기", "취소", "닫기"]);
  expect(await dialog.getByRole("button", { name: "저장" }).isDisabled()).toBe(true);
  await setLoading(page, false);
  await expect.poll(() => dialog.getByRole("button", { name: "저장" }).isDisabled()).toBe(false);
  await cover(dialog).waitFor({ state: "detached" });
  // 기다리는 동안 있던 자리를 빼앗지 않는다.
  expect(await focused(page)).toBe("닫기");
  await page.keyboard.press("Tab");
  expect(await focused(page)).toBe("이름");
});

it("덮인 동안에도 닫기 버튼과 ESC로 닫힌다", async () => {
  const page = await open();
  for (const close of [(dialog) => dialog.getByRole("button", { name: "닫기" }).click(), () => page.keyboard.press("Escape")]) {
    const dialog = await openModal(page, "focus");
    await cover(dialog).waitFor();
    await close(dialog);
    await dialog.waitFor({ state: "detached" });
    expect(await focused(page)).toBe("모달 focus");
    await setLoading(page, false);
    await page.waitForTimeout(450);
  }
});

for (const [kind, target] of [["focus", "메모"], ["auto", "이름"]])
  it(`${kind === "focus" ? "initialFocus" : "autoFocus"}는 다 불러온 뒤에 포커스한다`, async () => {
    const page = await open();
    const dialog = await openModal(page, kind);
    await cover(dialog).waitFor();
    expect(await focused(page)).toBe("덮개");
    await setLoading(page, false);
    await expect.poll(() => focused(page)).toBe(target);
  });

it("기다리다 닫기 버튼으로 옮긴 포커스는 initialFocus가 빼앗지 않는다", async () => {
  const page = await open();
  const dialog = await openModal(page, "focus");
  await cover(dialog).waitFor();
  await page.keyboard.press("Shift+Tab");
  expect(await focused(page)).toBe("닫기");
  await setLoading(page, false);
  await cover(dialog).waitFor({ state: "detached" });
  expect(await focused(page)).toBe("닫기");
});

it("쓰던 칸이 덮이면 끝난 뒤 돌아오고, 그 칸이 사라졌으면 첫 칸으로 간다", async () => {
  const page = await open();
  const region = page.getByTestId("page");
  await page.getByLabel("둘째 칸").focus();
  await setLoading(page, true);
  await cover(region).waitFor();
  expect(await focused(page)).toBe("덮개");
  await setLoading(page, false);
  await expect.poll(() => focused(page)).toBe("둘째 칸");
  await cover(region).waitFor({ state: "detached" });

  await setLoading(page, true);
  await cover(region).waitFor();
  await page.getByRole("button", { name: "필드 없애기" }).evaluate((node) => node.click());
  await setLoading(page, false);
  await expect.poll(() => focused(page)).toBe("첫 칸");
});

it("불러오는 동안 비활성이 되는 버튼에서 시작해도 끝나면 그 버튼으로 돌아온다", async () => {
  const page = await open();
  await page.getByRole("button", { name: "제출" }).focus();
  await setLoading(page, true);
  await cover(page.getByTestId("page")).waitFor();
  await setLoading(page, false);
  await expect.poll(() => focused(page)).toBe("제출");
});

// 짧은 로딩은 닫히는 움직임보다 먼저 끝난다. 덮개가 그려지기 전과 후를 모두 본다.
for (const [length, ms] of [["짧은", 60], ["긴", 700]]) {
  it(`안에서 연 모달이 닫히면서 ${length} 로딩이 시작되면 연 버튼으로 돌아온다`, async () => {
    const page = await open();
    await page.getByRole("button", { name: "수정", exact: true }).click();
    await page.getByRole("button", { name: "저장하고 닫기" }).click();
    await page.waitForTimeout(ms);
    await setLoading(page, false);
    await page.getByRole("dialog").waitFor({ state: "detached" });
    await expect.poll(() => focused(page)).toBe("수정");
  });

  it(`서브뷰가 닫히면서 ${length} 로딩이 시작되면 서브뷰를 연 버튼으로 돌아온다`, async () => {
    const page = await open();
    await page.getByRole("button", { name: "모달 history", exact: true }).click();
    await page.getByRole("button", { name: "이력 보기" }).click();
    await page.getByRole("button", { name: "복원" }).click();
    await page.waitForTimeout(ms);
    await setLoading(page, false);
    await page.locator('[data-ui="modal-sub-view"]').waitFor({ state: "detached" });
    await expect.poll(() => focused(page)).toBe("이력 보기");
  });
}

it("안에서 연 팝오버가 닫히며 포커스를 잃어도 로딩이 끝나면 연 버튼으로 돌아온다", async () => {
  const page = await open();
  await page.getByRole("button", { name: "필터", exact: true }).click();
  await page.getByRole("button", { name: "적용", exact: true }).click();
  await cover(page.getByTestId("page")).waitFor();
  await page.getByRole("button", { name: "적용", exact: true }).waitFor({ state: "detached" });
  await setLoading(page, false);
  await expect.poll(() => focused(page)).toBe("필터");
});

it("기다리다 덮인 칸을 눌러도 끝난 뒤 갈 자리로 간다", async () => {
  const page = await open();
  const dialog = await openModal(page, "focus");
  await cover(dialog).waitFor();
  await clickAt(page, "이름");
  const header = await dialog.locator('[data-ui="modal-header"]').boundingBox();
  await page.mouse.click(header.x + header.width / 2, header.y + 5);
  await setLoading(page, false);
  await expect.poll(() => focused(page)).toBe("메모");
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "detached" });

  await page.getByLabel("둘째 칸").focus();
  await setLoading(page, true);
  await cover(page.getByTestId("page")).waitFor();
  await clickAt(page, "첫 칸");
  expect(await focused(page)).toBe("덮개");
  await setLoading(page, false);
  await expect.poll(() => focused(page)).toBe("둘째 칸");
});

it("initialFocus가 주 액션이거나 주 액션에 포커스한 채 덮여도 끝나면 그 버튼에 있다", async () => {
  const page = await open();
  const dialog = await openModal(page, "action");
  await cover(dialog).waitFor();
  expect(await focused(page)).toBe("덮개");
  await setLoading(page, false);
  await expect.poll(() => focused(page)).toBe("저장");
  await cover(dialog).waitFor({ state: "detached" });
  await setLoading(page, true);
  await cover(dialog).waitFor();
  expect(await focused(page)).toBe("덮개");
  await setLoading(page, false);
  await expect.poll(() => focused(page)).toBe("저장");
});

it("포커스가 아무 데도 없었으면 옮기지 않는다", async () => {
  const page = await open();
  await page.getByLabel("첫 칸").focus();
  await page.evaluate(() => document.activeElement.blur());
  await setLoading(page, true);
  await cover(page.getByTestId("page")).waitFor();
  await setLoading(page, false);
  await cover(page.getByTestId("page")).waitFor({ state: "detached" });
  expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
});

/** 누른 자리가 덮여 있어도 그 칸이 있는 곳을 누른다. */
async function clickAt(page, label) {
  const box = await page.locator(`[aria-label="${label}"]`).boundingBox();
  await page.mouse.click(box.x + 5, box.y + 5);
}
/** 로딩을 끝내고, 포커스가 간 자리와 거기서 Tab을 누른 자리를 본다. */
async function expectAfterLoading(page, first, next) {
  await setLoading(page, false);
  await expect.poll(() => focused(page)).toBe(first);
  await expect.poll(() => cover(page).count()).toBe(0);
  await page.keyboard.press("Tab");
  expect(await focused(page)).toBe(next);
}

it("돌아갈 자리 없이 덮인 칸을 누르면 끝난 뒤 첫 칸으로 간다", async () => {
  const page = await open();
  const dialog = await openModal(page, "form");
  await cover(dialog).waitFor();
  await clickAt(page, "이름");
  expect(await focused(page)).toBe("덮개");
  await expectAfterLoading(page, "이름", "메모");

  const loadingPage = await open(undefined, "?loading");
  await cover(loadingPage).waitFor();
  await clickAt(loadingPage, "첫 칸");
  expect(await focused(loadingPage)).toBe("덮개");
  await expectAfterLoading(loadingPage, "첫 칸", "둘째 칸");
});

it.each(["꺼지는 열기", "사라지는 열기"])("%s 버튼으로 연 모달도 닫기에서 시작해 폼으로 이어진다", async (opener) => {
  const page = await open();
  await page.getByRole("button", { name: opener }).click();
  await cover(page.getByRole("dialog")).waitFor();
  expect(await focused(page)).toBe("닫기");
  await expectAfterLoading(page, "닫기", "이름");
});

it("불러오지 못해 initialFocus가 사라지면 대신 나온 버튼으로 간다", async () => {
  const page = await open();
  const dialog = await openModal(page, "focus");
  await cover(dialog).waitFor();
  await page.evaluate(() => window.setFailed(true));
  await expectAfterLoading(page, "다시 시도", "취소");
});

it.each([["effect", "메모"], ["effect-action", "저장"]])("모달이 열린 뒤에 로딩을 켜도 끝나면 initialFocus로 간다 (%s)", async (kind, target) => {
  const page = await open();
  await page.getByRole("button", { name: `모달 ${kind}`, exact: true }).click();
  await cover(page.getByRole("dialog")).waitFor();
  expect(await focused(page)).toBe("덮개");
  await setLoading(page, false);
  await expect.poll(() => focused(page)).toBe(target);
});

it("로딩 중에 닫았다가 닫히는 사이에 다시 열어도 끝나면 initialFocus로 간다", async () => {
  const page = await open();
  const dialog = await openModal(page, "focus");
  await cover(dialog).waitFor();
  await page.evaluate(async () => {
    const frame = () => new Promise(requestAnimationFrame);
    document.querySelector('[role="dialog"]').setAttribute("data-first", "");
    document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await frame();
    await frame();
    [...document.querySelectorAll("button")].find((button) => button.textContent === "모달 focus").click();
  });
  // 새로 나타난 것이 아니라 닫히던 대화상자가 다시 열린 것이어야 한다.
  expect(await page.locator("[data-first]").count()).toBe(1);
  await expect.poll(() => focused(page)).toBe("덮개");
  await setLoading(page, false);
  await expect.poll(() => focused(page)).toBe("메모");
});

it("initialFocus에 매번 새 객체를 넘겨도 다시 그릴 때 옮긴 포커스를 빼앗지 않는다", async () => {
  const page = await open();
  await page.getByRole("button", { name: "모달 fresh", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("메모").focus();
  await setLoading(page, true);
  await cover(dialog).waitFor();
  expect(await focused(page)).toBe("덮개");
  await dialog.getByRole("button", { name: "취소" }).focus();
  await page.evaluate(() => window.redraw());
  await page.waitForTimeout(100);
  expect(await focused(page)).toBe("취소");
  await setLoading(page, false);
  await cover(dialog).waitFor({ state: "detached" });
  await page.evaluate(() => window.redraw());
  await page.waitForTimeout(100);
  expect(await focused(page)).toBe("취소");
});

it("값이 오면서 폼이 새로 만들어져도 끝나면 새 initialFocus로 간다", async () => {
  const page = await open();
  const dialog = await openModal(page, "focus");
  await cover(dialog).waitFor();
  expect(await focused(page)).toBe("덮개");
  await dialog.getByLabel("메모").evaluate((element) => element.setAttribute("data-old", ""));
  await page.evaluate(() => window.finishWithNewForm());
  await expect.poll(() => focused(page)).toBe("메모");
  expect(await page.locator("[data-old]").count()).toBe(0);
});

// 닫히는 패널이 사라진 뒤에 로딩이 끝나야 덮인 버튼으로 포커스를 돌려주는 경로를 지난다.
it.each([
  ["팝오버", "filter", "모달 필터", "적용"],
  ["불러오는 동안 비활성인 버튼의 팝오버", "filter", "꺼지는 필터", "적용"],
  ["액션 토스트", "filter", "다시 불러오기", "확인"],
  ["주 액션의 확인 모달", "ask-modal", "저장", "확인"],
  ["주 액션의 액션 토스트", "ask-toast", "저장", "확인"],
])("모달 안에서 연 창이 닫히며 로딩이 시작돼도 끝나면 연 버튼으로 돌아온다 (%s)", async (_, kind, opener, action) => {
  const page = await open();
  await page.getByRole("button", { name: `모달 ${kind}`, exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "고객" });
  await dialog.getByRole("button", { name: opener, exact: true }).click();
  await page.getByRole("button", { name: action, exact: true }).click();
  await cover(dialog).waitFor();
  await page.getByRole("button", { name: action, exact: true }).waitFor({ state: "detached" });
  await expect.poll(() => focused(page)).toBe("덮개");
  await setLoading(page, false);
  await expect.poll(() => focused(page)).toBe(opener);
});

it("덮개 밖의 비활성 버튼에서 연 확인 창을 거쳐도 끝나면 그 버튼으로 돌아온다", async () => {
  const page = await open();
  await page.getByRole("button", { name: "모두 저장" }).click();
  await page.getByRole("button", { name: "확인", exact: true }).click();
  await page.getByRole("dialog").waitFor({ state: "detached" });
  await cover(page.getByTestId("page")).waitFor();
  await setLoading(page, false);
  await expect.poll(() => focused(page)).toBe("모두 저장");
});

// B가 먼저 불러오는 중일 때 A의 로딩을 켠다. 어느 덮개가 먼저 걷혀도 연 버튼으로 돌아와야 한다.
for (const opener of ["안의 저장", "밖의 저장"]) {
  it.each([[["A", "B"]], [["B", "A"]]])(`덮개가 둘이어도 ${opener} 버튼으로 돌아온다 (%s 순서로 끝남)`, async (order) => {
    const page = await open(undefined, "?two");
    await page.evaluate(() => window.setLoadingB(true));
    await page.getByRole("button", { name: opener }).click();
    await page.getByRole("button", { name: "확인", exact: true }).click();
    await page.getByRole("dialog").waitFor({ state: "detached" });
    await cover(page.getByTestId("a")).waitFor();
    expect(await focused(page)).toBe("덮개");
    for (const name of order) {
      await page.evaluate((key) => window[key](false), `setLoading${name}`);
      await cover(page.getByTestId(name.toLowerCase())).waitFor({ state: "detached" });
      // A가 끝나 버튼을 쓸 수 있게 되면 B를 기다리지 않는다.
      expect(await focused(page)).toBe(name === "A" || order[0] === "A" ? opener : "덮개");
    }
  });
}

// 저장한 뒤 바뀐 것이 없으면 버튼은 로딩이 끝나도 비활성이다. 상관없는 B가 가져가면 안 된다.
for (const opener of ["안의 한 번 저장", "밖의 한 번 저장"]) {
  it.each([[["A", "B"]], [["B", "A"]]])(`${opener} 버튼이 끝난 뒤에도 비활성이면 A의 첫 칸으로 간다 (%s 순서로 끝남)`, async (order) => {
    const page = await open(undefined, "?two");
    await page.evaluate(() => window.setLoadingB(true));
    await cover(page.getByTestId("b")).waitFor();
    await page.getByRole("button", { name: opener }).click();
    await cover(page.getByTestId("a")).waitFor();
    for (const name of order) {
      await page.evaluate((key) => window[key](false), `setLoading${name}`);
      await cover(page.getByTestId(name.toLowerCase())).waitFor({ state: "detached" });
    }
    expect(await focused(page)).toBe("A 칸");
  });
}

it.each([
  ["비활성으로 남으면", "?two"],
  ["비활성으로 남으면", "?two&b-first"],
  ["사라지면", "?two&gone"],
  ["사라지면", "?two&gone&b-first"],
])("함께 켠 두 덮개가 끝난 뒤 누른 버튼이 %s 그 버튼이 있던 A의 첫 칸으로 간다 (%s)", async (_, search) => {
  const page = await open(undefined, search);
  await page.getByRole("button", { name: "모두 한 번 저장" }).click();
  await cover(page.getByTestId("a")).waitFor();
  await page.evaluate(() => {
    window.setLoadingA(false);
    window.setLoadingB(false);
  });
  await expect.poll(() => cover(page).count()).toBe(0);
  expect(await focused(page)).toBe("A 칸");
});

it.each(["?two", "?two&b-first"])("함께 켠 두 로딩 가운데 버튼을 막은 쪽이 끝나면 그 버튼으로 돌아온다 (%s)", async (search) => {
  const page = await open(undefined, search);
  const opener = page.getByRole("button", { name: "둘 다 불러오기" });
  for (const order of [["A", "B"], ["B", "A"]]) {
    await opener.press("Enter");
    await cover(page.getByTestId("b")).waitFor();
    for (const name of order) {
      await page.evaluate((key) => window[key](false), `setLoading${name}`);
      await cover(page.getByTestId(name.toLowerCase())).waitFor({ state: "detached" });
      expect(await focused(page)).toBe(name === "B" || order[0] === "B" ? "둘 다 불러오기" : "덮개");
    }
  }
});

for (const search of ["?two", "?two&dialog"]) {
  it.each([
    ["밖의 저장", ["A", "B"], ["B", "A"]],
    ["밖의 저장", ["A", "B"], ["A", "B"]],
    ["전체 저장", ["A", "B"], ["B", "A"]],
    ["전체 저장", ["B", "A"], ["A", "B"]],
  ])(`로딩이 차례로 시작돼 어떤 순서로 끝나도 %s 버튼으로 돌아온다 (${search}, %s 시작, %s 끝)`, async (opener, starts, ends) => {
    const page = await open(undefined, search);
    await page.getByRole("button", { name: opener, exact: true }).press("Enter");
    await page.getByRole("dialog", { name: "저장 확인" }).waitFor();
    for (const name of starts) {
      await page.evaluate((key) => window[key](true), `setLoading${name}`);
      await cover(page.getByTestId(name.toLowerCase())).waitFor();
    }
    await page.evaluate(() => window.setAsking(false));
    await page.getByRole("dialog", { name: "저장 확인" }).waitFor({ state: "detached" });
    for (const name of ends) {
      await page.evaluate((key) => window[key](false), `setLoading${name}`);
      await cover(page.getByTestId(name.toLowerCase())).waitFor({ state: "detached" });
    }
    expect(await focused(page)).toBe(opener);
  });
}

for (const place of ["page", "modal", "inner"]) {
  // 페이지에는 토스트와 팝오버가 사라질 때 포커스를 되돌리는 트랩이 없고, 서브뷰는 대화상자에만 있다.
  it.each(place === "page" ? ["모달"] : ["모달", "토스트", "팝오버", "서브뷰"])(`확인을 연 버튼이 로딩과 함께 사라지면 끝난 뒤 첫 칸으로 간다 (${place}, %s)`, async (layer) => {
    // 토스트는 누른 뒤에도 잠시 남아 포커스를 쥐고 있다. 그 전에 끝난 로딩은 상관이 없다.
    for (const length of layer === "토스트" ? [2600] : [60, 700]) {
      const page = await open(undefined, `?vanish=${place}`);
      await page.getByRole("button", { name: `${layer}로 삭제` }).press("Enter");
      await page.getByRole("button", { name: "확인", exact: true }).press("Enter");
      await page.waitForTimeout(length);
      await setLoading(page, false);
      await expect.poll(() => focused(page), { timeout: 4000 }).toBe("첫 칸");
      await cover(page).waitFor({ state: "detached" });
      expect(await focused(page)).toBe("첫 칸");
      await page.close();
    }
  });
}

describe("열린 모달 뒤의 페이지를 다시 불러올 때", () => {
  const place = (page) => page.evaluate(() => (document.activeElement === document.body ? "body" : document.activeElement.closest('[role="dialog"]') ? "모달 안" : "모달 밖"));
  const openModal = async () => {
    const page = await open(undefined, "?behind");
    await page.getByRole("button", { name: "추가" }).press("Enter");
    await page.getByRole("dialog", { name: "추가" }).waitFor();
    return page;
  };

  it.each(["사라지는 삭제", "꺼지는 삭제", "저장", "팝오버로 삭제"])("%s 버튼에서 시작해도 포커스가 모달 뒤로 가지 않는다", async (name) => {
    for (const length of [60, 700]) {
      const page = await openModal();
      await page.getByRole("button", { name, exact: true }).press("Enter");
      if (name.startsWith("팝오버")) await page.getByRole("button", { name: "확인", exact: true }).press("Enter");
      await page.waitForTimeout(length);
      expect(await place(page)).not.toBe("모달 밖");
      await setLoading(page, false);
      await page.waitForTimeout(500);
      await cover(page).waitFor({ state: "detached" });
      expect(await place(page)).not.toBe("모달 밖");
      await page.keyboard.type("abc");
      await page.keyboard.press("Tab");
      expect(await place(page)).toBe("모달 안");
      expect(await page.getByLabel("검색").inputValue()).toBe("");
      await page.close();
    }
  });

  // Safari는 버튼을 눌러도 포커스하지 않는다.
  it("포커스를 받은 적 없는 버튼이 사라져도 페이지의 덮개가 포커스를 가져가지 않는다", async () => {
    const page = await openModal();
    await page.evaluate(() => document.addEventListener("mousedown", (event) => event.target.closest("button")?.textContent.startsWith("팝오버") && event.preventDefault()));
    await setLoading(page, true);
    await cover(page).waitFor();
    await page.getByRole("button", { name: "팝오버로 삭제" }).click();
    await page.getByRole("button", { name: "확인", exact: true }).click();
    await expect.poll(() => place(page)).toBe("모달 안");
    await setLoading(page, false);
    await cover(page).waitFor({ state: "detached" });
    expect(await place(page)).toBe("모달 안");
  });

  for (const button of ["저장", "사라지는 삭제"]) {
    it.each([["모달", "추가"], ["모달 위의 모달", "모달 열기"], ["서브뷰", "서브뷰 열기"]])(`%s 안의 ${button} 버튼에서 시작하고 닫으면 연 버튼으로 돌아온다`, async (layer, opener) => {
      const end = (page) => setLoading(page, false);
      const close = (page) => page.evaluate(() => window.closeTop());
      const escape = (page) => page.keyboard.press("Escape");
      for (const [length, ...steps] of [[700, end, close], [700, escape, end], [60, escape, end], [700, close, end]]) {
        const page = await openModal();
        if (layer !== "모달") await page.getByRole("button", { name: opener }).press("Enter");
        await page.getByRole("button", { name: button, exact: true }).press("Enter");
        await page.waitForTimeout(length);
        for (const step of steps) {
          await step(page);
          await page.waitForTimeout(500);
        }
        await cover(page).waitFor({ state: "detached" });
        expect(await focused(page)).toBe(opener);
        await page.close();
      }
    });

    it(`${button} 버튼에서 시작한 로딩이 끝나면서 모달이 닫혀도 연 버튼으로 돌아온다`, async () => {
      const page = await openModal();
      await page.getByRole("button", { name: button, exact: true }).press("Enter");
      await cover(page).waitFor();
      await page.evaluate(() => {
        window.setLoading(false);
        window.closeTop();
      });
      await cover(page).waitFor({ state: "detached" });
      expect(await focused(page)).toBe("추가");
    });
  }
});

it("모달의 주 액션이 끝난 뒤에도 비활성이면 본문의 첫 칸으로 가고, 안쪽 덮개가 끝나도 그대로다", async () => {
  const page = await open(undefined, "?two");
  await page.getByRole("button", { name: "모달", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await page.evaluate(() => window.setLoadingB(true));
  await cover(dialog.getByTestId("b")).waitFor();
  await dialog.getByRole("button", { name: "모달 저장" }).click();
  await expect.poll(() => cover(dialog).count()).toBe(2);
  await setLoading(page, false);
  await expect.poll(() => cover(dialog).count()).toBe(1);
  expect(await focused(page)).toBe("이름");
  await page.evaluate(() => window.setLoadingB(false));
  await expect.poll(() => cover(dialog).count()).toBe(0);
  expect(await focused(page)).toBe("이름");
});

it("기다리는 동안 뜬 액션 토스트를 로딩이 끝난 뒤에 닫아도 쓰던 칸으로 간다", async () => {
  const page = await open();
  await page.getByRole("button", { name: "모달 form", exact: true }).click();
  await page.getByLabel("메모").focus();
  await setLoading(page, true);
  await cover(page.getByRole("dialog")).waitFor();
  await page.evaluate(() => window.showNotice());
  await page.getByRole("button", { name: "알겠습니다" }).focus();
  await setLoading(page, false);
  await expect.poll(() => cover(page).count()).toBe(0);
  expect(await focused(page)).toBe("알겠습니다");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "알겠습니다" }).waitFor({ state: "detached" });
  await expect.poll(() => focused(page)).toBe("메모");
});

it("열린 서브뷰에 가린 내용으로는 포커스를 보내지 않는다", async () => {
  const page = await open();
  await page.getByRole("button", { name: "모달 history", exact: true }).click();
  await page.getByRole("button", { name: "이력 보기" }).click();
  await page.getByRole("button", { name: "새로고침" }).click();
  await cover(page.getByRole("dialog")).waitFor();
  await page.getByRole("button", { name: "새로고침" }).evaluate((element) => element.setAttribute("hidden", ""));
  await setLoading(page, false);
  await expect.poll(() => focused(page)).toBe("뒤로 가기");
});

it("덮개 밖의 요소에서 스스로 뺀 포커스는 되돌리지 않는다", async () => {
  const page = await open();
  const outside = page.getByRole("button", { name: "필드 없애기" });
  await outside.focus();
  await setLoading(page, true);
  await cover(page.getByTestId("page")).waitFor();
  expect(await focused(page)).toBe("필드 없애기");
  await outside.evaluate((element) => element.blur());
  await setLoading(page, false);
  await cover(page.getByTestId("page")).waitFor({ state: "detached" });
  expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
});

it("덮개 밖의 시작 버튼이 로딩과 함께 사라지면 끝난 뒤 첫 칸으로 간다", async () => {
  const page = await open();
  await page.getByRole("button", { name: "불러오기" }).click();
  await cover(page.getByTestId("page")).waitFor();
  await expectAfterLoading(page, "첫 칸", "둘째 칸");
});

it("덮개에 포커스가 있을 때 연 확인 창이 로딩이 끝난 뒤에 닫혀도 갈 자리로 간다", async () => {
  const page = await open();
  const dialog = await openModal(page, "focus");
  await cover(dialog).waitFor();
  expect(await focused(page)).toBe("덮개");
  await page.evaluate(() => window.setConfirming(true));
  await expect.poll(() => focused(page)).toBe("닫기");
  await setLoading(page, false);
  await expect.poll(() => cover(page).count()).toBe(0);
  await page.getByRole("button", { name: "계속" }).click();
  await expect.poll(() => focused(page)).toBe("메모");
});

it("고대비 모드에서 덮개가 대화상자의 테두리를 가리지 않는다", async () => {
  const page = await open({ forcedColors: "active" });
  const dialog = await openModal(page, "form");
  const style = await cover(dialog).evaluate((element) => {
    const { backgroundColor, backgroundImage, backdropFilter } = getComputedStyle(element);
    // 고대비 모드는 투명한 배경에도 바탕색을 넣으므로 투명도만 본다.
    return { isTransparent: backgroundColor.endsWith(", 0)"), backgroundImage, backdropFilter };
  });
  expect(style).toEqual({ isTransparent: true, backgroundImage: "none", backdropFilter: "none" });
});

it("금방 끝나면 덮개를 그리지 않고, 한 번 그리면 바로 지우지 않는다", async () => {
  const page = await open();
  // 화면 안에서 재어 테스트와 브라우저 사이의 지연이 섞이지 않게 한다.
  const watch = (duration) => page.evaluate((ms) => new Promise((resolve) => {
    let shownAt;
    const start = performance.now();
    const region = document.querySelector('[data-testid="page"]');
    const observer = new MutationObserver(() => {
      const isShown = Boolean(region.querySelector('[data-ui="loading-overlay"]'));
      if (isShown && shownAt === undefined) shownAt = performance.now();
      if (!isShown && shownAt !== undefined) finish({ delay: shownAt - start, visible: performance.now() - shownAt });
    });
    const finish = (result) => { observer.disconnect(); resolve(result); };
    observer.observe(region, { childList: true, subtree: true });
    window.setLoading(true);
    setTimeout(() => {
      window.setLoading(false);
      setTimeout(() => shownAt === undefined && finish(null), 600);
    }, ms);
  }), duration);
  expect(await watch(80)).toBe(null);
  const { delay, visible } = await watch(260);
  expect(delay).toBeGreaterThanOrEqual(190);
  expect(visible).toBeGreaterThanOrEqual(390);
});

it("본문이 길면 모달은 보이는 본문의 가운데에, 페이지는 화면 안에 스피너를 둔다", async () => {
  const page = await open();
  await setLoading(page, true);
  const indicator = page.getByTestId("page").locator('[data-ui="loading-overlay-indicator"]');
  await indicator.waitFor();
  for (const top of [0, 900, 2400]) {
    await page.evaluate((y) => window.scrollTo(0, y), top);
    const { y, height } = await indicator.boundingBox();
    expect(y, `${top}`).toBeGreaterThanOrEqual(0);
    expect(y + height, `${top}`).toBeLessThanOrEqual(700);
  }
  await page.evaluate(() => window.scrollTo(0, 0));

  const dialog = await openModal(page, "long");
  const inModal = dialog.locator('[data-ui="loading-overlay-indicator"]');
  await inModal.waitFor();
  const middle = ({ y, height }) => Math.round(y + height / 2);
  const body = dialog.locator('[data-ui="modal-body"]');
  await expect.poll(async () => Math.abs(middle(await inModal.boundingBox()) - middle(await body.boundingBox()))).toBeLessThanOrEqual(1);
});

it("열린 서브뷰의 포커스를 빼앗지 않고, loading을 없애면 조작이 풀린다", async () => {
  const page = await open();
  await openModal(page, "sub");
  await expect.poll(() => focused(page)).toBe("뒤로 가기");
  await setLoading(page, false);
  await page.waitForTimeout(500);
  expect(await focused(page)).toBe("뒤로 가기");
  await page.reload();
  await page.waitForSelector("[data-ready]", { state: "attached" });
  const dialog = await openModal(page, "form");
  await cover(dialog).waitFor();
  await setLoading(page, undefined);
  await cover(dialog).waitFor({ state: "detached" });
  await dialog.getByLabel("이름").fill("값");
});

it("terminal은 흐리지 않고 점무늬로 덮는다", async () => {
  const page = await open();
  await page.evaluate(() => { document.documentElement.dataset.theme = "terminal"; });
  await setLoading(page, true);
  const style = await cover(page.getByTestId("page")).evaluate((node) => {
    const { backdropFilter, webkitBackdropFilter, backgroundImage } = getComputedStyle(node);
    return { blur: backdropFilter ?? webkitBackdropFilter, backgroundImage };
  });
  expect(style.blur).toBe("none");
  expect(style.backgroundImage).toContain("repeating-conic-gradient");
});
