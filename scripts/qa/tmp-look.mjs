import { firefox } from "playwright";
const b = await firefox.launch();
const p = await b.newPage({ viewport: { width: 1000, height: 700 } });
const I = "linear-gradient(#b01e5c 0 0)", G = "linear-gradient(#f6f0f1 0 0)", Y = "linear-gradient(#0a0 0 0)", T = "linear-gradient(transparent 0 0)";
const URL_ = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10'%3E%3Crect width='10' height='5' fill='blue'/%3E%3C/svg%3E\")";
const mk = (imgs, clips, more = "") => `background-image:${imgs.join(",")};background-clip:${clips.join(",")};${more}`;
const t = "text", x = "border-box", tf = "-webkit-text-fill-color:transparent;";
const cases = {
  "1 single": mk([I], [t], tf), "2 G/I": mk([G, I], [t, x], tf), "3 I/G": mk([I, G], [t, x], tf), "4 G/I+bgcolor": mk([G, I], [t, x], tf + "background-color:#ff0"),
  "5 bottom text": mk([G, I, T], [t, x, t], tf), "6 url text/I": mk([URL_, I], [t, x], tf), "7 two text same": mk([G, Y], [t, t], tf), "8 pixelated": mk([G, I], [t, x], tf + "image-rendering:pixelated"),
  "9 only bgcolor": mk([G], [t], tf + "background-color:#ff0"), "10 color:transparent": mk([G, I], [t, x], "color:transparent"), "11 size100": mk([G, I], [t, x], tf + "background-size:100% 100%;background-repeat:no-repeat"),
  "12 noclip fill": mk([G, I], [t, x], "color:#0f0"), "13 partial": mk(["linear-gradient(90deg,#f6f0f1 50%,transparent 0)", I], [t, x], tf), "14 url/url": mk([URL_, URL_], [t, x], tf), "15 origin": mk([G, I], [t, x], tf + "background-origin:border-box"),
};
const row = (tag) => Object.entries(cases).map(([n, s]) => `<figure><${tag} style='all:unset;display:inline-flex;padding:8px 14px;font:900 22px sans-serif;border:2px solid #b01e5c;${s.replaceAll("'", "&#39;")}'><span>ABC</span></${tag}><figcaption>${n}</figcaption></figure>`).join("");
await p.setContent(`<style>body{display:flex;flex-wrap:wrap;gap:6px;font:11px sans-serif}figure{margin:6px;width:110px}h3{width:100%;margin:0}</style><h3>div</h3>${row("div")}<h3>button</h3>${row("button")}`);
await p.waitForTimeout(300);
console.log(`IMG x ${(await p.screenshot({ type: "jpeg", quality: 80 })).toString("base64")}`);
await b.close();
