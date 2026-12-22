import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { startFixtureBrowser } from "./fixture-browser.mjs";

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());

/** 겹친 테마를 그리고 끝난 화면을 돌려준다. */
async function open(options) {
  const page = await fixture.browser.newPage({ viewport: { width: 1000, height: 800 }, ...options });
  await page.goto(`${fixture.base}tests/fixtures/theme-scope.html`);
  await page.waitForSelector("[data-ready]");
  return page;
}
const styleOf = (page, id, property) => page.locator(`#${id}`).evaluate((node, name) => getComputedStyle(node).getPropertyValue(name).trim(), property);

describe("겹친 테마", () => {
  it("가장 가까운 테마와 모드만 적용하고 바깥 테마의 값은 새지 않는다", async () => {
    const page = await open();
    const read = async (id) => ({
      primary: await styleOf(page, id, "--color-primary"),
      page: await styleOf(page, id, "--color-bg-page"),
      radius: await styleOf(page, id, "--radius-surface"),
      spacing: await styleOf(page, id, "letter-spacing"),
    });
    const base = { primary: "#7e43e4", page: "#ffffff", radius: "5px", spacing: "normal" };
    const dark = { ...base, page: "#111827" };
    const a = { primary: "#ff0000", page: "#fff0f0", radius: "20px", spacing: "3px" };
    const b = { primary: "#0000ff", page: "#ffffff", radius: "5px", spacing: "normal" };
    expect(await read("plain")).toEqual(base);
    expect(await read("dark")).toEqual(dark);
    expect(await read("dark-light")).toEqual(base);
    expect(await read("dark-light-dark")).toEqual(dark);
    expect(await read("a")).toEqual(a);
    expect(await read("a-dark")).toEqual({ ...a, page: "#200000" });
    expect(await read("a-dark-light")).toEqual(a);
    expect(await read("a-b")).toEqual(b);
    expect(await read("a-b-dark")).toEqual({ ...b, page: "#111827" });
    expect(await read("a-b-a")).toEqual(a);
    expect(await read("a-default")).toEqual(base);
    expect(await read("dark-a")).toEqual({ ...a, page: "#200000" });
    await page.close();
  });

  it("body로 나가는 모달과 메뉴도 감싼 테마를 쓰고, 테마가 없으면 요소를 더하지 않는다", async () => {
    const page = await open();
    await page.click("#open-menu");
    const menu = page.getByRole("menu");
    await menu.waitFor();
    expect(await menu.evaluate((node) => getComputedStyle(node).getPropertyValue("--color-primary").trim())).toBe("#ff0000");
    await page.keyboard.press("Escape");
    await page.click("#open-modal");
    const dialog = page.getByRole("dialog");
    await dialog.waitFor();
    expect(await dialog.evaluate((node) => getComputedStyle(node).getPropertyValue("--color-bg-page").trim())).toBe("#200000");
    // 감싼 요소가 끼어도 포커스가 모달 안을 돈다.
    for (let count = 0; count < 4; count += 1) {
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => Boolean(document.activeElement?.closest("[role=dialog]")))).toBe(true);
    }
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
    await page.click("#open-plain");
    await dialog.waitFor();
    expect(await dialog.evaluate((node) => node.closest("[data-theme]"))).toBeNull();
    await page.close();
  });
});

describe("테마가 바꾸는 모양", () => {
  it("새 variant는 테마의 색을 쓰고 비활성일 때는 흐린 색을 지킨다", async () => {
    const page = await open();
    expect(await styleOf(page, "brand", "background-color")).toBe("rgb(17, 34, 51)");
    expect(await styleOf(page, "brand", "height")).toBe("44px");
    expect(await styleOf(page, "brand-off", "background-color")).toBe(await styleOf(page, "primary-off", "background-color"));
    await page.hover("#brand");
    await expect.poll(() => styleOf(page, "brand", "background-color")).toBe("rgb(68, 85, 102)");
    await page.close();
  });

  it("아이콘은 글자색과 크기를 지키며 그림만 바뀐다", async () => {
    const page = await open();
    const icon = page.locator("#remove svg");
    const style = await icon.evaluate((node) => {
      const { width, color, backgroundColor, maskImage } = getComputedStyle(node);
      return { width, isPainted: color === backgroundColor, maskImage, line: getComputedStyle(node.firstElementChild).display };
    });
    expect(style).toMatchObject({ isPainted: true, line: "none" });
    expect(parseFloat(style.width)).toBeGreaterThan(8);
    expect(style.maskImage).toMatch(/^url\("data:image\/svg/);
    await page.close();
  });

  it("움직임을 끈 테마에서는 닫자마자 사라지고 화면 폭 조건은 그 폭에서만 맞는다", async () => {
    const page = await open();
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "still"));
    expect(await styleOf(page, "plain", "--text-base")).toBe("16px");
    await page.click("#open-plain");
    await page.getByRole("dialog").waitFor();
    await page.keyboard.press("Escape");
    // 라이브러리의 닫는 움직임은 200ms다.
    await page.getByRole("dialog").waitFor({ state: "detached", timeout: 150 });
    await page.setViewportSize({ width: 500, height: 800 });
    expect(await styleOf(page, "plain", "--text-base")).toBe("20px");
    await page.close();
  });
});
