import { afterAll, afterEach, beforeAll, expect, it } from "vitest";

import { readPng } from "../looks/pixels.mjs";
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

it("기다리다 덮인 칸을 눌러도 끝난 뒤 갈 자리로 간다", async () => {
  const page = await open();
  const dialog = await openModal(page, "focus");
  await cover(dialog).waitFor();
  await clickAt(page, "이름");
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

// `loading={isLoading || undefined}`처럼 써도 맡은 포커스를 돌려줘야 한다.
it.each([false, undefined])("모달이 열린 뒤에 로딩을 켜도 끝나면 initialFocus로 가고, 다시 덮으면 쓰던 칸으로 간다 (%s로 끝냄)", async (ended) => {
  const page = await open();
  await page.getByRole("button", { name: "모달 effect", exact: true }).click();
  await cover(page.getByRole("dialog")).waitFor();
  expect(await focused(page)).toBe("덮개");
  await setLoading(page, ended);
  await expect.poll(() => focused(page)).toBe("메모");
  await page.getByLabel("이름").focus();
  await setLoading(page, true);
  await expect.poll(() => focused(page)).toBe("덮개");
  await setLoading(page, ended);
  await expect.poll(() => focused(page)).toBe("이름");
});

it("로딩 중에 닫았다가 닫히는 사이에 다시 열어도 끝나면 initialFocus로 간다", async () => {
  const page = await open();
  const dialog = await openModal(page, "focus");
  await cover(dialog).waitFor();
  // 바쁜 기계에서는 두 장면을 기다리는 사이에 닫는 움직임이 끝날 수 있어 늘린다.
  await page.addStyleTag({ content: '[data-ui="modal"][data-closing] { animation-duration: 2s !important; }' });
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
  ["팝오버", "모달 필터", "적용"],
  ["불러오는 동안 비활성인 버튼의 팝오버", "꺼지는 필터", "적용"],
  ["액션 토스트", "다시 불러오기", "확인"],
])("모달 안에서 연 창이 닫히며 로딩이 시작돼도 끝나면 연 버튼으로 돌아온다 (%s)", async (_, opener, action) => {
  const page = await open();
  await page.getByRole("button", { name: "모달 filter", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "고객" });
  await dialog.getByRole("button", { name: opener, exact: true }).click();
  await page.getByRole("button", { name: action, exact: true }).click();
  await cover(dialog).waitFor();
  await page.getByRole("button", { name: action, exact: true }).waitFor({ state: "detached" });
  await expect.poll(() => focused(page)).toBe("덮개");
  await setLoading(page, false);
  await expect.poll(() => focused(page)).toBe(opener);
});

it("덮개 안의 덮개가 먼저 끝나면 바깥 덮개가 이어서 맡았다가 끝난 뒤 돌려준다", async () => {
  const page = await open(undefined, "?nested");
  const outer = page.getByTestId("outer");
  for (const order of [["Inner", "Outer"], ["Outer", "Inner"]]) {
    await page.getByLabel("안쪽 칸").focus();
    await page.evaluate(() => { window.setLoadingInner(true); window.setLoadingOuter(true); });
    await expect.poll(() => cover(outer).count()).toBe(2);
    await page.evaluate((name) => window[`setLoading${name}`](false), order[0]);
    await expect.poll(() => cover(outer).count()).toBe(1);
    expect(await focused(page)).toBe("덮개");
    await page.evaluate((name) => window[`setLoading${name}`](false), order[1]);
    await expect.poll(() => cover(outer).count()).toBe(0);
    expect(await focused(page)).toBe("안쪽 칸");
  }
});

it.each(["팝오버 칸", "팝오버 저장"])("모달에서 연 팝오버 안을 덮어도 쓰던 자리로 돌아온다 (%s)", async (name) => {
  const page = await open(undefined, "?panel");
  await page.getByRole("button", { name: "팝오버 열기" }).click();
  await page.getByRole(name === "팝오버 칸" ? "textbox" : "button", { name }).focus();
  await setLoading(page, true);
  await cover(page).waitFor();
  expect(await focused(page)).toBe("덮개");
  await setLoading(page, false);
  await expect.poll(() => focused(page)).toBe(name);
});

it("CommandPalette에서 고른 명령으로 불러와도 쓰던 칸으로 돌아온다", async () => {
  const page = await open(undefined, "?palette");
  await page.getByLabel("검색").focus();
  await page.evaluate(() => window.setPalette(true));
  await page.getByRole("option", { name: "새로 불러오기" }).waitFor();
  await page.keyboard.press("Enter");
  await cover(page).waitFor();
  await setLoading(page, false);
  await expect.poll(() => focused(page)).toBe("검색");
});

// 덮개가 모달 안의 포커스를 맡으면 모달을 닫을 때 연 버튼으로 돌아가지 못한다.
it.each(["저장", "사라지는 삭제"])("모달 뒤의 페이지를 덮는 동안 모달 안의 포커스는 건드리지 않는다 (%s)", async (button) => {
  for (const isClosedFirst of [false, true]) {
    const page = await open(undefined, "?behind");
    await page.getByRole("button", { name: "추가" }).press("Enter");
    await page.getByRole("button", { name: button }).press("Enter");
    await cover(page).waitFor();
    expect(await focused(page)).not.toBe("덮개");
    if (isClosedFirst) await page.keyboard.press("Escape");
    await setLoading(page, false);
    await cover(page).waitFor({ state: "detached" });
    if (!isClosedFirst) {
      // 친 글자가 모달 뒤의 칸에 들어가지 않는다.
      await page.keyboard.type("abc");
      expect(await page.getByLabel("검색").inputValue()).toBe("");
      await page.keyboard.press("Escape");
    }
    await page.getByRole("dialog").waitFor({ state: "detached" });
    expect(await focused(page)).toBe("추가");
    await page.close();
  }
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

it.each(["default", "paper", "terminal", "rpg", "jelly", "dither", "riso", "gum", "synth", "akira", "resol"])("덮은 내용이 덮개 밖으로 삐져나오지 않는다 (%s)", async (theme) => {
  const page = await open({ deviceScaleFactor: 2, reducedMotion: "reduce" }, "?edge");
  await page.evaluate((name) => document.documentElement.setAttribute("data-theme", name), theme);
  await cover(page).waitFor();
  const box = await cover(page).boundingBox();
  expect(Object.values(box).every(Number.isInteger), JSON.stringify(box)).toBe(true);
  const clip = { x: box.x - 20, y: box.y - 20, width: box.width + 40, height: box.height + 40 };
  const shoot = async () => readPng(await page.screenshot({ clip, animations: "disabled" }));
  const covered = await shoot();
  await page.getByTestId("form").evaluate((element) => { element.style.visibility = "hidden"; });
  const empty = await shoot();
  // 덮개의 왼쪽 위에서 잰 자리로 모은다.
  const outside = [];
  for (let i = 0; i < covered.data.length; i += 4) {
    const [x, y] = [((i / 4) % covered.width) / 2 - 20, Math.floor(i / 4 / covered.width) / 2 - 20];
    if (x >= 0 && x < box.width && y >= 0 && y < box.height) continue;
    if ([0, 1, 2].some((channel) => covered.data[i + channel] !== empty.data[i + channel])) outside.push(`${x},${y}`);
  }
  expect(outside).toEqual([]);
  // 덮개를 넓히느라 감싼 스크롤 영역에 스크롤바가 생기면 안 된다.
  const grown = await page.getByTestId("page").evaluate((region) => {
    const size = () => [region.scrollWidth, region.scrollHeight];
    const shown = size();
    region.querySelector('[data-ui="loading-overlay"]').style.display = "none";
    return shown.map((length, index) => length - size()[index]);
  });
  expect(grown).toEqual([0, 0]);
});

it.each(["light", "dark"])("paper의 덮개가 카드 뒤에 겹친 종이를 자르지 않는다 (%s)", async (mode) => {
  const page = await open({ reducedMotion: "reduce" }, "?stacked");
  await page.evaluate((isDark) => {
    document.documentElement.setAttribute("data-theme", "paper");
    document.documentElement.classList.toggle("dark", isDark);
  }, mode === "dark");
  const { x, y, width, height } = await page.getByTestId("page").boundingBox();
  // 첫째 종이의 선은 3px 밖에서, 둘째 종이의 선은 7px 밖에서 시작한다.
  const beside = [{ x: x + width + 3, y: y - 10, width: 15, height: height + 25 }, { x: x - 10, y: y + height + 3, width: width + 25, height: 15 }];
  const shoot = async () => {
    const shots = [];
    for (const clip of beside) shots.push((await page.screenshot({ clip, animations: "disabled" })).toString("base64"));
    return shots;
  };
  const plain = await shoot();
  await page.locator('[data-ui="card"]').evaluate((card) => { card.style.boxShadow = "none"; });
  expect(await shoot()).not.toEqual(plain);
  await page.locator('[data-ui="card"]').evaluate((card) => { card.style.boxShadow = ""; });
  await setLoading(page, true);
  await cover(page).waitFor();
  expect(await shoot()).toEqual(plain);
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

it.each(["terminal", "rpg"])("%s은 흐리지 않고 점무늬로 덮는다", async (theme) => {
  const page = await open();
  await page.evaluate((name) => { document.documentElement.dataset.theme = name; }, theme);
  await setLoading(page, true);
  const style = await cover(page.getByTestId("page")).evaluate((node) => {
    const { backdropFilter, webkitBackdropFilter, backgroundImage } = getComputedStyle(node);
    return { blur: backdropFilter ?? webkitBackdropFilter, backgroundImage };
  });
  expect(style.blur).toBe("none");
  expect(style.backgroundImage).toContain("repeating-conic-gradient");
});
