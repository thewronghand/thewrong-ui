import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { startFixtureBrowser } from "./fixture-browser.mjs";

let fixture;

beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 30000);

afterAll(() => fixture?.close());

/** 이름이 같은 구역을 새 페이지에서 연다. */
async function withSection(name, run) {
  const page = await fixture.browser.newPage({ viewport: { width: 1000, height: 1200 } });
  try {
    await page.goto(`${fixture.base}tests/fixtures/shared-parts.html`);
    const section = page.getByRole("region", { name, exact: true });
    await section.waitFor();
    await run(section, page);
  } finally {
    await page.close();
  }
}

// 두 표는 정렬, 행 선택, 헤더 옮기기, 너비 조절을 같은 코드로 처리한다.
describe.each(["Table", "AccordionTable"])("%s", (name) => {
  const names = (section) => section.locator("tbody tr[data-ui=table-row]").evaluateAll((rows) => rows.map((row) => row.textContent.match(/[가나다]/)[0]).join(""));
  const header = (section, text) => section.getByRole("columnheader", { name: text });

  it("헤더를 누르면 sortValue로 정렬하고 세 번째에 처음 순서로 돌아간다", () => withSection(name, async (section) => {
    const button = header(section, "크기").getByRole("button");
    expect(await names(section)).toBe("나가다");
    await button.click();
    await expect.poll(() => header(section, "크기").getAttribute("aria-sort")).toBe("ascending");
    expect(await names(section)).toBe("다나가");
    await button.click();
    await expect.poll(() => header(section, "크기").getAttribute("aria-sort")).toBe("descending");
    expect(await names(section)).toBe("가나다");
    await button.click();
    await expect.poll(() => header(section, "크기").getAttribute("aria-sort")).toBe(null);
    expect(await names(section)).toBe("나가다");
  }));

  it("모두 선택은 아직 고르지 않은 행만 고르고, 다시 누르면 모두 푼다", () => withSection(name, async (section) => {
    const all = section.locator("thead input[type=checkbox]");
    const calls = section.locator("[data-calls]");
    expect(await all.isChecked()).toBe(false);
    expect(await section.locator("tbody input[type=checkbox]:checked").count()).toBe(1);
    await all.click({ force: true });
    await expect.poll(() => calls.textContent()).toBe("b:true,c:true");
    expect(await all.isChecked()).toBe(true);
    await all.click({ force: true });
    await expect.poll(() => calls.textContent()).toBe("b:true,c:true,b:false,a:false,c:false");
    expect(await all.isChecked()).toBe(false);
  }));

  it("헤더를 끌어 순서를 바꾸고, 시스템 컬럼 자리에는 놓이지 않는다", () => withSection(name, async (section, page) => {
    const order = section.locator("[data-order]");
    const drag = async (from, to) => {
      const start = await header(section, from).boundingBox();
      const end = await header(section, to).boundingBox();
      await page.mouse.move(start.x + 20, start.y + start.height / 2);
      await page.mouse.down();
      // 끄는 헤더의 가운데를 목표의 가운데에 맞춘다. 겹친 헤더를 다시 셈하기 전에 놓으면 지나온 자리에 놓인다.
      const distance = end.x + end.width / 2 - (start.x + start.width / 2);
      await page.mouse.move(start.x + 20 + distance, start.y + start.height / 2, { steps: 12 });
      await page.waitForTimeout(200);
      await page.mouse.up();
    };
    await drag("크기", "이름");
    await expect.poll(() => order.textContent()).toBe("id,size,name");
    // 놓은 뒤 헤더가 제자리로 돌아온 다음에 다시 잡는다.
    await expect.poll(async () => (await header(section, "크기").boundingBox()).x < (await header(section, "이름").boundingBox()).x).toBe(true);
    await page.waitForTimeout(400);
    await drag("이름", "번호");
    await page.waitForTimeout(400);
    expect(await order.textContent()).toBe("id,size,name");
  }));

  it("오른쪽 끝을 끌면 너비만 바뀌고 정렬과 순서는 그대로다", () => withSection(name, async (section, page) => {
    expect(await header(section, "번호").getByTitle("드래그").count()).toBe(0);
    const handle = header(section, "이름").getByTitle("드래그하여 너비 조절", { exact: true });
    const box = await handle.boundingBox();
    const before = (await header(section, "이름").boundingBox()).width;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 60, box.y + box.height / 2, { steps: 6 });
    await page.mouse.up();
    await expect.poll(() => section.locator("[data-widths]").textContent()).toBe('{"name":220}');
    expect((await header(section, "이름").boundingBox()).width).toBeGreaterThan(before);
    // 손잡이를 누른 것은 헤더 밖으로 전해지지 않는다.
    await page.evaluate(() => {
      window.clicks = 0;
      for (const type of ["click", "dblclick"]) document.addEventListener(type, () => { window.clicks += 1; });
    });
    await handle.click();
    await handle.dblclick();
    expect(await page.evaluate(() => window.clicks)).toBe(0);
    expect(await header(section, "이름").getAttribute("aria-sort")).toBe(null);
    expect(await section.locator("[data-order]").textContent()).toBe("id,name,size");
  }));
});

describe("검색 상자의 선택 칸", () => {
  it("하나 고르기는 고르면 목록을 닫고 고른 이름을 보인다", () => withSection("하나 고르기", async (section, page) => {
    const trigger = section.getByRole("combobox", { name: "상태" });
    await trigger.click();
    await page.getByRole("option", { name: "둘" }).click();
    await expect.poll(() => page.getByRole("listbox").count()).toBe(0);
    expect(await section.locator("output").textContent()).toBe("2");
    expect(await trigger.textContent()).toBe("둘상태");
    await trigger.click();
    expect(await page.getByRole("option", { selected: true }).allTextContents()).toEqual(["둘"]);
  }));

  it("여러 개 고르기는 목록을 연 채 두고 옵션 순서로 값을 잇는다", () => withSection("여러 개 고르기", async (section, page) => {
    const trigger = section.getByRole("combobox", { name: "상태" });
    const value = section.locator("output");
    await trigger.click();
    await page.getByRole("option", { name: "하나" }).click();
    await expect.poll(() => value.textContent()).toBe("1,3");
    expect(await trigger.textContent()).toBe("하나, 셋상태");
    await page.getByRole("option", { name: "셋" }).click();
    await expect.poll(() => value.textContent()).toBe("1");
    expect(await page.getByRole("option", { selected: true }).allTextContents()).toEqual(["하나"]);
    await page.keyboard.press("Escape");
    await expect.poll(() => page.getByRole("listbox").count()).toBe(0);
  }));
});
