import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";

const REASON = "먼저 곡을 고르세요";

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());
afterEach(() => Promise.all(fixture.browser.contexts().map((context) => context.close())));

async function open(options) {
  const page = await fixture.browser.newPage({ viewport: { width: 1000, height: 800 }, ...options });
  page.setDefaultTimeout(8000);
  await page.goto(`${fixture.base}tests/fixtures/tooltip-toast.html`);
  await page.waitForSelector("[data-ready]");
  return page;
}
const button = (page, name) => page.getByRole("button", { name, exact: true });
const tooltip = (page) => page.getByRole("tooltip");
const gone = (page) => tooltip(page).waitFor({ state: "detached" });
const focusedText = (page) => page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent);
const expectFocus = (page, text) => expect.poll(() => focusedText(page)).toBe(text);
/** 요소가 가리키는 설명의 글자. 숨긴 글도 읽힌다. */
const description = (locator) => locator.evaluate((element) =>
  (element.getAttribute("aria-describedby") ?? "").split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? "").join(" ").trim());

describe("Tooltip으로 알리는 꺼진 이유", () => {
  it.each(["내보내기", "삭제", "가사 포함", "목록", "사진", "메뉴"])("꺼진 %s에 마우스를 올리거나 Tab으로 옮겨 가면 이유가 열린다", async (name) => {
    const page = await open();
    const group = page.getByRole("group", { name, exact: true });
    expect(await group.getAttribute("aria-disabled")).toBe("true");
    // 닫혀 있어도 이유가 설명으로 이어진다.
    expect(await tooltip(page).count()).toBe(0);
    expect(await description(group)).toBe(REASON);

    await group.hover();
    await tooltip(page).waitFor();
    expect(await tooltip(page).textContent()).toBe(REASON);
    await page.mouse.move(0, 0);
    await gone(page);

    await button(page, "앞").focus();
    for (let step = 0; step < 16 && (await focusedText(page)) !== name; step++) await page.keyboard.press("Tab");
    expect(await group.evaluate((element) => element === document.activeElement)).toBe(true);
    // 빠르게 지나온 자리의 툴팁이 닫히기를 기다린다.
    await expect.poll(() => tooltip(page).count()).toBe(1);
    expect(await group.evaluate((element) => getComputedStyle(element).boxShadow)).not.toBe("none");
    await page.keyboard.press("Enter");
    await page.keyboard.press("Space");
    expect(await page.getByLabel("누른 횟수").textContent()).toBe("0");
    expect(await page.getByRole("menu").count()).toBe(0);
    expect(page.url()).not.toContain("#moved");
  });

  // Playwright의 Firefox는 터치를 흉내 내지 않는다.
  it.skipIf(engine === "firefox")("터치로 누르면 열리고 다시 누르거나 바깥을 누르면 닫힌다", async () => {
    const page = await open({ hasTouch: true });
    // Playwright는 aria-disabled인 요소가 켜지기를 기다리므로 force로 누른다.
    for (const name of ["내보내기", "가사 포함", "목록", "긴 글"]) {
      const group = page.getByRole("group", { name, exact: true });
      await group.tap({ force: true });
      await tooltip(page).waitFor();
      // 늦게 도착하는 hover 흉내가 상태를 바꾸지 않는다.
      await page.waitForTimeout(300);
      expect(await tooltip(page).textContent()).toBe(REASON);
      await group.tap({ force: true });
      await gone(page);
      await group.tap({ force: true });
      await tooltip(page).waitFor();
      await page.touchscreen.tap(5, 5);
      await gone(page);
    }
    expect(await page.getByLabel("누른 횟수").textContent()).toBe("0");
  });

  it.skipIf(engine === "firefox")("꺼진 묶음의 어디를 터치해도 이유가 열린다", async () => {
    const page = await open({ hasTouch: true });
    const parts = [page.getByRole("textbox", { name: "긴 글", exact: true }), page.getByText("긴 묶음"), page.getByRole("textbox", { name: "묶음의 긴 글" }), page.getByTestId("scroll-box"), page.getByRole("textbox", { name: "묶음의 칸" })];
    // 마우스와 터치를 함께 쓰는 기기에서는 앞서 쓴 마우스가 남아 있다.
    for (const usesMouse of [false, true]) {
      if (usesMouse) await button(page, "앞").click();
      for (const part of parts) {
        for (const count of [1, 0]) {
          await part.tap({ force: true });
          // 늦게 도착하는 hover 흉내가 방금 여닫은 것을 되돌리지 않는다.
          await page.waitForTimeout(350);
          expect(await tooltip(page).count()).toBe(count);
        }
      }
    }
  });

  it("이유에 링크가 들어 있어도 오류 없이 그린다", async () => {
    const page = await open();
    expect(await description(page.getByRole("group", { name: "링크가 든 이유" }))).toBe(`${REASON} 안내`);
  });

  it("className으로 폭을 채우고, 다른 이름이 없으면 자리 글로 부른다", async () => {
    const page = await open();
    // 입력칸 자체는 테두리 상자의 안쪽 여백만큼 좁다.
    expect((await page.getByRole("textbox", { name: "채우는 칸" }).boundingBox()).width).toBeGreaterThan(360);
    expect(await page.getByRole("group", { name: "자리 글" }).count()).toBe(1);
  });

  it("마우스로 누른 뒤 치우면 남지 않는다", async () => {
    const page = await open();
    await page.getByRole("group", { name: "내보내기" }).click({ force: true });
    await tooltip(page).waitFor();
    await page.mouse.move(0, 0);
    await gone(page);
  });

  it("Windows 고대비 모드에서는 포커스를 윤곽선으로 보인다", async () => {
    const page = await open({ forcedColors: "active" });
    const group = page.getByRole("group", { name: "내보내기" });
    const outline = () => group.evaluate((element) => getComputedStyle(element).outlineStyle);
    expect(await outline()).toBe("none");
    await button(page, "앞").focus();
    await page.keyboard.press("Tab");
    expect(await outline()).toBe("solid");
  });

  it("이유가 없거나 켜진 버튼이 함께 있으면 Tab 정지를 더하지 않는다", async () => {
    const page = await open();
    const parents = await page.evaluate(() => [...document.querySelectorAll("button")]
      .filter((element) => ["이유 없음", "묶음 꺼짐"].includes(element.textContent))
      .map((element) => element.closest("[aria-disabled], [tabindex]")));
    expect(parents).toEqual([null, null]);
  });

  it.each(["숫자", "날짜", "별점", "구간", "주기", "방식", "묶음 칸", "바깥 이름", "요율", "긴 글"])("꺼진 입력 컨트롤 %s의 이름과 이유를 함께 알린다", async (name) => {
    const page = await open();
    // 스스로 묶음 역할을 가진 컨트롤이 안에 하나 더 있을 수 있다.
    const group = page.locator(`[role="group"][aria-disabled="true"][tabindex="0"][aria-label="${name}"]`);
    expect(await group.count()).toBe(1);
    expect(await description(group)).toBe(REASON);
    await group.hover();
    await tooltip(page).waitFor();
  });

  it("입력칸이 여럿이면 하나의 이름으로 부르지 않는다", async () => {
    const page = await open();
    const wrapper = page.getByTestId("two").locator("..");
    expect(await wrapper.getAttribute("tabindex")).toBe("0");
    expect(await wrapper.getAttribute("aria-label")).toBeNull();
  });

  it.each(["긴 글", "묶음의 긴 글", "묶음의 상자"])("스크롤할 수 있다: 꺼진 %s", async (name) => {
    const page = await open();
    const area = name === "묶음의 상자" ? page.getByTestId("scroll-box") : page.getByRole("textbox", { name, exact: true });
    await area.hover();
    await tooltip(page).waitFor();
    await page.mouse.wheel(0, 200);
    await expect.poll(() => area.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  });

  it("누를 수 있는 행 안에서 이유나 도움말을 열어도 행은 눌리지 않는다", async () => {
    const page = await open(engine === "firefox" ? {} : { hasTouch: true });
    const targets = [...["행 버튼", "행 체크", "행 입력"].map((name) => page.locator(`[role="group"][aria-label="${name}"]`)), button(page, "행 도움말")];
    for (const target of targets) {
      await target.click({ force: true });
      if (engine !== "firefox") {
        await page.mouse.move(0, 0);
        await page.touchscreen.tap(5, 5);
        await gone(page);
        await target.tap({ force: true });
      }
      await tooltip(page).waitFor();
      await page.keyboard.press("Escape");
      await gone(page);
    }
    expect(await page.getByLabel("행이 눌린 수").textContent()).toBe("0");
    await page.getByTestId("row").click({ position: { x: 2, y: 2 } });
    expect(await page.getByLabel("행이 눌린 수").textContent()).toBe("1");
  });

  it("컴포넌트가 스스로 꺼지고 켜져도 따라간다", async () => {
    const page = await open();
    const wrapper = page.getByTestId("own").locator("..");
    expect(await wrapper.getAttribute("tabindex")).toBeNull();
    await page.getByTestId("own-switch").evaluate((element) => element.click());
    await expect.poll(() => wrapper.getAttribute("tabindex")).toBe("0");
    await page.getByTestId("own-switch").evaluate((element) => element.click());
    await expect.poll(() => wrapper.getAttribute("tabindex")).toBeNull();
    expect(await wrapper.getAttribute("aria-describedby")).toBeNull();
  });

  it("이유를 읽는 사이에 켜지면 포커스가 버튼으로 넘어간다", async () => {
    const page = await open();
    await button(page, "곧 켜기").focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => document.activeElement.getAttribute("role"))).toBe("group");
    await expect.poll(() => page.evaluate(() => document.activeElement.tagName)).toBe("BUTTON");
    expect(await focusedText(page)).toBe("저장");
  });
});

describe("InfoTooltip", () => {
  it("마우스를 올리면 열리고, 누르면 치워도 남고, 다시 누르면 닫힌다", async () => {
    const page = await open();
    const help = button(page, "도움말");
    expect(await description(help)).toBe("영업일 기준 D+2");
    await help.hover();
    await tooltip(page).waitFor();
    await page.mouse.move(0, 0);
    await gone(page);
    await help.click();
    await page.mouse.move(0, 0);
    await page.waitForTimeout(300);
    expect(await tooltip(page).textContent()).toBe("영업일 기준 D+2");
    await help.click();
    await page.mouse.move(0, 0);
    await gone(page);
  });

  it("키보드로 포커스하면 열리고 ESC로 닫고 Enter로 다시 연다", async () => {
    const page = await open();
    await button(page, "스스로 꺼짐").focus();
    for (let step = 0; step < 4 && (await focusedText(page)) !== "도움말"; step++) await page.keyboard.press("Tab");
    await expectFocus(page, "도움말");
    // 지나온 자리의 이유가 닫히고 도움말만 남는다.
    await expect.poll(() => tooltip(page).allTextContents()).toEqual(["영업일 기준 D+2"]);
    await page.keyboard.press("Escape");
    await gone(page);
    await page.keyboard.press("Enter");
    await tooltip(page).waitFor();
    await page.keyboard.press("Tab");
    await gone(page);
  });

  it.skipIf(engine === "firefox")("터치로 누르면 열리고 다시 누르거나 바깥을 누르면 닫힌다", async () => {
    const page = await open({ hasTouch: true });
    const help = button(page, "도움말");
    await help.tap();
    await tooltip(page).waitFor();
    await page.waitForTimeout(300);
    expect(await tooltip(page).count()).toBe(1);
    await help.tap();
    await gone(page);
    await help.tap();
    await tooltip(page).waitFor();
    await page.touchscreen.tap(5, 5);
    await gone(page);
  });

  it("라벨 안에 있어도 라벨은 입력칸을 가리키고, 누르면 도움말만 열린다", async () => {
    const page = await open();
    const input = page.getByTestId("fee");
    expect(await input.evaluate((element) => element.labels.length)).toBe(1);
    await button(page, "수수료 도움말").click();
    await tooltip(page).waitFor();
    expect(await input.isChecked()).toBe(false);
  });

  it("꺼진 fieldset 안에서도 열리고, 넘친 부분을 자르는 상자 밖에 그린다", async () => {
    const page = await open();
    for (const name of ["꺼진 칸 도움말", "잘리는 자리 도움말"]) {
      await button(page, name).click();
      await tooltip(page).waitFor();
      expect(await tooltip(page).evaluate((element) => element.closest("fieldset, section"))).toBeNull();
      await page.keyboard.press("Escape");
      await gone(page);
    }
  });

  it("모달 안에서 ESC를 누르면 도움말만 닫힌다", async () => {
    const page = await open();
    await button(page, "도움말 모달").click();
    await button(page, "모달 도움말").click();
    await tooltip(page).waitFor();
    await page.keyboard.press("Escape");
    await gone(page);
    expect(await page.getByRole("dialog").count()).toBe(1);
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "detached" });
  });
});

describe("ActionToast의 포커스", () => {
  const toast = (page) => page.getByRole("alertdialog");

  it("열리면 첫 버튼으로 옮기고 Tab이 안에서 돌며 메시지가 설명으로 이어진다", async () => {
    const page = await open();
    await button(page, "지우기 확인").click();
    await expectFocus(page, "취소");
    expect(await description(toast(page))).toBe("지울까요?");
    await page.keyboard.press("Tab");
    await expectFocus(page, "지우기");
    await page.keyboard.press("Tab");
    await expectFocus(page, "취소");
    await page.keyboard.press("Shift+Tab");
    await expectFocus(page, "지우기");
  });

  it.each([
    ["ESC", (page) => page.keyboard.press("Escape")],
    ["버튼", (page) => page.keyboard.press("Enter")],
    ["백드롭", (page) => page.mouse.click(500, 300)],
  ])("%s로 닫으면 열었던 버튼으로 돌아간다", async (_, close) => {
    const page = await open();
    await button(page, "지우기 확인").focus();
    await page.keyboard.press("Enter");
    await expectFocus(page, "취소");
    // 어두운 시트 위에서도 보이도록 링은 토스트의 글자색이다.
    const ring = await page.evaluate(() => {
      const { boxShadow } = getComputedStyle(document.activeElement);
      return boxShadow.includes(getComputedStyle(document.querySelector('[role="alertdialog"]')).color);
    });
    expect(ring).toBe(true);
    await close(page);
    await expectFocus(page, "지우기 확인");
    await toast(page).waitFor({ state: "detached" });
    await expectFocus(page, "지우기 확인");
  });

  it("코드로 닫혀도 돌아가고, 메뉴에서 열면 메뉴 버튼으로 돌아간다", async () => {
    const page = await open();
    await button(page, "저절로 닫힘").click();
    await expectFocus(page, "취소");
    await expectFocus(page, "저절로 닫힘");
    await toast(page).waitFor({ state: "detached" });

    await button(page, "더보기").click();
    await page.getByRole("menuitem", { name: "메뉴에서 지우기" }).click();
    await expectFocus(page, "취소");
    await page.waitForTimeout(400);
    await expectFocus(page, "취소");
    await page.keyboard.press("Escape");
    await expectFocus(page, "더보기");
  });

  it("좁은 화면에서 세로 배치로 바뀌어도 포커스를 지킨다", async () => {
    const page = await open({ viewport: { width: 390, height: 800 } });
    await button(page, "긴 확인").click();
    await toast(page).waitFor();
    await page.waitForTimeout(400);
    await expectFocus(page, "취소");
  });

  it("입력칸이 있으면 입력칸으로 옮긴다", async () => {
    const page = await open();
    await button(page, "입력 확인").click();
    await expect.poll(() => page.evaluate(() => document.activeElement.getAttribute("placeholder"))).toBe("까닭");
    await page.keyboard.press("Shift+Tab");
    await expectFocus(page, "지우기");
  });

  it("백드롭이 없는 알림은 포커스를 가져가지 않는다", async () => {
    const page = await open();
    await button(page, "새 버전 알림").click();
    await toast(page).waitFor();
    await page.waitForTimeout(300);
    await expectFocus(page, "새 버전 알림");
    await toast(page).getByRole("button", { name: "취소" }).click();
    await toast(page).waitFor({ state: "detached" });
  });

  it("백드롭이 없는 알림도 안에서 닫으면 들어오기 전 자리로 돌아간다", async () => {
    const page = await open();
    const inToast = (name) => toast(page).getByRole("button", { name });
    for (const close of [
      () => inToast("취소").press("Enter"),
      () => inToast("닫기").press("Enter"),
      () => page.keyboard.press("Escape"),
    ]) {
      await button(page, "새 버전 알림").focus();
      await page.keyboard.press("Enter");
      await toast(page).waitFor();
      await inToast("취소").focus();
      await close();
      await expectFocus(page, "새 버전 알림");
      await toast(page).waitFor({ state: "detached" });
    }
    // 띄운 뒤 다른 곳에서 일하다 들어왔으면 그 자리로 돌아간다.
    await page.keyboard.press("Enter");
    await toast(page).waitFor();
    await page.getByLabel("다른 칸").focus();
    await inToast("취소").focus();
    await page.keyboard.press("Escape");
    await expectFocus(page, "다른 칸");
    await toast(page).waitFor({ state: "detached" });
    // 밖에 있던 포커스는 닫혀도 그대로다.
    await button(page, "새 버전 알림").press("Enter");
    await toast(page).waitFor();
    await page.evaluate(() => document.activeElement.blur());
    await page.keyboard.press("Escape");
    await toast(page).waitFor({ state: "detached" });
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
  });

  it.each(["올리기 확인", "입력 뒤 알림", "알림 뒤 알림"])("%s: 누른 버튼이 사라지면 새 알림의 버튼으로, 닫으면 처음 버튼으로 돌아간다", async (name) => {
    const page = await open();
    await button(page, name).press("Enter");
    await toast(page).getByRole("button", { name: "올리기" }).press("Enter");
    await toast(page).getByText("올렸어요").last().waitFor();
    await expectFocus(page, "실행 취소");
    await page.keyboard.press("Escape");
    await expectFocus(page, name);
  });

  it.each([["처리 중", "취소"], ["처리 중 알림", "취소"], ["모두 꺼짐", null]])("%s: 누른 버튼이 꺼져도 포커스가 토스트에 남고, 다음 질문의 첫 버튼으로 옮겨 간다", async (name, next) => {
    const page = await open();
    await button(page, name).press("Enter");
    await toast(page).getByRole("button", { name: "올리기" }).press("Enter");
    await toast(page).getByText("올리는 중").last().waitFor();
    // 브라우저는 꺼진 버튼의 포커스를 조금 뒤에 뺀다.
    await page.waitForTimeout(200);
    if (next) await expectFocus(page, next);
    else expect(await toast(page).evaluate((element) => element.contains(document.activeElement))).toBe(true);
    await toast(page).getByText("새로 고칠까요?").last().waitFor();
    await expectFocus(page, "나중에");
    await page.keyboard.press("Escape");
    await expectFocus(page, name);
  });

  it("버튼의 글만 바뀌면 포커스와 누르던 것이 그대로 이어진다", async () => {
    const page = await open();
    const undo = (left) => toast(page).getByRole("button", { name: `실행 취소 (${left})` });
    const picked = page.getByLabel("고른 것");
    await button(page, "줄어드는 글").press("Enter");
    await undo(2).focus();
    await undo(1).waitFor();
    await expectFocus(page, "실행 취소 (1)");
    await page.keyboard.press("Enter");
    await expect.poll(() => picked.textContent()).toBe("실행 취소");
    await toast(page).waitFor({ state: "detached" });

    await button(page, "지우기 확인").press("Enter");
    await toast(page).getByRole("button", { name: "취소" }).click();
    await expect.poll(() => picked.textContent()).toBe("취소");
    await toast(page).waitFor({ state: "detached" });
    await button(page, "줄어드는 글").press("Enter");
    await undo(2).hover();
    await page.mouse.down();
    await undo(1).waitFor();
    await page.mouse.up();
    await expect.poll(() => picked.textContent()).toBe("실행 취소");
  });

  it("바깥에서 일하는 동안 알림이 바뀌면 포커스를 가져가지 않는다", async () => {
    const page = await open();
    await button(page, "알림 뒤 알림").press("Enter");
    await toast(page).getByRole("button", { name: "올리기" }).press("Enter");
    await page.getByLabel("다른 칸").click();
    await toast(page).getByText("올렸어요").last().waitFor();
    await page.waitForTimeout(100);
    await expectFocus(page, "다른 칸");
  });

  it("떠 있던 알림이 확인으로 바뀌면 확인을 연 자리로 돌아간다", async () => {
    const page = await open();
    await button(page, "새 버전 알림").press("Enter");
    await toast(page).waitFor();
    await button(page, "지우기 확인").press("Enter");
    await expectFocus(page, "취소");
    await page.keyboard.press("Escape");
    await expectFocus(page, "지우기 확인");
  });

  it("백드롭이 없어도 입력칸으로 옮긴 포커스는 닫을 때 돌려주고, 가두지는 않는다", async () => {
    const page = await open();
    const placeholder = () => page.evaluate(() => document.activeElement.getAttribute("placeholder"));
    for (const close of [() => page.keyboard.press("Escape"), () => toast(page).getByRole("button", { name: "취소" }).click()]) {
      await button(page, "메모 알림").focus();
      await page.keyboard.press("Enter");
      await expect.poll(placeholder).toBe("메모");
      await close();
      await expectFocus(page, "메모 알림");
      await toast(page).waitFor({ state: "detached" });
    }
    await page.keyboard.press("Enter");
    await expect.poll(placeholder).toBe("메모");
    await page.getByLabel("다른 칸").click();
    await page.keyboard.type("쓰던 글");
    // 다른 칸에 갔다가 돌아와 닫으면 그 칸으로 돌아간다.
    await toast(page).getByRole("button", { name: "취소" }).focus();
    await page.keyboard.press("Escape");
    await toast(page).waitFor({ state: "detached" });
    await expectFocus(page, "다른 칸");
    expect(await page.getByLabel("다른 칸").inputValue()).toBe("쓰던 글");
  });

  it("입력하다 닫고 바로 다시 열면 defaultValue로 시작한다", async () => {
    const page = await open();
    const field = toast(page).getByPlaceholder("새 이름");
    await button(page, "이름 확인").press("Enter");
    // 닫은 뒤 다시 여는 것과, 누른 버튼이 곧바로 다시 여는 것.
    const reopens = [
      async () => {
        await page.keyboard.press("Escape");
        await expectFocus(page, "이름 확인");
        await page.keyboard.press("Enter");
      },
      () => toast(page).getByRole("button", { name: "다시" }).click(),
    ];
    for (const reopen of reopens) {
      await expect.poll(() => field.inputValue()).toBe("처음 이름");
      await field.fill("치던 이름");
      await reopen();
    }
    await expect.poll(() => field.inputValue()).toBe("처음 이름");
  });

  it("열린 채 다른 글로 바뀌면 입력하던 값을 지킨다", async () => {
    const page = await open();
    await button(page, "바뀌는 이름 확인").click();
    const field = toast(page).getByPlaceholder("새 이름");
    await field.fill("치던 이름");
    await expect.poll(() => description(toast(page))).toBe("이름을 확인하고 있어요");
    expect(await field.inputValue()).toBe("치던 이름");
  });

  it("이어서 연 토스트로 포커스가 옮겨 가고, 닫으면 처음 버튼으로 돌아간다", async () => {
    const page = await open();
    await button(page, "두 번 확인").click();
    await expectFocus(page, "취소");
    await toast(page).getByRole("button", { name: "지우기" }).click();
    await expect.poll(() => description(toast(page))).toBe("정말 지울까요?");
    await expectFocus(page, "취소");
    await page.keyboard.press("Escape");
    await expectFocus(page, "두 번 확인");
  });

  it("이어서 연 모달을 닫으면 처음 버튼으로 돌아간다", async () => {
    const page = await open();
    await button(page, "모달로 이어짐").click();
    await expectFocus(page, "취소");
    await toast(page).getByRole("button", { name: "지우기" }).click();
    await page.getByRole("dialog").waitFor();
    await toast(page).waitFor({ state: "detached" });
    expect(await page.evaluate(() => !!document.activeElement.closest('[role="dialog"]'))).toBe(true);
    await page.keyboard.press("Escape");
    await expectFocus(page, "모달로 이어짐");
  });

  it("모달 위에서 취소하면 모달 안으로, 모달까지 닫으면 모달을 연 버튼으로 돌아간다", async () => {
    const page = await open();
    await button(page, "모달 열기").click();
    await button(page, "모달에서 지우기").click();
    await expectFocus(page, "취소");
    await page.keyboard.press("Escape");
    await expectFocus(page, "모달에서 지우기");
    expect(await page.getByRole("dialog").count()).toBe(1);
    await toast(page).waitFor({ state: "detached" });
    await page.keyboard.press("Enter");
    await expectFocus(page, "취소");
    await toast(page).getByRole("button", { name: "지우기" }).click();
    await page.getByRole("dialog").waitFor({ state: "detached" });
    await expectFocus(page, "모달 열기");
  });
});
