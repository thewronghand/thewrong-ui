import { blinds, CORAL, DISC, NIGHT_INK, OUT, RING, ROSE, SOFT, t, TOAST, ui, veil, VIOLET } from "./light";
import { alsoWatch } from "./scroll";

/** 떠서 열리는 것. 가로살이 굵어지며 드러나고, 둘레의 네온은 번지지 않고 선으로 돈다. */

const SMALL = ui("info-tooltip-content", "menu", "select-panel", "popover", "picker-panel", "suggestion-panel", "search-box-panel");
const BIG = ui("modal", "command-palette");
/** 안쪽의 것이 스크롤하는 창. 여닫는 움직임과 스크롤한 자리를 재는 것을 함께 적는다. */
const HOLDERS = ui("select-panel", "popover");
const BACKDROPS = ui("modal-backdrop", "drawer-backdrop", "bottom-sheet-backdrop", "command-palette-backdrop", "app-shell-backdrop", "lightbox-backdrop", "action-toast-backdrop");
const halo = (name: string, reach: number) => `border-image: var(--synth-${name}) ${reach} / ${reach}px / ${reach}px stretch;`;

/** 창이 들어오는 쪽 끝에 서는 네온 선 셋의 자리(px). */
const REACH = 72;
const lead = (way: string) => {
  const line = (index: number, color: string) => {
    const end = `${REACH}px - ${index} * var(--synth-gap)`;
    return `#0000 0 calc(${end} - 2px), ${color} 0 calc(${end})`;
  };
  return `linear-gradient(${way}, ${line(3, VIOLET)}, ${line(2, ROSE)}, ${line(1, CORAL)}, #0000 0)`;
};
/** 앞쪽 끝의 선이 들어갈 자리는 살과 따로 늘 열어 둔다. */
const edge = (at: string, way: string) => `mask: var(--synth-moving) linear-gradient(#000 0 0) ${at} no-repeat no-clip, ${blinds({ way, count: 11, step: 20 })} no-repeat;`;
const opens = (ms: number, curve = "linear") => `synth-open ${t(ms)} ${curve}`;
const closes = (ms: number) => `synth-close ${t(ms)} linear forwards`;

export const FLOAT = `
:is(${SMALL}, ${BIG}, ${TOAST}):theme { ${halo("halo", 24)} border-width: 1.5px; border-style: solid; outline: 1.5px solid var(--synth-edge); outline-offset: -1.5px; ${veil()} }
${SMALL}:theme { ${halo("halo-small", 12)} animation: ${opens(320)}; }
${SMALL}[data-closing]:theme { animation: ${closes(160)}; }
${HOLDERS}:theme { ${alsoWatch(opens(320))} }
${HOLDERS}[data-closing]:theme { ${alsoWatch(closes(160))} }
${BIG}:theme { overflow: visible; ${alsoWatch(opens(480, SOFT))} }
${BIG}[data-closing]:theme { ${alsoWatch(closes(220))} }
/* 쌓인 토스트의 사이는 8px이라 선을 그 안에 둔다. */
${TOAST}:theme { ${halo("halo-toast", 8)} animation: ${opens(380)}; }
/* 다 닫힌 토스트는 지워지기 전에도 뒤의 것을 가리지 않는다. */
${TOAST}[data-closing]:theme { pointer-events: none; animation: ${closes(200)}; }
${ui("tooltip")}:theme { ${veil()} animation: ${opens(200)}; }
${ui("tooltip")}[data-closing]:theme { animation: ${closes(120)}; }

/* 시트와 서랍은 들어오는 움직임을 그대로 두고, 앞장서는 끝에 네온 선 셋을 세운다. 벌어져 들어와 창이 멈추면 모인다. 나갈 때는 창이 화면 밖에 닿기 전에 창의 끝으로 모여 숨는다. */
${ui("bottom-sheet")}:theme { border: 0 solid; border-radius: 0; border-image: ${lead("to bottom")} ${REACH} 0 0 0 / ${REACH}px 0 0 0 / ${REACH}px 0 0 0; ${edge(`0 -${REACH}px / 100% ${REACH}px`, "to bottom")} ${alsoWatch(`synth-lead ${t(820)} ${OUT}`)} }
${ui("drawer")}:theme { border: 0 solid; border-image: ${lead("to right")} 0 0 0 ${REACH} / 0 0 0 ${REACH}px / 0 0 0 ${REACH}px; ${edge(`-${REACH}px 0 / ${REACH}px 100%`, "to right")} ${alsoWatch(`synth-lead ${t(820)} ${OUT}`)} }
${ui("bottom-sheet", "drawer")}[data-closing]:theme { ${alsoWatch(`synth-leave ${t(380)} linear forwards`)} }
/* WebKit은 마스크를 건 요소의 바깥을 그리지 않아 움직이는 동안 선이 사라진다. 거기서는 살을 빼고 선을 남긴다. */
@supports (-webkit-hyphens: none) and (not (-moz-appearance: none)) { ${ui("bottom-sheet", "drawer")}:theme { mask: none; } }

/* 도움말의 표시는 작은 해이고, 가리키면 둘레의 선이 퍼진다. */
${ui("info-tooltip")}:theme { background: ${DISC}; }
${ui("info-tooltip")}:theme > [aria-hidden] { color: ${NIGHT_INK}; }
@media (hover: hover) { ${ui("info-tooltip")}:hover:theme { outline: 1.5px solid ${CORAL}; outline-offset: 2px; animation: ${RING}; } }
${ui("info-tooltip")}:focus-visible:theme { animation: ${RING}; }
${ui("info-tooltip-content")}:theme > div { background: var(--synth-edge); }
/* 앱이 넣은 내용의 마스크와 애니메이션을 덮지 않게 내용이 아니라 칸에 건다. */
${ui("tabs-panel")}:theme { ${veil()} ${alsoWatch(opens(360))} }
${BACKDROPS}:theme { background: var(--synth-veil-near) 0 100% / 100% 96px repeat-x, var(--synth-veil-far) 0 100% / 100% 240px repeat-x, var(--color-bg-overlay); }`;

export const FLOAT_KEYFRAMES = `
@keyframes synth-lead { from { --synth-open: 0; --synth-gap: 22px; } 35% { --synth-gap: 20px; } from, 99.9% { --synth-moving: ; } to { --synth-open: 1; --synth-gap: 5px; } }
@keyframes synth-leave { from { --synth-open: 1; --synth-gap: 5px; } from, to { --synth-moving: ; } 45% { --synth-gap: 18px; } to { --synth-open: .25; --synth-gap: -2px; } }`;
