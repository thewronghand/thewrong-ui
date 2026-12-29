import { startFixtureBrowser } from "./fixture-browser.mjs";
const fixture = await startFixtureBrowser();
console.log("버전", fixture.browser.version());
const open = async (css = "", query = "") => { const page = await fixture.browser.newPage({ viewport: { width: 1200, height: 1100 } }); await page.goto(`${fixture.base}tests/fixtures/dither.html?${query}`); await page.waitForSelector("[data-ready]"); if (css) await page.addStyleTag({ content: css }); await page.waitForTimeout(400); return page; };
/** 장면마다 등록한 값과 도는 전환을 적는다. */
const spy = (target, names) => target.evaluate((node, names) => {
  window.log = [];
  const begin = performance.now();
  const tick = () => {
    const style = getComputedStyle(node);
    const running = node.getAnimations().filter((one) => names.includes(one.transitionProperty)).map((one) => `${one.transitionProperty.slice(9)}@${Math.round(one.currentTime)}`);
    if (running.length) window.log.push(`${Math.round(performance.now() - begin)}[${names.map((name) => Number(style.getPropertyValue(name)).toFixed(2))}](${running})${[":active", ":hover", ":focus", ":focus-visible"].filter((one) => node.matches(one)).join("")}`);
    requestAnimationFrame(tick);
  };
  tick();
  new MutationObserver((all) => { for (const one of all) window.log.push(`바뀜 ${one.type} ${one.attributeName}`); }).observe(node, { attributes: true, childList: true });
}, names);
const report = async (page, name) => { console.log(`== ${name}\n${(await page.evaluate(() => window.log)).join(" ")}`); await page.close(); };
const BUTTON = ["--dither-ring", "--dither-grip", "--dither-lit"];
const press = async (page, target) => { await target.hover(); await page.waitForTimeout(400); await page.mouse.down(); await page.waitForTimeout(400); await page.mouse.up(); await page.waitForTimeout(700); };
const button = (page) => page.getByRole("button", { name: "저장하기", exact: true });
const CASES = {
  "그대로": "",
  "색 전환 없이": '[data-ui="button"] { transition-property: --dither-lit, --dither-ring, --dither-grip !important }',
  "그림 없이": '[data-ui="button"] { background: none !important }',
  "자리와 크기 없이": '[data-ui="button"] { background-position: 0 0 !important; background-size: auto !important }',
  "자리만 없이": '[data-ui="button"] { background-position: 0 0 !important }',
  "크기만 없이": '[data-ui="button"] { background-size: auto !important }',
};
for (const [name, css] of Object.entries(CASES)) { const page = await open(css); const target = button(page); await spy(target, BUTTON); await press(page, target); await report(page, name); }
{ const page = await open(); const target = button(page); await spy(target, BUTTON); await target.evaluate((node) => { node.style.setProperty("--dither-ring", "0"); node.style.transition = "none"; node.getBoundingClientRect(); getComputedStyle(node).color; node.style.transition = ""; node.style.removeProperty("--dither-ring"); }); await page.waitForTimeout(700); await report(page, "스크립트로 시작"); }
for (const [name, ui, names] of [["체크박스", "checkbox", ["--dither-lead", "--dither-fill"]], ["스위치", "switch", ["--dither-lead", "--dither-fill"]]]) {
  const page = await open(); const face = page.getByRole("checkbox", { name, exact: true }).locator(`xpath=following-sibling::*[@data-ui="${ui}"]`);
  await spy(face, names); await face.click({ force: true }); await page.waitForTimeout(900); await report(page, name);
}
{ const page = await open(); const field = page.locator('[data-ui="input"]').first(); await spy(field, ["--dither-fill", "--dither-lead"]); await page.getByRole("textbox", { name: "이름" }).focus(); await page.waitForTimeout(900); await report(page, "입력칸"); }
{ const page = await open(); const target = page.locator('[data-ui="progress"]').first(); await spy(target, ["--dither-lead", "--dither-fill"]); await target.evaluate((node) => node.style.setProperty("--progress-value", "0.9")); await page.waitForTimeout(1200); await report(page, "진행률"); }
await fixture.close();
