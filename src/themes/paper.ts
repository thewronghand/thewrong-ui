import { defineTheme, type ComponentStyles, type StyleRule } from "@/theme";

import { DRAWN_PATHS } from "./drawn-icons";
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
/** 다크에서 노란 분필을 옅게 문지른 바탕. 빨강을 비롯한 상태 색 글자가 놓이므로 이보다 밝히면 대비가 모자란다. */
const RUBBED = "#404b24";
const OFF: Pair = ["#a8a496", "#6d8579"];
/** 포스트잇은 두 모드 모두 노랗다. */
const NOTE = { paper: "#ffec8a", ink: "#2b2a22", muted: "#6a6136" };
/** 빈칸에 적은 글. 다크의 밝은 쪽지에서는 노란 분필이 묻히므로 쪽지가 정한 `--paper-pen`을 쓴다. */
const WRITTEN: Pair = [PEN[0], `var(--paper-pen, ${PEN[1]})`];
const blend = (color: string, amount: number, base: string) => `color-mix(in oklab, ${color} ${amount}%, ${base})`;
/**
 * 다크에서도 바탕이 밝은 쪽지(툴팁, 토스트) 안의 색. 분필 색은 묻히므로 쪽지의 글자색을 섞어 짙게 하고, 제 바탕을 가진 것은 쪽지의 바탕에서 만든다.
 * 이어받은 테마가 쪽지의 색을 바꾸면 함께 바뀐다. 글자색만 바꾸면 제 바탕을 가진 것의 글이 묻히므로, 컴포넌트가 글을 놓는 바탕을 모두 함께 적는다.
 */
const onNote = (note: "tooltip" | "toast"): StyleRule => {
  const [ink, sheet] = [`var(--color-fg-${note})`, `var(--color-bg-${note})`];
  const inDark: Record<string, string> = {
    "fg-default": ink,
    "fg-muted": blend(ink, 80, sheet),
    "fg-subtle": blend(ink, 80, sheet),
    "neutral-fg": blend(ink, 80, sheet),
    "fg-disabled": blend(ink, 60, sheet),
    "fg-accent": blend("var(--color-primary)", 35, ink),
    "primary-fg": blend("var(--color-primary)", 35, ink),
    "fg-danger": blend("var(--color-error)", 40, ink),
    "focus-primary": blend("var(--color-primary)", 35, ink),
    "focus-danger": blend("var(--color-error)", 40, ink),
    "primary-indicator": blend("var(--color-primary)", 35, ink),
    "icon-primary": blend(ink, 90, sheet),
    "icon-secondary": blend(ink, 70, sheet),
    "icon-tertiary": blend(ink, 70, sheet),
    "border-default": blend(ink, 40, sheet),
    "border-subtle": blend(ink, 25, sheet),
    "bg-page": blend(ink, 10, sheet),
    "bg-surface": sheet,
    "bg-subtle": blend(ink, 6, sheet),
    "bg-muted": blend(ink, 10, sheet),
    "bg-faint": blend(ink, 3, sheet),
    "bg-disabled": blend(ink, 10, sheet),
    "bg-table-header": blend(ink, 6, sheet),
    "bg-table-row-plain": sheet,
    "bg-table-row-even": sheet,
    "bg-table-row-odd": blend(ink, 3, sheet),
    "bg-table-row-hover": blend(ink, 10, sheet),
    "bg-table-row-selected": blend("var(--color-primary)", 25, sheet),
    "bg-table-row-selected-hover": blend("var(--color-primary)", 35, sheet),
    "neutral-subtle": blend(ink, 6, sheet),
    "primary-subtle": blend("var(--color-primary)", 12, sheet),
    "button-secondary-hover": blend(ink, 6, sheet),
    "button-secondary-active": blend(ink, 10, sheet),
    "error-muted": blend("var(--color-error)", 20, sheet),
    "error-surface": blend("var(--color-error)", 12, sheet),
    ...Object.fromEntries((["success", "warning", "error", "info"] as const).flatMap((status) => [
      [`${status}-fg`, blend(`var(--color-${status})`, 40, ink)],
      [`${status}-subtle`, blend(`var(--color-${status})`, 12, sheet)],
    ])),
  };
  return Object.fromEntries(Object.entries(inDark).map(([name, color]) => [`--color-${name}`, ["inherit", color]])) as StyleRule;
};

const HAND = '"Nanum Pen Script", var(--font-body)';

const both = (draw: (mode: 0 | 1) => string): Pair => [draw(0), draw(1)];
const stroke = (color: string, width: number, path: string): string =>
  `<path fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" d="${path}"/>`;
const fullSize = (image: string | Pair): StyleRule => ({ backgroundImage: image, backgroundRepeat: "no-repeat", backgroundSize: "100% 100%", backgroundColor: "transparent" });

/** 알갱이의 크기와, 빈틈이 생기는 정도. 숫자가 클수록 잘고, 빈틈이 또렷하다. */
const GRAIN = { pencil: [0.62, -5, 3.75], chalk: [0.6, -3.6, 2.8], marker: [".012 .35", -1.6, 1.75], ink: [0.35, -2.4, 2.35] } as const;
/**
 * 손으로 그은 선의 결. 가장자리를 조금 흔들고 알갱이만큼 비운다. 라이트는 색연필, 다크는 분필이다.
 * `body`는 도형 하나여야 한다.
 */
const drawn = (mode: 0 | 1, body: string, grain: keyof typeof GRAIN = mode ? "chalk" : "pencil"): string => {
  const [size, contrast, fill] = GRAIN[grain];
  return `<filter id="g" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".25" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="1.2" xChannelSelector="R" yChannelSelector="G" result="line"/><feTurbulence type="fractalNoise" baseFrequency="${size}" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${contrast} 0 0 0 ${fill}"/><feComposite in="line" operator="in"/></filter><g filter="url(#g)">${body}</g>`;
};
/** 늘어나는 그림에 결을 입힌다. 결까지 늘어나지 않도록 늘어나는 그림을 안쪽에 둔다. */
const stretchedDrawn = (mode: 0 | 1, body: string, grain?: keyof typeof GRAIN): string =>
  svgUrl(`<svg xmlns="http://www.w3.org/2000/svg">${drawn(mode, `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${body}</svg>`, grain)}</svg>`);

/** 색연필로 한 번에 두른 동그라미. 시작과 끝이 어긋난다. */
const CIRCLED = fullSize(both((mode) => stretchedDrawn(mode, stroke(RED[mode], 2.6, "M63 7C33 0 6 18 4 48C2 80 27 97 55 95C83 93 98 72 96 45C94 19 71 3 38 10"))));
/**
 * 형광펜으로 한 번 그은 자국. 양 끝이 비뚤다. 다크에서는 옅게 문지르고 아래에 분필로 밑줄을 긋는다.
 * 빨강을 비롯한 상태 색 글자가 이 위에 놓이므로 다크의 바탕을 이보다 밝히면 대비가 모자란다.
 */
const HIGHLIGHTED = fullSize([
  stretchedDrawn(0, `<path fill="${MARKER[0]}" d="M.8 13L99.4 7L99 60L99.6 91L.4 95L1 45z"/>`, "marker"),
  svgUrl(`<svg xmlns="http://www.w3.org/2000/svg"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path fill="${RUBBED}" d="M.8 6L99.4 4L99 60L99.6 91L.4 93L1 45z"/></svg>${drawn(1, `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${stroke(PEN[1], 2.2, "M1 92C30 90 66 93 99 90")}</svg>`)}</svg>`),
]);

/**
 * 손으로 그은 테두리. 원래 테두리는 투명한 그림으로 가리고, 그 색을 물려받은 테두리를 결 모양으로 오려 덧그린다.
 * 색을 그림에 적지 않으므로 오류, 포커스, 비활성의 테두리색이 그대로 보인다. 고대비에서는 forced-colors.css가 그림을 빼 원래 테두리가 드러난다.
 * 안쪽을 자르는(`overflow: hidden`) 칸에서는 덧그린 선이 잘리고, `<input>`은 의사 요소를 그리지 않는다. 그런 칸에는 `frame`을 쓴다.
 */
const edge = (width: number, shape: "square" | "circle" = "square"): StyleRule => ({
  // 덧그린 선의 기준이 되게 한다. position과 translate는 앱이 클래스로 정하는 일이 많아 건드리지 않는다.
  perspective: "1px",
  borderImage: "linear-gradient(transparent, transparent) 1",
  // 칸 안의 표시(라디오의 칠한 자국, 스위치의 손잡이)가 선 위에 놓이도록 앞쪽 의사 요소를 쓴다.
  "::before": lineAlong(width, "-1.5px", shape),
});
const lineAlong = (width: number, inset: string, shape: "square" | "circle" = "square"): StyleRule => ({
  content: '""',
  position: "absolute",
  inset,
  boxSizing: "border-box",
  border: "4px solid",
  borderColor: "inherit",
  borderRadius: "inherit",
  pointerEvents: "none",
  maskImage: both((mode) => stretchedDrawn(mode, stroke("#000", width * 2, shape === "circle" ? "M0 50A50 50 0 0 1 100 50A50 50 0 0 1 0 50z" : "M0 0H100V100H0z"), mode ? "chalk" : "ink")),
  maskSize: "100% 100%",
});
const onSide = (length: string, side?: "top" | "left"): string => (side === "top" ? `${length} 0 0` : side === "left" ? `0 0 0 ${length}` : length);
/** 색을 그림에 적은 손으로 그은 테두리. 상태에 따라 색이 바뀌면 상태마다 적는다. `side`를 적으면 그 변에만 그린다. */
const frame = (color: Pair, width: number, side?: "top" | "left"): StyleRule => ({
  borderImage: both((mode) => `${svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180">${drawn(mode, `<path fill="none" stroke="${color[mode]}" stroke-width="${width}" d="M4 4H176V176H4z"/>`, mode ? "chalk" : "ink")}</svg>`)} 12 / ${onSide("12px", side)} / ${onSide("3.25px", side)} round`),
});

/** 네모 칸 밖으로 삐져나온 표시. 배경은 칸을 넘지 못하므로 테두리 그림을 칸보다 크게 그린다. 칸의 선은 `edge`가 그린다. */
const marked = (path: string): StyleRule => ({
  borderImageSource: both((mode) => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36">${drawn(mode, stroke(RED[mode], 4, path))}</svg>`)),
  borderImageSlice: "0 fill",
  borderImageWidth: "0",
  borderImageOutset: "3",
  backgroundColor: SHEET,
});
const TICK = marked("M9 17C12 20 14 23 16 28C19 20 25 9 33 4");
const DASH = marked("M8 19C14 17 22 18 29 16");
const BOX: StyleRule = { borderColor: INK, borderRadius: "1px", backgroundColor: SHEET, color: "transparent", "--color-fg-on-primary": "transparent" };
const CHECKBOX = { base: { ...BOX, ...edge(1.8), ":checked": TICK, ":disabled": { opacity: "0.4" } }, indeterminate: DASH };

/** 음각 도장. 가장자리 안쪽에 흰 선이 한 줄 돈다. */
const sealEdge = (color: "primary" | "error") => `inset 0 0 0 2px var(--color-${color}), inset 0 0 0 3px color-mix(in srgb, var(--color-fg-on-${color}) 70%, transparent)`;
/** 빨간 바탕 안쪽에 그리는 포커스 링. 오류 입력칸의 빨간 링을 그대로 쓰면 바탕에 묻힌다. */
const FOCUS_ON_RED: StyleRule = { "--color-focus-danger": "var(--color-fg-on-error)" };
/** 도장을 찍듯 눌린다. */
const STAMPED: StyleRule = { scale: "0.96", translate: "0 1px" };

/** 외곽선이 거친 동그라미. 24칸 안에 그린다. */
const roughCircle = (radius: number): string => `M${Array.from({ length: 90 }, (_, step) => {
  const angle = (step / 90) * 2 * Math.PI;
  const reach = radius + 0.28 * (Math.sin(angle * 5) + Math.sin(angle * 11 + 1) + Math.sin(angle * 17 + 2.4) + Math.sin(angle * 23 + 4));
  return `${(12 + reach * Math.cos(angle)).toFixed(1)} ${(12 + reach * Math.sin(angle)).toFixed(1)}`;
}).join("L")}z`;
/** 스위치의 손잡이. 켜면 색연필로 칠한 동그라미, 끄면 테두리만 남는다. */
const DOT = both((mode) => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="${RED[mode]}" d="${roughCircle(11)}"/></svg>`));
const DOT_SPOT = both((mode) => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="${RULE[mode]}" stroke-width="2" d="${roughCircle(9.8)}"/></svg>`));
/** 컴퓨터용 사인펜으로 칠한 자국. 칸을 조금 넘친다. */
const FILLED_IN = both((mode) => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 28" preserveAspectRatio="none"><path fill="${INK[mode]}" d="M10 1C15 .5 19 5 18.6 13C19.4 21 15.5 27.6 10.4 27C4.5 27.8 .8 22 1.4 14C.6 6 4.6 .6 10 1z"/></svg>`));

const inkLine = (width: string): Pair => [`${width} ${INK[0]}`, `${width} ${INK[1]}`];
/** 서식의 굵은 바깥선. */
const FRAME: StyleRule = { border: inkLine("1.5px solid"), ...frame(INK, 1.7) };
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
/** 책상에 놓인 종이. 떠 있는 것보다 얕은 그림자를 드리운다. */
const LYING: Pair = ["0 1px 1px #26251f1a, 0 4px 8px -4px #26251f33", "0 1px 1px #0000004d, 0 4px 8px -4px #00000066"];
/**
 * 로딩 덮개의 가장자리. 손으로 그은 선은 칸 밖으로 1px, 체크 표시는 위로 4px 나가므로 덮개를 그만큼 넓힌다.
 * 옆과 아래를 2px보다 넓히면 `elevated` 카드의 겹친 종이가 덮개에 잘려 끊긴다. 그래서 오른쪽으로 나간 체크 표시의 끝은 덮지 않는다.
 * 상자를 키우면 감싼 스크롤 영역에 스크롤바가 생기므로 그림자로 넓히고, 안쪽 그림자로 이음매를 흐린다.
 */
const COVER_EDGE = both((mode) => `0 0 0 2px ${SHEET[mode]}, 0 -3px 0 2px ${SHEET[mode]}, inset 0 0 6px 2px ${SHEET[mode]}`);
const SHEET_OF_PAPER: StyleRule = { ...FRAME, boxShadow: DROP };

/** 서식의 가는 칸. */
const LINE = edge(1.7);
/** 서식의 빈칸. 적은 글은 볼펜 색이다. */
const FIELD: StyleRule = { ...LINE, borderColor: "var(--color-border-default)", "--color-fg-default": WRITTEN, ":focus-within": { borderColor: WRITTEN } };
const INVALID: StyleRule = { borderColor: "var(--color-border-danger)", ":focus-within": { borderColor: "var(--color-border-danger)" } };
const FIELDS = { base: FIELD, invalid: INVALID };
/** 밑줄만 있는 `line`에는 상자를 두르지 않는다. */
const FIELD_VARIANTS = {
  base: { "--color-fg-default": WRITTEN },
  ...Object.fromEntries((["box", "big", "hero"] as const).flatMap((variant) => [
    [`variant:${variant}`, FIELD],
    [`variant:${variant} invalid`, INVALID],
    // 라벨이 윗선에 끼는 칸은 컴포넌트가 직접 선을 그린다.
    [`variant:${variant} floating`, { borderColor: "transparent", ":focus-within": { borderColor: "transparent" } }],
  ])),
} satisfies ComponentStyles["input"];
/** `box`가 아닌 Input은 이름표가 `<input>`에 붙어 선을 덧그릴 수 없다. 상태마다 색을 적은 테두리를 두른다. */
const INPUT_VARIANTS = {
  ...FIELD_VARIANTS,
  ...Object.fromEntries((["big", "hero"] as const).flatMap((variant) => [
    [`variant:${variant}`, { ...frame(RULE, 1.8), borderColor: RULE, ":focus-within": { ...frame(PEN, 1.8), borderColor: PEN } }],
    [`variant:${variant} invalid`, { ...INVALID, ...frame(RED, 1.8), ":focus-within": { ...frame(RED, 1.8), borderColor: "var(--color-border-danger)" } }],
    [`variant:${variant} disabled`, frame(FAINT_RULE, 1.8)],
  ])),
} satisfies ComponentStyles["input"];
const FIELD_LABEL = { base: { color: "var(--color-fg-default)", fontWeight: "600" } };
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
const hatch = (color: string, angle = -52, gap = 4) => `repeating-linear-gradient(${angle}deg, ${color} 0 1.5px, transparent 1.5px ${gap}px)`;

/** 이어 붙여도 티가 나지 않는 결. 차트처럼 모양이 그때그때 다른 선과 면에 씌운다. */
const GRAINED: StyleRule = {
  maskImage: both((mode) => {
    const [size, contrast, fill] = GRAIN[mode ? "chalk" : "pencil"];
    return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${size}" numOctaves="2" seed="9" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${contrast} 0 0 0 ${fill}"/></filter><rect width="240" height="240" filter="url(#g)"/></svg>`);
  }),
};
const shaded = (...lines: string[]): StyleRule => ({ background: [...lines, "color-mix(in srgb, var(--chart-series) 22%, transparent)"].join(", ") });
/** 계열마다 연필을 다른 방향으로 칠한다. */
const CHART_FILL = {
  base: { ...GRAINED, ...shaded(hatch("var(--chart-series)")) },
  "color:2": shaded(hatch("var(--chart-series)", 38)),
  "color:3": shaded(hatch("var(--chart-series)", 90)),
  "color:4": shaded(hatch("var(--chart-series)", -52, 5), hatch("var(--chart-series)", 38, 5)),
  "color:5": shaded(hatch("var(--chart-series)", 0)),
  "color:6": shaded(hatch("var(--chart-series)", 90, 5), hatch("var(--chart-series)", 0, 5)),
} satisfies ComponentStyles["chart-slice"];

/**
 * 갱지에 인쇄한 시험지와 관공서 서식. 색연필 동그라미, 도장, 형광펜, 원고지 칸, 포스트잇으로 상태를 나타낸다.
 * 다크는 칠판이다. 오래 읽는 본문과 표는 반듯하게 두고 손으로 남긴 표시만 비뚤게 그린다.
 */
export const paper = defineTheme({
  name: "paper",
  accent: PEN,
  css: `:is([data-ui="tooltip"], [data-ui="info-tooltip-content"], [data-ui="toast"]):theme { --paper-pen: var(--color-primary-fg); }`,
  neutral: ["#7d796b", "#7f9a8b"],
  success: ["#2c7a3f", "#a5dc9a"],
  warning: ["#b26a00", "#f5b963"],
  error: RED,
  info: ["#1f6f93", "#a4d4ee"],
  radius: "none",
  font: '"Paper Myeongjo", "Noto Serif KR Variable", "Noto Serif KR", "Nanum Myeongjo", AppleMyungjo, Batang, serif',
  motion: "fast",
  icons: Object.fromEntries(Object.entries(DRAWN_PATHS).map(([name, path]) => [name, `<svg viewBox="0 0 480 480"><path d="${path}"/></svg>`])),
  tokens: {
    "--color-bg-page": ["#e9e6da", "#1d332a"],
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
    "--chart-line-width": "2.5px",
  },
  components: {
    heading: {
      "level:1": { width: "fit-content", paddingBottom: "0.15em", borderBottom: inkLine("4px double") },
      "level:2": { "::before": { content: '"□ "' } },
    },
    button: {
      base: { ":active": STAMPED },
      "appearance:outlined": LINE,
      "variant:primary appearance:filled": { boxShadow: sealEdge("primary") },
      "variant:danger appearance:filled": { boxShadow: sealEdge("error"), ...FOCUS_ON_RED },
      "variant:secondary appearance:filled": { borderWidth: "1.5px", borderStyle: "solid", borderColor: "var(--color-fg-default)", ...edge(1.9), backgroundColor: "var(--color-bg-surface)", color: "var(--color-fg-default)", ":hover": { backgroundColor: "var(--color-bg-subtle)" } },
    },
    "icon-button": { base: { ":active": STAMPED }, "variant:danger appearance:filled": FOCUS_ON_RED, "appearance:outlined": LINE, "shape:circle appearance:outlined": edge(1.6, "circle") },
    badge: {
      base: { rotate: "-2deg", fontWeight: "700", letterSpacing: "0.04em" },
      "variant:weak": { backgroundColor: "transparent", borderWidth: "1.5px", borderColor: "currentColor", ...edge(2) },
    },
    card: {
      base: { borderColor: ["#cfcbbb", "#4c6a5c"], boxShadow: LYING },
      "variant:elevated": { border: inkLine("1px solid"), ...frame(INK, 1.5), boxShadow: both((mode) => [1, 2].map((step) => `${step * 4}px ${step * 4}px 0 -1px ${SHEET[mode]}, ${step * 4}px ${step * 4}px 0 0 ${RULE[mode]}`).join(", ")) },
      selected: { "--color-primary-indicator": RED },
    },

    checkbox: { base: CHECKBOX.base, "variant:circle": { borderRadius: "50%", "::before": lineAlong(1.8, "-1.5px", "circle") } },
    "checkbox-group-box": { ...CHECKBOX, invalid: { borderColor: RED } },
    "table-checkbox": CHECKBOX,
    radio: { base: { ...LINE, borderColor: "transparent", backgroundColor: "transparent", ":hover": { backgroundColor: "var(--color-bg-subtle)" }, ":checked": { borderColor: INK }, ":disabled": { borderColor: "transparent" } } },
    "radio-indicator": { base: { ...edge(1.8, "circle"), width: "14px", borderWidth: "1.5px", borderColor: RED, backgroundColor: "transparent", ":checked": { borderColor: RED }, ":disabled": { borderColor: OFF } } },
    "radio-dot": { base: { width: "16px", height: "21px", background: both((mode) => `${FILLED_IN[mode]} center / 100% 100% no-repeat`), ":checked": { scale: "1" }, ":disabled": { opacity: "0.4" } } },
    switch: { base: { border: inkLine("1px solid"), ...LINE, borderRadius: "0", backgroundColor: SHEET, ":checked": { backgroundColor: SHEET }, ":disabled": { borderColor: OFF, "--color-border-default": "transparent" } } },
    "switch-thumb": { base: { borderRadius: "50%", boxShadow: "none", background: both((mode) => `${DOT_SPOT[mode]} center / contain no-repeat`), ":checked": { background: both((mode) => `${DOT[mode]} center / contain no-repeat`) }, ":disabled": { opacity: "0.45" } } },
    "segmented-control": { base: { borderColor: RULE, ...LINE } },
    "segmented-control-indicator": { base: CIRCLED },
    // 동그라미는 옵션의 뒤에 있다. 비활성은 종이 색으로 덮어 흐리게 한다.
    "segmented-control-option": { base: { ":disabled": { backgroundColor: `color-mix(in srgb, var(--color-bg-surface) 55%, transparent)` } } },

    input: INPUT_VARIANTS,
    select: FIELD_VARIANTS,
    textarea: FIELDS,
    autocomplete: FIELDS,
    "tag-input": FIELDS,
    "date-input": FIELDS,
    "search-box-field": { base: LINE },
    "time-input": { base: FIELD },
    // 안쪽을 자르면 덧그린 테두리도 잘린다. 각진 칸이라 자를 모서리가 없다.
    "number-input": { ...FIELDS, base: { ...FIELD, overflow: "visible" } },
    "chat-composer": { base: FIELD },
    "segmented-code-input-cell": {
      base: { color: PEN, fontFamily: HAND, fontSize: "30px", fontWeight: "400" },
      "variant:box": { ...LINE, borderColor: RED, backgroundColor: SHEET },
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

    alert: { base: { borderWidth: "3px", borderStyle: "double", borderColor: "currentColor", backgroundColor: "var(--color-bg-surface)", ...edge(1.5), "::before": lineAlong(1.5, "-3.5px"), "::after": lineAlong(1.4, "0px") } },
    toast: {
      base: {
        ...onNote("toast"),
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
    tooltip: { base: { ...onNote("tooltip"), boxShadow: "inset 0 0 0 2px var(--color-bg-tooltip), inset 0 0 0 3px #cf2e24, 0 2px 6px #00000033", padding: "6px 10px" } },
    "info-tooltip-content": { base: { ...onNote("tooltip"), boxShadow: "inset 0 0 0 2px var(--color-bg-tooltip), inset 0 0 0 3px #cf2e24, 0 2px 6px #00000033" } },

    modal: { base: { ...SHEET_OF_PAPER, "::before": STAPLE } },
    drawer: { base: { borderLeft: inkLine("1.5px solid"), ...frame(INK, 1.7, "left") } },
    "bottom-sheet": { base: { borderTop: inkLine("1.5px solid"), ...frame(INK, 1.7, "top") } },
    "command-palette": { base: SHEET_OF_PAPER },
    menu: { base: SHEET_OF_PAPER },
    "select-panel": { base: SHEET_OF_PAPER },
    "suggestion-panel": { base: SHEET_OF_PAPER },
    popover: { base: SHEET_OF_PAPER },
    "picker-panel": { base: SHEET_OF_PAPER },
    "loading-overlay": { base: { backgroundColor: "color-mix(in srgb, var(--color-bg-surface) 80%, transparent)", boxShadow: COVER_EDGE } },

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
    "pagination-button": { current: { ...CIRCLED, borderColor: "transparent", color: "var(--color-fg-default)" } },
    "tabs-list": { base: { borderColor: INK } },
    "tabs-tab": {
      base: { border: "1px solid transparent", borderRadius: "4px 4px 0 0", paddingInline: "14px" },
      selected: { borderColor: INK, borderBottomColor: SHEET, backgroundColor: SHEET, color: INK, fontWeight: "700" },
    },

    table: { base: { borderBlock: inkLine("2px solid") } },
    "table-header-cell": { base: { color: "var(--color-fg-default)", fontWeight: "700" } },
    progress: { base: { height: "12px", borderRadius: "0", border: inkLine("1px solid"), ...frame(INK, 1.4), backgroundColor: SHEET } },
    "progress-bar": { base: { borderRadius: "0", backgroundColor: "transparent", backgroundImage: hatch("var(--color-primary)") } },
    "chart-lines": { base: GRAINED },
    "chart-bar": { ...CHART_FILL, base: { ...CHART_FILL.base, borderRadius: "0", boxShadow: "inset 0 0 0 1.5px var(--chart-series)" } },
    "chart-slice": CHART_FILL,
    "chart-swatch": { ...CHART_FILL, base: { ...CHART_FILL.base, maskImage: "none", boxShadow: "inset 0 0 0 1px var(--chart-series)" }, "shape:line": { background: "var(--chart-series)" } },
    "chart-tooltip": { base: SHEET_OF_PAPER },
    slider: { base: { ...SLIDER, ":disabled": SLIDER_OFF } as StyleRule },
    "range-slider": { base: SLIDER, disabled: SLIDER_OFF },
    skeleton: { base: { borderRadius: "0", backgroundColor: "transparent", backgroundImage: hatch("var(--color-border-subtle)") } },

    avatar: { base: { borderRadius: "0", border: inkLine("1px solid"), ...frame(INK, 1.4), boxShadow: ["inset 0 0 0 2px #ffffff", "inset 0 0 0 2px #eef1e6"] } },
    "avatar-count": SQUARE,
    // 네모로 겹치면 옆 칸이 글자와 테두리를 가린다. 겹친 만큼 띄워 나란히 놓는다.
    "avatar-group": { base: { gap: "12px" } },
    "chat-bubble": {
      // 말풍선에는 무엇이든 놓인다. 다크에서는 분필로 적은 글이 읽히도록 포스트잇 대신 노란 분필을 뉘어 칠한 자리로 둔다.
      "side:sent": { backgroundColor: [NOTE.paper, RUBBED], color: [NOTE.ink, INK[1]], borderRadius: "0", boxShadow: ["1px 4px 6px -2px #00000040", `inset 0 0 0 1px ${MARKER[1]}`] },
      "side:received": { backgroundColor: "var(--color-bg-surface)", border: inkLine("1px solid"), ...frame(INK, 1.4), borderRadius: "0" },
      plain: { border: "0", borderImage: "none", backgroundColor: "transparent" },
    },
    "kbd-key": { base: { ...LINE, backgroundColor: "var(--color-bg-surface)", borderColor: RULE } },
    chip: { base: { ...LINE, borderRadius: "0" }, selected: { backgroundColor: MARKER, borderColor: INK, color: INK } },
    // 다크의 쪽지에 놓이면 쪽지의 포커스 색이 형광펜에 묻힌다. 제 바탕이 있으므로 화면의 색을 쓴다.
    "toggle-button": { base: LINE, pressed: { "--color-focus-primary": ["inherit", "var(--color-primary-border)"], backgroundColor: MARKER, borderColor: INK, color: INK, ":disabled": { backgroundColor: "var(--color-bg-disabled)", borderColor: OFF, color: "var(--color-fg-disabled)" } } },
    "speed-dial-trigger": { base: { boxShadow: `${sealEdge("primary")}, 0 6px 14px #00000040` } },
    "stepper-marker": { base: { borderRadius: "50%" } },
  },
});
