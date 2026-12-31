import { ramp } from "./images";
import { ACROSS_FILL, CORAL, DISC, NIGHT_INK, OUT, ROSE, see, SENT, SOFT, t, ui, VIOLET } from "./light";

/** 보여 주는 것. 카드 밑의 선, 차트, 말풍선과 얼굴, 단계, 나눔선. */

const BAR = ui("chart-bar");
const SERIES = `${ui("chart")}:has(${ui("chart-legend")}) ${BAR}`;
const SERIES_HEIGHT = 104;
const lighter = (share: number) => `color-mix(in oklab, #fff ${share}%, var(--chart-series))`;
const MARKER = ui("stepper-marker");
const RAIL = ui("stepper-connector");
const HANDLE = ui("split-pane-handle");
/** 가운데 선과, 양옆으로 `--synth-gap`씩 벌어지는 선 넷. 모이면 가운데 선만 보인다. */
const spread = (way: string) =>
  ([[0, CORAL], [-1, ROSE], [1, ROSE], [-2, VIOLET], [2, VIOLET]] as const).map(([step, color]) => {
    const middle = `50% + ${step} * var(--synth-gap)`;
    return `linear-gradient(${way}, #0000 calc(${middle} - 1px), ${color} 0 calc(${middle} + 1px), #0000 0)`;
  }).join(", ");
const rail = (way: string) => `linear-gradient(${way}, ${CORAL} 1.5px, #0000 0 calc(100% - 1.5px), ${VIOLET} 0)`;

export const SHOW = `
${ui("card")}:theme { border-bottom: 2px solid var(--color-primary-border); }

/* 계열이 둘 이상이면 저마다 범례의 색에서 위로 갈수록 밝아지고, 하나뿐이면 노을 전체를 쓴다. */
${BAR}[data-color="1"]:theme { background: var(--synth-up) 0 100% / 100% 192px repeat-x, var(--synth-top); }
${BAR}[data-color="1"][data-orientation="horizontal"]:theme { background: ${ACROSS_FILL}; }
${SERIES}:theme { --synth-tint: ${lighter(36)}; --synth-tint-less: ${lighter(18)}; background: ${ramp(["var(--synth-tint)", "var(--synth-tint-less)", "var(--chart-series)"], SERIES_HEIGHT)} 0 100% / 100% ${SERIES_HEIGHT}px no-repeat, var(--synth-tint); }
/* 노을로 그린 막대의 도움말에는 강조색이 아니라 노을을 찍는다. 도움말의 줄이 하나면 계열도 하나다. */
${ui("chart-tooltip")} li:only-child > ${ui("chart-swatch")}[data-shape="square"][data-color="1"]:theme { background: ${ACROSS_FILL}; }

/* 말풍선은 길어질 수 있어 하늘을 되풀이하지 않고, 쉬는 버튼처럼 위아래 끝에만 살을 둔다. */
${SENT}:theme { background: linear-gradient(#0000 4px, #ff4f8b 0 6px, #0000 0), linear-gradient(to top, #ffab3d 3px, #0000 0 5px, #ffab3d 0 6px, #0000 0), #ff7a59; color: ${NIGHT_INK}; }
${ui("avatar")}:theme { ${see("dusk", "96px")} color: var(--color-fg-default); }
${ui("rating")}:not([data-disabled]) ${ui("rating-star-fill")}:theme { color: var(--synth-star); }

/* 단계를 넘어가면 해가 위로 빠져나가고, 다음 표시까지 네온 선 둘이 이어 켜진 뒤 그 자리에 해가 뜬다. */
${MARKER}:theme { position: relative; isolation: isolate; overflow: hidden; background: var(--color-bg-faint); transition: color ${t(160)}, background-color ${t(200)}, border-color ${t(200)}; }
${MARKER}:theme::before { content: ""; position: absolute; z-index: -1; inset: -1px; background: ${DISC}; translate: 0 102%; transition: translate ${t(240)} ease-in; }
${MARKER}[data-status="current"]:theme { border-color: ${CORAL}; color: ${NIGHT_INK}; transition-delay: ${t(320)}; }
${MARKER}[data-status="current"]:theme::before { translate: 0 0; transition: translate ${t(420)} ${t(320)} ${OUT}; }
${MARKER}[data-status="completed"]:theme { border-color: transparent; background: #8a2fa0; color: #fff; }
${MARKER}[data-status="completed"]:theme::before { translate: 0 -102%; }
${RAIL}:theme::before { content: ""; position: absolute; inset: -1.5px 0; background: ${rail("to bottom")}; scale: 0 1; transform-origin: 0 0; transition: scale ${t(180)} ease-in; }
${RAIL}[data-orientation="vertical"]:theme::before { inset: 0 -1.5px; background: ${rail("to right")}; scale: 1 0; }
${RAIL}[data-status="completed"]:theme { background: none; }
${RAIL}[data-status="completed"]:theme::before { scale: 1; transition: scale ${t(400)} ${SOFT}; }

/* 나눔선을 가리키면 한 줄이 켜지고, 잡으면 양옆으로 네온 선이 벌어진다. */
${HANDLE}:theme::after { --synth-gap: 0px; inset: 0 -12px; pointer-events: none; background: ${spread("90deg")}; transition: --synth-gap ${t(300)} ${OUT}, opacity ${t(160)}; }
${HANDLE}[data-orientation="vertical"]:theme::after { inset: -12px 0; background: ${spread("0deg")}; }
${HANDLE}:is(:hover, [data-dragging]):theme::after { opacity: 1; }
${HANDLE}[data-dragging]:theme::after { --synth-gap: 4px; }
${HANDLE}:focus-visible:not([data-dragging]):theme::after { opacity: 1; background: linear-gradient(var(--color-focus-primary) 0 0) center / 3px 100% no-repeat; }
${HANDLE}[data-orientation="vertical"]:focus-visible:not([data-dragging]):theme::after { background-size: 100% 3px; }`;
