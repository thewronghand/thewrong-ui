import { useState } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";

import { RangeSlider } from "@/components/range-slider";
import { Slider } from "@/components/slider";
import "@/styles/index.css";
import { buildThemeCss } from "@/theme";
import { akira, dither, jelly, riso, synth } from "@/themes";

const style = document.createElement("style");
style.textContent = [akira, dither, jelly, riso, synth].map((theme) => buildThemeCss(theme).css).join("\n");
document.head.append(style);
document.documentElement.dataset.theme = new URLSearchParams(location.search).get("theme") ?? "";

/** 재생 위치처럼 앱이 바꾸는 값. 테스트가 `setPosition`으로 바꾼다. */
function Player() {
  const [position, setPosition] = useState(0);
  Object.assign(window, { setPosition: (next: number) => flushSync(() => setPosition(next)) });
  return (
    <div data-ready="" style={{ display: "grid", gap: 24, width: 400, padding: 40 }}>
      <Slider aria-label="재생 위치" step={0.01} value={position} onValueChange={setPosition} />
      <RangeSlider aria-label="들은 구간" step={0.01} value={[0, position]} onValueChange={([, end]) => setPosition(end)} />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Player />);
