import { any, cells, FAR, fillLayers, fillUp, HOLD, image, LAST_STEP, NEAR, passing, SPECK, ui } from "./motion";

/** 쓰는 칸과 그 밖에 채워지는 것. */

const FIELDS = any("input", "textarea", "select", "autocomplete", "number-input", "tag-input", "date-input", "time-input", "search-box-field", "chat-composer", "segmented-code-input-cell");
/** 창을 열면 포커스가 창으로 옮겨 가지만, 고르는 동안에는 쓰는 중으로 둔다. */
const PICKING = `${any("date-input", "time-input")}:has([aria-expanded="true"])`;
const WRITING = `:is(${any("input", "textarea", "select", "autocomplete", "number-input", "tag-input", "date-input", "time-input", "search-box-field", "chat-composer")}:is(:focus, :focus-within, [aria-expanded="true"], [data-invalid]), ${PICKING}, ${ui("segmented-code-input-cell")}:is([data-active], [data-invalid]))`;
const LINE = fillLayers("var(--dither-w)", "var(--dither-tone)", 1, "100%");
const HEAD_ROWS = 3;

const MARKER = ui("stepper-marker");
/** 가로 단계를 잇는 선에는 이름표가 없다. */
const RAIL = `${ui("stepper-step")}[data-orientation="horizontal"]:theme > span:last-child`;
const DONE = `${ui("stepper-step")}[data-orientation="horizontal"][data-status="completed"]:theme > span:last-child`;
const RAIL_FILL = fillLayers("var(--dither-w)", "var(--color-primary-indicator)", 1);
const DOT = ui("carousel-indicator");
const full = (fill: string) => `round(up, calc(${fill} * (100% + ${cells(5)})), ${cells(1)})`;

export const FIELD = `
${PICKING}:not([data-invalid]):theme { border-color: var(--color-primary-indicator); }
/* 초점이 오면 아래 줄이 왼쪽에서부터 칸으로 그어진다. 앞머리의 칸이 줄 위로 흩어졌다가 단색 줄만 남는다. */
${FIELDS}:theme {
  --dither-lead: 0; --dither-fill: 0; --dither-tone: var(--color-primary-indicator); --dither-w: ${full("var(--dither-fill)")}; --dither-line: ${LINE.image};
  background-origin: border-box; background-clip: border-box; background-repeat: no-repeat; background-position: ${LINE.position}, 0 100%;
  background-size: ${LINE.size}, round(up, calc(var(--dither-lead) * (100% + ${cells(26)})), ${cells(1)}) ${cells(HEAD_ROWS)};
  transition: none;
}
${WRITING}:theme { --dither-lead: 1; --dither-fill: 1; }
${FIELDS}[data-invalid]:theme { --dither-tone: var(--color-error); }
${ui("number-input")}:theme ${ui("input")} { background: none; }
${ui("file-input")}:theme { --dither-lit: 0; --dither-tint: linear-gradient(${FAR} 0 0); background-repeat: no-repeat; background-position: 0 100%; background-size: 100% round(down, calc(var(--dither-lit) * 100%), ${cells(1)}); transition: none; }
${ui("file-input")}:is(:hover, :focus-within):theme { --dither-lit: 0.5; }
${ui("file-input")}[data-dragging]:theme { --dither-lit: 1.1; background-color: var(--color-bg-surface); background-repeat: repeat, no-repeat; background-size: ${cells(48)} ${cells(16)}, 100% round(down, calc(var(--dither-lit) * 100%), ${cells(1)}); }

${ui("card")}[data-interactive]:theme { --dither-lit: 0; background-repeat: no-repeat; background-position: 0 100%; background-size: 100% round(down, calc(var(--dither-lit) * 40%), ${cells(1)}); transition: none; }
@media (hover: hover) { ${ui("card")}[data-interactive]:hover:theme { --dither-lit: 1; } }

/* 고른 카드의 테두리와 링은 같은 색이라, 링을 한 겹 띄워 긋는다. */
${ui("card")}[data-selected]:has(${ui("card-title")} :focus-visible):theme { outline: 2px solid var(--color-focus-primary); outline-offset: 4px; }

/* ── 단계 ── */
${MARKER}:theme { --dither-lead: 0; --dither-fill: 0; --dither-tone: var(--color-primary); position: relative; isolation: isolate; background-color: var(--color-bg-surface); background-size: 0 0; transition: none; }
${MARKER}:theme::before, ${MARKER}:theme::after { content: ""; position: absolute; inset: -1px; z-index: -1; ${SPECK} background-image: inherit; background-color: ${NEAR}; mask: ${fillUp("var(--dither-lead)")}; }
${MARKER}:theme::after { background: var(--dither-tone); mask: ${fillUp("var(--dither-fill)")}; }
${MARKER}:is([data-status="current"], [data-status="completed"]):theme { --dither-lead: 1; --dither-fill: 1; }
${MARKER}[data-status="completed"]:theme { --dither-tone: var(--color-primary-subtle); }
${RAIL} {
  --dither-lead: 0; --dither-fill: 0; --dither-w: ${full("var(--dither-fill)")}; top: 12px; height: ${cells(1)}; transition: none;
  background: ${RAIL_FILL.image.replace(/\), (?=repeating|linear)/g, "),\n    ")}, linear-gradient(${NEAR} 0 0); background-color: var(--color-bg-muted); background-repeat: no-repeat;
  background-position: ${RAIL_FILL.position}, 0 0; background-size: ${RAIL_FILL.size}, round(up, calc(var(--dither-lead) * 100%), ${cells(1)}) 100%;
}
${DONE} { --dither-lead: 1; --dither-fill: 1; }

/* ── 캐러셀의 점: 가운데 네 칸에서 양옆으로 켜지고, 줄어들 때는 바깥 칸부터 꺼진다. 폭이 그대로라 배치가 움직이지 않는다. ── */
${DOT}:theme { --dither-fill: 0; position: relative; width: ${cells(6)}; height: ${cells(2)}; background: none; transition: none; }
${DOT}[data-current]:theme { --dither-fill: 1; }
${DOT}:theme::before, ${DOT}:theme::after { content: ""; position: absolute; inset: 0; }
${DOT}:theme::before { inset-inline: ${cells(2)}; background: var(--color-border-default); }
:hover > ${DOT}:theme::before { background: var(--color-icon-secondary); }
${DOT}:theme::after { background: var(--color-primary-indicator); mask: ${image("pill")} 0 calc(${cells(-2)} * round(var(--dither-fill) * ${LAST_STEP}, 1)) / 100% auto no-repeat; image-rendering: pixelated; }

/* 각진 아바타는 겹치면 글자가 가려져 붙여 놓는다. */
${ui("avatar-group")}:theme > * + * { margin-left: 2px; }
${ui("typing-dots")}:theme > span { border-radius: 0; }

/* ── 얼룩 ── */
${ui("chart-bar")}:theme::after { content: ""; position: absolute; inset: 0; background: ${image("chart")} 0 100% / 100% round(down, 60%, ${cells(1)}) no-repeat; }
${ui("chat-bubble")}[data-side="sent"]:theme { background-repeat: no-repeat; background-position: 0 100%; background-size: 100% calc(100% + ${cells(6)}); }`;

export const FIELD_MOTION = `
${FIELDS}:theme { transition: --dither-lead 380ms linear, --dither-fill 240ms linear, border-color 160ms; }
${WRITING}:theme { transition: --dither-lead 460ms linear, --dither-fill 520ms cubic-bezier(0.3, 0.2, 0.3, 1), border-color 160ms; }
${ui("file-input")}:theme { transition: --dither-lit 320ms linear; }
${ui("card")}[data-interactive]:theme { transition: --dither-lit 300ms linear; }
${MARKER}:theme { transition: --dither-lead 200ms linear, --dither-fill 460ms linear, color 160ms; }
${RAIL} { transition: --dither-lead 280ms linear, --dither-fill 560ms linear; }
${DOT}:theme { transition: --dither-fill 360ms linear; }
/* 자리 표시: 얌전한 칸 무리가 왼쪽에서 오른쪽으로 지나간다. */
${ui("skeleton")}:theme { --dither-lead: 0; --dither-fill: 0; ${HOLD} overflow: clip; opacity: 1; animation: dither-pass 2.2s linear infinite; }
${ui("skeleton")}:theme::after { content: ""; position: absolute; inset: 0; background: var(--color-primary); opacity: 0.16; ${passing} }
${ui("typing-dots")}:theme > span { animation-timing-function: steps(3); }`;
