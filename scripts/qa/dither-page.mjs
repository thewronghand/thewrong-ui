import { PNG } from "pngjs";
import { afterAll, beforeAll } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";

let fixture;
beforeAll(async () => {
  // 마스크가 걸린 동안과 걷힌 뒤의 글자를 다르게 그리는 기계가 있어, 전후를 견줄 때 글자가 바뀐 것으로 잡힌다.
  fixture = await startFixtureBrowser(engine === "chromium" ? { args: ["--disable-lcd-text"] } : undefined);
}, 60000);
afterAll(() => fixture?.close());

/** `tests/fixtures/dither.tsx`를 연다. */
export async function withPage(run, { query = "", ...options } = {}) {
  const page = await fixture.browser.newPage({ viewport: { width: 1200, height: 1100 }, ...options });
  try {
    page.setDefaultTimeout(8000);
    await page.goto(`${fixture.base}tests/fixtures/dither.html?${query}`);
    await page.waitForSelector("[data-ready]");
    await run(page);
  } finally { await page.close(); }
}
export const button = (page, name) => page.getByRole("button", { name, exact: true });
export const slot = (page, name) => page.locator(`[data-ui="${name}"]`);

/** 자리(clip)를 찍는다. Firefox와 WebKit의 사진에는 방금 바꾼 상태나 처음 쓰는 그림이 아직 없을 때가 있어 두 장면을 넘긴 뒤에 찍는다. */
export async function shootClip(page, clip) {
  if (engine !== "chromium") await page.evaluate(() => new Promise((resolve) => { requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 50))); }));
  return PNG.sync.read(await page.screenshot({ clip }));
}
/** 요소가 놓인 자리를 둘레 없이 찍는다. */
export async function shootFace(page, target) {
  const { x, y, width, height } = await target.boundingBox();
  return shootClip(page, { x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) });
}

/** 여는 버튼을 눌러야 나오는 면. Firefox와 WebKit은 마우스를 쓴 뒤 포커스 링을 그리지 않으므로 키보드로 연다. */
const OPENED = ["팝오버", "토스트", "액션 토스트"];
export async function withFace(face, mode, run, extend = "", { height = 5200, ...more } = {}) {
  await withPage(async (page) => {
    await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important }" });
    if (OPENED.includes(face)) { await button(page, "열기").focus(); await page.keyboard.press("Enter"); }
    if (face === "툴팁") await button(page, "열기").hover();
    if (face === "물음표 도움말") await slot(page, "info-tooltip").hover();
    await page.locator("[data-kit]").last().waitFor();
    // 열면서 안쪽으로 옮겨 간 포커스의 링은 재지 않는다.
    await page.evaluate(() => document.activeElement?.blur());
    await run(page, page.locator("[data-kit]").last());
  }, { query: new URLSearchParams({ face, mode, extend, ...more }), viewport: { width: 1000, height }, reducedMotion: "reduce" });
}
export const FACES = ["페이지", "외곽선 카드", "띄운 카드", "채운 카드", "고른 카드", "정보 알림", "오류 알림", "보낸 말풍선", "받은 말풍선", "모달", "드로어", "시트", "팝오버", "툴팁", "물음표 도움말", "토스트", "액션 토스트"];
export const COLORED = ["페이지", "정보 알림", "보낸 말풍선", "툴팁", "토스트", "액션 토스트"];
/** 색은 엔진이 달라도 거의 같으므로, Chromium이 아닌 곳에서는 바탕이 서로 다른 셋만 잰다. 화면을 찍는 데 오래 걸린다. */
export const forEngine = (cases) => (engine === "chromium" ? cases : cases.filter((one) => ["페이지", "보낸 말풍선", "토스트"].includes([one].flat()[0]) && ![one].flat()[1]));
