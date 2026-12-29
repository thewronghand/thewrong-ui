import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startFixtureBrowser } from "./fixture-browser.mjs";
import { PNG } from "pngjs";
const fixture = await startFixtureBrowser();
console.log("버전", fixture.browser.version());
const size = { width: 1200, height: 1100 };
const open = async (options = {}) => { const page = await fixture.browser.newPage({ viewport: size, ...options }); await page.goto(`${fixture.base}tests/fixtures/dither.html`); await page.waitForSelector("[data-ready]"); await page.waitForTimeout(400); return page; };
const orange = ({ data, width }, box) => { let count = 0; for (let y = Math.round(box.y); y < box.y + box.height; y++) for (let x = Math.round(box.x); x < box.x + box.width; x++) { const at = (y * width + x) * 4; if (data[at] > 170 && data[at] - data[at + 2] > 60 && data[at + 1] > 80) count += 1; } return count; };
const button = (page) => page.getByRole("button", { name: "저장하기", exact: true });
const read = (page) => button(page).evaluate((node) => { const style = getComputedStyle(node); return `${Number(style.getPropertyValue("--dither-ring")).toFixed(2)}/${node.getAnimations().map((one) => `${one.transitionProperty?.slice(-4)}@${Math.round(one.currentTime)}`)}`; });
const press = async (page) => { const target = button(page); await target.hover({ position: { x: 60, y: 20 } }); await page.waitForTimeout(300); await page.mouse.down(); await page.waitForTimeout(300); await page.mouse.up(); };
// 사람이 보는 그대로: 사진을 찍지 않고 녹화한다.
const MIDDLE = {
  "녹화만": null,
  "녹화, 값 읽기": (page) => button(page).evaluate((node) => { const tick = () => { getComputedStyle(node).getPropertyValue("--dither-ring"); requestAnimationFrame(tick); }; tick(); }),
  "녹화, html 클래스 바꿈": (page) => page.evaluate(() => document.documentElement.classList.toggle("x")),
  "녹화, 버튼 속성 바꿈": (page) => button(page).evaluate((node) => { node.dataset.x = "1"; }),
  "녹화, 스타일 더함": (page) => page.addStyleTag({ content: ".zzz { color: red }" }),
  "녹화, 입력칸 스타일": (page) => page.evaluate(() => { for (const one of document.querySelectorAll("input")) one.style.setProperty("caret-color", "transparent", "important"); }),
  "녹화, 사진 한 장": (page) => page.screenshot({ caret: "initial" }),
};
for (const [name, middle] of Object.entries(MIDDLE)) {
  const dir = mkdtempSync(join(tmpdir(), "wk-"));
  const context = await fixture.browser.newContext({ viewport: size, recordVideo: { dir, size } });
  const page = await context.newPage(); await page.goto(`${fixture.base}tests/fixtures/dither.html`); await page.waitForSelector("[data-ready]"); await page.waitForTimeout(400);
  const box = await button(page).boundingBox();
  await press(page); await page.waitForTimeout(60);
  const seen = [await read(page)];
  if (middle) await middle(page);
  seen.push(await read(page)); await page.waitForTimeout(80); seen.push(await read(page));
  await page.waitForTimeout(700); const video = page.video(); await context.close(); const file = await video.path(); if (!existsSync(file)) { console.log(`== ${name} 값 ${seen.join(" ")} 녹화 없음`); continue; }
  execFileSync("ffmpeg", ["-loglevel", "error", "-i", file, join(dir, "%04d.png")]);
  const counts = readdirSync(dir).filter((one) => one.endsWith(".png")).sort().map((one) => orange(PNG.sync.read(readFileSync(join(dir, one))), box));
  console.log(`== ${name} 값 ${seen.join(" ")} 장면마다 주황 ${counts.slice(-45)}`);
}
// 사진: 누를 때마다 한 장만
for (const caret of ["hide", "initial"]) for (const wait of [0, 60, 150, 300]) {
  const page = await open(); const box = await button(page).boundingBox(); await press(page); await page.waitForTimeout(wait);
  const before = await read(page); const first = orange(PNG.sync.read(await page.screenshot({ caret })), box); const after = await read(page); const second = orange(PNG.sync.read(await page.screenshot({ caret })), box);
  console.log(`사진 ${caret} ${wait}ms 앞 ${before} 뒤 ${after} 첫 장 ${first} 둘째 ${second}`); await page.close();
}
await fixture.close();
