import { alsoWatch, any, cells, image, LAG, TILE, ui } from "./motion";

/** 띄우는 것과 드러나는 것. 움직임을 줄이면 모두 다 켜진 모습으로 바로 나타난다. */

const PANELS = any("menu", "select-panel", "suggestion-panel", "picker-panel", "search-box-panel", "popover");
const OPENING = "dither-attach 380ms linear backwards";
const SHEETS = any("drawer", "bottom-sheet");
/** 접힌 채 안에 든 아코디언은 고르지 않게 제 항목의 내용까지만 내려간다. */
const OPENED = `:is(${ui("accordion-item")}[data-expanded] > * > * > ${ui("accordion-content")}, ${ui("collapsible")}[data-expanded] > ${ui("collapsible-content")})`;
/** 펼치는 상자에는 이름표가 없다. 접히는 동안은 뺀다. 표의 필터 행은 상자가 아니라 행에 닫힘이 적힌다. */
const REVEAL = ".ui-motion-reveal:not([data-closing], [data-closing] > td > *)";
const CHART = `${ui("chart-marks")}:not([data-type="pie"])`;
const PIE = `${ui("chart-marks")}[data-type="pie"]`;
const sides = (side: string, ...names: string[]) => `[data-side="${side}"]:is(${names.map(ui).join(", ")}):theme`;

/** 다 켜지면 마스크를 걷는다. 남겨 두면 그림자와 안쪽의 포커스 링이 잘린다. */
export const FLOAT = `
/* 반 픽셀에 걸치면 칸 사이에 실금이 생기므로 가운데 자리를 정수로 맞춘다. */
${ui("modal")}:theme { top: round(down, 50%, 1px); left: round(down, 50%, 1px); transform: translate(round(-50%, 1px), round(-50%, 1px)) !important; }
/* 버튼 옆의 짙은 이름은 툴팁처럼 그림자를 두지 않는다. */
${ui("speed-dial")}:theme { --shadow-tooltip-src: 0 0 #0000; }
/* 뒤를 흐리는 면에 마스크를 걸면, 그래픽 가속이 꺼진 Chrome이 켜지는 동안 덮인 면을 하늘색으로 그린다. 흐리는 대신 더 짙게 덮어 문구가 밑의 글과 엉키지 않게 한다. */
${ui("loading-overlay")}:theme { background-color: color-mix(in srgb, var(--color-bg-surface) 90%, transparent); backdrop-filter: none; }
`;

/** 작은 것은 온 면에서 칸이 켜진다. */
const fade = (time: string) => `mask-size: ${TILE}; animation: dither-fade ${time} step-end;`;
const out = (time: string) => `animation: dither-fade-out ${time} step-end forwards;`;
/**
 * 모달, 드로어, 시트와 그 백드롭, 팝오버는 `AnimatePresence`가 컴포넌트의 시간이 지나면 지운다. 닫는 움직임의 길이는 그 시간을 넘으면 안 된다.
 * CSS 애니메이션은 두 프레임쯤 늦게 시작하므로 그만큼 일찍 끝낸다. 나머지 떠 있는 것은 제 CSS가 끝나기를 기다려 지운다.
 * 앱 셸과 명령 팔레트의 백드롭은 옆의 패널이 끝나면 함께 지워지므로 그 패널보다 일찍 끝낸다.
 */
const leave = (time: number) => `calc(${time}ms * var(--motion-scale) - 32ms)`;
const POPS = any("tooltip", "info-tooltip-content", "command-palette", "lightbox", "loading-overlay");
/** 온 면에서 켜지는 것 가운데 그림자가 있는 것. 되풀이하는 마스크는 상자 밖에 그려지지 않아, 그림을 가로세로 석 장씩 이어 그림자까지 덮는다(도움말의 폭은 256px까지다). */
const SHADED = any("chart-tooltip", "chat-scroll-button");
const NINE = [0, 1, 2].flatMap((row) => [0, 1, 2].map((column) => `${cells(32 * column)} ${cells(32 * row)}`));
/** 복사한 뒤의 체크와 크게 보는 그림에는 이름표가 없다. */
const ICONS = `:is(${ui("lightbox")} img, ${ui("icon-button")} > svg.ui-motion-pop)`;

/** 쓰는 동안 새로 들어오는 것. 그것을 담는 상자와 짝으로 적는다. 파일 목록의 상자에는 이름표가 없다. 새로 온 메시지는 컴포넌트가 `new`로 알린다. */
const ARRIVING = [
  [ui("tag-input"), `${ui("tag-input")} > ${ui("chip")}`],
  [`div:has(> ${ui("file-input")})`, ui("file-input-item")],
];
const NEWCOMER = `:is(${ARRIVING.map(([, item]) => item).join(", ")}):theme`;

const SCRIMS = any("modal-backdrop", "drawer-backdrop", "bottom-sheet-backdrop", "command-palette-backdrop", "app-shell-backdrop", "action-toast-backdrop");
const TIMED_SCRIMS = `${any("modal-backdrop", "drawer-backdrop", "bottom-sheet-backdrop")}:has(+ [inert])`;
const CLOSING_SCRIMS = `:is(${any("command-palette-backdrop", "app-shell-backdrop", "action-toast-backdrop")}[data-closing], ${TIMED_SCRIMS})`;
const SUB_VIEW = ui("modal-sub-view-backdrop");

export const FLOAT_MOTION = `
/*
 * 넓은 면은 색을 따로 얹지 않고 면 자신을 마스크로 켠다. 앞선 칸은 40%, 그다음은 70%, 마지막에 제 색이 된다.
 * 다 켜진 곳 + (켜지기 시작한 곳 ∩ (40% + (가운데 ∩ 50%)))의 순서로 겹친다. 단색 층도 크기를 맞춰야 켜지기 전에 면이 비치지 않는다.
 */
:where(${PANELS}, ${SHEETS}, ${OPENED}, ${REVEAL}):theme {
  --dither-full: 100%; --dither-reach: calc(var(--dither-full) + ${cells(10)}); --dither-wipe: ${image("down")}; --dither-at: 0 0;
  --dither-s1: round(up, calc(var(--dither-open) * var(--dither-reach)), ${cells(1)}); --dither-s2: round(up, calc((var(--dither-open) + var(--dither-set)) / 2 * var(--dither-reach)), ${cells(1)}); --dither-s3: round(up, calc(var(--dither-set) * var(--dither-reach)), ${cells(1)});
  --dither-z1: var(--dither-full) var(--dither-s1); --dither-z2: var(--dither-full) var(--dither-s2); --dither-z3: var(--dither-full) var(--dither-s3);
  --dither-sheet: var(--dither-wipe), var(--dither-wipe), linear-gradient(#0006 0 0), var(--dither-wipe), linear-gradient(#00000080 0 0);
  mask-origin: border-box; mask-repeat: no-repeat; mask-position: var(--dither-at);
  mask-size: var(--dither-z3), var(--dither-z1), var(--dither-z1), var(--dither-z2), var(--dither-z2); mask-composite: add, intersect, add, intersect, add;
}
/*
 * 붙어 있는 쪽에서부터 켜지며 펼쳐지고, 닫으면 같은 쪽으로 성겨진다. 쪽을 알리지 않는 날짜 창과 추천 목록, 검색 창은 늘 위에서부터 켜진다. 면 밖으로 두 칸 나간 그림자도 함께 켜진다.
 * 자리가 없으면 연 뒤나 스크롤하는 도중에 반대쪽으로 뒤집힌다. 키프레임에 적은 그림은 시작할 때의 쪽에 머물므로, 키프레임은 켜지는 중(--dither-busy)인지만 알리고 그림은 여기서 고른다.
 */
${PANELS}:theme { --dither-full: calc(100% + ${cells(2)}); --dither-mask: var(--dither-busy) var(--dither-sheet); mask-image: var(--dither-mask, none); mask-clip: no-clip; opacity: 1 !important; scale: 1 !important; animation: ${OPENING}; }
/* 이 둘은 안쪽의 것이 스크롤한다. 나머지는 스스로 스크롤해 바깥에서 잰다. */
${any("select-panel", "popover")}:theme { ${alsoWatch(OPENING)} }
${ui("popover")}:theme { transform: none !important; }
${sides("top", "menu", "select-panel", "popover")}, ${ui("bottom-sheet")}:theme { --dither-wipe: ${image("up")}; --dither-at: 0 var(--dither-full); }
${sides("right", "menu", "popover")} { --dither-wipe: ${image("right")}; }
${sides("left", "menu", "popover")} { --dither-wipe: ${image("left")}; --dither-at: var(--dither-full) 0; }
:is(${sides("right", "menu", "popover")}, ${sides("left", "menu", "popover")}, ${ui("drawer")}:theme) { --dither-z1: var(--dither-s1) var(--dither-full); --dither-z2: var(--dither-s2) var(--dither-full); --dither-z3: var(--dither-s3) var(--dither-full); }
${ui("menu")}[data-closing]:theme { animation: dither-unwipe 200ms linear forwards; }
${ui("select-panel")}[data-closing]:theme { ${alsoWatch("dither-unwipe 200ms linear forwards")} }
${ui("popover")}[data-closing]:theme { ${alsoWatch(`dither-unwipe ${leave(150)} linear forwards`)} }
/* 드로어와 시트는 붙은 쪽이 먼저 차되, 줄 맞춰 흐르지 않게 넓은 띠에서 뭉텅이로 켜진다. */
${ui("drawer")}:theme { --dither-wipe: ${image("drift-left")}; --dither-at: 100% 0; --dither-reach: calc(100% + ${cells(56)}); opacity: 1 !important; transform: none !important; animation: dither-drift 640ms linear ${LAG} backwards; }
${ui("drawer")}[inert]:theme { animation: dither-unwipe ${leave(380)} linear forwards; }
/* 시트는 열릴 때만 자리를 고정한다. 끄는 동안과 끌어내려 닫을 때는 컴포넌트가 옮긴다. */
${ui("bottom-sheet")}:theme { --dither-wipe: ${image("drift-up")}; --dither-reach: calc(100% + ${cells(44)}); opacity: 1 !important; animation: dither-drift 620ms linear ${LAG} backwards, dither-stay 620ms linear ${LAG} backwards; }
${ui("bottom-sheet")}[inert]:theme { animation: dither-unwipe ${leave(400)} linear forwards; }
/* 모달은 붙어 있는 가장자리가 없어 방향 없이 켠다. */
${ui("modal")}:theme { opacity: 1 !important; mask-size: ${TILE}; animation: dither-mist 420ms step-end ${LAG} backwards; }
${ui("modal")}[inert]:theme { animation: dither-mist-out ${leave(250)} step-end forwards; }
/* 토스트와 툴팁 */
${ui("toast")}:theme { ${fade("620ms")} }
${ui("toast")}[data-closing]:theme { ${out("380ms")} }
${ui("action-toast")}:theme { opacity: 1 !important; transform: none !important; ${fade("620ms")} }
${ui("action-toast")}[data-closing]:theme { ${out("380ms")} }
${POPS}:theme, ${ICONS}:theme { ${fade("300ms")} }
${SHADED}:theme { --dither-frame: none; mask: ${NINE.map((at) => `var(--dither-frame) ${at} / ${TILE} ${TILE} no-repeat no-clip`).join(", ")}; animation: dither-spread 300ms step-end; }
${ui("command-palette")}:theme { ${alsoWatch("dither-fade 300ms step-end")} }
${POPS}[data-closing]:theme { ${out("160ms")} }
${ui("chat-typing")}:theme, ${ui("speed-dial")}:theme .ui-motion-rise { ${fade("360ms")} animation-delay: var(--motion-delay, 0ms); animation-fill-mode: backwards; }
/* 되풀이하는 마스크는 상자 밖에 그려지지 않는다. 버튼의 그림자도 함께 켜지게 상자를 두 칸 넓힌다. */
${ui("speed-dial")}:theme .ui-motion-rise { padding: 0 ${cells(2)} ${cells(2)} 0; margin: 0 ${cells(-2)} ${cells(-2)} 0; }
${ui("speed-dial")}:theme [data-closing] > .ui-motion-rise { ${out("160ms")} }

/*
 * 처음부터 있던 것은 다 켜진 채로 두고, 상자가 그려지고 0.7초가 지난 뒤에 들어온 것만 제자리에서 켠다. 컴포넌트의 커지거나 떠오르는 움직임은 쓰지 않는다.
 * 둘째 겹은 켜지 않을 것을 통째로 덮어 둔다. --dither-new는 들어온 순간에 정해진다. 먼저 와 있던 것은 전환이 1초 미뤄, 0.7초에 지연이 0으로 바뀌며 애니메이션이 되살아나도 덮인 채로 지나간다.
 */
:is(${ARRIVING.map(([box]) => box).join(", ")}):theme { animation: dither-live 1ms 700ms both; }
${NEWCOMER} { opacity: 1 !important; scale: 1 !important; --dither-new: 0; transition: --dither-new 0s 1s; mask-size: ${TILE}, calc((1 - var(--dither-new)) * 100%) 100%; animation: dither-arrive 420ms step-end -700ms; }
@container style(--dither-live: 1) { ${NEWCOMER} { --dither-new: 1; animation-delay: 0s; } }
${ui("chat-message")}[data-new]:theme { opacity: 1 !important; translate: none !important; ${fade("420ms")} }

/* ── 백드롭: 막은 부드럽게 어두워지고, 그 위로 조금 더 짙은 칸이 옅게 스친다. 투명도만 바뀌어 다시 그리지 않는다. ── */
${SCRIMS}:theme { --dither-scrim: var(--color-bg-overlay); opacity: 1 !important; background: none; animation: dither-hold 380ms; }
${ui("action-toast-backdrop")}:theme { --dither-scrim: var(--color-bg-toast-backdrop); }
${SCRIMS}:theme::before { content: ""; position: absolute; inset: 0; background: var(--dither-scrim); animation: dither-dim 380ms cubic-bezier(0.3, 0.2, 0.4, 1); }
${SCRIMS}:theme::after, ${SUB_VIEW}:theme::after { content: ""; position: absolute; inset: 0; opacity: 0; background: ${image("dots")} 0 0 / ${TILE}; image-rendering: pixelated; animation: dither-graze 440ms linear; }
${CLOSING_SCRIMS}:theme::before { animation: dither-undim 200ms linear forwards; }
${TIMED_SCRIMS}:theme::before { animation-duration: ${leave(200)}; }
${ui("app-shell-backdrop")}[data-closing]:theme::before { animation-duration: ${leave(180)}; }
${ui("command-palette-backdrop")}[data-closing]:theme::before { animation-duration: 128ms; }
${CLOSING_SCRIMS}:theme::after { display: none; }

/* ── 펼치기: 높이가 열리는 동안 위에서부터 칸이 켜진다. ── */
${OPENED}:theme { ${alsoWatch("dither-wipe 480ms linear")} }
${REVEAL}:theme { ${alsoWatch("ui-reveal-in 200ms var(--ease-control)", "dither-wipe 480ms linear")} }

/* ── 차트: 막대는 아래에서, 선은 왼쪽에서 흩어진 경계가 지나가며 드러난다. ── */
:is(${CHART}, ${PIE}):theme { --dither-sheet: ${image("up")}; --dither-s1: round(up, calc(var(--dither-open) * (100% + ${cells(10)})), ${cells(1)}); mask-repeat: no-repeat; mask-position: 0 100%; mask-size: 100% var(--dither-s1); animation: dither-wipe 900ms linear; }
${ui("chart-marks")}[data-type="line"]:theme { --dither-sheet: ${image("right")}; mask-position: 0 0; mask-size: var(--dither-s1) 100%; }
${PIE}:theme { mask-image: none; }`;
