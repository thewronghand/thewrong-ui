import { LOOP, RIPPLE } from "./images";
import { ROSE, see, SPIN_FRAMES, SOFT, t, ui, veil } from "./light";
import { SUNNY } from "./press";

/** 기다리는 것. 살이 흘러내리는 해, 지평선에서 떴다 지는 해, 천천히 지나가는 살. */

const SPINNER = ui("spinner");
const DOTS = ui("typing-dots");
/** 색으로 채운 면 위의 점은 글자색을 따른다. */
const ON_COLOR = `:is(${ui("chat-bubble")}[data-side="sent"], ${SUNNY}, ${ui("toast", "action-toast", "tooltip")}) ${DOTS}`;
const COVER = ui("loading-overlay");
const MESSAGE = ui("loading-overlay-indicator");
const thin = (share: number) => `color-mix(in srgb, var(--color-bg-surface) ${share}%, transparent)`;

export const WAIT = `
${SPINNER}:theme { flex: none; width: 24px; max-width: 24px; height: 24px; border-radius: 50%; background: var(--synth-spin) 0 0 / 100% ${SPIN_FRAMES * 100}% no-repeat; animation: synth-spin ${t(1100)} steps(${SPIN_FRAMES}, jump-none) infinite; }
${SPINNER}[data-size="small"]:theme { width: 16px; max-width: 16px; height: 16px; }
${SPINNER}[data-size="large"]:theme { width: 72px; max-width: 72px; height: 72px; background-image: var(--synth-spin-large); animation-duration: ${t(1500)}; }
${SPINNER}:theme > * { display: none; }

${DOTS}:theme { position: relative; gap: .22em; padding-bottom: 2px; }
${DOTS}:theme::after { content: ""; position: absolute; inset: auto -2px 0; height: 1.5px; background: ${ROSE}; }
${DOTS}:theme > span { width: .62em; height: .62em; overflow: hidden; border-radius: 0; background: none; opacity: 1; animation: none; }
${DOTS}:theme > span::before { content: ""; display: block; width: 100%; height: 100%; border-radius: 50%; background: linear-gradient(#ffc24a 45%, #ff9a4d 0 60%, #0000 0 68%, #ff6a72 0 82%, #0000 0 90%, #ff4f8b 0); animation: synth-dawn ${t(1500)} cubic-bezier(.4,0,.4,1) infinite; }
${[1, 2, 3].map((index) => `${DOTS}:theme > span:nth-child(${index})::before { animation-delay: calc(${index - 4} * ${t(220)}); }`).join("\n")}
${ON_COLOR}:theme::after { background: currentColor; }
${ON_COLOR}:theme > span::before { background: linear-gradient(currentColor 60%, #0000 0 68%, currentColor 0 82%, #0000 0 90%, currentColor 0); }

${ui("skeleton")}:theme { opacity: 1; ${see("still", "0px")} animation: synth-dusk ${t(3600)} linear infinite; }

/* 덮개는 가로살이 굵어지며 닫히고, 뒤의 내용이 살 사이로 조금 비친다. 끝나면 얇아지며 열린다. */
${COVER}:theme { container-type: inline-size; backdrop-filter: none; background: repeating-linear-gradient(${thin(80)} 0 6px, ${thin(44)} 0 8px); ${veil({ count: 10, step: 12 })} animation: synth-open ${t(420)} ${SOFT}; }
${COVER}[data-closing]:theme { animation: synth-close ${t(300)} ${SOFT} forwards; }
/* 문구 뒤는 네모 대신 물에 비친 노을처럼 길이가 다른 줄로 받친다. 줄 끝이 천천히 일렁인다. */
${MESSAGE}:theme { isolation: isolate; }
${MESSAGE}:theme::before { content: ""; position: absolute; z-index: -1; inset-block: -26px; left: 50%; width: min(100% + 130px, 100cqi - 8px); translate: -50% 0; background: var(--color-bg-surface); mask: var(--synth-ripple) 0 0 / 100% ${RIPPLE.frames * 100}% no-repeat; animation: synth-ripple ${t(1900)} steps(${RIPPLE.frames}, jump-none) infinite; }
${ui("progress", "skeleton", "spinner")}[data-offscreen]:theme, ${ui("progress")}[data-offscreen]:theme::after { animation-play-state: paused; }`;

export const WAIT_KEYFRAMES = `
@keyframes synth-spin { from { background-position: 0 0; } to { background-position: 0 100%; } }
@keyframes synth-dawn { 0%, 100% { translate: 0 104%; } 40%, 60% { translate: 0 0; } }
@keyframes synth-dusk { to { background-position: 0 ${LOOP}px; } }
@keyframes synth-ripple { from { mask-position: 0 0; } to { mask-position: 0 100%; } }`;
