import { CORAL, DISC, FOCUS_RING, NIGHT_INK, ON, ON_SUN, OUT, RING, ROSE, see, SOFT, t, ui, VIOLET, wash } from "./light";

/** 고르는 것. 칸 안에서 해가 떠오르거나, 고른 자리로 해와 네온 선이 옮겨 간다. */

const CHECK = ui("checkbox", "checkbox-group-box", "table-checkbox");
/** 덜 고른 것도 표시가 있으므로 고른 것과 같게 칠한다. */
const CHECKED = `:is(input:checked + ${CHECK}, ${CHECK}[data-indeterminate])`;
const RADIO = ui("radio-indicator");
const SWITCH = ui("switch");
const THUMB = ui("switch-thumb");
const GLIDERS = ui("segmented-control", "tabs-list");
const SEGMENTS = ui("segmented-control");
const TABS = ui("tabs-list");
/** 가로 막대로 그린 노을. 스위치에서 해가 지나간 자리를 채운다. */
const TRAIL = "linear-gradient(90deg, #6b2c9f 5px, #b52f95 0 7px, #6b2c9f 0 9px, #b52f95 0 13px, #6b2c9f 0 14px, #b52f95 0 19px, #ff4f8b 0 21px, #b52f95 0 23px, #ff4f8b 0 27px, #b52f95 0 28px, #ff4f8b 0)";
const SLATTED = "linear-gradient(#fff 50%, #0000 0 56%, #fff 0 70%, #0000 0 78%, #fff 0 88%, #0000 0 96%, #fff 0)";
const ROWS = `:is(${ui("menu-item", "select-option", "suggestion-option", "command-palette-item", "side-nav-item", "tree-view-item", "search-box-option")})`;
const HERE = ":is([data-active], [data-current], [data-selected])";
const PLACES = ui("menu-item", "side-nav-item", "tree-view-item");
const row = (color: string) => `background: linear-gradient(${color} 0 0) 0 0 / 3px 100% no-repeat, var(--color-bg-muted); color: var(--color-fg-default);`;
const FILL = 'content: ""; position: absolute; inset: 0;';

export const PICK = `
/* ── 체크 ── 해가 뜨고 체크가 그어진다. 직접 누른 칸은 둘레의 선이 한 번 퍼진다. */
${CHECK}:theme { ${ON_SUN} position: relative; overflow: hidden; background: var(--color-bg-faint); transition: border-color ${t(140)}; }
${CHECK}:theme::before { ${FILL} background: ${DISC}; translate: 0 102%; transition: translate ${t(220)} ease-in; }
${CHECKED}:theme { border-color: ${CORAL}; background: var(--color-bg-faint); color: ${NIGHT_INK}; }
${CHECKED}:theme::before { translate: 0 0; transition: translate ${t(420)} ${OUT}; }
input:checked:is(:focus, :active) + ${CHECK}:theme { animation: ${RING}; }
input:disabled + ${CHECK}:theme { border-color: var(--color-border-subtle); background: var(--color-bg-disabled); color: var(--color-fg-disabled); opacity: 1; }
input:disabled + ${CHECK}:theme svg { color: inherit; }
input:disabled + ${CHECK}:theme::before { content: none; }
${CHECK}[data-invalid]:theme { border-color: var(--color-border-danger); }
${ui("checkbox-group-box", "table-checkbox")}:theme svg { position: relative; }
${ui("checkbox")}:theme svg { scale: 1; }
${ui("checkbox")}:theme path { stroke-width: 3; stroke-dasharray: 23; stroke-dashoffset: 23; transition: stroke-dashoffset ${t(120)}; }
input:checked + ${ui("checkbox")}:theme path { stroke-dashoffset: 0; transition: stroke-dashoffset ${t(240)} ${t(190)} ${OUT}; }

/* ── 라디오 ── */
${ui("radio")}:theme { background: none; }
${RADIO}:theme { overflow: hidden; background: var(--color-bg-faint); }
${ui("radio-dot")}:theme { width: 14px; height: 14px; border-radius: 50%; background: ${DISC}; opacity: 1; scale: 1; translate: 0 18px; transition: translate ${t(200)} ease-in; }
input:checked + ${ui("radio")} ${ui("radio-dot")}:theme { translate: 0 0; transition: translate ${t(420)} ${OUT}; }
input:disabled + ${ui("radio")}:theme, input:disabled + ${ui("radio")} ${RADIO}:theme { background: var(--color-bg-disabled); }
input:disabled + ${ui("radio")} ${ui("radio-dot")}:theme { background: radial-gradient(var(--color-fg-disabled) 5px, #0000 5.5px); }

/* ── 스위치 ── 꺼지면 빈 네온관이고, 켜지면 흰 해가 지나간 자리를 노을 살이 채운다. 해까지 노을색이면 바탕에 묻힌다. */
${SWITCH}:theme { overflow: hidden; background: var(--color-bg-faint); box-shadow: inset 0 0 0 1.5px var(--color-border-default), ${FOCUS_RING}; transition: box-shadow ${t(200)}; }
${SWITCH}:theme::before { ${FILL} background: ${TRAIL}; clip-path: inset(0 100% 0 0); transition: clip-path ${t(380)} ${OUT}; }
input:checked ~ ${SWITCH}:theme { box-shadow: ${FOCUS_RING}; }
input:checked ~ ${SWITCH}:theme::before { clip-path: inset(0); }
${THUMB}:theme { overflow: hidden; background: transparent; box-shadow: inset 0 0 0 3px var(--color-icon-secondary); transition: translate ${t(380)} ${OUT}, transform ${t(380)} ${OUT}, box-shadow ${t(160)}; }
${THUMB}:theme::before { ${FILL} border-radius: inherit; background: ${SLATTED}; translate: 0 104%; transition: translate ${t(200)} ease-in; }
input:checked ~ ${THUMB}:theme { background: transparent; box-shadow: none; }
input:checked ~ ${THUMB}:theme::before { translate: 0 0; transition: translate ${t(380)} ${OUT}; }
input:disabled ~ ${SWITCH}:theme { background: var(--color-bg-disabled); opacity: 1; box-shadow: inset 0 0 0 1.5px var(--color-border-subtle); }
input:disabled ~ ${SWITCH}:theme::before { content: none; }
input:disabled ~ ${THUMB}:theme { box-shadow: inset 0 0 0 3px var(--color-fg-disabled); }
input:checked:disabled ~ ${THUMB}:theme { box-shadow: none; }
input:disabled ~ ${THUMB}:theme::before { background: ${SLATTED.replace(/#fff/g, "var(--color-fg-disabled)")}; }

/* ── 하나 고르기와 탭 ── */
${GLIDERS}:theme { --synth-from: var(--glide-start, 0px); --synth-to: var(--glide-end, 0px); isolation: isolate; }
${GLIDERS}[data-gliding]:theme { transition: --synth-from ${t(340)} ${SOFT}, --synth-to ${t(340)} ${SOFT}; }
/* 옮겨 갈 거리가 남아 있는 만큼(--synth-left) 하늘이 더 넘어가 있거나, 네온 선이 납작하게 모인다. */
${GLIDERS}:theme::after { content: ""; position: absolute; z-index: -1; pointer-events: none; opacity: var(--glide-on, 0); --synth-left: max(var(--glide-start, 0px) - var(--synth-from), var(--synth-from) - var(--glide-start, 0px)); }
${SEGMENTS}:theme { background: var(--color-bg-faint); border: 1.5px solid var(--color-border-subtle); box-shadow: none; }
${ui("segmented-control-indicator")}:theme { visibility: hidden; }
${SEGMENTS}:theme::after { inset-block: 3px; left: var(--synth-from); width: calc(var(--synth-to) - var(--synth-from)); border-radius: 6px; ${see("sky", "(24px + var(--synth-left) * 1.5)")} }
/* 글자색은 해가 지나갈 때 바뀐다. 먼저 바뀌면 옮겨 가는 동안 글자가 묻힌다. */
${ui("segmented-control-option")}:theme { transition: color ${t(60)} ${t(150)}; }
input:checked + ${ui("segmented-control-option")}:theme { color: ${NIGHT_INK}; }
${SEGMENTS}:has(input:checked:disabled):theme::after { background: var(--color-bg-disabled); }
input:checked:disabled + ${ui("segmented-control-option")}:theme { color: var(--color-fg-disabled); }
${TABS}:theme { border-bottom: 1.5px solid var(--color-border-subtle); }
${TABS}:theme::after { --synth-apart: calc(4px - clamp(0px, var(--synth-left) / 7, 4px)); bottom: -1.5px; height: 16px; left: calc(var(--synth-from) + 4px); width: calc(var(--synth-to) - var(--synth-from) - 8px);
  background: linear-gradient(to top, ${CORAL} 3px, #0000 0 calc(3px + var(--synth-apart) * .75), ${ROSE} 0 calc(3px + var(--synth-apart) * 1.35), #0000 0 calc(3px + var(--synth-apart) * 2.2), ${VIOLET} 0 calc(3px + var(--synth-apart) * 2.6), #0000 0); }
${ui("tabs-tab")}:enabled:theme { color: var(--color-fg-muted); }
${ui("tabs-tab")}[data-selected]:enabled:theme { color: var(--color-fg-default); }
@media (hover: hover) { ${ui("tabs-tab")}:enabled:hover:theme { color: var(--color-fg-default); background: linear-gradient(${wash(9)} 0 0) 0 0 / 100% calc(100% - 16px) no-repeat; } }
${TABS}:has([data-selected]:disabled):theme::after { background: linear-gradient(to top, var(--color-border-default) 3px, #0000 0); }

/* ── 줄 ── 왼쪽 끝에 노을 선을 세운다. 포커스 링은 그 위에 그대로 켜진다. */
${ROWS}${ON}${HERE}:theme, ${PLACES}${ON}:focus-visible:theme { ${row("var(--color-primary-indicator)")} }
@media (hover: hover) { ${PLACES}${ON}:hover:theme { ${row("var(--color-primary-indicator)")} } }
${ui("menu-item")}[data-danger]${ON}:is(:hover, :focus-visible, [data-active]):theme { ${row("var(--color-border-danger)")} color: var(--color-fg-danger); }`;
