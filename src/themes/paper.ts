import { defineTheme, type ComponentStyles, type StyleRule } from "@/theme";

import { lineIcons } from "./line-icons";
import { svgUrl } from "./svg-url";

type Pair = [light: string, dark: string];

/** 인쇄된 먹선. 라이트는 갱지에 찍은 먹, 다크는 칠판에 그은 분필이다. */
const INK: Pair = ["#26251f", "#eef1e6"];
/** 칸을 나누는 가는 선. */
const RULE: Pair = ["#8d897b", "#7f9a8b"];
const FAINT_RULE: Pair = ["#c9c5b6", "#4c6a5c"];
const SHEET: Pair = ["#fbfaf4", "#2a4439"];
/** 채점과 인주. 다크에서는 분홍 분필이다. */
const RED: Pair = ["#cf2e24", "#ff9d92"];
/** 볼펜과 스탬프 잉크. 다크에서는 노란 분필이다. */
const PEN: Pair = ["#23429b", "#f3dc7c"];
/** 형광펜. 다크에서는 노란 분필을 뉘어 옅게 칠한다. */
const MARKER: Pair = ["#ffe95c", "#5d6a3c"];
const OFF: Pair = ["#a8a496", "#6d8579"];
/** 포스트잇은 두 모드 모두 노랗다. */
const NOTE = { paper: "#ffec8a", ink: "#2b2a22", muted: "#6a6136" };

const HAND = '"Nanum Pen Script", var(--font-body)';

/** 칸의 크기에 맞춰 늘어나는 그림. 선의 굵기는 늘어나지 않는다. */
const stretched = (body: string): string =>
  svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none">${body}</svg>`);
const both = (draw: (mode: 0 | 1) => string): Pair => [draw(0), draw(1)];
const stroke = (color: string, width: number, path: string): string =>
  `<path fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" d="${path}"/>`;
const fullSize = (image: string | Pair): StyleRule => ({ backgroundImage: image, backgroundRepeat: "no-repeat", backgroundSize: "100% 100%", backgroundColor: "transparent" });

/** 색연필로 한 번에 두른 동그라미. 시작과 끝이 어긋난다. */
const CIRCLED = fullSize(both((mode) => stretched(stroke(RED[mode], 2.2, "M63 7C33 0 6 18 4 48C2 80 27 97 55 95C83 93 98 72 96 45C94 19 71 3 38 10"))));
/**
 * 형광펜으로 한 번 그은 자국. 양 끝이 비뚤다. 다크에서는 옅게 문지르고 아래에 분필로 밑줄을 긋는다.
 * 빨강을 비롯한 상태 색 글자가 이 위에 놓이므로 다크의 바탕을 이보다 밝히면 대비가 모자란다.
 */
const HIGHLIGHTED = fullSize([
  stretched(`<path fill="${MARKER[0]}" d="M.8 13L99.4 7L99 60L99.6 91L.4 95L1 45z"/>`),
  stretched(`<path fill="#404b24" d="M.8 6L99.4 4L99 60L99.6 91L.4 93L1 45z"/>${stroke(PEN[1], 1.5, "M1 93.5C30 91.5 66 94 99 91.5")}`),
]);

/** 네모 칸 밖으로 삐져나온 표시. 배경은 칸을 넘지 못하므로 테두리 그림을 칸보다 크게 그린다. 칸의 선은 윤곽선이 맡는다. */
const marked = (path: string): StyleRule => ({
  borderImageSource: both((mode) => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36">${stroke(RED[mode], 3.2, path)}</svg>`)),
  borderImageSlice: "0 fill",
  borderImageWidth: "0",
  borderImageOutset: "3",
  backgroundColor: SHEET,
});
const TICK = marked("M9 17C12 20 14 23 16 28C19 20 25 9 33 4");
const DASH = marked("M8 19C14 17 22 18 29 16");
const BOX: StyleRule = { borderColor: "transparent", outline: both((mode) => `1.5px solid ${INK[mode]}`), outlineOffset: "-1.5px", borderRadius: "1px", backgroundColor: SHEET, color: "transparent", "--color-fg-on-primary": "transparent" };
const CHECKBOX = { base: { ...BOX, ":checked": TICK, ":disabled": { opacity: "0.4" } }, indeterminate: DASH };

/** 음각 도장. 가장자리 안쪽에 흰 선이 한 줄 돈다. */
const sealEdge = (color: "primary" | "error") => `inset 0 0 0 2px var(--color-${color}), inset 0 0 0 3px color-mix(in srgb, var(--color-fg-on-${color}) 70%, transparent)`;
/** 도장을 찍듯 눌린다. */
const STAMPED: StyleRule = { scale: "0.96", translate: "0 1px" };

/** 인주로 찍은 '인'. 끄면 도장을 찍을 자리만 점선으로 남는다. */
const SEAL = both((mode) => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="${RED[mode]}"/><g fill="none" stroke="${["#ffffff", "#1d332a"][mode]}" stroke-width="2" stroke-linecap="round"><circle cx="9.3" cy="8.6" r="2.7"/><path d="M15.6 5v8.6M7.4 14v3.8h8.6"/></g></svg>`));
const SEAL_SPOT = both((mode) => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="none" stroke="${RULE[mode]}" stroke-width="2" stroke-dasharray="3.6 3"/></svg>`));
/** 컴퓨터용 사인펜으로 칠한 자국. 칸을 조금 넘친다. */
const FILLED_IN = both((mode) => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 28" preserveAspectRatio="none"><path fill="${INK[mode]}" d="M10 1C15 .5 19 5 18.6 13C19.4 21 15.5 27.6 10.4 27C4.5 27.8 .8 22 1.4 14C.6 6 4.6 .6 10 1z"/></svg>`));

const inkLine = (width: string): Pair => [`${width} ${INK[0]}`, `${width} ${INK[1]}`];
/** 서식의 굵은 바깥선. */
const FRAME: StyleRule = { border: inkLine("1.5px solid") };
const DROP: Pair = ["0 1px 2px #26251f1f, 0 10px 28px #26251f33", "0 1px 2px #00000066, 0 10px 28px #00000080"];
/** 모서리에 비스듬히 박힌 스테이플러 심. */
const STAPLE: StyleRule = {
  position: "absolute",
  top: "8px",
  left: "4px",
  width: "13px",
  height: "3px",
  borderRadius: "1px",
  rotate: "-38deg",
  background: ["linear-gradient(#d9dbdc, #8f9496)", "linear-gradient(#e3e6e6, #9da4a3)"],
  boxShadow: "0 1px 1px #00000040",
  pointerEvents: "none",
};
/** 난수로 만든 무늬를 한 가지 색으로 칠한다. 이어 붙여도 이음매가 보이지 않는다. strength는 진하기, cut은 비울 만큼이다. */
const grain = (id: string, frequency: string, color: string, strength: number, cut: number): string =>
  `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${frequency}" numOctaves="3" seed="8" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 ${color.split(" ").join(" 0 0 0 0 ")} ${strength} 0 0 0 ${-cut}"/></filter><rect width="100%" height="100%" filter="url(#${id})"/>`;
/** 갱지의 고운 알갱이와 섬유 티끌, 칠판에 남은 분필 자국. 글이 놓이는 카드와 창에는 깔지 않는다. */
const TEXTURE: Pair = [
  svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="280" height="280">${grain("a", ".03", ".45 .38 .2", 0.3, 0.13)}${grain("b", ".75", ".35 .3 .18", 0.24, 0.09)}<g fill="none" stroke-linecap="round" stroke-width=".7"><path stroke="#5f5133" stroke-opacity=".3" d="M125 153q1.6 -0.7 3.2 -1.7M54 140q-2.6 -2.2 -3.5 -3.7M30 218q0.7 0.1 -0.6 -1.6M177 167q0.5 -0.2 0.9 1.3M56 69q1.6 1 3.5 0.7M142 174q-2.3 -0.4 -4.5 0M267 267q0.9 -2.5 2.5 -4M82 24q0.9 -1.9 0.3 -3.3M257 228q2 -0.1 2.4 0M263 110q2.5 0.5 3.9 1.9M29 93q1.6 -1.1 4.8 -1.1M32 22q0.5 -1.2 0.7 -2.2M56 198q0.7 1.5 3 3.2M62 77q2.1 0.3 5 -0.9M61 109q0.5 -0.8 2.7 -3.5M62 74q-0.2 -2.3 0.4 -3M30 159q-0.2 2 0.2 4.2M257 133q-3 -1.9 -4.8 -2.4M244 220q0.5 2.1 0 2.4M58 255q1.4 -2.2 3.1 -2.9M16 258q-0.3 3 0.3 4.7M162 83q0.2 1.6 2.1 4.2M153 229q-0.2 -1.5 -2.1 -1.8M10 77q-1.5 0 -1.7 0.6M156 40q-0.8 2.4 -3.6 4.2M187 159q-0.4 1.5 1.1 1.3M190 258q2.1 0.8 4.3 0.6M90 268q2.2 1.7 3.5 1.8M199 190q0.5 -2.3 1.5 -5.4M242 234q-1.5 1.4 -4.4 2.5M170 106q-2.7 -0.8 -3.7 -2.1M266 237q0.2 -1.4 -0.5 -3.2M121 226q1.2 1.4 4.2 2.4M132 66q-0.4 -0.9 -1.2 -3.5"/><path stroke="#ffffff" stroke-opacity=".6" d="M73 9q-1.3 1.5 -1.4 4.3M243 179q-2.9 1.3 -5.1 2M58 119q1.7 -2.9 1.9 -5.3M159 89q1.9 2.1 2.4 2.8M192 255q-0.3 0.7 -0.4 2.2M62 114q-1.7 -0.6 -2.6 -2.6M263 125q1.5 -0.5 1.5 0.7M192 155q-1.9 1.6 -1.8 4.7M125 12q-0.1 -2 1.2 -2.3M171 123q-0.9 -0.7 -3.1 -3.2M185 58q-2.1 0.1 -2.3 0.4M193 53q0.2 1.6 -0.4 3M167 204q-1.2 0.7 -4 3.1M250 195q1.5 2.1 2.4 2.6M105 155q2.7 -1.8 3.7 -3.5M177 60q-0.2 -2.1 -0.9 -5.1"/></g></svg>`),
  svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640">${grain("a", ".004 .012", ".93 .95 .9", 0.24, 0.095)}${grain("b", ".7", ".93 .95 .9", 0.12, 0.05)}</svg>`),
];

/** 책상에 놓인 종이. 떠 있는 것보다 얕은 그림자를 드리운다. */
const LYING: Pair = ["0 1px 1px #26251f1a, 0 4px 8px -4px #26251f33", "0 1px 1px #0000004d, 0 4px 8px -4px #00000066"];
const SHEET_OF_PAPER: StyleRule = { ...FRAME, boxShadow: DROP };

/** 서식의 빈칸. 적은 글은 볼펜 색이다. */
const FIELD: StyleRule = { borderColor: RULE, "--color-fg-default": PEN, ":focus-within": { borderColor: PEN } };
const INVALID: StyleRule = { borderColor: "var(--color-border-danger)", ":focus-within": { borderColor: "var(--color-border-danger)" } };
const FIELDS = { base: FIELD, invalid: INVALID };
/** 밑줄만 있는 `line`에는 상자를 두르지 않는다. */
const FIELD_VARIANTS = {
  base: { "--color-fg-default": PEN },
  ...Object.fromEntries((["box", "big", "hero"] as const).flatMap((variant) => [
    [`variant:${variant}`, FIELD],
    [`variant:${variant} invalid`, INVALID],
    // 라벨이 윗선에 끼는 칸은 컴포넌트가 직접 선을 그린다.
    [`variant:${variant} floating`, { borderColor: "transparent", ":focus-within": { borderColor: "transparent" } }],
  ])),
} satisfies ComponentStyles["input"];
const FIELD_LABEL = { base: { color: INK, fontWeight: "600" } };
/** 도움말 앞에 붙는 당구장 표시. */
const REMARK = { base: { "::before": { content: '"※ "' } } };
/** 왼쪽에서 오른쪽으로 한 번 긋는다. */
const PICKED: StyleRule = { ...HIGHLIGHTED, animation: "ui-highlight 160ms ease-out", color: INK, "--color-fg-muted": INK, "--color-fg-subtle": INK, "--color-icon-secondary": INK };
const PICKED_DANGER: StyleRule = { ...PICKED, color: "var(--color-error-fg)", "--color-icon-secondary": "var(--color-error-fg)" };
const SQUARE = { base: { borderRadius: "0" } };

/** 눈금자. 큰 눈금 사이에 작은 눈금이 네 개씩 들어간다. */
const RULER = both((mode) => `repeating-linear-gradient(90deg, ${INK[mode]} 0 1px, transparent 1px 30px) 0 0 / 100% 100% no-repeat, repeating-linear-gradient(90deg, ${RULE[mode]} 0 1px, transparent 1px 6px) 0 0 / 100% 60% no-repeat`);
const SLIDER: StyleRule = {
  "--slider-track-height": "12px",
  "--slider-track-radius": "0",
  "--slider-track-filled": both((mode) => ["#ffe95ccc", "#f3dc7c80"][mode]!),
  "--slider-track-rest": "transparent",
  "--slider-track-pattern": RULER,
  "--slider-thumb-width": "8px",
  "--slider-thumb-height": "24px",
  "--slider-thumb-radius": "1px",
  "--slider-thumb-border": RED,
  "--slider-thumb-background": RED,
  "--slider-mark-height": "20px",
};
const SLIDER_OFF: StyleRule = { "--slider-track-filled": "var(--color-bg-disabled)", "--slider-thumb-border": OFF, "--slider-thumb-background": OFF, "--slider-mark": OFF };

/** 연필로 비스듬히 칠한 자리. */
const hatch = (color: string) => `repeating-linear-gradient(-52deg, ${color} 0 1.5px, transparent 1.5px 4px)`;

/**
 * 갱지에 인쇄한 시험지와 관공서 서식. 색연필 동그라미, 인주 도장, 형광펜, 원고지 칸, 포스트잇으로 상태를 나타낸다.
 * 다크는 칠판이다. 오래 읽는 본문과 표는 반듯하게 두고 손으로 남긴 표시만 비뚤게 그린다.
 */
export const paper = defineTheme({
  name: "paper",
  accent: PEN,
  neutral: ["#7d796b", "#7f9a8b"],
  success: ["#2c7a3f", "#a5dc9a"],
  warning: ["#b26a00", "#f5b963"],
  error: RED,
  info: ["#1f6f93", "#a4d4ee"],
  radius: "none",
  font: '"Noto Serif KR Variable", "Noto Serif KR", "Nanum Myeongjo", AppleMyungjo, Batang, serif',
  motion: "fast",
  icons: lineIcons(1.75, "round"),
  tokens: {
    "--color-bg-page": ["#e9e6da", "#1d332a"],
    "--image-page": TEXTURE,
    "--color-bg-surface": SHEET,
    "--color-bg-subtle": ["#f0ede2", "#35534a"],
    "--color-bg-muted": ["#e2dece", "#41625a"],
    "--color-bg-table-header": ["#ebe8dc", "#35534a"],
    "--color-bg-table-row-plain": SHEET,
    "--color-bg-table-row-even": SHEET,
    "--color-bg-table-row-odd": ["#f4f2e8", "#2f4b40"],
    "--color-bg-table-row-hover": ["#e8e4d3", "#1f362c"],
    "--color-bg-table-row-selected": ["#fff7bf", "#404b24"],
    "--color-bg-table-row-selected-hover": ["#fff1a0", "#374120"],
    "--color-bg-faint": ["#f4f2e8", "#2f4b40"],
    "--color-bg-disabled": ["#e6e3d7", "#34504a"],
    "--color-neutral-subtle": ["#f0ede2", "#35534a"],
    "--color-neutral-fg": ["#57544a", "#c5d2c7"],
    "--color-neutral-border": RULE,
    "--color-neutral-fill": ["#6b675a", "#5b7a6c"],
    "--color-primary-subtle": ["#e8ebf2", "#415236"],
    "--color-button-secondary-hover": ["#dbe1ee", "#384830"],
    "--color-border-faint": ["#dcd8ca", "#42604f"],
    "--color-border-subtle": FAINT_RULE,
    "--color-border-default": RULE,
    "--color-border-table-cell": FAINT_RULE,
    "--color-border-table-header": INK,
    "--color-border-table-row-dashed": RULE,
    "--color-focus-danger": RED,
    "--color-error-fg": ["#ba1712", "#ffa79d"],
    "--color-error-border": ["#e08a7f", "#a8635c"],
    "--color-fg-default": INK,
    "--color-fg-muted": ["#57544a", "#d0dbd1"],
    "--color-fg-subtle": ["#605d53", "#b3c4b8"],
    "--color-bg-tooltip": ["#ffffff", "#f7f5ea"],
    "--color-fg-tooltip": ["#26251f", "#26251f"],
    "--color-bg-toast": "#23392f",
    "--color-fg-toast": "#eef1e6",
    "--shadow-control-src": "0 0 #0000",
    "--shadow-surface-src": "0 0 #0000",
    "--shadow-overlay-src": DROP,
    "--shadow-tooltip-src": DROP,
    "--scrollbar-radius": "0",
  },
  components: {
    heading: {
      "level:1": { width: "fit-content", paddingBottom: "0.15em", borderBottom: inkLine("4px double") },
      "level:2": { "::before": { content: '"□ "' } },
    },
    button: {
      base: { ":active": STAMPED },
      "variant:primary appearance:filled": { boxShadow: sealEdge("primary") },
      "variant:danger appearance:filled": { boxShadow: sealEdge("error") },
      "variant:secondary appearance:filled": { borderWidth: "1.5px", borderStyle: "solid", borderColor: INK, backgroundColor: SHEET, color: INK, ":hover": { backgroundColor: "var(--color-bg-subtle)" } },
    },
    "icon-button": { base: { ":active": STAMPED } },
    badge: {
      base: { rotate: "-2deg", fontWeight: "700", letterSpacing: "0.04em" },
      "variant:weak": { backgroundColor: "transparent", borderWidth: "1.5px", borderColor: "currentColor" },
    },
    card: {
      base: { borderColor: ["#cfcbbb", "#4c6a5c"], boxShadow: LYING },
      "variant:elevated": { border: inkLine("1px solid"), boxShadow: both((mode) => [1, 2].map((step) => `${step * 4}px ${step * 4}px 0 -1px ${SHEET[mode]}, ${step * 4}px ${step * 4}px 0 0 ${RULE[mode]}`).join(", ")) },
      selected: { "--color-primary-indicator": RED },
    },

    checkbox: { base: CHECKBOX.base, "variant:circle": { borderRadius: "50%" } },
    "checkbox-group-box": { ...CHECKBOX, invalid: { outlineColor: RED } },
    "table-checkbox": CHECKBOX,
    radio: { base: { borderColor: "transparent", backgroundColor: "transparent", ":hover": { backgroundColor: "var(--color-bg-subtle)" }, ":checked": { borderColor: INK, backgroundColor: "transparent" }, ":disabled": { borderColor: "transparent" } } },
    "radio-indicator": { base: { width: "14px", borderWidth: "1.5px", borderColor: RED, backgroundColor: "transparent", ":checked": { borderColor: RED }, ":disabled": { borderColor: OFF } } },
    "radio-dot": { base: { width: "16px", height: "21px", background: both((mode) => `${FILLED_IN[mode]} center / 100% 100% no-repeat`), ":checked": { scale: "1" }, ":disabled": { opacity: "0.4" } } },
    switch: { base: { border: inkLine("1px solid"), borderRadius: "0", backgroundColor: SHEET, ":checked": { backgroundColor: SHEET }, ":disabled": { borderColor: OFF } } },
    "switch-thumb": { base: { borderRadius: "50%", boxShadow: "none", background: both((mode) => `${SEAL_SPOT[mode]} center / contain no-repeat`), ":checked": { background: both((mode) => `${SEAL[mode]} center / contain no-repeat`), rotate: "-8deg" }, ":disabled": { opacity: "0.45" } } },
    "segmented-control": { base: { borderColor: RULE } },
    "segmented-control-indicator": { base: CIRCLED },
    // 동그라미는 옵션의 뒤에 있다. 비활성은 종이 색으로 덮어 흐리게 한다.
    "segmented-control-option": { base: { ":disabled": { backgroundColor: `color-mix(in srgb, var(--color-bg-surface) 55%, transparent)` } } },

    input: FIELD_VARIANTS,
    select: FIELD_VARIANTS,
    textarea: FIELDS,
    autocomplete: FIELDS,
    "tag-input": FIELDS,
    "date-input": FIELDS,
    "time-input": { base: FIELD },
    "number-input": FIELDS,
    "chat-composer": { base: FIELD },
    "segmented-code-input-cell": {
      base: { color: PEN, fontFamily: HAND, fontSize: "30px", fontWeight: "400" },
      "variant:box": { borderColor: RED, backgroundColor: SHEET },
      "variant:box active": { borderColor: PEN },
      // 원고지 칸은 평소에도 빨간 선이다. 틀리면 칸을 물들이고 빨간 펜으로 적는다.
      invalid: { color: "var(--color-fg-danger)" },
      "variant:box invalid": { borderColor: "var(--color-border-danger)", backgroundColor: "var(--color-error-subtle)" },
    },
    "field-label": FIELD_LABEL,
    "input-label": FIELD_LABEL,
    "select-label": FIELD_LABEL,
    "textarea-label": FIELD_LABEL,
    "field-message": REMARK,
    "input-help": REMARK,
    "select-help": REMARK,
    "textarea-help": REMARK,

    alert: { base: { borderWidth: "3px", borderStyle: "double", borderColor: "currentColor", backgroundColor: SHEET } },
    toast: {
      base: {
        "--color-bg-toast": NOTE.paper,
        "--color-fg-toast": NOTE.ink,
        "--color-fg-toast-muted": NOTE.muted,
        "--color-fg-toast-hover": NOTE.ink,
        "--color-toast-tone-success": "#2c7a3f",
        "--color-toast-tone-danger": "#b3261c",
        "--color-toast-tone-info": "#1f6f93",
        backgroundImage: "linear-gradient(#0000000f, transparent 14px)",
        width: "fit-content",
        minWidth: "min(240px, calc(100vw - 32px))",
        maxWidth: "min(440px, calc(100vw - 32px))",
        marginInline: "auto",
        paddingBlock: "18px",
        rotate: "-1.5deg",
        boxShadow: "0 1px 1px #00000026, 2px 10px 14px -4px #0000004d",
      },
    },
    "toast-message": { base: { fontFamily: HAND, fontSize: "21px", lineHeight: "1.1" } },
    tooltip: { base: { boxShadow: "inset 0 0 0 2px var(--color-bg-tooltip), inset 0 0 0 3px #cf2e24, 0 2px 6px #00000033", padding: "6px 10px" } },
    "info-tooltip-content": { base: { boxShadow: "inset 0 0 0 2px var(--color-bg-tooltip), inset 0 0 0 3px #cf2e24, 0 2px 6px #00000033" } },

    modal: { base: { ...SHEET_OF_PAPER, "::before": STAPLE } },
    drawer: { base: { borderLeft: inkLine("1.5px solid") } },
    "bottom-sheet": { base: { borderTop: inkLine("1.5px solid") } },
    "command-palette": { base: SHEET_OF_PAPER },
    menu: { base: SHEET_OF_PAPER },
    "select-panel": { base: SHEET_OF_PAPER },
    "suggestion-panel": { base: SHEET_OF_PAPER },
    popover: { base: SHEET_OF_PAPER },
    "picker-panel": { base: SHEET_OF_PAPER },
    "loading-overlay": { base: { backgroundColor: ["#fbfaf4cc", "#2a4439cc"] } },

    "menu-item": { base: { ":hover": PICKED, ":focus-visible": PICKED }, danger: { ":hover": PICKED_DANGER, ":focus-visible": PICKED_DANGER } },
    "select-option": { active: PICKED },
    "suggestion-option": { active: PICKED },
    "command-palette-item": { active: PICKED },
    "side-nav-item": { current: { ...PICKED, fontWeight: "700" } },
    "tree-view-item": { selected: PICKED },
    "list-item": { selected: PICKED },
    "picker-day": { base: { "--color-bg-muted": MARKER }, selected: { "--color-fg-on-primary": INK } },
    "picker-day-marker": { selected: { ...CIRCLED, animation: "ui-pencil 200ms ease-out" } },
    "picker-month": { between: { backgroundColor: MARKER, color: INK }, selected: { ...CIRCLED, color: INK } },
    "pagination-button": { current: { ...CIRCLED, borderColor: "transparent", color: INK } },
    "tabs-list": { base: { borderColor: INK } },
    "tabs-tab": {
      base: { border: "1px solid transparent", borderRadius: "4px 4px 0 0", paddingInline: "14px" },
      selected: { borderColor: INK, borderBottomColor: SHEET, backgroundColor: SHEET, color: INK, fontWeight: "700" },
    },

    table: { base: { borderBlock: inkLine("2px solid") } },
    "table-header-cell": { base: { color: INK, fontWeight: "700" } },
    progress: { base: { height: "12px", borderRadius: "0", border: inkLine("1px solid"), backgroundColor: SHEET } },
    "progress-bar": { base: { borderRadius: "0", backgroundColor: "transparent", backgroundImage: hatch("var(--color-primary)") } },
    slider: { base: { ...SLIDER, ":disabled": SLIDER_OFF } as StyleRule },
    "range-slider": { base: SLIDER, disabled: SLIDER_OFF },
    skeleton: { base: { borderRadius: "0", backgroundColor: "transparent", backgroundImage: hatch("var(--color-border-subtle)") } },

    avatar: { base: { borderRadius: "0", border: inkLine("1px solid"), boxShadow: ["inset 0 0 0 2px #ffffff", "inset 0 0 0 2px #eef1e6"] } },
    "avatar-count": SQUARE,
    // 네모로 겹치면 옆 칸이 글자와 테두리를 가린다. 겹친 만큼 띄워 나란히 놓는다.
    "avatar-group": { base: { gap: "12px" } },
    "chat-bubble": {
      "side:sent": { backgroundColor: NOTE.paper, color: NOTE.ink, borderRadius: "0", boxShadow: "1px 4px 6px -2px #00000040" },
      "side:received": { backgroundColor: SHEET, border: inkLine("1px solid"), borderRadius: "0" },
      plain: { border: "0", backgroundColor: "transparent" },
    },
    "kbd-key": { base: { backgroundColor: SHEET, borderColor: RULE } },
    chip: { base: { borderRadius: "0" }, selected: { backgroundColor: MARKER, borderColor: INK, color: INK } },
    "toggle-button": { pressed: { backgroundColor: MARKER, borderColor: INK, color: INK, ":disabled": { backgroundColor: "var(--color-bg-disabled)", borderColor: OFF, color: "var(--color-fg-disabled)" } } },
    "speed-dial-trigger": { base: { boxShadow: `${sealEdge("primary")}, 0 6px 14px #00000040` } },
    "stepper-marker": { base: { borderRadius: "50%" } },
  },
});
