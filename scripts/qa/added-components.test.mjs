import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";

let fixture;

beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 30000);

afterAll(() => fixture?.close());

/** 화면 하나를 열어 검사하고 닫는다. 콘솔 오류가 있으면 실패한다. */
async function withPage(name, run, options = {}) {
  const page = await fixture.browser.newPage(options);
  page.setDefaultTimeout(5000);
  // 첫 화면은 vite가 소스를 변환하는 동안 기다린다. 전체 검사를 함께 돌리면 5초를 넘기기도 한다.
  page.setDefaultNavigationTimeout(15000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  try {
    await page.goto(`${fixture.base}tests/fixtures/added-components.html?case=${name}`);
    // 화면은 그려졌어도 단축키를 듣기 전일 수 있다. 그때 누른 키는 사라진다.
    await page.locator("html[data-ready]").waitFor({ state: "attached" });
    await run(page, async (expected) => expect.poll(() => page.getByLabel("기록").textContent()).toBe(expected));
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}

const focusedText = (page) => page.evaluate(() => document.activeElement?.textContent ?? "");
const press = async (page, ...keys) => {
  for (const key of keys) await page.keyboard.press(key);
};

/** 메뉴가 열린 채 ESC를 누르면 메뉴만 닫히고 대화상자는 남는지 본다. 한 번 더 누르면 대화상자가 닫힌다. */
async function expectEscapeClosesMenuFirst(page, returnTo) {
  await press(page, "Escape");
  await expect.poll(() => page.getByRole("menu").count()).toBe(0);
  // 같은 ESC가 대화상자까지 갔다면 닫히는 움직임이 끝난 뒤 사라진다.
  await page.waitForTimeout(500);
  expect(await page.getByRole("dialog").count()).toBe(1);
  expect(await focusedText(page)).toBe(returnTo);
  // 툴팁이 남아 있으면 다음 ESC를 툴팁이 가져간다.
  expect(await page.getByRole("tooltip").count()).toBe(0);
  await press(page, "Escape");
  await expect.poll(() => page.getByRole("dialog").count()).toBe(0);
}

/** 툴팁이 나타날 때마다 `window.tooltips`에 센다. 떴다가 바로 닫히는 것도 놓치지 않는다. */
const countTooltips = (page) =>
  page.evaluate(() => {
    window.tooltips = 0;
    new MutationObserver(() => { if (document.querySelector("[role=tooltip]")) window.tooltips += 1; }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["role"] });
  });

describe("메뉴", () => {
  it("키보드로 열고 비활성 항목을 지나 하위 메뉴에서 고르면 버튼으로 돌아온다", () =>
    withPage("menu", async (page, expectLog) => {
      const trigger = page.getByRole("button", { name: "동작", exact: true });
      await trigger.focus();
      await press(page, "ArrowDown");
      await expect.poll(() => focusedText(page)).toBe("수정");
      await press(page, "ArrowDown");
      await expect.poll(() => focusedText(page)).toContain("이동");
      await press(page, "ArrowRight");
      await expect.poll(() => focusedText(page)).toBe("보관함");
      await press(page, "ArrowLeft");
      await expect.poll(() => focusedText(page)).toContain("이동");
      await press(page, "ArrowRight");
      await expect.poll(() => focusedText(page)).toBe("보관함");
      await press(page, "Enter");
      await expectLog("보관함");
      await expect.poll(() => page.getByRole("menu").count()).toBe(0);
      await expect.poll(() => focusedText(page)).toBe("동작");
    }));

  it("연 직후 한 프레임 안에 누른 화살표도 다음 항목으로 간다", () =>
    withPage("menu", async (page) => {
      await page.getByRole("button", { name: "동작", exact: true }).focus();
      const texts = await page.evaluate(async () => {
        for (let count = 0; count < 2; count += 1) {
          document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }));
          // React의 동기 갱신은 마이크로태스크에서 끝난다. 여기서는 프레임 콜백이 끼어들지 않는다.
          for (let i = 0; i < 20; i += 1) await Promise.resolve();
        }
        const now = document.activeElement.textContent;
        await new Promise((done) => setTimeout(done, 200));
        return [now, document.activeElement.textContent];
      });
      expect(texts).toEqual(["이동", "이동"]);
    }));

  it("체크 항목은 열린 채 바뀌고 ESC와 바깥 클릭으로 닫힌다", () =>
    withPage("menu", async (page) => {
      const trigger = page.getByRole("button", { name: "동작", exact: true });
      await trigger.click();
      const check = page.getByRole("menuitemcheckbox", { name: "알림" });
      await check.click();
      expect(await check.getAttribute("aria-checked")).toBe("true");
      await press(page, "Escape");
      await expect.poll(() => page.getByRole("menu").count()).toBe(0);
      await trigger.click();
      await page.getByRole("menu").waitFor();
      await page.mouse.click(700, 500);
      await expect.poll(() => page.getByRole("menu").count()).toBe(0);
      await trigger.click();
      await page.getByRole("menuitem", { name: "도움말" }).click();
      expect(new URL(page.url()).hash).toBe("#help");
    }));

  it("모달 안에서 열리고, ESC는 메뉴부터 닫는다", () =>
    withPage("menu", async (page, expectLog) => {
      await page.getByRole("button", { name: "모달", exact: true }).click();
      await page.getByRole("button", { name: "모달 동작" }).click();
      await page.getByRole("menuitem", { name: "수정" }).click();
      await expectLog("수정");
      await page.getByRole("button", { name: "모달 동작" }).click();
      await page.getByRole("menu").waitFor();
      await expectEscapeClosesMenuFirst(page, "모달 동작");
    }));

  it("모달 안에서 하위 메뉴까지 펼치고 ESC를 누르면 메뉴만 모두 닫힌다", () =>
    withPage("menu", async (page) => {
      await page.getByRole("button", { name: "모달", exact: true }).click();
      await page.getByRole("button", { name: "모달 동작" }).focus();
      await press(page, "ArrowDown");
      await expect.poll(() => focusedText(page)).toBe("수정");
      await press(page, "ArrowDown");
      await expect.poll(() => focusedText(page)).toContain("이동");
      await press(page, "ArrowRight");
      await expect.poll(() => focusedText(page)).toBe("보관함");
      await expectEscapeClosesMenuFirst(page, "모달 동작");
    }));

  it("모달 안에서 툴팁이 달린 메뉴를 키보드로 열어도 ESC 한 번에 닫히고 툴팁이 남지 않는다", () =>
    withPage("menu", async (page) => {
      await page.getByRole("button", { name: "모달", exact: true }).click();
      await page.getByRole("button", { name: "모달 더보기" }).press("Enter");
      await page.getByRole("menu").waitFor();
      await expectEscapeClosesMenuFirst(page, "모달 더보기");
    }));

  it("툴팁이 달린 메뉴 안에서 옮기거나 닫고 돌아온 포커스로는 툴팁이 뜨지 않고, Tab으로 오면 뜬다", () =>
    withPage("menu", async (page) => {
      await page.getByRole("button", { name: "모달", exact: true }).click();
      const trigger = page.getByRole("button", { name: "모달 더보기" });
      const tooltip = page.getByRole("tooltip");
      await trigger.press("Enter");
      await expect.poll(() => focusedText(page)).toBe("수정");
      await tooltip.waitFor({ state: "detached" });
      await countTooltips(page);
      await press(page, "ArrowDown");
      await expect.poll(() => focusedText(page)).toContain("이동");
      // 다른 창에 갔다 오면 같은 항목이 포커스를 잃었다가 되찾는다.
      await page.evaluate(() => { const item = document.activeElement; item.blur(); item.focus(); });
      for (const key of ["Escape", "Enter"]) {
        await press(page, key);
        await expect.poll(() => focusedText(page)).toBe("모달 더보기");
        await page.getByRole("menu").waitFor({ state: "detached" });
        await page.waitForTimeout(200);
        expect(await page.evaluate(() => window.tooltips), key).toBe(0);
        if (key === "Escape") {
          await trigger.press("Enter");
          await expect.poll(() => focusedText(page)).toBe("수정");
        }
      }
      await press(page, "Tab");
      await press(page, "Shift+Tab");
      await tooltip.waitFor();
    }));

  it.each([
    ["바깥을 눌러", () => undefined],
    ["ESC로", (page) => press(page, "Escape")],
    ["다른 버튼을 눌러", (page) => page.getByRole("button", { name: "빈 버튼" }).click()],
  ])("포커스를 돌려주지 않는 팝오버를 %s 닫은 뒤 처음 Tab으로 와도 툴팁이 뜬다", (_, close) =>
    withPage("menu", async (page) => {
      await page.getByRole("button", { name: "안내", exact: true }).click();
      const inner = page.getByRole("button", { name: "안쪽 버튼" });
      await inner.click();
      await close(page);
      // 누른 곳 다음의 요소가 Tab으로 처음 오는 곳이다.
      await page.getByText("안내 앞의 글").click();
      await inner.waitFor({ state: "detached" });
      expect(await page.getByRole("tooltip").count()).toBe(0);
      await press(page, "Tab");
      expect(await focusedText(page)).toBe("안내");
      await page.getByRole("tooltip").waitFor();
    }));

  it.each([
    ["메뉴", "button", "모달 더보기", "menu", "Enter"],
    ["셀렉트", "combobox", "정렬", "listbox", "Escape"],
  ])("툴팁이 달린 %s에서 여는 버튼에 갔다가 Tab으로 목록에 돌아온 뒤 닫아도 툴팁이 뜨지 않는다", (_, role, name, popup, close) =>
    withPage("menu", async (page) => {
      if (name.startsWith("모달")) await page.getByRole("button", { name: "모달", exact: true }).click();
      const trigger = page.getByRole(role, { name });
      const isOnTrigger = () => trigger.evaluate((node) => node === document.activeElement);
      await trigger.press("Enter");
      await page.getByRole(popup).waitFor();
      await expect.poll(isOnTrigger).toBe(false);
      await press(page, "Shift+Tab");
      await expect.poll(isOnTrigger).toBe(true);
      await press(page, "Tab");
      await expect.poll(isOnTrigger).toBe(false);
      await page.getByRole("tooltip").waitFor({ state: "detached" });
      await countTooltips(page);
      await press(page, close);
      await page.getByRole(popup).waitFor({ state: "detached" });
      await expect.poll(isOnTrigger).toBe(true);
      await page.waitForTimeout(200);
      expect(await page.evaluate(() => window.tooltips)).toBe(0);
    }));

  it.each([
    ["키보드로 연", (trigger) => trigger.press("Enter")],
    ["마우스를 올린 채 연", (trigger) => trigger.click()],
  ])("모달 안에서 %s 팝오버를 ESC로 닫으면 툴팁도 닫히고, 다음 ESC에 모달이 닫힌다", (_, show) =>
    withPage("menu", async (page) => {
      await page.getByRole("button", { name: "모달", exact: true }).click();
      const trigger = page.getByRole("button", { name: "모달 안내" });
      await trigger.hover();
      await page.getByRole("tooltip").waitFor();
      await show(trigger);
      const popover = page.locator('[data-ui="popover"]');
      await popover.waitFor();
      await press(page, "Escape");
      await popover.waitFor({ state: "detached" });
      await page.getByRole("tooltip").waitFor({ state: "detached" });
      expect(await page.getByRole("dialog").count()).toBe(1);
      await press(page, "Escape");
      await page.getByRole("dialog").waitFor({ state: "detached" });
    }));

  it.each([
    ["누른 버튼이 사라진", "저장 창", "Enter"],
    ["포커스할 것이 없어 Tab을 누른", "글 창", "Tab"],
  ])("툴팁이 달린 버튼으로 연 모달을 %s 뒤에 닫아도 툴팁이 뜨지 않고, 다음 ESC에 바깥 모달이 닫힌다", (_, name, key) =>
    withPage("tooltip", async (page) => {
      await page.getByRole("button", { name: "바깥" }).click();
      // 바깥 모달이 첫 버튼에 포커스한 뒤에 누른다.
      await expect.poll(() => focusedText(page)).toBe("저장 창");
      const trigger = page.getByRole("button", { name });
      await trigger.press("Enter");
      const dialogs = page.getByRole("dialog");
      await expect.poll(() => dialogs.count()).toBe(2);
      await expect.poll(() => dialogs.last().evaluate((node) => node.contains(document.activeElement))).toBe(true);
      await press(page, key);
      if (key === "Enter") await page.getByText("저장했다").waitFor();
      await page.getByRole("tooltip").waitFor({ state: "detached" });
      await countTooltips(page);
      await press(page, "Escape");
      await expect.poll(() => dialogs.count()).toBe(1);
      await expect.poll(() => focusedText(page)).toBe(name);
      await page.waitForTimeout(200);
      expect(await page.evaluate(() => window.tooltips)).toBe(0);
      await press(page, "Escape");
      await expect.poll(() => dialogs.count()).toBe(0);
    }));

  it("닫히며 포커스를 다른 곳으로 옮기는 팝오버를 ESC로 닫은 뒤 처음 Tab으로 와도 툴팁이 뜬다", () =>
    withPage("tooltip", async (page) => {
      await page.getByRole("button", { name: "다음 자리" }).click();
      await press(page, "Tab");
      await page.getByRole("tooltip").waitFor();
      await press(page, "Enter");
      await page.locator('[data-ui="popover"]').waitFor();
      await press(page, "Escape");
      await expect.poll(() => focusedText(page)).toBe("다음 자리");
      await page.locator('[data-ui="popover"]').waitFor({ state: "detached" });
      await page.getByRole("tooltip").waitFor({ state: "detached" });
      await press(page, "Tab");
      expect(await focusedText(page)).toBe("옮기는 팝오버");
      await page.getByRole("tooltip").waitFor();
    }));

  it("모달 안에서 툴팁만 떠 있으면 ESC는 툴팁만 닫는다", () =>
    withPage("menu", async (page) => {
      await page.getByRole("button", { name: "모달", exact: true }).click();
      await page.getByRole("button", { name: "모달 안내" }).hover();
      await page.getByRole("tooltip").waitFor();
      await press(page, "Escape");
      await page.getByRole("tooltip").waitFor({ state: "detached" });
      await page.waitForTimeout(500);
      expect(await page.getByRole("dialog").count()).toBe(1);
    }));

  it.each([
    ["shadow root", (page) => page.locator("[data-place=shadow]")],
    ["iframe", (page) => page.frameLocator("iframe")],
  ])("%s 안에서도 키보드로 오면 툴팁이 뜨고, 메뉴에서 돌아온 포커스로는 뜨지 않는다", (_, place) =>
    withPage("elsewhere", async (page) => {
      const trigger = place(page).getByRole("button", { name: "대상" });
      const tooltip = page.getByRole("tooltip");
      await trigger.press("Shift");
      await tooltip.waitFor();
      await trigger.press("Enter");
      await expect.poll(() => focusedText(page)).toBe("수정");
      await tooltip.waitFor({ state: "detached" });
      await countTooltips(page);
      await press(page, "Escape");
      await page.getByRole("menu").waitFor({ state: "detached" });
      await expect.poll(() => trigger.evaluate((node) => node.getRootNode().activeElement === node)).toBe(true);
      await page.waitForTimeout(200);
      expect(await page.evaluate(() => window.tooltips)).toBe(0);
    }));

  it("모달 안에서 오른쪽 클릭으로 연 메뉴도 ESC로 메뉴만 닫힌다", () =>
    withPage("menu", async (page) => {
      await page.getByRole("button", { name: "모달", exact: true }).click();
      const target = page.getByRole("button", { name: "모달 오른쪽 클릭 대상" });
      await target.focus();
      await target.click({ button: "right" });
      await page.getByRole("menu", { name: "모달 행 동작" }).waitFor();
      await expectEscapeClosesMenuFirst(page, "모달 오른쪽 클릭 대상");
    }));

  it("오른쪽 클릭과 Shift+F10으로 열린다", () =>
    withPage("menu", async (page, expectLog) => {
      const target = page.getByRole("button", { name: "오른쪽 클릭 대상" });
      await target.click({ button: "right" });
      await page.getByRole("menu", { name: "행 동작" }).getByRole("menuitem", { name: "수정" }).click();
      await expectLog("수정");
      // 닫히는 중인 메뉴를 새로 열린 것으로 보지 않게 사라진 뒤에 누른다.
      await page.getByRole("menu").waitFor({ state: "detached" });
      await target.focus();
      await press(page, "Shift+F10");
      // Shift+F10에 이어지는 contextmenu는 Playwright의 Firefox와 WebKit, macOS의 Chromium에서는 오지 않는다. 그 이벤트를 대신 보낸다.
      if (engine !== "chromium" || process.platform === "darwin") await target.evaluate((node) => node.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true })));
      await page.getByRole("menu", { name: "행 동작" }).waitFor();
      await press(page, "Escape");
      await expect.poll(() => focusedText(page)).toBe("오른쪽 클릭 대상");
    }));

  it("SpeedDial은 펼친 동작을 실행하고 접힌다", () =>
    withPage("menu", async (page, expectLog) => {
      const trigger = page.getByRole("button", { name: "만들기" });
      await trigger.click();
      await page.getByRole("menuitem", { name: "사진" }).click();
      await expectLog("사진");
      await expect.poll(() => trigger.getAttribute("aria-expanded")).toBe("false");
      await trigger.focus();
      await press(page, "Enter");
      await expect.poll(() => trigger.getAttribute("aria-expanded")).toBe("true");
      await press(page, "Escape");
      await expect.poll(() => trigger.getAttribute("aria-expanded")).toBe("false");
    }));
});

describe("CommandPalette", () => {
  // 창은 클릭한 다음 작업에서 그려진다. 입력칸이 포커스를 받기 전에 누른 키는 여는 버튼으로 간다.
  const waitForInput = (page) =>
    expect.poll(() => page.getByRole("combobox").evaluateAll(([node]) => node !== undefined && node === document.activeElement)).toBe(true);

  it("단축키로 열고 검색해 실행한 뒤 포커스를 돌려준다", () =>
    withPage("palette", async (page, expectLog) => {
      const opener = page.getByRole("button", { name: "검색 열기" });
      await opener.focus();
      await press(page, "Control+k");
      await waitForInput(page);
      await page.keyboard.type("sett");
      expect(await page.getByRole("option").allTextContents()).toEqual(["설정"]);
      await press(page, "Enter");
      await expectLog("설정");
      await expect.poll(() => focusedText(page)).toBe("검색 열기");
    }));

  it("화살표는 끝에서 처음으로 돌고 ESC로 닫힌다", () =>
    withPage("palette", async (page, expectLog) => {
      await page.getByRole("button", { name: "검색 열기" }).click();
      await waitForInput(page);
      await press(page, "ArrowDown", "ArrowDown", "ArrowDown", "Enter");
      await expectLog("홈");
      await page.getByRole("button", { name: "검색 열기" }).click();
      await waitForInput(page);
      await press(page, "Escape");
      await expect.poll(() => page.getByRole("dialog").count()).toBe(0);
    }));

  it("배경이 더 늦게 사라지는 테마에서 곧바로 다시 열어도 검색어가 비어 있다", () =>
    withPage("palette", async (page) => {
      await page.addStyleTag({ content: '[data-ui="command-palette-backdrop"][data-closing] { animation: ui-fade-out 5s forwards !important; }' });
      const opener = page.getByRole("button", { name: "검색 열기" });
      await opener.click();
      await waitForInput(page);
      await page.keyboard.type("sett");
      await press(page, "Escape");
      await expect.poll(() => page.getByRole("dialog").count()).toBe(0);
      expect(await page.locator('[data-ui="command-palette-backdrop"]').count()).toBe(1);
      await press(page, "Control+k");
      await waitForInput(page);
      expect(await page.getByRole("combobox").inputValue()).toBe("");
      expect(await page.getByRole("option").count()).toBe(3);
    }));
});

describe("입력", () => {
  it("Autocomplete는 Field와 이어지고 제안을 고르거나 직접 친 값을 보낸다", () =>
    withPage("input", async (page, expectLog) => {
      const input = page.getByLabel("도시");
      const describedBy = await input.getAttribute("aria-describedby");
      expect(await page.locator(`[id="${describedBy}"]`).textContent()).toBe("거주지를 적으세요");
      await input.click();
      await page.keyboard.type("산");
      await expect.poll(() => page.getByRole("option").allTextContents()).toEqual(["부산", "울산"]);
      await press(page, "ArrowDown", "ArrowDown", "Enter");
      await expect.poll(() => input.inputValue()).toBe("울산");
      expect(await page.getByRole("listbox").count()).toBe(0);
      await expectLog("");
      await input.fill("파리");
      await press(page, "Enter");
      await expectLog('제출 [["city","파리"],["file",""]]');
    }));

  // 조합 입력은 Chromium의 CDP로만 흉내 낼 수 있다.
  it.skipIf(engine !== "chromium")("TagInput은 한글 조합 중 Enter를 무시하고 붙여 넣기·지우기·제한을 다룬다", () =>
    withPage("input", async (page, expectLog) => {
      const input = page.getByLabel("키워드");
      await input.click();
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("Input.imeSetComposition", { text: "신상", selectionStart: 2, selectionEnd: 2 });
      await input.evaluate((node) => node.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true, isComposing: true })));
      expect(await page.getByRole("button", { name: /신상/ }).count()).toBe(0);
      await cdp.send("Input.insertText", { text: "신상" });
      await press(page, "Enter");
      await page.getByRole("button", { name: /신상/ }).waitFor();
      expect(await page.locator("input[name=tag]").count()).toBe(1);
      await input.evaluate((node) => {
        const data = new DataTransfer();
        data.setData("text", "할인, 신상\n봄, 여름");
        node.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
      });
      await expectLog("거절 여름");
      expect(await input.inputValue()).toBe("여름");
      expect(await page.locator("input[name=tag]").evaluateAll((nodes) => nodes.map((node) => node.value))).toEqual(["신상", "할인", "봄"]);
      await input.fill("");
      await press(page, "Backspace");
      await expect.poll(() => page.locator("input[name=tag]").count()).toBe(2);
    }));

  it("NumberInput은 버튼과 화살표로 바뀌고 범위에서 멈춘다", () =>
    withPage("input", async (page) => {
      const input = page.getByRole("textbox", { name: "수량" });
      const plus = page.getByRole("button", { name: "수량 늘리기" });
      await plus.click();
      await expect.poll(() => input.inputValue()).toBe("2");
      await input.focus();
      await press(page, "ArrowDown", "ArrowDown", "ArrowDown");
      await expect.poll(() => input.inputValue()).toBe("0");
      const box = await plus.boundingBox();
      await page.mouse.move(box.x + 5, box.y + 5);
      await page.mouse.down();
      await expect.poll(() => plus.isDisabled()).toBe(true);
      await page.mouse.up();
      await expect.poll(() => input.inputValue()).toBe("3");
    }));

  it("FileInput은 끌어다 놓은 파일도 형식을 검사하고 폼에 담는다", () =>
    withPage("input", async (page, expectLog) => {
      await page.getByText("파일을 끌어다 놓거나").evaluate((node) => {
        const data = new DataTransfer();
        data.items.add(new File(["1"], "사진.png", { type: "image/png" }));
        data.items.add(new File(["2"], "문서.txt", { type: "text/plain" }));
        node.dispatchEvent(new DragEvent("drop", { dataTransfer: data, bubbles: true, cancelable: true }));
      });
      await expectLog("거절 type");
      const input = page.locator("input[type=file]");
      await input.setInputFiles({ name: "둘째.png", mimeType: "image/png", buffer: Buffer.from("3") });
      await expect.poll(() => input.evaluate((node) => [...node.files].map((file) => file.name))).toEqual(["사진.png", "둘째.png"]);
      await page.getByRole("button", { name: "사진.png 제거" }).click();
      await expect.poll(() => input.evaluate((node) => [...node.files].map((file) => file.name))).toEqual(["둘째.png"]);
    }));

  it("RangeSlider는 가까운 손잡이를 끌고 서로 넘지 않는다", () =>
    withPage("input", async (page, expectLog) => {
      const slider = page.getByRole("group", { name: "가격" });
      await slider.scrollIntoViewIfNeeded();
      const box = await slider.boundingBox();
      const at = (value) => box.x + 8 + (value / 100) * (box.width - 16);
      const y = box.y + box.height / 2;
      const value = () => page.getByLabel("구간").textContent();
      await page.mouse.move(at(25), y);
      await page.mouse.down();
      expect(await value()).toBe("25,60");
      // 끄는 동안의 값은 다음 장면에야 그려질 수 있다.
      await page.mouse.move(at(90), y, { steps: 5 });
      await expect.poll(value).toBe("60,60");
      await page.mouse.move(at(40), y, { steps: 5 });
      await page.mouse.up();
      await expect.poll(value).toBe("40,60");
      await expectLog("확정 40,60");
      await page.getByRole("slider", { name: "최댓값" }).focus();
      await press(page, "ArrowRight");
      expect(await value()).toBe("40,61");
      await expectLog("확정 40,60 | 확정 40,61");
    }));

  it("Rating과 CheckboxGroup은 키보드로 고르고 폼에 담긴다", () =>
    withPage("input", async (page, expectLog) => {
      await page.getByRole("radio", { name: "3점" }).focus();
      await press(page, "Space", "ArrowRight");
      expect(await page.getByRole("radio", { name: "4점" }).isChecked()).toBe(true);
      const all = page.getByRole("checkbox", { name: "전체" });
      await page.getByRole("checkbox", { name: "메일" }).focus();
      await press(page, "Space");
      expect(await all.evaluate((node) => node.indeterminate)).toBe(true);
      await all.focus();
      await press(page, "Space");
      expect(await page.getByRole("checkbox", { name: "팩스" }).isChecked()).toBe(false);
      await page.getByRole("button", { name: "보내기" }).click();
      await expectLog('제출 [["city",""],["file",""],["score","4"],["channel","a"],["channel","b"]]');
    }));
});

describe("보기", () => {
  it("TreeView는 화살표로 펼치고 고른다", () =>
    withPage("view", async (page, expectLog) => {
      await press(page, "Tab", "ArrowRight", "ArrowRight", "Enter");
      await expectLog("트리 index");
      await press(page, "ArrowLeft", "ArrowLeft");
      await expect.poll(() => page.getByRole("treeitem").count()).toBe(2);
    }));

  it("TransferList는 고른 것만 옮기고 검색에 가려진 체크를 지킨다", () =>
    withPage("view", async (page, expectLog) => {
      const pane = page.getByRole("group", { name: "선택 가능" });
      await pane.getByRole("checkbox", { name: "가" }).check();
      const search = page.getByRole("textbox", { name: "선택 가능 검색" });
      await search.fill("다");
      await pane.getByRole("checkbox", { name: "다" }).check();
      await page.getByRole("button", { name: "선택됨(으)로 옮기기" }).click();
      await expectLog("옮김 가,다");
    }));

  it("Carousel은 버튼과 스크롤로 넘기고 화면 밖 슬라이드에 포커스가 가지 않는다", () =>
    withPage("view", async (page, expectLog) => {
      const carousel = page.getByRole("region", { name: "소식" });
      await carousel.getByRole("button", { name: "다음" }).click();
      await expectLog("슬라이드 1");
      const track = carousel.locator('[role="group"][tabindex="0"]');
      await expect.poll(() => track.evaluate((node) => Math.round(node.scrollLeft / node.clientWidth))).toBe(1);
      expect(await carousel.getByRole("button", { name: "안쪽 2" }).count()).toBe(1);
      expect(await carousel.getByRole("button", { name: "안쪽 1" }).count()).toBe(0);
      await page.waitForTimeout(300);
      await track.evaluate((node) => node.scrollTo({ left: node.scrollWidth, behavior: "instant" }));
      await expectLog("슬라이드 1 | 슬라이드 2");
      expect(await carousel.getByRole("button", { name: "다음" }).isDisabled()).toBe(true);
    }));

  it("Lightbox는 방향키로 넘기고 누르면 커지며 ESC로 닫힌다", () =>
    withPage("view", async (page) => {
      const opener = page.getByRole("button", { name: "사진 보기" });
      await opener.click();
      await page.getByRole("img", { name: "첫 사진" }).waitFor();
      await press(page, "ArrowRight");
      const image = page.getByRole("img", { name: "둘째 사진" });
      await image.click();
      await page.getByRole("button", { name: "축소" }).waitFor();
      await press(page, "Escape");
      await expect.poll(() => page.getByRole("dialog").count()).toBe(0);
      await expect.poll(() => focusedText(page)).toBe("사진 보기");
    }));

  it("눌리는 Card의 안쪽 버튼은 따로 눌린다", () =>
    withPage("view", async (page, expectLog) => {
      await page.getByRole("button", { name: "안쪽 동작" }).click();
      await expectLog("카드 안 버튼");
      await page.getByText("본문").click({ force: true });
      await expectLog("카드 안 버튼 | 카드");
    }));

  it("CodeBlock은 복사 결과를 알리고 CodeDiff는 접힌 줄을 펼친다", () =>
    withPage("view", async (page) => {
      // 클립보드 권한은 Chromium에서만 줄 수 있다.
      if (engine === "chromium") await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
      await page.getByRole("button", { name: "코드 복사" }).click();
      await page.getByText("복사했습니다").waitFor({ state: "attached" });
      if (engine === "chromium") expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("npm install");
      const rows = page.getByRole("row");
      const before = await rows.count();
      await page.getByRole("button", { name: "바뀌지 않은 5줄 보기" }).click();
      await expect.poll(() => rows.count()).toBe(before + 4);
    }));
});

describe("채팅", () => {
  it("맨 아래에서는 새 메시지를 따라가고 위를 읽는 중에는 머문다", () =>
    withPage("chat", async (page, expectLog) => {
      const log = page.getByRole("log");
      const distance = () => log.evaluate((node) => Math.round(node.scrollHeight - node.scrollTop - node.clientHeight));
      await expect.poll(distance).toBe(0);
      await page.getByRole("textbox", { name: "메시지 입력" }).click();
      for (const line of ["첫 줄", "둘째 줄", "셋째 줄"]) {
        await page.keyboard.type(line);
        await press(page, "Shift+Enter");
      }
      await page.keyboard.type("넷째 줄");
      // 입력칸이 길어지는 동안에도 대화는 바닥에 머문다.
      await expect.poll(distance).toBe(0);
      expect(await page.getByRole("button", { name: "맨 아래로" }).count()).toBe(0);
      await press(page, "Enter");
      await expectLog("전송 첫 줄\n둘째 줄\n셋째 줄\n넷째 줄");
      await expect.poll(distance).toBe(0);
      expect(await page.getByRole("textbox", { name: "메시지 입력" }).inputValue()).toBe("");
      await log.evaluate((node) => node.scrollTo({ top: 0 }));
      await page.getByRole("button", { name: "맨 아래로" }).waitFor();
      await page.getByRole("button", { name: "받기" }).click();
      await page.getByText("받은 메시지").waitFor();
      expect(await log.evaluate((node) => node.scrollTop)).toBe(0);
      await page.getByRole("button", { name: "맨 아래로" }).click();
      await expect.poll(distance).toBe(0);
    }));
});

describe("AppShell", () => {
  it("모바일에서는 메뉴 버튼으로 열고 링크를 누르면 닫힌다", () =>
    withPage("shell", async (page) => {
      expect(await page.getByRole("navigation").count()).toBe(0);
      const opener = page.getByRole("button", { name: "메뉴 열기" });
      await opener.click();
      const link = page.getByRole("dialog").getByRole("link", { name: "주간" });
      expect(await link.getAttribute("aria-current")).toBe("page");
      await link.click();
      await expect.poll(() => page.getByRole("dialog").count()).toBe(0);
      expect(new URL(page.url()).hash).toBe("#week");
    }, { viewport: { width: 375, height: 700 } }));

  it("좁은 화면의 옆 메뉴 안에서 연 메뉴는 ESC로 메뉴만 닫힌다", () =>
    withPage("shell", async (page) => {
      await page.getByRole("button", { name: "메뉴 열기" }).click();
      await page.getByRole("button", { name: "계정" }).click();
      await page.getByRole("menu").waitFor();
      await expectEscapeClosesMenuFirst(page, "계정");
    }, { viewport: { width: 375, height: 700 } }));

  it("넓은 화면에서는 옆 메뉴가 보이고 첫 Tab은 본문 바로가기다", () =>
    withPage("shell", async (page) => {
      await page.getByRole("navigation", { name: "주 메뉴" }).waitFor();
      expect(await page.getByRole("button", { name: "메뉴 열기" }).count()).toBe(0);
      await press(page, "Tab");
      expect(await focusedText(page)).toBe("본문 바로가기");
      await press(page, "Enter");
      expect(await page.evaluate(() => document.activeElement?.tagName)).toBe("MAIN");
    }, { viewport: { width: 1280, height: 700 } }));
});

describe("움직임", () => {
  const runningAnimations = (page, selector) =>
    page.evaluate((target) => document.querySelector(target)?.getAnimations({ subtree: true }).length ?? 0, selector);

  /** 입력칸 옆에 새로 생긴 태그가 커지며 나타나는 중인지. 색이 바뀌는 전환은 세지 않는다. */
  const hasEntering = (input) =>
    input.evaluate((node) =>
      node.parentElement
        .getAnimations({ subtree: true })
        .some((animation) => animation.effect.getKeyframes().some((frame) => frame.scale === "0.85")),
    );

  it("닫히는 중에는 눌리지 않고, 도중에 다시 열면 살아난다", () =>
    withPage("menu", async (page, expectLog) => {
      const trigger = page.getByRole("button", { name: "동작", exact: true });
      const menu = page.getByRole("menu", { includeHidden: true });
      await trigger.evaluate((button) => button.click());
      await menu.waitFor();
      // 닫고 같은 순간에 다시 연다. 닫히는 애니메이션을 기다릴 틈이 없다.
      const closing = await trigger.evaluate(async (button) => {
        button.click();
        await new Promise(requestAnimationFrame);
        const panel = document.querySelector("[role=menu]");
        const state = { closing: panel?.hasAttribute("data-closing"), inert: panel?.inert };
        button.click();
        return state;
      });
      expect(closing).toEqual({ closing: true, inert: true });
      await page.waitForTimeout(400);
      expect(await menu.count()).toBe(1);
      expect(await menu.evaluate((node) => [node.inert, node.hasAttribute("data-closing")])).toEqual([false, false]);
      await page.getByRole("menuitem", { name: "수정" }).click();
      await expectLog("수정");
      await expect.poll(() => menu.count()).toBe(0);
    }));

  it("여러 번 빠르게 여닫아도 마지막 상태로 남는다", () =>
    withPage("menu", async (page) => {
      const trigger = page.getByRole("button", { name: "동작", exact: true });
      const toggle = (times) =>
        trigger.evaluate(async (button, count) => {
          for (let index = 0; index < count; index += 1) {
            button.click();
            await new Promise((done) => setTimeout(done, 30));
          }
        }, times);
      await toggle(7);
      await page.waitForTimeout(400);
      expect(await page.getByRole("menu").count()).toBe(1);
      await toggle(5);
      await expect.poll(() => page.getByRole("menu", { includeHidden: true }).count()).toBe(0);
    }));

  it.each([
    ["메뉴", "menu", "동작", "menuitem", "자세히"],
    ["명령 팔레트", "palette", "검색 열기", "option", "창 열기"],
  ])("%s에서 연 모달을 닫으면 원래 자리로 포커스가 돌아온다", (_, screen, opener, role, item) =>
    withPage(screen, async (page) => {
      await page.getByRole("button", { name: opener, exact: true }).click();
      await page.getByRole(role, { name: item }).click();
      const dialog = page.getByRole("dialog").filter({ has: page.getByRole("button", { name: /모달 동작|확인/ }) });
      await dialog.waitFor();
      await page.waitForTimeout(300);
      expect(await dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true);
      await press(page, "Escape");
      await expect.poll(() => focusedText(page)).toBe(opener);
    }));

  it("태그를 더하거나 지우면 움직이고, 처음부터 펼쳐진 묶음은 움직이지 않는다", async () => {
    await withPage("input", async (page) => {
      const input = page.getByLabel("키워드");
      await input.fill("하나");
      // 짧은 움직임이라 화면에서 찾으면 프레임이 밀릴 때 놓친다. 시작할 때 적어 둔다.
      await input.evaluate((node) => {
        const box = node.parentElement;
        const animate = Element.prototype.animate;
        Element.prototype.animate = function (keyframes, options) {
          if (box.contains(this) && keyframes[0].scale === 0.85 && options.duration > 0) box.dataset.moved = "";
          return animate.call(this, keyframes, options);
        };
      });
      await press(page, "Enter");
      await expect.poll(() => page.locator("[data-moved]").count()).toBe(1);
    });
    await withPage("shell", async (page) => {
      expect(await page.locator(".ui-motion-reveal").count()).toBe(0);
      const group = page.getByRole("button", { name: "문서" });
      await group.click();
      await expect.poll(() => page.getByRole("link", { name: "주간" }).count()).toBe(0);
      await group.click();
      await expect.poll(() => page.locator(".ui-motion-reveal").count()).toBe(1);
    });
  });

  it.each(["no-preference", "reduce"])("쓰는 동안 새로 들어온 태그와 파일에만 `data-new`가 붙었다가 떨어진다 (움직임: %s)", (reducedMotion) => withPage("input", async (page) => {
    await page.evaluate(() => {
      window.marked = [];
      new MutationObserver((records) => { for (const { target } of records) if (target.hasAttribute("data-new")) window.marked.push(target.dataset.ui); }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["data-new"] });
    });
    const takeMarked = async (expected) => {
      await expect.poll(() => page.evaluate(() => window.marked)).toEqual(expected);
      await expect.poll(() => page.locator("[data-new]").count()).toBe(0);
      await page.evaluate(() => { window.marked = []; });
    };
    const tags = page.getByLabel("키워드");
    for (const name of ["하나", "둘"]) {
      await tags.fill(name);
      await press(page, "Enter");
      await takeMarked(["chip"]);
    }
    await page.getByRole("button", { name: "하나 제거" }).click();
    await expect.poll(() => page.locator('[data-ui="tag-input"] [data-ui="chip"]').count()).toBe(1);
    const files = page.locator("input[type=file]");
    const png = (name) => ({ name, mimeType: "image/png", buffer: Buffer.from(name) });
    // 목록은 파일이 있을 때만 그려진다. 처음 고른 것도 새로 온 것이다.
    await files.setInputFiles(png("첫째.png"));
    await takeMarked(["file-input-item"]);
    await files.setInputFiles([png("둘째.png"), png("셋째.png")]);
    await takeMarked(["file-input-item", "file-input-item"]);
    // 앞의 것을 지우면 남은 줄은 그대로 있고, 새로 온 것으로 보지 않는다.
    await page.locator('[data-ui="file-input-item"]').evaluateAll((nodes) => { window.kept = nodes.slice(1); });
    await page.getByRole("button", { name: "첫째.png 제거" }).click();
    await expect.poll(() => page.locator('[data-ui="file-input-item"]').count()).toBe(2);
    expect(await page.evaluate(() => window.kept.every((node) => node.isConnected))).toBe(true);
    await takeMarked([]);
    // 숨겼던 목록을 다시 보일 때도 마찬가지다.
    const fold = page.getByRole("button", { name: "파일 목록 접기" });
    await fold.click();
    await expect.poll(() => page.locator('[data-ui="file-input-item"]').count()).toBe(0);
    await fold.click();
    await expect.poll(() => page.locator('[data-ui="file-input-item"]').count()).toBe(2);
    await takeMarked([]);
    // 너무 많아 재지 않던 목록이 줄어들 때도 마찬가지다.
    await files.setInputFiles(Array.from({ length: 199 }, (_, index) => png(`${index}.png`)));
    await expect.poll(() => page.locator('[data-ui="file-input-item"]').count()).toBe(201);
    await page.getByRole("button", { name: "둘째.png 제거" }).click();
    await expect.poll(() => page.locator('[data-ui="file-input-item"]').count()).toBe(200);
    await takeMarked([]);
  }, { reducedMotion }));

  it("명령 팔레트는 나타나는 동안에도 가운데에 있다", () =>
    withPage("palette", async (page) => {
      await page.getByRole("button", { name: "검색 열기" }).click();
      const offset = await page.getByRole("dialog").evaluate((node) => {
        for (const animation of node.getAnimations()) {
          animation.pause();
          animation.currentTime = 0;
        }
        const box = node.getBoundingClientRect();
        return Math.abs(box.left + box.width / 2 - document.documentElement.clientWidth / 2);
      });
      expect(offset).toBeLessThan(1);
    }));

  it("움직임 감소 설정에서는 바로 나타나고 바로 사라진다", async () => {
    const options = { reducedMotion: "reduce" };
    await withPage("menu", async (page) => {
      const trigger = page.getByRole("button", { name: "동작", exact: true });
      await trigger.evaluate((button) => button.click());
      await page.getByRole("menu").waitFor();
      expect(await runningAnimations(page, "[role=menu]")).toBe(0);
      const isGone = await trigger.evaluate(async (button) => {
        button.click();
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        return document.querySelector("[role=menu]") === null;
      });
      expect(isGone).toBe(true);
      await page.getByRole("button", { name: "만들기" }).click();
      expect(await runningAnimations(page, "[role=menu]")).toBe(0);
    }, options);
    await withPage("input", async (page) => {
      const input = page.getByLabel("키워드");
      await input.fill("하나");
      await press(page, "Enter");
      await page.getByText("하나", { exact: true }).waitFor();
      expect(await hasEntering(input)).toBe(false);
    }, options);
  });
});
