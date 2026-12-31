const { startFixtureBrowser } = await import("./fixture-browser.mjs");
const f = await startFixtureBrowser();
const p = await f.browser.newPage({ viewport: { width: 1100, height: 950 } });
const put = async (name) => console.log(`IMG ${process.env.QA_BROWSER}-${name} ${(await p.screenshot({ type: "jpeg", quality: 70 })).toString("base64")}`);
for (const [name, query] of [["app", "?dark"], ["kinds", "?kinds"]]) { await p.goto(f.base + "tests/fixtures/akira.html" + query); await p.waitForSelector("[data-ready]"); await p.waitForTimeout(600); await put(name); }
await p.goto(f.base + "tests/fixtures/akira.html"); await p.waitForSelector("[data-ready]");
await p.locator('[data-case="big"] button').click(); await put("press");
await p.locator('[data-case="modal"] button').click(); await p.waitForTimeout(120); await put("modal"); await p.waitForTimeout(900); await put("modal2");
await f.close(); process.exit(0);
