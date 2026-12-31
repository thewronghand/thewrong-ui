import { holes, pick, t, ui } from "./grain";

/** 기다리는 것. 쉬지 않고 도는 것은 움직이는 그림(`loops.ts`)이나 불투명도만 쓴다. */

const SPINNER = ui("spinner");
const COVER = '[data-ui="loading-overlay"]';
/** 덮개가 덮는 것. LoadingOverlay에서는 상자가 없는 `.contents`의 자식이고, 대화상자에서는 본문이다. */
const covering = (state = "") => `:has(+ [role="status"] > ${COVER}${state})`;
/**
 * 덮인 내용에 거는 것. `.contents:has(…) > *`로 적으면 Chromium이 요소를 하나 넣을 때마다 화면 전체를 다시 계산하므로, 부모에 변수로 적고 자식이 그 변수만 읽는다.
 */
const cover = (state: string, rules: Record<string, string>) => `.contents${covering(state)}:theme { ${Object.entries(rules).map(([name, value]) => `--resol-cover-${name}: ${value};`).join(" ")} }
[data-ui$="-body"]${covering(state)}:theme { ${Object.entries(rules).map(([name, value]) => `${name}: ${value};`).join(" ")} }`;
const COVERED = ["filter", "mask", "animation"];
export const COVER_PROPERTIES = COVERED.map((name) => `@property --resol-cover-${name} { syntax: "*"; inherits: false; }`).join("\n");
const valueOf = (rule: string) => rule.replace(/^[a-z]+: |;$/g, "");
const DOT = ".ui-typing-dot";
const one = (cell: number) => `${pick(cell)} ${holes(cell)}`;

export const WAIT = `
${SPINNER}:theme { --resol-ball: 28px; flex-shrink: 0; width: var(--resol-ball); max-width: var(--resol-ball); height: var(--resol-ball); background: var(--resol-spin) center / contain no-repeat; animation: none; }
${SPINNER}[data-size="small"]:theme { --resol-ball: 18px; }
${SPINNER}[data-size="large"]:theme { --resol-ball: 44px; }
${SPINNER}:theme > * { display: none; }

/* 막을 깔지 않고 뒤의 내용을 점으로 뭉갠다. 움직임을 줄이면 뭉갠 채 멈춰 있다. */
${COVER}:theme { background: none; backdrop-filter: none; }
${ui("loading-overlay-indicator")}:theme { padding: 14px 20px; background: var(--color-bg-surface); }
${cover("", { filter: valueOf(pick(11)), mask: valueOf(holes(11)), animation: `resol-wait ${t(1500)} step-end infinite alternate` })}
${cover("[data-closing]", { filter: "none", mask: "none", animation: `resol-turn ${t(260)} step-end` })}
/* 앱의 요소에 거는 것이라 가장 낮은 레이어에 둔다. */
@layer theme { :theme:where(.contents > *) { ${COVERED.map((name) => `--resol-cover-${name}: inherit; ${name}: var(--resol-cover-${name}, none);`).join(" ")} } }

${ui("skeleton")}:theme { opacity: 1; background: var(--resol-bone); animation: none; }

/* 한 알이 네 알로 갈라졌다가 다시 뭉친다. 불투명도만 바꿔 화면을 다시 계산하지 않는다. */
${DOT}:theme { position: relative; width: .62em; height: .62em; border-radius: 0; background: none; opacity: 1; animation: none; }
${DOT}:theme::before, ${DOT}:theme::after { content: ""; position: absolute; inset: 0; background: radial-gradient(circle closest-side, currentColor 88%, #0000) 0 0 / 100% 100%; animation: resol-one ${t(1200)} linear infinite; }
${DOT}:theme::after { opacity: 0; background-size: 50% 50%; animation-name: resol-four; }
${[1, 2, 3].map((index) => `${DOT}:nth-child(${index}):theme::before, ${DOT}:nth-child(${index}):theme::after { animation-delay: ${t((index - 4) * 200)}; }`).join("\n")}`;

export const WAIT_KEYFRAMES = `
@keyframes resol-wait { ${[9, 11, 14, 17].map((cell, index) => `${index * 25}% { ${one(cell)} }`).join(" ")} to { ${one(17)} } }
@keyframes resol-one { 0%, 100% { opacity: 1; } 28%, 72% { opacity: 0; } }
@keyframes resol-four { 0%, 18%, 82%, 100% { opacity: 0; } 40%, 60% { opacity: 1; } }`;
