import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { startFixtureBrowser } from "./fixture-browser.mjs";

let fixture;

beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 30000);

afterAll(() => fixture?.close());

const NARROW = 700;
const WIDE = 1000;

/** React 18은 화면이 맞아도 `renderToString`에서 이 경고를 낸다. React 19에는 없다. */
const SERVER_EFFECT = "useLayoutEffect does nothing on the server";

/** 장면 하나를 새 페이지에서 연다. React의 경고는 오류로 본다. `before`는 페이지의 코드보다 먼저 돈다. */
async function withScene(scene, { width = WIDE, before, ...options }, run) {
  const page = await fixture.browser.newPage({ viewport: { width, height: 800 } });
  const errors = [];
  page.on("console", (message) => message.type() === "error" && !message.text().includes(SERVER_EFFECT) && errors.push(message.text()));
  page.on("pageerror", (error) => errors.push(error.message));
  try {
    if (before) await page.addInitScript(before);
    const query = new URLSearchParams({ scene, ...options });
    await page.goto(`${fixture.base}tests/fixtures/table-columns.html?${query}`);
    await page.locator("#root > *").first().waitFor();
    await run(page);
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}

/** 보이는 제목 칸의 글자와 폭. */
const readHeaders = (page) =>
  page.locator("thead th").evaluateAll((cells) =>
    Object.fromEntries(cells.filter((cell) => cell.offsetWidth > 0 && cell.textContent).map((cell) => [cell.textContent, Math.round(cell.getBoundingClientRect().width)])),
  );
/** 합쳐진 보더의 절반이 바깥으로 나가 표가 1px쯤 넓게 재지기도 한다. */
const expectTableWidth = async (page, expected) => {
  const width = () => page.locator("table").evaluate((table) => table.getBoundingClientRect().width);
  await expect.poll(async () => Math.abs((await width()) - expected)).toBeLessThanOrEqual(1);
};

describe("좁은 화면에서 hideOnMobile 컬럼을 숨긴다", () => {
  it.each(["Table", "AccordionTable", "MergedTable"])("%s: 뒤 컬럼이 제 폭을 지키고, 넓히면 돌아온다", (scene) =>
    withScene(scene, { width: NARROW }, async (page) => {
      await expect.poll(() => readHeaders(page)).toEqual({ 번호: 200, 팀: 240, 가격: 180 });
      // AccordionTable은 남는 폭을 끝의 빈 컬럼이 받는다.
      if (scene !== "AccordionTable") await expectTableWidth(page, 620);
      await page.setViewportSize({ width: WIDE, height: 800 });
      await expect.poll(() => readHeaders(page)).toEqual({ 번호: 200, 이름: 300, 팀: 240, 가격: 180 });
      await page.setViewportSize({ width: 768, height: 800 });
      expect(Object.keys(await readHeaders(page))).toContain("이름");
    }));

  it("MiniTable: 칸과 컬럼의 수가 같다", () =>
    withScene("MiniTable", { width: NARROW }, async (page) => {
      await expect.poll(() => readHeaders(page).then(Object.keys)).toEqual(["번호", "팀", "가격"]);
      expect(await page.locator("col").evaluateAll((cols) => cols.map((col) => col.dataset.colKey))).toEqual(["id", "team", "price"]);
    }));

  it("펼친 행이 보이는 컬럼 수만큼만 걸친다", () =>
    withScene("AccordionTable", { width: NARROW }, async (page) => {
      const spans = () => page.evaluate(() => [document.querySelectorAll("col").length, document.querySelector("[data-expanded-row] td").colSpan]);
      await expect.poll(spans).toEqual([5, 5]);
    }));

  it("그룹의 제목이 남은 컬럼에만 걸치고, 숨긴 그룹은 컬럼까지 숨는다", () =>
    withScene("그룹", { width: NARROW }, async (page) => {
      await expect.poll(() => readHeaders(page)).toEqual({ 번호: 200, 사람: 240, 팀: 240 });
      await expectTableWidth(page, 440);
    }));

  it("선택 컬럼이 같은 컬럼 뒤에 남는다", () =>
    withScene("선택 자리", { width: NARROW }, async (page) => {
      await expect.poll(() => page.locator("thead th").allTextContents()).toEqual(["번호", "선택", "팀", "가격"]);
    }));

  it("서버가 그린 화면을 이어받을 때 어긋나지 않는다", () =>
    withScene("Table", { width: NARROW, server: "" }, async (page) => {
      await expect.poll(() => readHeaders(page)).toEqual({ 번호: 200, 팀: 240, 가격: 180 });
    }));
});

it.each(["Table", "AccordionTable", "MiniTable", "MergedTable"])("%s: matchMedia가 없는 테스트 환경에서도 모든 컬럼을 그린다", (scene) =>
  withScene(scene, { width: NARROW, before: () => { delete window.matchMedia; delete Window.prototype.matchMedia; } }, async (page) => {
    expect(await page.evaluate(() => typeof window.matchMedia)).toBe("undefined");
    // 칸의 CSS는 그대로라 이름은 보이지 않지만 문서에는 있다.
    expect(await page.locator("col[data-col-key=name], thead th:has-text('이름')").count()).toBeGreaterThan(0);
  }));

describe("폭을 적지 않은 컬럼", () => {
  const colSum = (page) => page.locator("col").evaluateAll((cols) => cols.reduce((sum, col) => sum + parseFloat(col.style.width), 0));
  const checkDrag = async (page) => {
    const before = await colSum(page);
    await expectTableWidth(page, before);
    // 첫 화면부터 제목을 잰 폭이다. 어림값(150px)이 아니다.
    expect(await page.locator("col[data-col-key=team]").evaluate((col) => col.style.width)).not.toBe("150px");
    const handle = page.getByRole("columnheader", { name: "번호" }).getByTitle("드래그하여 너비 조절");
    const box = await handle.boundingBox();
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 10, y, { steps: 3 });
    await page.mouse.up();
    await expectTableWidth(page, before + 10);
    expect(await colSum(page)).toBe(before + 10);
  };

  it("표의 너비가 컬럼 폭의 합이고, 끈 만큼만 넓어진다", () => withScene("폭 없음", {}, checkDrag));

  it("불러오기가 끝난 뒤에 처음 그려도 같다", () =>
    withScene("폭 없음", { loading: "" }, async (page) => {
      await page.evaluate(() => window.finishLoading());
      await page.locator("table").waitFor();
      await checkDrag(page);
    }));
});

describe("AccordionTable의 펼친 내용", () => {
  const expectDetailWidth = async (page) => {
    const detail = page.getByText("가의 상세");
    const read = () => detail.evaluate((element) => ({ detail: element.closest(".sticky").getBoundingClientRect().width, area: element.closest("table").parentElement.clientWidth }));
    await expect.poll(async () => { const width = await read(); return width.detail - width.area; }).toBe(0);
    // 표가 스크롤 영역보다 넓어야 이 검사에 뜻이 있다.
    expect(await page.locator("table").evaluate((table) => table.offsetWidth - table.parentElement.clientWidth)).toBeGreaterThan(50);
  };

  it.each([["처음부터 그린 표", false], ["불러오기가 끝난 표", true]])("%s에서 스크롤 영역의 폭을 따른다", (_, isLoading) =>
    withScene("AccordionTable", isLoading ? { loading: "" } : {}, async (page) => {
      if (isLoading) {
        expect(await page.locator("table").count()).toBe(0);
        await page.evaluate(() => window.finishLoading());
      }
      await expectDetailWidth(page);
      await page.locator("#root > *").first().evaluate((element) => { element.style.width = "300px"; });
      await expectDetailWidth(page);
    }));
});

describe("fillEmptyRows", () => {
  it.each(["Table", "AccordionTable", "MiniTable"])("데이터를 준 채 불러오기가 끝나도 %s의 빈 행을 채운다", (table) =>
    withScene(`빈 행 ${table}`, { loading: "" }, async (page) => {
      await page.evaluate(() => window.finishLoading());
      await expect.poll(() => page.locator("tr[data-empty-row]").count()).toBeGreaterThan(3);
    }));
});

describe("AccordionTable의 isFetching", () => {
  // 헤더 옮기기를 알리는 요소도 role="status"라 aria-live로 가른다.
  const COVER = "[role=status][aria-live=polite]";

  it("행을 덮고 아래의 페이지 이동은 가리지 않는다", () =>
    withScene("다시 불러옴", { fetching: "" }, async (page) => {
      const cover = page.locator(COVER);
      await expect.poll(() => cover.evaluate((element) => getComputedStyle(element).opacity)).toBe("1");
      const box = await cover.boundingBox();
      const table = await page.locator("table").boundingBox();
      const pages = await page.getByRole("navigation").first().boundingBox();
      expect(box.y).toBeLessThanOrEqual(table.y);
      expect(box.y + box.height).toBeGreaterThanOrEqual(table.y + table.height);
      expect(box.y + box.height).toBeLessThanOrEqual(pages.y);
    }));

  it("주지 않으면 알리지 않는다", () => withScene("다시 불러옴", {}, async (page) => expect(await page.locator(COVER).count()).toBe(0)));
});

describe("size", () => {
  const read = (page) =>
    page.evaluate(() => {
      const look = (cell) => {
        const { fontSize, paddingTop, paddingLeft } = getComputedStyle(cell);
        return [fontSize, paddingTop, paddingLeft].map(parseFloat);
      };
      return { head: look(document.querySelector("thead th")), cell: look([...document.querySelectorAll("tbody td")].find((cell) => cell.textContent === "가")) };
    });

  it.each(["Table", "AccordionTable", "MiniTable", "MergedTable"])("%s: 글자와 여백이 단계마다 다르고, 적지 않으면 medium이다", async (scene) => {
    const looks = {};
    for (const size of ["small", "medium", "large", undefined]) await withScene(scene, size ? { size } : {}, async (page) => { looks[size] = await read(page); });
    expect(looks).toEqual({
      small: { head: [12, 4, 24], cell: [12, 1, 8] },
      medium: { head: [14, 6, 24], cell: [12, 2, 12] },
      large: { head: [14, 10, 24], cell: [14, 6, 16] },
      undefined: { head: [14, 6, 24], cell: [12, 2, 12] },
    });
  });

  it.each(["small", "medium", "large"])("AccordionTable의 체크박스가 %s에서 칸을 넘지 않고, 화살표도 같은 자리에 있다", (size) =>
    withScene("선택과 펼침", { size }, async (page) => {
      const cells = await page.locator("tbody tr:first-child td:nth-child(-n+2)").evaluateAll((all) =>
        all.map((cell) => ({ overflow: cell.scrollWidth - cell.clientWidth, left: Math.round(cell.firstElementChild.getBoundingClientRect().left - cell.getBoundingClientRect().left) })),
      );
      expect(cells[0]).toEqual({ overflow: 0, left: 14 });
      expect(cells[1].left).toBe(12);
    }));
});
