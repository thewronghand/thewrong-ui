import { expect, it } from "vitest";

import { expectEscapeClosesMenuFirst, focusedText, openAddedComponents, press } from "./added-components-page.mjs";

const withPage = openAddedComponents();

/** 툴팁이 나타날 때마다 `window.tooltips`에 센다. 떴다가 바로 닫히는 것도 놓치지 않는다. */
const countTooltips = (page) =>
  page.evaluate(() => {
    window.tooltips = 0;
    new MutationObserver(() => { if (document.querySelector("[role=tooltip]")) window.tooltips += 1; }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["role"] });
  });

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
