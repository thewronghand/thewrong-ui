import { startFixtureBrowser } from "./fixture-browser.mjs";
import { PNG } from "pngjs";
const fixture = await startFixtureBrowser();
console.log("버전", fixture.browser.version());
const wave = async (page, target) => { const { x, y, width, height } = await target.boundingBox(); const { data } = PNG.sync.read(await page.screenshot({ clip: { x, y, width, height } })); let n = 0; for (let i = 0; i < data.length; i += 4) if (data[i] > 190 && data[i] - data[i + 1] > 50 && data[i] - data[i + 2] > 60) n++; return n; };
const open = async () => { const page = await fixture.browser.newPage({ viewport: { width: 1200, height: 1100 } }); await page.goto(`${fixture.base}tests/fixtures/dither.html`); await page.waitForSelector("[data-ready]"); await page.waitForTimeout(500); return page; };
for (const mode of ["그냥", "멈춤", "사건에서 멈춤", "느리게"]) {
  const page = await open();
  const target = page.getByRole("button", { name: "저장하기", exact: true });
  await target.evaluate((node, mode) => {
    window.log = [];
    const begin = performance.now();
    const note = (word) => { const style = getComputedStyle(node); window.log.push([Math.round(performance.now() - begin), word, style.getPropertyValue("--dither-ring"), style.getPropertyValue("--dither-grip"), style.getPropertyValue("--dither-lit"), style.backgroundSize.slice(0, 40), node.getAnimations().map((one) => [one.transitionProperty, one.playState, Math.round(one.currentTime)]).join("/")]); };
    let last = "";
    const watch = () => { const now = getComputedStyle(node).getPropertyValue("--dither-ring") + node.getAnimations().length; if (now !== last) { last = now; note("장면"); } requestAnimationFrame(watch); };
    watch();
    for (const type of ["transitionrun", "transitionstart", "transitionend", "transitioncancel"]) node.addEventListener(type, (event) => { if (event.propertyName !== "--dither-ring") return; note(type); if (type === "transitionrun") {
      const all = node.getAnimations();
      if (mode === "사건에서 멈춤") { for (const one of all) { one.pause(); one.currentTime = 100; } note("멈춘 뒤"); }
      if (mode === "느리게") { for (const one of all) one.playbackRate = 0.05; note("늦춘 뒤"); }
      if (mode === "멈춤") requestAnimationFrame(() => requestAnimationFrame(() => { for (const one of node.getAnimations()) one.pause(); note("멈춘 뒤"); }));
    } });
  }, mode);
  await target.hover({ position: { x: 60, y: 20 } });
  await page.mouse.down(); await page.waitForTimeout(300); await page.mouse.up();
  const counts = []; for (let index = 0; index < 5; index++) { counts.push(await wave(page, target)); await page.waitForTimeout(40); }
  console.log(`== ${mode} 물결 픽셀 ${counts}`);
  for (const line of (await page.evaluate(() => window.log)).slice(0, 45)) console.log(JSON.stringify(line));
  await page.close();
}
// 최소 재현
const page = await fixture.browser.newPage();
await page.setContent(`<style>
@property --a { syntax: "<number>"; inherits: false; initial-value: 0; }
@property --b { syntax: "<number>"; inherits: true; initial-value: 0; }
div { height: 10px; background: red; }
.t { --a: 0; --b: 0; } .on { --a: 1; --b: 1; }
#one { transition: --a 500ms linear; } #two { transition: --b 500ms linear; } #three { transition: --a 500ms linear, --b 500ms linear, color 100ms; }
#four { transition: --a 500ms linear; } #four.on { transition: --a 0s; }
#five { transition: --a 500ms linear; background-size: calc(10px * var(--a)) auto; background-image: linear-gradient(red, red); }
#six { transition: --a 500ms linear; background-position: calc(var(--px, 50%) - 4px) calc(10px * round(down, var(--a) * 17, 1)); background-image: linear-gradient(red, red); }
</style>${["one", "two", "three", "four", "five", "six"].map((id) => `<div id="${id}" class="t"></div>`).join("")}`);
console.log(JSON.stringify(await page.evaluate(async () => { const out = {}; for (const node of document.querySelectorAll("div")) { const seen = []; for (const on of [true, false]) { node.classList.toggle("on", on); const start = performance.now(); while (performance.now() - start < 300) { await new Promise(requestAnimationFrame); const style = getComputedStyle(node); seen.push([on ? 1 : 0, Number(style.getPropertyValue("--a")).toFixed(2), Number(style.getPropertyValue("--b")).toFixed(2)].join(":")); await new Promise((done) => setTimeout(done, 70)); } } out[node.id] = seen.join(" "); } return out; }), null, 1));
await fixture.close();
