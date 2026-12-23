import { afterAll, beforeAll, it } from "vitest";
import { startFixtureBrowser } from "./fixture-browser.mjs";
let f; beforeAll(async () => { f = await startFixtureBrowser(); }, 60000); afterAll(() => f?.close());
it.concurrent.each(Array.from({ length: 8 }, (_, i) => i))("진단 %i", async (n) => {
  const lines = [];
  const page = await f.browser.newPage(); page.setDefaultTimeout(4000);
  await page.goto(`${f.base}tests/fixtures/added-components.html?case=menu`); await page.getByLabel("기록").waitFor({ state: "attached" });
  await page.evaluate(() => {
    window.ev = []; const t0 = performance.now();
    const say = (text) => window.ev.push(`${Math.round(performance.now() - t0)} ${text}`);
    const nm = (e) => e === document ? "document" : e === window ? "window" : `${e?.tagName ?? e}:${(e?.textContent ?? "").slice(0, 8)}`;
    for (const type of ["keydown", "keyup", "contextmenu", "scroll", "focusin", "focusout", "pointerdown", "mouseup", "click", "resize", "blur"]) window.addEventListener(type, (e) => say(`${type} ${e.key ?? ""} ${nm(e.target)} ${type === "contextmenu" ? `${e.clientX},${e.clientY} b${e.button} def${e.defaultPrevented}` : ""}`), true);
    new MutationObserver((list) => { for (const m of list) { for (const a of m.addedNodes) if (a.querySelector?.('[role=menu]')) say("메뉴 +"); for (const a of m.removedNodes) if (a.querySelector?.('[role=menu]')) say("메뉴 -"); if (m.type === "attributes" && m.target.getAttribute("role") === "menu") say(`메뉴 ${m.attributeName}=${m.target.getAttribute(m.attributeName)}`); } }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["inert", "data-closing"] });
  });
  const t = page.getByRole("button", { name: "오른쪽 클릭 대상" }), m = page.getByRole("menu", { name: "행 동작" });
  for (let i = 0; i < 6; i++) {
    await page.evaluate(() => { window.ev.length = 0; });
    let ok = true;
    try { await t.click({ button: "right" }); await m.getByRole("menuitem", { name: "수정" }).click(); await t.focus(); await page.keyboard.press("Shift+F10"); await m.waitFor({ timeout: 2000 }); } catch { ok = false; }
    if (!ok || i === 0) lines.push(`[${n}/${i}] ${ok ? "성공" : "실패"} active=${await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 80))}\n   ` + (await page.evaluate(() => window.ev.join("\n   "))));
    else lines.push(`[${n}/${i}] 성공`);
    await page.keyboard.press("Escape"); await page.waitForTimeout(200);
  }
  await page.close(); process.stdout.write(`\nDIAG\n${lines.join("\n")}\n`);
}, 60000);
