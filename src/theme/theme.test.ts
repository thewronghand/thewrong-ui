import { describe, expect, it } from "vitest";

import { luminance, normalizeHex, shiftLightness } from "./color";
import { buildThemeCss, createPalette, defineTheme, describeContrastProblem, PALETTE_STEPS } from "./index";
import type { ThemeInput } from "./index";

const css = (input: ThemeInput) => buildThemeCss(defineTheme(input)).css;

/** 색상 24가지 × 밝기 5단계 × 채도 3단계와 무채색. */
function sampleAccents(): string[] {
  const samples = ["#000000", "#111111", "#777777", "#808080", "#e5e7eb", "#ffffff"];
  for (let hue = 0; hue < 360; hue += 15)
    for (const saturation of [0.35, 0.7, 1])
      for (const lightness of [0.2, 0.35, 0.5, 0.65, 0.85]) {
        const channel = (offset: number) => {
          const k = (offset + hue / 30) % 12;
          const value = lightness - saturation * Math.min(lightness, 1 - lightness) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
          return Math.round(value * 255).toString(16).padStart(2, "0");
        };
        samples.push(`#${channel(0)}${channel(8)}${channel(4)}`);
      }
  return samples;
}

describe("강조색 팔레트", () => {
  it("받은 색을 한 단계에 그대로 두고 옅은 쪽에서 짙은 쪽으로 11단계를 만든다", () => {
    for (const accent of sampleAccents()) {
      const palette = createPalette(accent);
      const colors = PALETTE_STEPS.map((step) => palette[step]);
      expect(colors).toHaveLength(11);
      expect(colors, accent).toContain(accent);
      const luminances = colors.map(luminance);
      for (let index = 1; index < luminances.length; index += 1)
        expect(luminances[index - 1], `${accent} ${PALETTE_STEPS[index]}`).toBeGreaterThan(luminances[index]!);
    }
  });

  it("짧은 표기와 대문자를 맞추고 다른 표기는 거절한다", () => {
    expect(normalizeHex("#FD4")).toBe("#ffdd44");
    expect(() => createPalette("gold")).toThrow('"#ffd54a"');
    expect(shiftLightness("#808080", 0)).toBe("#808080");
  });
});

describe("강조색으로 만든 테마", () => {
  it("어떤 강조색이든 라이트와 다크의 모든 짝이 대비 기준을 지킨다", () => {
    const failures = sampleAccents().flatMap((accent) =>
      buildThemeCss(defineTheme({ accent, info: accent })).problems.map((problem) => `${accent} ${describeContrastProblem(problem)}`),
    );
    expect(failures).toEqual([]);
  });

  it("버튼의 기본, hover, active 색이 서로 다르고 강조색은 바뀌지 않는다", () => {
    for (const accent of sampleAccents()) {
      const block = css({ accent }).split(".dark")[0]!;
      const states = ["primary", "primary-hover", "primary-active"].map(
        (name) => block.match(new RegExp(`--color-${name}: (#[\\da-f]{6});`))![1],
      );
      expect(states[0]).toBe(accent);
      expect(new Set(states).size, accent).toBe(3);
    }
  });

  it("밝은 강조색 위에는 어두운 글자를, 흰 표면 위의 선에는 진한 단계를 쓴다", () => {
    const light = css({ accent: "#ffd54a" }).split(".dark")[0];
    expect(light).toContain("--color-fg-on-primary: #030712;");
    expect(light).not.toContain("--color-primary-indicator: var(--color-primary);");
    expect(css({ accent: "#2563eb" }).split(".dark")[0]).toContain("--color-fg-on-primary: #ffffff;");
  });

  it("직접 적은 토큰이 우선하고, 읽기 어려워지면 알려 준다", () => {
    const { css: output, problems } = buildThemeCss(
      defineTheme({ accent: "#ffd54a", tokens: { "--color-fg-on-primary": "#ffffff" } }),
    );
    expect(output).toContain("--color-fg-on-primary: #ffffff;");
    expect(problems.map(describeContrastProblem)[0]).toMatch(
      /^라이트: --color-fg-on-primary \/ --color-primary 대비가 1\.\d\d:1입니다\. 4\.5:1 이상이어야 합니다\.$/,
    );
  });
});

describe("테마 CSS", () => {
  it("이름이 있으면 data-theme에, 없으면 앱 전체에 적용한다", () => {
    const named = css({ name: "butter", accent: "#ffd54a" });
    expect(named).toContain('[data-theme="butter"] {');
    expect(named).toContain('.dark[data-theme="butter"],\n.dark [data-theme="butter"],\n[data-theme="butter"] .dark {');
    expect(css({ accent: "#ffd54a" })).toMatch(/:root \{[^}]+\}\n\n\.dark \{/);
  });

  it("색과 그림자는 값이 하나여도 다크 블록에 다시 적고, 바꾼 원본의 별칭을 이어 준다", () => {
    const output = css({ tokens: { "--color-focus-primary": "#123456", "--radius-surface": "2px" } });
    const [light, dark] = output.split(".dark");
    expect(dark).toContain("--color-focus-primary: #123456;");
    expect(dark).toContain("--color-focus-primary-soft: var(--color-focus-primary);");
    expect(light).toContain("--radius-surface: 2px;");
    expect(dark).not.toContain("--radius-surface");
  });

  it("컴포넌트 규칙은 기본을 먼저 두고 상태와 모드를 나눈다", () => {
    const output = css({
      name: "butter",
      components: {
        button: {
          "variant:primary size:large": { letterSpacing: "0.02em" },
          base: { fontWeight: "700", backgroundColor: ["#ffffff", "#000000"], ":hover": { opacity: "0.9" } },
        },
      },
    });
    const rules = output.split("\n").filter((line) => line.includes("data-ui"));
    expect(rules).toHaveLength(4);
    expect(rules[0]).toMatch(/^\[data-ui="button"\]:where\(\[data-theme="butter"\], .*font-weight: 700; background-color: #ffffff; \}$/);
    expect(rules[1]).toMatch(/:where\(\.dark\[data-theme="butter"\].*\{ background-color: #000000; \}$/);
    expect(rules[2]).toMatch(/^@media \(hover: hover\) \{ \[data-ui="button"\]:hover:where\(:not\(:disabled/);
    expect(rules[3]).toMatch(/^\[data-ui="button"\]\[data-variant="primary"\]\[data-size="large"\]/);
  });

  it("입력 요소가 따로 있는 자리는 그 요소의 상태를 읽는다", () => {
    const output = css({
      components: {
        checkbox: { base: { ":checked": { borderRadius: "50%" } } },
        "radio-dot": { base: { ":disabled": { opacity: "0" } } },
      },
    });
    expect(output).toContain(':checked ~ [data-ui="checkbox"] { border-radius: 50%; }');
    expect(output).toContain(':disabled ~ * [data-ui="radio-dot"] { opacity: 0; }');
  });

  it("radius를 정하면 반경이 고정된 자리도 따르고, 알약 모양은 높이가 있는 자리에 쓰지 않는다", () => {
    expect(css({ accent: "#2563eb" })).not.toContain("border-radius");
    const none = css({ radius: "none" });
    expect(none).toContain('[data-ui="date-input"] { border-radius: var(--radius-control-medium); }');
    expect(none).not.toContain('[data-ui="textarea"]');
    const full = css({ radius: "full", components: { textarea: { base: { borderRadius: "8px" } } } });
    // 사용자가 적은 값이 나중에 와서 이긴다.
    expect(full.match(/\[data-ui="textarea"\] \{ border-radius: [^;]+;/g)).toEqual([
      '[data-ui="textarea"] { border-radius: var(--radius-surface);',
      '[data-ui="textarea"] { border-radius: 8px;',
    ]);
  });

  it("그림자를 바꿔도 포커스 링은 남는다", () => {
    const output = css({ components: { card: { base: { boxShadow: "none" } } } });
    expect(output).toContain("--tw-shadow: 0 0 #0000; box-shadow:");
    expect(output).toContain("var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);");
  });
});

describe("defineTheme 검사", () => {
  // 타입 검사 없이 JS로 쓰는 사람도 같은 오류를 받아야 한다.
  const define = (input: object) => () => defineTheme(input as ThemeInput);

  it.each([
    [{ acent: "#fff" }, '"accent"를 쓰려던'],
    [{ accent: "yellow" }, "3자리나 6자리"],
    [{ name: "Butter" }, "소문자"],
    [{ name: "quiet" }, "기본으로 들어 있는"],
    [{ radius: "larg" }, '"large"를 쓰려던'],
    [{ tokens: { "--color-primry": "#fff" } }, '"--color-primary"를 쓰려던'],
    [{ tokens: { color: "#fff" } }, "모르는 토큰"],
    [{ tokens: { "--color-primary": "red; } body { display: none" } }, "; { }"],
    [{ tokens: { "--color-primary": ["#fff"] } }, "[라이트, 다크]"],
    [{ components: { buton: {} } }, '"button"를 쓰려던'],
    [{ components: { button: { "variant:primry": {} } } }, '"variant:primary"를 쓰려던'],
    [{ components: { button: { base: { ":hovr": {} } } } }, '":hover"를 쓰려던'],
    [{ components: { button: { base: { "font-weight": "700" } } } }, "backgroundColor처럼"],
    [{ components: { button: { base: { fontWeight: 700 } } } }, "문자열"],
  ])("%j", (input, message) => {
    expect(define(input)).toThrow(message);
  });
});
