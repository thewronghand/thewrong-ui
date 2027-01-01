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

describe("MultiSelect의 고른 글", () => {
  const LONG = "아주 긴 이름을 가진 첫째, 아주 긴 이름을 가진 둘째";
  const box = (section, name) => section.getByRole("combobox", { name, exact: true });
  // 숨은 글은 innerText에 들지 않는다.
  const shown = (section, name) => box(section, name).evaluate((trigger) => trigger.innerText.trim());

  /** 고른 이름을 모두 보일 때 필드의 폭. 지금 개수로 줄어 있어도 같다. */
  const getNeededWidth = (section, name) => box(section, name).evaluate((trigger) => {
    const cell = trigger.querySelector("span");
    // 숨은 글 둘 가운데 이름이 먼저 놓인다.
    const full = cell.querySelector("[data-text]");
    return trigger.getBoundingClientRect().width - cell.getBoundingClientRect().width + full.getBoundingClientRect().width;
  });
  const setWidth = (target, width) => target.evaluate((element, next) => { element.style.width = `${next}px`; }, width);

  it("들어가는 이름은 모두 보이고 두 글을 오가지 않는다", () => withSection("고른 글 줄이기", async (section) => {
    const names = [...["가", "나나", "iii", "한 줄", "Wide", "אב ab"].map((name) => [`짧은 ${name}`, name]), ...["늘어나는 줄", "늘어나는 그리드", "늘어나는 표"].map((name) => [name, LONG]), ["방향이 섞인 줄", "שלום abc עולם 이어지는 이름"]];
    const countFlips = () => section.evaluate(async (root) => {
      let count = 0;
      const observer = new MutationObserver((records) => { count += records.length; });
      observer.observe(root, { subtree: true, childList: true, characterData: true });
      await new Promise((resolve) => setTimeout(resolve, 500));
      observer.disconnect();
      return count;
    });
    // 나란한 칸은 처음 그린 다음 장면에 한 번 더 정해지므로 멈출 때까지 본다. 오가는 것은 멈추지 않는다.
    await expect.poll(countFlips).toBe(0);
    for (const [name, text] of names) expect([name, await shown(section, name)]).toEqual([name, text]);
  }));

  it("자리가 모자라면 개수로 줄이고, 긴 이름이 옆자리를 밀어내지 않는다", () => withSection("고른 글 줄이기", async (section) => {
    await expect.poll(() => shown(section, "나눠 가진 줄")).toBe("2개 선택");
    const halves = await section.locator("[data-half]").evaluateAll((nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().width)));
    expect(halves).toEqual([150, 150]);
    const shortHalves = await section.locator("[data-short-half]").evaluateAll((nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().width)));
    expect(shortHalves).toEqual([100, 100]);
    // 줄인 글을 보이는 필드는 그 글만큼만 차지한다.
    const width = (name) => box(section, name).evaluate((trigger) => trigger.getBoundingClientRect().width);
    const natural = await width("넉넉한 줄");
    expect(natural).toBeLessThan(160);
    for (const name of ["그리드", "줄", "표"]) {
      expect([name, await shown(section, name)]).toEqual([name, "2개 선택"]);
      expect(Math.abs(await width(name) - natural)).toBeLessThan(1);
    }
    // 더 줄 자리가 없어도 줄인 글은 잘리지 않는다.
    expect(await shown(section, "빠듯한 줄")).toBe("2개 선택");
    expect(await box(section, "빠듯한 줄").locator("span").first().evaluate((text) => text.scrollWidth <= text.clientWidth)).toBe(true);
    expect(await shown(section, "줄이지 않는 줄")).toBe(LONG);
  }));

  it("남는 폭을 나눠 갖는 줄에서 앞 칸의 긴 이름이 옆 칸의 자리를 가져가지 않는다", () => withSection("고른 글 줄이기", async (section) => {
    const rows = ["첫째", "둘째", "셋째"].map((name) => `함께 늘어나는 ${name}`);
    await expect.poll(() => Promise.all(rows.map((name) => shown(section, name)))).toEqual(rows.map(() => "2개 선택"));
    const widths = await Promise.all(rows.map((name) => box(section, name).evaluate((trigger) => trigger.getBoundingClientRect().width)));
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(1);
    for (const [place, rest] of [["줄", 0], ["표", 50]]) {
      // 둘 다 이름을 보이기에는 모자라고, 둘로 나누면 덜 긴 이름은 들어가는 폭. 표에는 글 한 칸이 더 있다.
      const [long, short] = [await getNeededWidth(section, `나란한 긴 ${place}`), await getNeededWidth(section, `나란한 덜 긴 ${place}`)];
      await setWidth(section.locator(`[data-pair=${place}]`), (short * 2 + long + short) / 2 + rest);
      await expect.poll(() => Promise.all([shown(section, `나란한 긴 ${place}`), shown(section, `나란한 덜 긴 ${place}`)])).toEqual(["2개 선택", "Apple, Banana, Cherry"]);
    }
  }));

  it("폭이 바뀌면 줄였다가 되돌린다", () => withSection("고른 글 줄이기", async (section) => {
    const resize = section.getByRole("button", { name: "폭 바꾸기" });
    for (const text of ["2개 선택", LONG, "2개 선택"]) {
      for (const name of ["정한 폭", "폭이 바뀌는 줄"]) await expect.poll(() => shown(section, name)).toBe(text);
      await resize.click();
    }
  }));

  // 이름이 겨우 들어가거나 겨우 안 들어가는 폭으로 바꾼다. 넉넉히 바꾸면 차례로 재도 결과가 같아 드러나지 않는다. 글의 폭은 브라우저마다 달라 재서 정한다.
  it.each([["줄", 2], ["표", 2], ["그리드", 3]])("%s에 나란한 같은 칸은 폭이 바뀌어도 함께 줄고 함께 돌아온다", (place, count) => withSection("나란히 줄이기", async (section) => {
    const names = Array.from({ length: count }, (_, index) => `${place} ${index + 1}`);
    const needed = await getNeededWidth(section, names[0]);
    const [narrow, wide] = [count * (needed - 15), count * (needed + 20)];
    for (const [width, text] of [[300, "3개 선택"], [wide, "Apple, Banana, Cherry"], [1000, "Apple, Banana, Cherry"], [narrow, "3개 선택"]]) {
      await setWidth(section.locator(`[data-row=${place}]`), width);
      await expect.poll(() => Promise.all(names.map((name) => shown(section, name)))).toEqual(names.map(() => text));
      const widths = await Promise.all(names.map((name) => box(section, name).evaluate((trigger) => trigger.getBoundingClientRect().width)));
      expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(1);
    }
  }));

  it("트리거의 글을 DOM에 한 번만 둔다", () => withSection("고른 글 줄이기", async (section) => {
    expect(await box(section, "짧은 가").textContent()).toBe("가");
    await expect.poll(() => box(section, "나눠 가진 줄").textContent()).toBe("2개 선택");
  }));
});
