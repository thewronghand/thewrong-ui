import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

import { DecimalInput } from "@/components/input";
import { LocaleProvider, ko } from "@/components/locale-provider";
import { NumberInput } from "@/components/number-input";
import { buildThemeCss } from "@/theme";
import * as themes from "@/themes";
import "@/styles/index.css";
import "@/themes/fonts/akira.css";
import "@/themes/fonts/dither.css";
import "@/themes/fonts/gum.css";
import "@/themes/fonts/jelly.css";
import "@/themes/fonts/paper.css";
import "@/themes/fonts/riso.css";
import "@/themes/fonts/rpg.css";
import "@/themes/fonts/synth.css";
import "@/themes/fonts/terminal.css";

const style = document.createElement("style");
style.textContent = Object.values(themes).map((theme) => buildThemeCss(theme).css).join("\n");
document.head.append(style);

const VARIANTS = ["box", "line", "big", "hero"] as const;
const SIZES = ["mini", "small", "medium", "large"] as const;
const range = { allowNegative: true, decimalPlaces: 1, min: -30, max: 6, step: 0.5 };

/** 3이 되면 앱이 칸을 잠근다. */
function LockedAtThree({ kind, lock }: { kind: "위아래" | "양옆"; lock: "readOnly" | "disabled" }) {
  const [value, setValue] = useState(0);
  const common = { "aria-label": `${kind} ${lock}`, value, [lock]: value >= 3 };
  return kind === "위아래" ? <DecimalInput {...common} showStepButtons onValueChange={(next) => setValue(Number(next))} /> : <NumberInput {...common} onValueChange={(next) => setValue(next ?? 0)} />;
}

function Page() {
  const [volume, setVolume] = useState("-6");
  const [emitted, setEmitted] = useState<string[]>([]);
  const [outside, setOutside] = useState(0);
  useEffect(() => { document.documentElement.dataset.ready = ""; }, []);
  return (
    <div style={{ display: "grid", gap: 12, justifyItems: "start", padding: 16 }}>
      <div onClick={() => setOutside((count) => count + 1)}>
        <DecimalInput {...range} showStepButtons size="small" aria-label="음량" containerProps={{ style: { width: 80 } }} value={volume} onValueChange={(next) => { setVolume(next); setEmitted((list) => [...list, next]); }} />
      </div>
      <DecimalInput aria-label="다음 칸" defaultValue="1" />
      <output aria-label="전달">{emitted.join()}</output>
      <output aria-label="바깥">{outside}</output>
      <DecimalInput showStepButtons label="세기" defaultValue="5" readOnly />
      <DecimalInput showStepButtons label="굵기" defaultValue="5" disabled />
      <NumberInput aria-label="양옆 세기" defaultValue={5} readOnly />
      <NumberInput aria-label="양옆 굵기" defaultValue={5} disabled />
      <NumberInput aria-label="수량" defaultValue={0} max={6} />
      {(["위아래", "양옆"] as const).flatMap((kind) => (["readOnly", "disabled"] as const).map((lock) => <LockedAtThree key={kind + lock} kind={kind} lock={lock} />))}
      <div data-case="끝">
        <DecimalInput showStepButtons aria-label="가장 큰 값" defaultValue="6" max={6} />
      </div>
      <div data-case="좁은 칸" style={{ display: "flex" }}>
        <DecimalInput {...range} showStepButtons size="small" aria-label="좁은 칸" defaultValue="-10.5" containerProps={{ style: { width: 80 } }} />
      </div>
      {SIZES.map((size) => <div key={size} data-beside={`단위 ${size}`}><DecimalInput showStepButtons size={size} suffix="dB" aria-label={`단위 ${size}`} defaultValue="1" /></div>)}
      <div data-beside="아이콘"><DecimalInput showStepButtons trailingIcon={<svg width="16" height="16" />} aria-label="아이콘" defaultValue="1" /></div>
      <div data-beside="배지"><DecimalInput showStepButtons badge="필수" aria-label="배지" defaultValue="1" /></div>
      {VARIANTS.flatMap((variant) => SIZES.map((size) => (
        <div key={variant + size} data-pair={`${variant} ${size}`} style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
          {[false, true].map((isOn) => <DecimalInput key={String(isOn)} variant={variant} size={size} showStepButtons={isOn} aria-label={`${variant} ${size}`} defaultValue="1" />)}
        </div>
      )))}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<LocaleProvider messages={ko}><Page /></LocaleProvider>);
