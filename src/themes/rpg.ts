import { defineTheme, type StyleRule, type ThemeValue } from "@/theme";

import { pixelIcons } from "./pixel-icons";
import { svgUrl } from "./svg-url";

type Pair = [light: string, dark: string];

/** 창의 선. 낮(라이트)은 흰 창에 남색 선, 밤(다크)은 남색 창에 흰 선이다. */
const LINE: Pair = ["#26348c", "#f4f6ff"];
const WINDOW: Pair = ["#ffffff", "#1d2b7d"];
/** 그림자처럼 한 걸음 물러난 선. 고르지 않은 칸과 쓸 수 없는 칸에 쓴다. */
const DIM: Pair = ["#8390cc", "#7486dc"];
/** 제목과 고른 항목의 글자. */
const TITLE: Pair = ["#2f49c7", "#ffd93b"];
/** 가리키는 화살표(▶). */
const CURSOR: Pair = ["#d0342c", "#ffd93b"];
/** 토스트와 툴팁은 두 모드 모두 남색 창이다. */
const NIGHT = { line: LINE[1], window: WINDOW[1] };

/** 도트 한 칸의 크기(px). 글꼴의 세로획과 같은 굵기다. */
const DOT = 2;

/** 글자마다 색을 정한 도트 그림을 배경이나 테두리에 쓸 그림으로 바꾼다. `.`은 빈칸이다. */
function sprite(drawing: string, colors: Readonly<Record<string, string>>): string {
  const rows = drawing.trim().split(/\s+/);
  const paths = Object.entries(colors).map(([mark, color]) => {
    const cells = rows.flatMap((row, y) => [...row.matchAll(new RegExp(`${mark}+`, "g"))].map(({ 0: run, index }) => `M${index} ${y}h${run.length}v1h-${run.length}z`));
    return `<path fill="${color}" d="${cells.join("")}"/>`;
  });
  const [width, height] = [rows[0]!.length, rows.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width * DOT}" height="${height * DOT}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges">${paths.join("")}</svg>`;
  return svgUrl(svg);
}
const both = (draw: (mode: 0 | 1) => string): Pair => [draw(0), draw(1)];

/** 모서리의 도트를 깎은 이중 테두리. `=`은 두 선 사이의 창 바탕이다. */
const DOUBLE = `
..#####..
.#=====#.
#==###==#
#=#...#=#
#=#...#=#
#=#...#=#
#==###==#
.#=====#.
..#####..`;
const SINGLE = `
.#.
#.#
.#.`;
const NEXT = `
#######
.#####.
..###..
...#...`;
const ROUND = `
..#..
.#.#.
#...#
.#.#.
..#..`;
const POINTER = `
#...
##..
###.
####
###.
##..
#...`;

/** 도트 그림의 네 귀퉁이와 변을 잘라 테두리로 두른다. 귀퉁이의 빈칸으로 뒤가 비친다. */
const bordered = (image: ThemeValue, width: number, corner: number): StyleRule => ({
  border: `${width * DOT}px solid transparent`,
  borderImageSource: image,
  borderImageSlice: String(corner * DOT),
  borderImageWidth: `${corner * DOT}px`,
  backgroundClip: "padding-box",
});
const single = (color: string | Pair) => (typeof color === "string" ? sprite(SINGLE, { "#": color }) : both((mode) => sprite(SINGLE, { "#": color[mode] })));
const box = (color: string | Pair): StyleRule => bordered(single(color), 1, 1);
const recolor = (color: string | Pair): StyleRule => ({ borderImageSource: single(color) });

/** 아래로 갈수록 한 단씩 어두워지는 창의 바탕. */
const SKY_STEPS = ["#1d2b7d", "#1c2978", "#1a2773", "#19256e", "#182369", "#172164", "#151f5f", "#141d5a"];
const NIGHT_SKY = `linear-gradient(${SKY_STEPS.map((color, index) => `${color} ${index * 12.5}% ${(index + 1) * 12.5}%`).join(", ")})`;
const window_ = bordered(both((mode) => sprite(DOUBLE, { "#": LINE[mode], "=": WINDOW[mode] })), 3, 4);
const WINDOW_BOX: StyleRule = { ...window_, backgroundImage: ["none", NIGHT_SKY] };
const NIGHT_WINDOW: StyleRule = { ...bordered(sprite(DOUBLE, { "#": NIGHT.line, "=": NIGHT.window }), 3, 4), backgroundImage: NIGHT_SKY };
/** 가운데에서 네 번에 나뉘어 펼쳐진다. 닫을 때는 바로 사라진다. */
const OPENING = "ui-window-open 200ms steps(4, start)";
const POPUP: StyleRule = { ...WINDOW_BOX, animation: OPENING };

/** 대사창 아래에서 깜빡이는 ▼. */
const NEXT_MARK: StyleRule = {
  position: "absolute",
  bottom: "0",
  left: "calc(50% - 7px)",
  width: "14px",
  height: "8px",
  background: `${sprite(NEXT, { "#": NIGHT.line })} no-repeat`,
  animation: "ui-blink 900ms steps(2) infinite",
};

const pointer = (color: string | Pair): ThemeValue =>
  typeof color === "string" ? sprite(POINTER, { "#": color }) : both((mode) => sprite(POINTER, { "#": color[mode] }));
/** 왼쪽에서 까딱이는 ▶. */
const pointing = (color: string | Pair): StyleRule => ({
  backgroundImage: pointer(color),
  backgroundRepeat: "no-repeat",
  backgroundPosition: "4px center",
  backgroundOrigin: "border-box",
  animation: "ui-cursor 700ms steps(2) infinite",
});
/** 목록의 한 줄. ▶가 놓일 자리를 언제나 비워 두어 고를 때 글자가 밀리지 않는다. */
const ROW: StyleRule = { borderLeft: "14px solid transparent" };
const PICKED: StyleRule = { ...pointing(CURSOR), color: TITLE, "--color-fg-muted": TITLE, "--color-fg-subtle": TITLE, "--color-icon-secondary": TITLE };
const DANGER: StyleRule = { ...PICKED, color: "var(--color-error-fg)", "--color-icon-secondary": "var(--color-error-fg)" };
const HOVER_ROW = { base: { ...ROW, ":hover": PICKED, ":focus-visible": PICKED } };

/** 바둑판으로 찍은 음영. */
const dither = (color: string) => `repeating-conic-gradient(${color} 0 25%, transparent 0 50%) 0 0 / ${DOT * 2}px ${DOT * 2}px`;
const BACKDROP = { base: { background: `${dither("#0a0f33")}, #0a0f3380` } };
/** 흐림 대신 창의 바탕색을 바둑판으로 찍어 덮는다. */
const COVER = `${dither("var(--color-bg-surface)")}, color-mix(in srgb, var(--color-bg-surface) 40%, transparent)`;
/** 왼쪽 위는 밝고 오른쪽 아래는 어두운 도트 버튼의 입체감. */
const RAISED = `inset ${DOT}px ${DOT}px 0 #ffffff59, inset -${DOT}px -${DOT}px 0 #00000040`;
const PRESSED = `inset ${DOT}px ${DOT}px 0 #00000040`;
const SQUARE = { base: { borderRadius: "0" } };
/** 고정폭 글꼴을 따로 정한 자리도 도트로 적는다. 영문과 숫자의 폭이 같아 줄이 맞는다. */
const PIXEL_TEXT: StyleRule = { fontFamily: "var(--font-body)", fontSize: "16px", fontWeight: "400" };
const LABEL = { base: { color: TITLE } };

const CHECKBOX = { base: { ...box(DIM), borderRadius: "0", backgroundColor: "var(--color-bg-page)", color: CURSOR, "--color-fg-on-primary": CURSOR, ":checked": { ...recolor(LINE), backgroundColor: "var(--color-bg-page)" } } };
const FIELD_BOX: StyleRule = { ...box(DIM), backgroundColor: "var(--color-bg-page)", ":focus-within": recolor(TITLE) };
const INVALID = recolor("#e5484d");
/** 창과 바탕이 같은 칸의 읽기 전용. */
const READ_ONLY: Pair = ["#eef2ff", "#2a3a96"];
/** 읽기 전용이 되는 칸. 바탕을 직접 적으면 읽기 전용의 바탕까지 덮으므로 컴포넌트가 쓰는 색을 바꾼다. 읽기 전용은 창과 같은 바탕이 된다. */
const OPEN_FIELD: StyleRule = { ...box(DIM), "--color-bg-surface": "var(--color-bg-page)", "--color-bg-subtle": WINDOW, ":focus-within": recolor(TITLE) };
const FIELD = { base: OPEN_FIELD, invalid: INVALID };
/** 밑줄만 있는 `line`에는 상자를 두르지 않는다. 라벨이 윗선에 끼는 칸은 컴포넌트가 직접 선을 그린다. */
const fieldVariants = (field: StyleRule, floating: StyleRule) => Object.fromEntries((["box", "big", "hero"] as const).flatMap((variant) => [
  [`variant:${variant}`, field],
  [`variant:${variant} invalid`, INVALID],
  [`variant:${variant} floating`, { borderImageSource: "none", "--color-border-primary": TITLE, ...floating, ":focus-within": { borderImageSource: "none" } }],
]));
/** 게이지. 채운 칸 위아래에 밝고 어두운 줄을 넣는다. */
const GAUGE = `linear-gradient(#ffffff73 0 ${DOT}px, transparent 0 calc(100% - ${DOT}px), #00000040 0)`;
const SLIDER = {
  "--slider-track-height": "10px",
  "--slider-track-radius": "0",
  "--slider-track-filled": "var(--color-primary)",
  "--slider-track-rest": DIM,
  "--slider-thumb-width": "12px",
  "--slider-thumb-height": "22px",
  "--slider-thumb-radius": "0",
  "--slider-thumb-border": LINE,
  "--slider-thumb-background": "var(--color-bg-surface)",
  "--slider-mark-height": "22px",
} satisfies StyleRule;
const SLIDER_OFF = {
  "--slider-track-filled": DIM,
  "--slider-track-rest": "var(--color-bg-disabled)",
  "--slider-thumb-border": DIM,
  "--slider-thumb-background": "var(--color-bg-disabled)",
  "--slider-mark": DIM,
} satisfies StyleRule;

/** 글꼴의 도트가 화면의 점과 어긋나지 않는 크기는 16px의 배수뿐이다. */
const text = Object.fromEntries([
  ...["xs", "sm", "base", "lg", "xl", "control-mini", "control-small", "control-medium", "control-large", "slot-badge-mini", "slot-badge-small", "slot-badge-medium", "slot-badge-large"].flatMap((step) => [
    [`--text-${step}`, "16px"],
    [`--text-${step}--line-height`, step.startsWith("slot") || step === "xs" ? "16px" : "20px"],
  ]),
  ...["2xl", "3xl", "4xl", "5xl"].flatMap((step) => [[`--text-${step}`, "32px"], [`--text-${step}--line-height`, "36px"]]),
  ["--table-cell-font", "16px"],
]) as Record<string, string>;

/**
 * 옛날 RPG의 메뉴창. 도트 글꼴, 모서리를 깎은 이중 테두리, 고른 항목 앞에서 까딱이는 ▶, 가운데에서 펼쳐지는 창.
 * 다크는 남색 창, 라이트는 흰 창이다.
 */
export const rpg = defineTheme({
  name: "rpg",
  accent: ["#2f49c7", "#ffd93b"],
  neutral: ["#6675b8", "#6f82e0"],
  success: ["#187a33", "#5ee06a"],
  warning: ["#a86500", "#ffab4a"],
  error: ["#d0342c", "#ff7b7b"],
  info: ["#0d7ea8", "#6fd3ff"],
  radius: "none",
  font: '"Neo둥근모", "NeoDunggeunmo", "DungGeunMo", ui-monospace, monospace',
  motion: "none",
  icons: Object.fromEntries(Object.entries(pixelIcons!).map(([name, svg]) => [name, svg.replace("<svg ", '<svg shape-rendering="crispEdges" ')])),
  tokens: {
    ...text,
    "--color-bg-page": ["#e6ecfb", "#0d1338"],
    "--color-bg-surface": WINDOW,
    "--color-bg-subtle": READ_ONLY,
    "--color-bg-muted": ["#d5defa", "#3a4cb0"],
    "--color-bg-disabled": ["#e4e8f5", "#232f70"],
    "--color-bg-faint": ["#f3f6ff", "#22318a"],
    "--color-bg-handle": DIM,
    "--color-bg-radio-disabled-indicator": ["#c3cbe8", "#3a4cb0"],
    "--color-bg-table-header": ["#e2e9fd", "#2a3a96"],
    "--color-bg-table-row-plain": WINDOW,
    "--color-bg-table-row-even": WINDOW,
    "--color-bg-table-row-odd": ["#f3f6ff", "#182369"],
    "--color-bg-table-row-hover": ["#e2e9fd", "#2a3a96"],
    "--color-bg-table-row-selected": ["#dbe4ff", "#3344a6"],
    "--color-bg-table-row-selected-hover": ["#cdd9ff", "#3a4cb0"],
    "--color-border-faint": ["#cfd8f3", "#33439f"],
    "--color-border-table-cell": ["#cfd8f3", "#33439f"],
    "--color-border-table-header": ["#a9b5e2", "#4657b4"],
    "--color-border-table-row-dashed": ["#a9b5e2", "#4657b4"],
    "--color-fg-disabled": ["#7480ad", "#8d9be0"],
    "--color-icon-disabled": ["#a3aed6", "#6070c4"],
    "--color-bg-toast": NIGHT.window,
    "--color-fg-toast": "#ffffff",
    "--color-fg-toast-muted": "#bcc8ff",
    "--color-fg-toast-hover": "#ffd93b",
    "--color-bg-tooltip": NIGHT.window,
    "--color-fg-tooltip": "#ffffff",
    "--color-primary-subtle": ["#d5dffc", "#2f40a2"],
    "--color-primary-border": TITLE,
    "--color-button-secondary-hover": ["#c5d2fa", "#3a4cb0"],
    "--color-button-secondary-active": ["#b8c7f8", "#4657b4"],
    "--color-primary-fg": TITLE,
    "--color-neutral-subtle": ["#eef2ff", "#2a3a96"],
    "--color-neutral-fg": ["#454f85", "#c9d3ff"],
    "--color-neutral-border": DIM,
    "--color-neutral-fill": ["#5c699f", "#4657b4"],
    "--color-success-fg": ["#17732f", "#5ee06a"],
    "--color-success-subtle": ["#ecf8ee", "#1b3a74"],
    "--color-success-border": ["#187a33", "#5ee06a"],
    "--color-warning-fg": ["#8f5200", "#ffb866"],
    "--color-warning-subtle": ["#fdf3e2", "#33376e"],
    "--color-warning-border": ["#a86500", "#ffab4a"],
    "--color-error-fg": ["#b82720", "#ff9c9c"],
    "--color-error-subtle": ["#fdeeed", "#3a2f78"],
    "--color-error-border": ["#d0342c", "#ff7b7b"],
    "--color-info-fg": ["#0a668a", "#6fd3ff"],
    "--color-info-subtle": ["#e8f6fc", "#1d3f8c"],
    "--color-info-border": ["#0d7ea8", "#6fd3ff"],
    "--color-icon-primary": ["#26348c", "#f4f6ff"],
    "--color-icon-secondary": ["#5c699f", "#a9b8f8"],
    "--color-icon-tertiary": ["#6f7cb8", "#8a9af0"],
    "--color-fg-default": ["#161d4a", "#ffffff"],
    "--color-fg-muted": ["#454f85", "#c9d3ff"],
    "--color-fg-subtle": ["#545e96", "#b7c4ff"],
    "--color-border-subtle": ["#a9b5e2", "#5b6ecb"],
    "--color-border-default": DIM,
    "--shadow-control-src": "0 0 #0000",
    "--shadow-surface-src": "0 0 #0000",
    "--shadow-overlay-src": "6px 6px 0 #00000059",
    "--shadow-tooltip-src": "6px 6px 0 #00000059",
    "--radius-level-meter": "0px",
    "--border-width-control": `${DOT}px`,
    "--border-width-button": `${DOT}px`,
    "--spacing-control-pad-mini": "14px",
    "--spacing-control-pad-small": "16px",
    "--spacing-control-pad-medium": "18px",
    "--spacing-control-pad-large": "22px",
    "--scrollbar-size": "12px",
    "--scrollbar-radius": "0",
    "--scrollbar-thumb": LINE,
    "--scrollbar-track": dither("var(--color-border-subtle)"),
    "--chart-dot": `${DOT}px`,
    "--chart-line-width": `${DOT * 2}px`,
    "--motion-steps": "4",
    "--ease-spin": "steps(8)",
    "--ease-pulse": "steps(2)",
    "--ease-ping": "steps(3)",
    "--ease-progress": "steps(12)",
  },
  components: {
    heading: { "level:1": { color: TITLE }, "level:2": { color: TITLE } },
    button: {
      "appearance:filled": { ...box(LINE), boxShadow: RAISED, ":hover": pointing(["#ffffff", "#2b2300"]), ":focus-visible": pointing(["#ffffff", "#2b2300"]), ":active": { boxShadow: PRESSED }, ":disabled": recolor(DIM) },
      "appearance:outlined": { ...box(LINE), ":hover": pointing(CURSOR), ":focus-visible": pointing(CURSOR), ":disabled": recolor(DIM) },
      "appearance:transparent": { ":hover": pointing(CURSOR), ":focus-visible": pointing(CURSOR) },
      "variant:secondary appearance:filled": { ":hover": pointing(CURSOR), ":focus-visible": pointing(CURSOR) },
      "variant:tertiary appearance:filled": { ":hover": pointing(CURSOR), ":focus-visible": pointing(CURSOR) },
    },
    "icon-button": {
      base: { borderRadius: "0" },
      "appearance:filled": { ...box(LINE), boxShadow: RAISED, ":active": { boxShadow: PRESSED }, ":disabled": recolor(DIM) },
      "appearance:outlined": { ...box(LINE), ":disabled": recolor(DIM) },
    },
    badge: { "variant:weak": { backgroundColor: "transparent" } },
    card: { base: WINDOW_BOX, selected: { "--color-primary-indicator": CURSOR } },
    "card-title": LABEL,

    checkbox: CHECKBOX,
    "checkbox-group-box": { ...CHECKBOX, invalid: { ...INVALID, ":disabled": recolor(DIM) } },
    "table-checkbox": CHECKBOX,
    radio: { base: { ...box(DIM), ":checked": recolor(TITLE), ":disabled": recolor(DIM) } },
    "radio-indicator": { base: { ...bordered(both((mode) => sprite(ROUND, { "#": DIM[mode] })), 1, 2), borderRadius: "0", ":checked": { borderImageSource: both((mode) => sprite(ROUND, { "#": LINE[mode] })) }, ":disabled": { borderImageSource: both((mode) => sprite(ROUND, { "#": DIM[mode] })) } } },
    "radio-dot": { base: { borderRadius: "0", backgroundColor: CURSOR, ":disabled": { backgroundColor: DIM } } },
    switch: { base: { ...box(LINE), borderRadius: "0", ":disabled": recolor(DIM) } },
    "switch-thumb": { base: { borderRadius: "0", backgroundColor: LINE, boxShadow: "none", ":checked": { backgroundColor: "var(--color-fg-on-primary)" }, ":disabled": { backgroundColor: DIM } } },
    // 라벨과 값이 모두 16px이라 가장 작은 칸에서는 겹친다. 라벨의 절반이 들어갈 만큼 키운다.
    input: { ...fieldVariants(OPEN_FIELD, { "--color-bg-surface": WINDOW, "--color-bg-subtle": READ_ONLY }), "size:mini floating": { height: "36px" } },
    // 글자 폭이 넓어, 좁은 칸에서 숫자가 잘리지 않게 버튼의 여백을 없앤다.
    "input-step-button": { base: { paddingInline: "0" } },
    // `big`과 `hero`는 컴포넌트가 바탕을 깔지 않으므로 여기서 깐다.
    select: { ...fieldVariants(FIELD_BOX, { backgroundColor: "var(--color-bg-surface)" }), "size:mini floating": { height: "36px" } },
    textarea: FIELD,
    autocomplete: FIELD,
    "tag-input": FIELD,
    "date-input": {
      // 16px 글자로 적은 "2026. 12. 24."이 들어가게 여백을 줄이고 모자란 만큼만 넓힌다. 더 넓히면 360px 화면에서 두 칸이 나란히 들어가지 않는다.
      base: { ...FIELD_BOX, gap: "0", paddingLeft: "6px", paddingRight: "2px" },
      invalid: INVALID,
      "size:mini": { minWidth: "142px" },
      "size:small": { minWidth: "146px" },
      disabled: { backgroundColor: "var(--color-bg-disabled)", "--color-bg-page": "var(--color-bg-disabled)" },
    },
    // 라벨은 윗선보다 6px 위에서 시작한다. 선부터 아래만 칸의 색으로 칠한다.
    "date-input-label": { base: { background: "linear-gradient(transparent 6px, var(--color-bg-page) 0)" } },
    "time-input": FIELD,
    // 라벨이 창과 같은 바탕색으로 윗선을 가린다.
    "search-box-field": { base: { ...FIELD_BOX, backgroundColor: "var(--color-bg-surface)" } },
    "chat-composer": { base: FIELD_BOX },
    "file-input": { base: { backgroundColor: "var(--color-bg-page)" } },
    "segmented-code-input-cell": { "variant:box": { ...box(DIM), backgroundColor: "var(--color-bg-page)" }, "variant:box active": recolor(TITLE), "variant:box invalid": INVALID },
    "number-input": FIELD,
    "field-label": LABEL,
    "input-label": LABEL,
    "select-label": LABEL,
    "textarea-label": LABEL,

    alert: { base: WINDOW_BOX },
    toast: { base: { ...NIGHT_WINDOW, boxShadow: "var(--shadow-overlay-src)", animation: OPENING, "::after": NEXT_MARK }, closing: { animation: "ui-fade-out 0s forwards" } },
    "action-toast": { base: { ...NIGHT_WINDOW, boxShadow: "var(--shadow-overlay-src)" } },
    tooltip: { base: { ...bordered(sprite(SINGLE, { "#": NIGHT.line }), 1, 1) } },
    "info-tooltip-content": { base: { ...bordered(sprite(SINGLE, { "#": NIGHT.line }), 1, 1) } },

    modal: { base: POPUP },
    "modal-title": LABEL,
    drawer: { base: WINDOW_BOX },
    "drawer-title": LABEL,
    "bottom-sheet": { base: WINDOW_BOX },
    "bottom-sheet-title": LABEL,
    "bottom-sheet-handle": { base: { borderRadius: "0", backgroundColor: LINE } },
    "command-palette": { base: POPUP },
    menu: { base: POPUP },
    "select-panel": { base: POPUP },
    "suggestion-panel": { base: POPUP },
    popover: { base: POPUP },
    "picker-panel": { base: POPUP },
    "modal-backdrop": BACKDROP,
    "drawer-backdrop": BACKDROP,
    "bottom-sheet-backdrop": BACKDROP,
    "command-palette-backdrop": BACKDROP,
    "action-toast-backdrop": BACKDROP,
    "lightbox-backdrop": { base: { background: "#0a0f33f2" } },

    "menu-item": { ...HOVER_ROW, danger: { ":hover": DANGER, ":focus-visible": DANGER } },
    "menu-label": LABEL,
    "select-option": { base: ROW, active: PICKED },
    "suggestion-option": { base: ROW, active: PICKED },
    "command-palette-item": { base: ROW, active: PICKED },
    // 창 위에서는 비활성의 바탕이 거의 보이지 않는다. 멈춘 회색 ▶로 지금 자리를 알린다.
    "side-nav-item": { base: ROW, current: PICKED, "current disabled": { ...pointing(DIM), animation: "none" } },
    "tree-view-item": { base: ROW, selected: PICKED },
    // 아랫선이 있는 자리는 왼쪽에 투명한 테두리를 두면 선의 끝이 비스듬히 깎인다.
    "list-item": { interactive: { paddingLeft: "10px" }, selected: PICKED },
    "tabs-tab": { base: { paddingLeft: "20px" }, selected: PICKED },
    "segmented-control": { base: box(LINE) },
    "segmented-control-indicator": { base: { backgroundColor: "var(--color-primary)", boxShadow: RAISED } },
    // 비활성은 고른 칸의 노란색까지 흐리게 덮는다.
    "segmented-control-option": {
      base: {
        ":checked": { color: "var(--color-fg-on-primary)" },
        ":disabled": { color: "var(--color-fg-disabled)", backgroundColor: "color-mix(in srgb, var(--color-bg-disabled) 85%, transparent)" },
      },
    },

    progress: { base: { ...box(LINE), height: "16px", borderRadius: "0", backgroundColor: "var(--color-bg-page)" } },
    // 막대는 블록처럼 쌓이고 선은 도트로 찍는다.
    "chart-marks": { base: { animation: "ui-chart-in 300ms steps(6)" }, "type:pie": { animation: "ui-chart-sweep 400ms steps(8)" } },
    "chart-bar": { base: { boxShadow: RAISED } },
    "chart-point": SQUARE,
    "chart-tooltip": { base: { ...box(LINE), animation: OPENING } },
    "progress-bar": { base: { borderRadius: "0", backgroundColor: "var(--color-success)", backgroundImage: GAUGE } },
    slider: { base: { ...SLIDER, ":disabled": SLIDER_OFF } },
    "range-slider": { base: SLIDER, disabled: SLIDER_OFF },
    "loading-overlay": { base: { background: COVER, backdropFilter: "none" } },
    "loading-overlay-indicator": { base: { ...WINDOW_BOX, backgroundColor: "var(--color-bg-surface)", flexDirection: "row", gap: "8px", padding: "4px 8px" } },
    skeleton: { base: { borderRadius: "0", background: dither("var(--color-border-subtle)") } },
    "table-header-cell": { base: { color: TITLE } },

    // 창의 테두리와 같은 굵기로 나누고, 잡으면 ▶와 같은 색이 된다. 가리키면 반투명하게 덮이므로 두 색으로 갈라지지 않게 가운데 선을 지운다.
    "split-pane-handle": {
      base: { backgroundColor: LINE, ":hover": { backgroundColor: "transparent" }, "::after": { backgroundColor: CURSOR } },
      "orientation:horizontal": { width: `${DOT}px` },
      "orientation:vertical": { height: `${DOT}px` },
    },

    // 32px 칸에는 16px 한글 두 글자가 들어가지 않는다.
    avatar: { base: { ...box(LINE), borderRadius: "0" }, "size:small": { fontSize: "12px" } },
    "avatar-count": SQUARE,
    // 겹치면 옆 칸이 글자를 가린다. 겹친 만큼 띄워 나란히 놓는다.
    "avatar-group": { base: { gap: "8px" } },
    "status-dot-mark": SQUARE,
    "info-tooltip": SQUARE,
    "empty-state-icon": SQUARE,
    "timeline-marker": SQUARE,
    "stepper-marker": SQUARE,
    "picker-day-marker": SQUARE,
    "chat-scroll-button": SQUARE,
    "chat-bubble": { base: box(LINE), plain: { border: "0", borderImageSource: "none" } },
    "speed-dial-trigger": { base: { ...box(LINE), borderRadius: "0" } },
    "speed-dial-action": { base: { ...box(LINE), borderRadius: "0" } },
    "lightbox-control": SQUARE,
    "kbd-key": { base: { ...box(DIM), ...PIXEL_TEXT, height: "20px" } },
    "code-block-line": { base: PIXEL_TEXT },
    "pagination-button": { base: PIXEL_TEXT, current: { color: TITLE } },
    "code-diff-lines": { base: PIXEL_TEXT },
  },
  // 고대비에서 비활성인 채 고른 것을 알리는 굵은 선이 2px 테두리에 겹쳐 묻히므로 안쪽으로 한 겹 더 긋는다.
  // Firefox는 고대비에서 그라데이션을 그리지 않아 날짜 라벨 뒤로 테두리가 비친다. 색으로 채운다.
  // 읽기 전용인 날짜 칸은 라벨 뒤까지 창과 같은 바탕이 된다.
  css: `[data-ui="date-input"]:not([data-disabled]):has(input:read-only):theme { --color-bg-page: var(--color-bg-table-row-plain); }
@media (forced-colors: active) {
[data-ui="toggle-button"][data-pressed][data-pressed]:disabled:theme { outline-offset: -4px !important; }
[data-ui="date-input-label"][data-ui]:theme { background: Canvas; }
}`,
});
