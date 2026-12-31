import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { startFixtureBrowser } from "./fixture-browser.mjs";

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());
afterEach(() => Promise.all(fixture.browser.contexts().map((context) => context.close())));

async function open(part, options) {
  const page = await fixture.browser.newPage({ viewport: { width: 1000, height: 800 }, ...options });
  page.setDefaultTimeout(8000);
  await page.goto(`${fixture.base}tests/fixtures/panes-and-prompts.html?part=${part}`);
  await page.waitForSelector("[data-ready]");
  return page;
}
const button = (page, name) => page.getByRole("button", { name, exact: true });
const output = (page, name) => page.getByLabel(name, { exact: true });
const expectText = (page, name, text) => expect.poll(() => output(page, name).textContent()).toBe(text);
const expectFocused = (locator) => expect.poll(() => locator.evaluate((element) => element === document.activeElement)).toBe(true);

const handle = (page, name) => page.getByRole("separator", { name: `${name} 경계`, exact: true });
const valueOf = async (locator) => Number(await locator.getAttribute("aria-valuenow"));
/** 화면에 그린 칸의 크기. 크기가 바뀌는 움직임이 끝나기를 기다릴 때는 `expect.poll`로 읽는다. */
const panelSize = (page, name, side = "width") =>
  page.getByRole("region", { name, exact: true }).locator('[data-ui="split-pane-panel"]').first().evaluate((element, key) => Math.round(element.getBoundingClientRect()[key]), side);

/** 경계를 잡아 옮기고 놓는다. */
async function drag(page, locator, x, y = 0) {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + x / 2, from.y + y / 2);
  await page.mouse.move(from.x + x, from.y + y);
  await page.mouse.up();
}

describe("SplitPane", () => {
  it.each([
    ["왼쪽", 60, 0, 260, "width"],
    ["오른쪽", -60, 0, 260, "width"],
    ["아래", 0, -40, 140, "height"],
    ["오른쪽부터 쓰는", -60, 0, 260, "width"],
  ])("%s 칸의 경계를 끌면 포인터를 따라가고 놓을 때 한 번 저장한다", async (name, x, y, expected, side) => {
    const page = await open("panes");
    await drag(page, handle(page, name), x, y);
    await expect.poll(() => panelSize(page, name, side)).toBe(expected);
    expect(await valueOf(handle(page, name))).toBe(expected);
    await expectText(page, `${name} 저장`, String(expected));
    await expectFocused(handle(page, name));
    // 마우스로 잡은 것이라 놓은 뒤에는 포커스 표시가 남지 않고, 지나간 글자도 선택되지 않는다.
    expect(await handle(page, name).evaluate((element) => element.matches(":focus-visible"))).toBe(false);
    expect(await page.evaluate(() => String(getSelection()))).toBe("");
  });

  it("rpg의 굵은 경계도 두께를 빼고 본문의 최소 크기를 지키고, 고대비 모드에서 가로세로가 같은 굵기로 보인다", async () => {
    const page = await open("panes");
    await page.evaluate(() => { document.documentElement.dataset.theme = "rpg"; });
    const thickness = (name) => handle(page, name).evaluate((element) => Math.min(element.offsetWidth, element.offsetHeight));
    expect([await thickness("왼쪽"), await thickness("아래")]).toEqual([2, 2]);
    await handle(page, "왼쪽").focus();
    await page.keyboard.press("End");
    await expect.poll(() => panelSize(page, "왼쪽")).toBe(600 - 2 - 150);

    await page.emulateMedia({ forcedColors: "active" });
    const look = (name) => handle(page, name).evaluate((element) => {
      const { backgroundColor, backgroundImage } = getComputedStyle(element);
      return { backgroundColor, backgroundImage };
    });
    const text = await page.evaluate(() => getComputedStyle(document.body).color);
    for (const name of ["왼쪽", "아래"]) expect(await look(name)).toEqual({ backgroundColor: text, backgroundImage: "none" });
  });

  it("작게 그려진 화면에서도 포인터를 따라간다", async () => {
    const page = await open("panes");
    await drag(page, handle(page, "반으로 줄인"), 30);
    await expectText(page, "반으로 줄인 저장", "260");
  });

  it("최소와 최대, 본문에 남길 크기에서 멈춘다", async () => {
    const page = await open("panes");
    await drag(page, handle(page, "왼쪽"), -190);
    await expectText(page, "왼쪽 저장", "100");
    await drag(page, handle(page, "왼쪽"), 480);
    // 600에서 경계 1과 본문 150을 뺀다.
    await expectText(page, "왼쪽 저장", "100,449");
    await expect.poll(() => panelSize(page, "왼쪽")).toBe(449);
    await drag(page, handle(page, "오른쪽"), -300);
    await expectText(page, "오른쪽 저장", "300");
  });

  it("누르기만 하거나 조금 흔들리면 바꾸지 않는다", async () => {
    const page = await open("panes");
    await handle(page, "왼쪽").click();
    await drag(page, handle(page, "왼쪽"), 2);
    await page.waitForTimeout(100);
    await expectText(page, "왼쪽 바뀜", "");
    await expectText(page, "왼쪽 저장", "");
  });

  it("두 번 누르거나 Enter를 누르면 처음 크기로 돌아간다", async () => {
    const page = await open("panes");
    const left = handle(page, "왼쪽");
    await drag(page, left, 60);
    await left.dblclick();
    await expectText(page, "왼쪽 저장", "260,200");
    await left.press("Enter");
    await expectText(page, "왼쪽 저장", "260,200");
    await left.press("ArrowRight");
    await left.press("Enter");
    await expectText(page, "왼쪽 저장", "260,200,216,200");
  });

  it("처음 크기가 최대를 넘으면 최대로 돌아간다", async () => {
    const page = await open("panes");
    const target = handle(page, "기본이 최대를 넘는");
    expect(await valueOf(target)).toBe(240);
    await target.press("ArrowLeft");
    await target.dblclick();
    await expectText(page, "기본이 최대를 넘는 저장", "224,240");
  });

  it("키보드로 옮기고 끝에 닿으면 더 저장하지 않는다", async () => {
    const page = await open("panes");
    const left = handle(page, "왼쪽");
    for (const key of ["ArrowRight", "Shift+ArrowRight", "ArrowLeft", "Home", "ArrowLeft", "End", "ArrowRight"]) await left.press(key);
    await expectText(page, "왼쪽 저장", "216,280,264,100,449");
    // 다른 방향의 화살표는 경계가 쓰지 않는다.
    await left.press("ArrowUp");
    await expectText(page, "왼쪽 저장", "216,280,264,100,449");
    // 화살표는 경계가 가는 쪽이다. 오른쪽 칸은 왼쪽 화살표로 커진다.
    await handle(page, "오른쪽").press("ArrowLeft");
    await expectText(page, "오른쪽 저장", "216");
    await handle(page, "오른쪽부터 쓰는").press("ArrowLeft");
    await expectText(page, "오른쪽부터 쓰는 저장", "216");
    await handle(page, "아래").press("ArrowUp");
    await expectText(page, "아래 저장", "116");
  });

  it("끊어 움직이는 테마에서는 16px씩 끌린다", async () => {
    const page = await open("panes");
    await drag(page, handle(page, "끊어지는"), 60);
    await expectText(page, "끊어지는 저장", "264");
    const changes = (await output(page, "끊어지는 바뀜").textContent()).split(",").map(Number);
    expect(changes.every((size) => (size - 200) % 16 === 0)).toBe(true);
  });

  it("좁아져 줄여 그린 크기는 알리지 않고, 넓어지면 되돌아온다", async () => {
    const page = await open("panes");
    await button(page, "좁히기").click();
    await expect.poll(() => panelSize(page, "좁아지는")).toBe(169);
    await expect.poll(() => valueOf(handle(page, "좁아지는"))).toBe(169);
    await handle(page, "좁아지는").click();
    await button(page, "넓히기").click();
    await expect.poll(() => panelSize(page, "좁아지는")).toBe(300);
    await expectText(page, "좁아지는 저장", "");
  });

  it("줄여 그린 칸을 끌었다가 제자리에 놓으면 정한 크기를 지킨다", async () => {
    const page = await open("panes");
    await button(page, "좁히기").click();
    const target = handle(page, "좁아지는");
    await expect.poll(() => valueOf(target)).toBe(169);
    const box = await target.boundingBox();
    await page.mouse.move(box.x, box.y + 20);
    await page.mouse.down();
    await page.mouse.move(box.x - 30, box.y + 20);
    await expect.poll(() => valueOf(target)).toBe(139);
    await page.mouse.move(box.x, box.y + 20);
    await page.mouse.up();
    await button(page, "넓히기").click();
    await expect.poll(() => panelSize(page, "좁아지는")).toBe(300);
    await expectText(page, "좁아지는 저장", "");
  });

  it("저장한 크기만 돌려줘도 끄는 동안 포인터를 따라간다", async () => {
    const page = await open("panes");
    const target = handle(page, "기억하는");
    await target.scrollIntoViewIfNeeded();
    for (const expected of [260, 320]) {
      const box = await target.boundingBox();
      await page.mouse.move(box.x, box.y + 20);
      await page.mouse.down();
      await page.mouse.move(box.x + 60, box.y + 20);
      await expect.poll(() => panelSize(page, "기억하는")).toBe(expected);
      await page.mouse.up();
      await expect.poll(() => valueOf(target)).toBe(expected);
      await expect.poll(() => panelSize(page, "기억하는")).toBe(expected);
    }
  });

  it("브라우저 단축키로 쓰는 화살표는 넘긴다", async () => {
    const page = await open("panes");
    await handle(page, "왼쪽").focus();
    // 브라우저가 실제로 뒤로 가지 않도록 이벤트만 보낸다.
    const prevented = await handle(page, "왼쪽").evaluate((element) =>
      ["altKey", "ctrlKey", "metaKey"].map((modifier) => !element.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", [modifier]: true, bubbles: true, cancelable: true }))));
    expect(prevented).toEqual([false, false, false]);
    await expectText(page, "왼쪽 바뀜", "");
    await expectText(page, "왼쪽 저장", "");
  });

  it("안쪽 여백을 빼고 남은 크기를 센다", async () => {
    const page = await open("panes");
    // 600에서 여백 32, 경계 1, 본문 150을 뺀다.
    await expect.poll(() => panelSize(page, "여백 있는")).toBe(417);
    expect(await valueOf(handle(page, "여백 있는"))).toBe(417);
  });

  it("칸을 비우면 경계가 사라지고 본문의 상태는 남는다", async () => {
    const page = await open("panes");
    await output(page, "본문 입력").fill("쓰던 글");
    await button(page, "접기").click();
    await expect.poll(() => handle(page, "접는").count()).toBe(0);
    expect(await output(page, "본문 입력").inputValue()).toBe("쓰던 글");
    await button(page, "접기").click();
    await handle(page, "접는").press("ArrowRight");
    await expectText(page, "접는 저장", "216");
    expect(await output(page, "본문 입력").inputValue()).toBe("쓰던 글");
  });

  it("끄는 중에 칸이 사라져도 다음에 다시 끌린다", async () => {
    const page = await open("panes");
    await button(page, "곧 접기").click();
    const box = await handle(page, "접는").boundingBox();
    await page.mouse.move(box.x, box.y + 20);
    await page.mouse.down();
    await page.mouse.move(box.x + 40, box.y + 20);
    await expect.poll(() => handle(page, "접는").count()).toBe(0);
    await page.mouse.up();
    await button(page, "접기").click();
    const before = await valueOf(handle(page, "접는"));
    await drag(page, handle(page, "접는"), 20);
    await expect.poll(() => valueOf(handle(page, "접는"))).toBe(before + 20);
  });

  it("안쪽 경계를 끌면 바깥은 그대로다", async () => {
    const page = await open("panes");
    const inner = page.getByRole("separator", { name: "안쪽 경계" });
    await drag(page, inner, 0, 20);
    await expect.poll(() => valueOf(inner)).toBe(100);
    await inner.press("ArrowDown");
    expect(await valueOf(inner)).toBe(116);
    await expectText(page, "겹친 저장", "");
  });

  it("크기를 앱이 정하면 놓은 뒤에는 그 크기를 따른다", async () => {
    const page = await open("panes");
    await drag(page, handle(page, "고정한"), 60);
    await expectText(page, "고정한 저장", "260");
    await expect.poll(() => panelSize(page, "고정한")).toBe(200);
  });
});

describe("useConfirm", () => {
  const dialog = (page) => page.getByRole("dialog", { name: "곡 삭제" });
  const closed = (page) => dialog(page).waitFor({ state: "detached" });

  it("취소에 포커스를 두고, 닫으면 false를 돌려주고 포커스를 되돌린다", async () => {
    const page = await open("prompts");
    const opener = button(page, "지우기");
    const closers = [() => page.keyboard.press("Enter"), () => page.keyboard.press("Escape"), () => page.mouse.click(5, 5)];
    for (const close of closers) {
      await opener.focus();
      await page.keyboard.press("Enter");
      await expectFocused(button(page, "취소"));
      const description = await dialog(page).evaluate((element) => document.getElementById(element.getAttribute("aria-describedby"))?.textContent);
      expect(description).toBe("녹음 3개도 함께 지워집니다.");
      expect(await output(page, "지우기 열림").textContent()).toBe("true");
      await close();
      await closed(page);
      await expectFocused(opener);
    }
    await expectText(page, "답", "지우기 false,지우기 false,지우기 false");
    await expectText(page, "지우기 열림", "false");
  });

  it("실행하면 true를 돌려준다", async () => {
    const page = await open("prompts");
    await button(page, "지우기").click();
    await button(page, "삭제").click();
    await closed(page);
    await expectText(page, "답", "지우기 true");
  });

  it("처리하는 동안 닫히지 않고, 실패하면 알린 뒤 다시 실행할 수 있다", async () => {
    const page = await open("prompts");
    await button(page, "기다려 지우기").click();
    await button(page, "삭제").click();
    await expect.poll(() => button(page, "취소").isDisabled()).toBe(true);
    await page.keyboard.press("Escape");
    await page.mouse.click(5, 5);
    await page.waitForTimeout(300);
    expect(await dialog(page).count()).toBe(1);
    await expectText(page, "답", "");

    await page.evaluate(() => window.finishAsk("사용 중"));
    await dialog(page).getByRole("alert").getByText("실패: 사용 중").waitFor();
    expect(await button(page, "취소").isDisabled()).toBe(false);
    await expectText(page, "답", "");

    await button(page, "삭제").click();
    await expect.poll(() => dialog(page).getByText("실패").count()).toBe(0);
    await page.evaluate(() => window.finishAsk());
    await closed(page);
    await expectText(page, "답", "기다려 지우기 true");
    // 다시 물으면 지난번의 실패가 남아 있지 않다.
    await button(page, "기다려 지우기").click();
    await dialog(page).waitFor();
    expect(await dialog(page).getByText("실패").count()).toBe(0);
  });

  it("실패한 뒤 취소하면 false를 돌려준다", async () => {
    const page = await open("prompts");
    await button(page, "바로 실패").click();
    await button(page, "삭제").click();
    await dialog(page).getByText("처리하지 못했습니다. 다시 시도해 주세요.").waitFor();
    await button(page, "취소").click();
    await closed(page);
    await expectText(page, "답", "바로 실패 false");
  });

  it("묻는 동안 또 물으면 바로 false이고 앞의 질문은 남는다", async () => {
    const page = await open("prompts");
    await button(page, "폼 열기").click();
    await button(page, "모달 위에서").click();
    await dialog(page).waitFor();
    await page.evaluate(() => window.askAgain());
    await expectText(page, "답", "두 번째 false");
    await button(page, "삭제").click();
    await expectText(page, "답", "두 번째 false,모달 위에서 true");
  });

  it("모달 위에서 ESC를 누르면 확인만 닫힌다", async () => {
    const page = await open("prompts");
    await button(page, "폼 열기").click();
    await button(page, "모달 위에서").click();
    await expectFocused(button(page, "취소"));
    await page.keyboard.press("Escape");
    await closed(page);
    expect(await page.getByRole("dialog", { name: "폼" }).count()).toBe(1);
    await expectFocused(button(page, "모달 위에서"));
  });

  it("이어서 물으면 새 질문의 취소에 포커스가 간다", async () => {
    const page = await open("prompts");
    await button(page, "이어서 묻기").click();
    await button(page, "삭제").click();
    const second = page.getByRole("dialog", { name: "휴지통 비우기" });
    await expectFocused(second.getByRole("button", { name: "취소", exact: true }));
    await second.getByRole("button", { name: "비우기", exact: true }).click();
    await expectText(page, "답", "이어서 true true");
  });

  it("거두면 false로 끝나고, 처리하는 동안에는 거두지 않는다", async () => {
    const page = await open("prompts");
    // cancelAsk는 묻는 훅의 것이다.
    await button(page, "폼 열기").click();
    await button(page, "모달 위에서").click();
    await dialog(page).waitFor();
    await page.evaluate(() => window.cancelAsk());
    await closed(page);
    await expectText(page, "답", "모달 위에서 false");

    await button(page, "모달 위에서 기다려").click();
    await button(page, "삭제").click();
    await expect.poll(() => button(page, "취소").isDisabled()).toBe(true);
    await page.evaluate(() => window.cancelAsk());
    await page.waitForTimeout(300);
    expect(await dialog(page).count()).toBe(1);
    await page.evaluate(() => window.finishAsk());
    await closed(page);
    await expectText(page, "답", "모달 위에서 false,모달 위에서 기다려 true");
  });

  it("사라진 뒤에 물으면 바로 false로 끝난다", async () => {
    const page = await open("prompts");
    await button(page, "늦게 묻기").click();
    await page.evaluate(() => { window.hideAsk(); });
    await button(page, "늦게 묻기").waitFor({ state: "detached" });
    await page.evaluate(() => window.finishAsk());
    await expectText(page, "답", "늦게 false");
  });

  it("묻던 컴포넌트가 사라지면 false, 처리하던 중이면 그 결과로 끝난다", async () => {
    for (const [name, isRunning, message, answer] of [
      ["지우기", false, undefined, "지우기 false"],
      ["기다려 지우기", true, undefined, "기다려 지우기 true"],
      ["기다려 지우기", true, "끊김", "기다려 지우기 false"],
    ]) {
      const page = await open("prompts");
      await button(page, name).click();
      if (isRunning) {
        await button(page, "삭제").click();
        await expect.poll(() => button(page, "취소").isDisabled()).toBe(true);
      }
      await page.evaluate(() => window.hideAsk());
      await closed(page);
      if (isRunning) {
        await expectText(page, "답", "");
        await page.evaluate((text) => window.finishAsk(text), message);
      }
      await expectText(page, "답", answer);
      await page.close();
    }
  });

  it("ConfirmDialog를 직접 열어도 실행한 뒤 닫힌다", async () => {
    const page = await open("prompts");
    await button(page, "직접 열기").click();
    await button(page, "삭제").click();
    await closed(page);
    await expectText(page, "답", "직접 실행");
  });
});

describe("TruncatedText", () => {
  const group = (page, name) => page.getByRole("group", { name, exact: true });
  const tooltip = (page) => page.getByRole("tooltip");

  it.each([["긴 글", "최종본.wav"], ["두 줄로 잘림", "최종본.wav"], ["남은 폭", "최종본.wav"], ["띄어쓰기 없는 파일 이름", "2026.wav"], ["표의 셀", "2026.wav"], ["목록의 제목", "최종본.wav"]])("%s에 올리면 전체를 툴팁으로 보인다", async (name, end) => {
    const page = await open("texts");
    await group(page, name).locator('[data-ui="truncated-text"]').hover();
    await tooltip(page).waitFor();
    expect(await tooltip(page).textContent()).toContain(end);
  });

  it.each(["짧은 글", "두 줄에 맞음"])("%s에는 툴팁이 뜨지 않는다", async (name) => {
    const page = await open("texts");
    await group(page, name).locator('[data-ui="truncated-text"]').hover();
    await page.waitForTimeout(500);
    expect(await tooltip(page).count()).toBe(0);
  });

  it.each(["띄어쓰기 없는 파일 이름", "표의 셀", "목록의 제목"])("%s도 정한 줄 수까지 채우고 옆으로 넘치지 않는다", async (name) => {
    const page = await open("texts");
    const [height, scrollWidth, width] = await group(page, name).evaluate((element) => {
      const text = element.querySelector(".line-clamp-2");
      return [text.clientHeight / parseFloat(getComputedStyle(text).lineHeight), text.scrollWidth, text.clientWidth];
    });
    expect(Math.round(height)).toBe(2);
    expect(scrollWidth).toBeLessThanOrEqual(width);
  });

  it.each(["Text", "Heading"])("%s의 maxLines도 상자, 표의 셀, 목록에서 같은 줄 수를 채운다", async (name) => {
    const page = await open("texts");
    const found = await group(page, `${name} 여러 줄`).locator(".line-clamp-2").evaluateAll((texts) =>
      texts.map((text) => [Math.round(text.clientHeight / parseFloat(getComputedStyle(text).lineHeight)), text.scrollWidth <= text.clientWidth]));
    expect(found).toEqual(Array(4).fill([2, true]));
  });

  it("줄바꿈 문자를 살리는 자리에서는 여러 줄로 제한해도 그대로 줄을 바꾼다", async () => {
    const page = await open("texts");
    const lines = await group(page, "줄바꿈 문자").locator(".line-clamp-4").evaluateAll((texts) =>
      texts.map((text) => Math.round(text.clientHeight / parseFloat(getComputedStyle(text).lineHeight))));
    expect(lines).toEqual([3, 3, 3, 3]);
  });

  it("툴팁이 열린 채 글이 짧아지면 닫힌다", async () => {
    const page = await open("texts");
    await button(page, "곧 줄이기").click();
    await group(page, "짧아지는 글").locator('[data-ui="truncated-text"]').hover();
    await tooltip(page).waitFor();
    await tooltip(page).waitFor({ state: "detached" });
    await group(page, "짧아지는 글").getByText("짧은 이름").waitFor();
  });

  it("남은 폭만 쓰고 옆의 글을 밀어내지 않는다", async () => {
    const page = await open("texts");
    const box = await group(page, "남은 폭").boundingBox();
    const end = await group(page, "남은 폭").getByText("끝", { exact: true }).boundingBox();
    expect(end.x + end.width).toBeLessThanOrEqual(box.x + box.width + 1);
  });

  it("tabIndex를 준 글만 Tab이 멈추고 포커스하면 열린다", async () => {
    const page = await open("texts");
    // 글이 잘렸는지는 처음 그린 뒤에 잰다. 그 전에 온 포커스로는 툴팁이 열리지 않는다.
    await page.evaluate(() => new Promise((done) => { requestAnimationFrame(() => requestAnimationFrame(done)); }));
    await page.keyboard.press("Tab");
    expect(await group(page, "Tab이 멈추는 글").evaluate((element) => element.contains(document.activeElement))).toBe(true);
    await tooltip(page).waitFor();
  });
});

describe("StatusText", () => {
  it("같은 요소에서 상태가 바뀌고, 급한 것만 alert로 읽힌다", async () => {
    const page = await open("texts");
    const status = page.getByTestId("status");
    await status.evaluate((element) => { window.first = element; });
    const seen = [];
    for (let step = 0; step < 5; step++) {
      seen.push(await status.evaluate((element) => [element.getAttribute("role"), element.dataset.color, element.textContent, element.querySelectorAll("svg, [data-ui='loading-spinner']").length > 0]));
      await button(page, "다음 상태").click();
    }
    expect(seen).toEqual([
      ["status", "neutral", "", false],
      ["status", "neutral", "저장하는 중…", true],
      ["status", "success", "저장됨", true],
      ["alert", "error", "연결 끊김", true],
      ["alert", "warning", "오프라인", false],
    ]);
    expect(await status.evaluate((element) => element === window.first)).toBe(true);
  });

  it("terminal에서 앞에 글자가 붙어도 안의 TruncatedText와 한 줄을 지킨다", async () => {
    const page = await open("texts");
    const line = page.getByTestId("한 줄 상태");
    const height = () => line.evaluate((element) => element.clientHeight / parseFloat(getComputedStyle(element).lineHeight));
    expect(await height()).toBeCloseTo(1, 1);
    await page.evaluate(() => { document.documentElement.dataset.theme = "terminal"; });
    expect(await line.locator('[data-ui="status-text-message"]').evaluate((element) => getComputedStyle(element, "::before").content)).toContain("[ OK ]");
    expect(await height()).toBeCloseTo(1, 1);
    expect(await line.locator(".truncate").evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
  });
});
