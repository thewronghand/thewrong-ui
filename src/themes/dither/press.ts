import { any, cells, FAR, image, NEAR, passing, SPECK, ui } from "./motion";

/** 누르는 것, 도는 고리, 진행률. */

/** 물결과 뭉치 그림의 폭, 높이(칸)와 장수. */
const WAVE = [34, 28, 18] as const;
const BLOB = [88, 36, 9] as const;
/** 글자처럼 놓이는 링크 모양에는 면이 없다. */
const BUTTON = `${any("button", "icon-button")}:not([data-appearance="link"]):theme`;
const FILLED = `${any("button", "icon-button")}:is([data-variant="primary"], [data-variant="danger"])[data-appearance="filled"]:theme`;
const OFF = ':not(:disabled, [aria-disabled="true"], [data-pending], [data-loading])';
const kind = (variant: string, appearance: string) => `${any("button", "icon-button")}[data-variant="${variant}"]${appearance}${OFF}`;
const OPEN = ':is([data-appearance="outlined"], [data-appearance="transparent"])';
const [ACCENTED, WARNED] = [kind("secondary", '[data-appearance="filled"]'), kind("danger", OPEN)];
const INKED = `:is(${kind("secondary", OPEN)}, ${kind("tertiary", ':not([data-appearance="link"])')})`;

/** 세로로 이은 장면에서 한 장을 고른 자리. 누른 자리를 모르면 가운데에 둔다. */
const frame = ([wide, tall, count]: readonly [number, number, number], value: string) =>
  `calc(var(--dither-press-x, 50% + ${cells(wide / 2)}) - ${cells(wide / 2)}) calc(var(--dither-press-y, 50% + ${cells((count * tall) / 2)}) - ${cells(tall / 2)} - ${cells(tall)} * round(down, ${value} * ${count - 1}, 1))`;
/** 비어 있는 장에서는 그림을 접는다. 높은 버튼에서 위아래 장이 비치지 않는다. */
const sheet = ([wide]: readonly number[], isShown: string) => `calc(${cells(wide)} * round(up, ${isShown}, 1)) auto`;

export const PRESS = `
${BUTTON} {
  --track-pointer: 1; --dither-lit: 0; --dither-grip: 0; --dither-ring: 1; --dither-rise: 80%;
  --dither-press-x: round(var(--press-x), ${cells(1)}); --dither-press-y: round(var(--press-y), ${cells(1)});
  image-rendering: pixelated; background-repeat: no-repeat; background-origin: border-box;
  background-position: ${frame(WAVE, "var(--dither-ring)")}, ${frame(BLOB, "var(--dither-grip)")}, 0 100%, 0 100%;
  background-size: ${sheet(WAVE, "(1 - var(--dither-ring))")}, ${sheet(BLOB, "var(--dither-grip)")}, 100% round(down, calc(var(--dither-lit) * var(--dither-rise)), ${cells(1)}), 100% calc(100% + ${cells(6)});
  transition: none;
}
/* 키보드로 고른 버튼도 마우스로 누르면 :focus-visible이 남는다. 포인터가 위에 있으면 누른 자리를 쓴다. */
${BUTTON.replace(":theme", ":focus-visible:not(:hover):theme")} { --dither-press-x: initial; --dither-press-y: initial; }
${BUTTON} > * { image-rendering: auto; }
/* 얼룩은 흩어지는 경계만큼 크게 그려 위쪽 끝까지 고르다. 올리면 색은 그대로 두고 얼룩만 진해진다. */
${FILLED} { --dither-rise: calc(100% + ${cells(6)}); }
${ui("button")}[data-variant="primary"][data-appearance="filled"]${OFF}:is(:hover, :active):theme { background-color: var(--color-primary); }
${ui("button")}[data-variant="danger"][data-appearance="filled"]${OFF}:is(:hover, :active):theme { background-color: var(--color-error); }
@media (hover: hover) { ${BUTTON.replace(":theme", `${OFF}:hover:theme`)} { --dither-lit: 1; } }
${BUTTON.replace(":theme", `${OFF}:active:theme`)} { --dither-lit: 1; --dither-grip: 1; }
/* 얼룩과 뭉친 칸 위에서도 읽히게 올리면 글자를 진하게, 누르면 더 진하게 한다. */
${INKED}:is(:hover, :active):theme { color: var(--color-fg-default); }
${ACCENTED}:hover:theme { color: color-mix(in oklab, var(--color-primary-fg) 60%, var(--color-fg-default)); }
${ACCENTED}:active:theme { color: var(--color-fg-default); }
${WARNED}:hover:theme { color: color-mix(in oklab, var(--color-fg-danger) 70%, var(--color-fg-default)); }
${WARNED}:active:theme { color: color-mix(in oklab, var(--color-fg-danger) 15%, var(--color-fg-default)); }
${kind("primary", '[data-appearance="filled"]')}:active:theme { color: oklch(from var(--color-fg-on-primary) round(l, 1) 0 0); }
/* 이어받아 강조색을 밝게 바꾸면 밝은 화면의 짙은 얼룩이 어두운 글자를 묻으므로, 얼룩 위에 흰 막을 깐다. 글자가 밝은 색이면 막은 투명하다. */
${kind("primary", '[data-appearance="filled"]')}:is(:hover, :active):theme { --tw-inset-shadow: inset 0 0 0 99px light-dark(oklch(from var(--color-fg-on-primary) 1 0 0 / calc((1 - round(l, 1)) * 0.45)), #0000); }
${kind("primary", '[data-appearance="filled"]')}:is(:hover, :active):not(:focus-visible):theme { box-shadow: var(--tw-inset-shadow); }
/* 안쪽에 긋는 링이 테두리나 면과 같은 색이 되지 않게 한다. */
${any("button", "icon-button")}[data-variant="tertiary"]:focus-visible:theme { --tw-ring-color: var(--color-focus-primary); }
${any("button", "icon-button")}[data-variant="danger"][data-appearance="filled"]:focus-visible:theme { --tw-ring-color: var(--color-fg-on-error); }

/* ── 도는 고리: 글자색으로 칠하고 칸으로 오린다. ── */
[data-icon="loader"]:theme { background: currentColor; mask: ${image("ring-small")} 0 0 / 100% auto no-repeat; image-rendering: pixelated; animation: none; }
[data-icon="loader"]:theme > * { display: none; }
${any("button", "icon-button")}:theme [data-icon="loader"] { width: 18px; height: 18px; margin: -1px; }
/* 기다리는 버튼의 흐린 글자색으로는 고리가 묻힌다. */
${ui("button")}[data-pending]:theme [data-icon="loader"] { color: var(--color-primary-indicator); }
${ui("spinner")}:theme { flex: none; width: 24px; max-width: 24px; height: 24px; mask-image: ${image("ring-medium")}; }
${ui("spinner")}[data-size="small"]:theme { width: 18px; max-width: 18px; height: 18px; mask-image: ${image("ring-small")}; }
${ui("spinner")}[data-size="large"]:theme { width: 78px; max-width: 78px; height: 78px; mask-image: ${image("ring-large")}; }

/* ── 진행률: 앞선 색(lead)이 먼저 가고 채움(fill)이 뒤따른다. ── */
${ui("progress")}:theme { --dither-lead: var(--progress-value); --dither-fill: var(--progress-value); height: ${cells(4)}; transition: none; }
${ui("progress")}[data-size="small"]:theme { height: ${cells(2)}; }
${ui("progress")}:not([data-indeterminate]):theme > ${ui("progress-bar")} { ${bar("var(--dither-lead)", 5)} position: relative; width: 100% !important; background-color: ${FAR}; ${SPECK} transition: none; }
${ui("progress")}:not([data-indeterminate]):theme > ${ui("progress-bar")}::before { ${bar("(var(--dither-lead) + var(--dither-fill)) / 2", 2)} content: ""; position: absolute; inset: 0; background: inherit; background-color: ${NEAR}; }
${ui("progress")}:not([data-indeterminate]):theme > ${ui("progress-bar")}::after { ${bar("var(--dither-fill)", 0)} content: ""; position: absolute; inset: 0; background: var(--color-primary-indicator); }
${ui("progress")}:not([data-indeterminate]):theme > ${ui("progress-bar")}:dir(rtl) { scale: -1 1; }`;

/** 끝의 다섯 칸이 흩어진 막대. 세로로 한 무늬(16칸)만큼 크게 그려 두면, 위아래로 건너뛸 때 끝의 칸만 켜지고 꺼진다. */
function bar(value: string, ahead: number) {
  return `mask: ${image("fill-right")} 0 0 / round(up, calc((${value}) * (100% + ${cells(5)}) + min((${value}) * 20, 1) * ${cells(ahead)}), ${cells(1)}) calc(100% + ${cells(16)}) no-repeat;`;
}

const STAYING = `${ui("progress")}:not([data-indeterminate], [aria-valuenow="0"], [aria-valuenow="100"]):theme > ${ui("progress-bar")}`;
const ENDLESS = `${ui("progress")}[data-indeterminate]:theme`;
const trail = (delay: number) => `mask: ${image("right")} 0 0 / round(up, calc(max(0, var(--dither-lead) - ${delay}) * (100% + ${cells(10)})), ${cells(1)}) 100% no-repeat;`;

export const PRESS_MOTION = `
${BUTTON} { transition: --dither-lit 260ms linear, --dither-ring 560ms linear, --dither-grip 260ms linear, color 120ms; }
/* 누르면 손끝에 칸이 모이고, 놓으면 흩어지면서 물결이 지나간다. */
${BUTTON.replace(":theme", `${OFF}:active:theme`)} { --dither-ring: 0; transition: --dither-lit 260ms linear, --dither-grip 200ms linear, --dither-ring 0s; }
[data-icon="loader"]:theme { animation: dither-spin 2.6s steps(36) infinite; }

${ui("progress")}:theme { transition: --dither-lead 320ms cubic-bezier(0.2, 0.7, 0.3, 1), --dither-fill 1100ms cubic-bezier(0.3, 0.2, 0.3, 1); }
/* 멈춰 있어도 끝의 칸이 천천히 바뀐다. */
${STAYING} { animation: dither-simmer 2.4s step-end infinite; }
${STAYING}::before { animation: dither-simmer 2.4s step-end -1.5s infinite; }
${STAYING}::after { animation: dither-simmer 2.4s step-end -0.7s infinite; }
/* 끝을 모르면 앞뒤가 모두 흩어진 덩어리가 지나간다. 꼬리는 같은 경계를 뒤늦게 보내 지운다. */
${ENDLESS} { transition: none; animation: dither-run 1.9s linear infinite; }
${ENDLESS} > ${ui("progress-bar")} { ${passing} position: relative; width: 100% !important; background-color: ${FAR}; ${SPECK} transform: none; animation: none; }
${ENDLESS} > ${ui("progress-bar")}::before { ${trail(0.05)} content: ""; position: absolute; inset: 0; background: inherit; background-color: ${NEAR}; }
${ENDLESS} > ${ui("progress-bar")}::after { ${trail(0.1)} content: ""; position: absolute; inset: 0; background: var(--color-primary-indicator); }
${any("progress", "skeleton")}[data-offscreen]:theme, [data-icon="loader"][data-offscreen]:theme { animation-play-state: paused; }
${ui("progress")}[data-offscreen]:theme > ${ui("progress-bar")}, ${ui("progress")}[data-offscreen]:theme > ${ui("progress-bar")}::before, ${ui("progress")}[data-offscreen]:theme > ${ui("progress-bar")}::after { animation-play-state: paused; }`;
