import { describe, expect, it } from "vitest";

import { contrast, luminance, normalizeHex, shiftLightness } from "./color";
import { buildThemeCss, buildVariantTypes, createPalette, defineTheme, describeContrastProblem, PALETTE_STEPS, pixelIcon } from "./index";
import type { ThemeInput } from "./index";

const css = (input: ThemeInput) => buildThemeCss(defineTheme(input)).css;
/** 토큰을 선언하는 라이트 블록과 다크 블록. */
const tokenBlocks = (output: string) =>
  [...output.matchAll(/\{\n((?: {2}--[^\n]+\n)+)\}/g)].map(([, body]) => body!) as [string, string];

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
      const block = tokenBlocks(css({ accent }))[0];
      const states = ["primary", "primary-hover", "primary-active"].map(
        (name) => block.match(new RegExp(`--color-${name}: (#[\\da-f]{6});`))![1],
      );
      expect(states[0]).toBe(accent);
      expect(new Set(states).size, accent).toBe(3);
    }
  });

  it("밝은 강조색 위에는 어두운 글자를, 흰 표면 위의 선에는 진한 단계를 쓴다", () => {
    const light = tokenBlocks(css({ accent: "#ffd54a" }))[0];
    expect(light).toMatch(/--color-fg-on-primary: #[0-5][\da-f]{5};/);
    expect(light).not.toContain("--color-primary-indicator: var(--color-primary);");
    expect(tokenBlocks(css({ accent: "#2563eb" }))[0]).toContain("--color-fg-on-primary: #ffffff;");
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
    expect(named).toMatch(/^\[data-theme="butter"\]\[data-theme\],\n\.light/m);
    expect(named).not.toContain(":root");
    expect(css({ accent: "#ffd54a" })).toMatch(/^:root,\n\.light,/m);
  });

  it("색과 그림자는 값이 하나여도 다크 블록에 다시 적고, 바꾼 원본의 별칭을 이어 준다", () => {
    const output = css({ tokens: { "--color-focus-primary": "#123456", "--radius-surface": "2px" } });
    const [light, dark] = tokenBlocks(output);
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
    expect(rules).toHaveLength(5);
    expect(rules[0]).toMatch(/^\[data-ui="button"\]:where\(\[data-theme="butter"\], .*\{ font-weight: 700; \}$/);
    // 비활성과 로딩 중에는 라이브러리의 흐린 색을 지킨다.
    expect(rules[1]).toMatch(/^\[data-ui="button"\]:where\(:not\(:disabled, .*\{ background-color: #ffffff; \}$/);
    expect(rules[2]).toMatch(/:where\(\.dark, .*\{ background-color: #000000; \}$/);
    expect(rules[3]).toMatch(/^@media \(hover: hover\) \{ \[data-ui="button"\]:hover:where\(:not\(:disabled/);
    expect(rules[4]).toMatch(/^\[data-ui="button"\]\[data-variant="primary"\]\[data-size="large"\]/);
  });

  it("월 칸을 직접 꾸미고 표시와 띠를 적지 않은 테마에서만 안쪽을 비우고 칸이 칠한다", () => {
    const isCellPainted = (input: ThemeInput) => css({ name: "butter", ...input }).includes("--picker-month-inner: transparent; --picker-month-cell: initial;");
    const marker = { "picker-month-marker": { base: { borderRadius: "4px" } } };
    const filled = { "picker-month": { base: { ":hover": { backgroundColor: "#ffffff" } } } };
    expect(isCellPainted({ components: filled })).toBe(true);
    expect(isCellPainted({ components: { "picker-month": { base: { boxShadow: "var(--shadow-sm)" } } } })).toBe(true);
    expect(isCellPainted({ components: { "picker-month": { current: { "::before": { content: '"["' } } } } })).toBe(true);
    expect(isCellPainted({ components: { "picker-month": { selected: { borderColor: "#111111" } } } })).toBe(true);
    expect(isCellPainted({ components: { "picker-month": { selected: { outline: "2px solid #111111" } } } })).toBe(true);
    expect(isCellPainted({ conditions: [{ when: { pointer: "coarse" }, components: filled }] })).toBe(true);
    expect(isCellPainted({ components: { "picker-month": { base: { color: "#111111", borderRadius: "4px", "--color-bg-muted": "#eeeeee", ":hover": { fontWeight: "700" } } } } })).toBe(false);
    expect(isCellPainted({ components: { "picker-day": { base: { backgroundColor: "#ffffff" } } } })).toBe(false);
    expect(isCellPainted({ components: { ...filled, ...marker } })).toBe(false);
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

  it("앞뒤 장식은 테마 범위 뒤에 붙고 스크린리더가 읽지 않는다", () => {
    const output = css({ components: { badge: { base: { "::before": { content: '"["' } } }, card: { base: { "::after": { inset: "0" } } } } });
    expect(output).toContain(`[data-ui="badge"]::before { content: "["; content: "[" / ""; }`);
    expect(output).toContain(`[data-ui="card"]::after { content: ""; content: "" / ""; inset: 0; }`);
    expect(css({ name: "acme", components: { badge: { base: { "::before": { content: '"["' } } } } })).toMatch(/\)::before \{/);
  });

  it("본문 글꼴을 정하면 테마를 켠 요소부터 물려주고, 제목 글꼴만 정하면 본문은 그대로다", () => {
    expect(css({ font: "Test" })).toContain("{ font-family: var(--font-body); }");
    expect(css({ font: { display: "Test" } })).not.toContain("{ font-family: var(--font-body); }");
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

describe("기준 색", () => {
  const seeds = sampleAccents().filter((_, index) => index % 4 === 0);

  it("중립색과 상태 색을 어떻게 골라도 모든 짝이 대비 기준을 지킨다", () => {
    const failures = seeds.flatMap((seed, index) => {
      const other = seeds[(index * 7 + 3) % seeds.length]!;
      const theme = defineTheme({ neutral: seed, accent: other, success: other, warning: seed, error: other, info: seed });
      return buildThemeCss(theme).problems.map((problem) => `${seed} ${other} ${describeContrastProblem(problem)}`);
    });
    expect(failures).toEqual([]);
  });

  it("중립색은 배경, 테두리, 글자를 함께 물들이고 카드는 흰색으로 남긴다", () => {
    const [light, dark] = tokenBlocks(css({ neutral: "#a0522d" }));
    for (const name of ["bg-page", "bg-subtle", "border-default", "fg-default", "icon-primary", "bg-tooltip"]) {
      const color = light.match(new RegExp(`--color-${name}: (#[\\da-f]{6});`))![1]!;
      const [red, , blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16));
      expect(red, name).toBeGreaterThan(blue!);
    }
    expect(light).not.toContain("--color-bg-surface");
    expect(dark).toContain("--color-bg-surface");
  });

  it("중립색을 정하면 적지 않은 상태 색도 물든 배경에 맞춰 다시 만들고, 강조색만 정하면 기본 색을 둔다", () => {
    for (const status of ["success", "warning", "error", "info"]) {
      expect(tokenBlocks(css({ neutral: "#a0522d" }))[1], status).toContain(`--color-${status}-subtle`);
      expect(css({ accent: "#0f766e" }).includes(`--color-${status}-subtle`), status).toBe(status === "info");
    }
  });

  it("노랑이나 분홍 중립색은 다크 배경을 흙빛으로 물들이지 않고, 상태 배경은 카드 색에 이어진다", () => {
    const spread = (hex: string) => {
      const values = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
      return Math.max(...values) - Math.min(...values);
    };
    const colorOf = (neutral: string, name: string) => tokenBlocks(css({ neutral }))[1].match(new RegExp(`--color-${name}: (#[\\da-f]{6});`))![1]!;
    for (const neutral of ["#a58443", "#b0708c"]) expect(spread(colorOf(neutral, "bg-surface")), neutral).toBeLessThan(14);
    expect(spread(colorOf("#54708f", "bg-surface"))).toBeGreaterThan(18);
    for (const status of ["success", "error"]) expect(contrast(colorOf("#a58443", `${status}-subtle`), colorOf("#a58443", "bg-surface")), status).toBeLessThan(1.5);
  });

  it("밝은 오류 색 위의 글자는 어둡게 바꾼다", () => {
    expect(tokenBlocks(css({ error: "#ff9d9d" }))[0]).toMatch(/--color-fg-on-error: #[0-5][\da-f]{5};/);
    expect(tokenBlocks(css({ error: "#c62828" }))[0]).toContain("--color-fg-on-error: #ffffff;");
  });

  it("직접 적은 배경에 맞춰 강조색 글자를 고른다", () => {
    const { problems } = buildThemeCss(
      defineTheme({ accent: "#d97706", tokens: { "--color-bg-page": ["#ffe9b0", "#2a1a00"], "--color-bg-surface": ["#fff3d1", "#3a2600"] } }),
    );
    expect(problems.filter(({ foreground }) => foreground.includes("primary"))).toEqual([]);
  });
});

describe("이어받기", () => {
  const base = defineTheme({
    name: "base",
    accent: "#2563eb",
    radius: "large",
    font: { body: "A", control: "B" },
    tokens: { "--color-primary": "#111111", "--color-border-default": "#777777" },
    components: { button: { base: { fontWeight: "700", ":hover": { opacity: "0.9" } } } },
  });

  it("적은 것만 바뀌고 이름은 이어받지 않는다", () => {
    const theme = defineTheme({ extends: base, font: { body: "C" }, components: { button: { base: { ":hover": { opacity: "0.8" } } } } });
    expect(theme.name).toBeUndefined();
    expect(theme).toMatchObject({ accent: "#2563eb", radius: "large", font: { body: "C", control: "B" } });
    expect(theme.components).toEqual({ button: { base: { fontWeight: "700", ":hover": { opacity: "0.8" } } } });
    expect(base.components).toEqual({ button: { base: { fontWeight: "700", ":hover": { opacity: "0.9" } } } });
  });

  it("기준 색을 다시 정하면 원본이 그 자리에 직접 적은 토큰은 버린다", () => {
    const theme = defineTheme({ extends: base, accent: "#16a34a" });
    expect(theme.tokens).toEqual({ "--color-border-default": "#777777" });
    expect(tokenBlocks(css({ extends: base, accent: "#16a34a" }))[0]).toContain("--color-primary: #16a34a;");
  });

  it("중립색을 다시 정해 툴팁의 바탕이 새로 만들어지면 원본의 글자색도 버리고, 바탕을 직접 적으면 남긴다", () => {
    const pale = defineTheme({ name: "pale", tokens: { "--color-bg-tooltip": "#fde2e8", "--color-fg-tooltip": "#4b1c29" } });
    expect(defineTheme({ extends: pale, neutral: "#7a8b99" }).tokens).toEqual({});
    expect(defineTheme({ extends: pale, neutral: "#7a8b99", tokens: { "--color-bg-tooltip": "#fff8e0" } }).tokens)
      .toEqual({ "--color-bg-tooltip": "#fff8e0", "--color-fg-tooltip": "#4b1c29" });
  });
});

describe("짝으로 맞춘 툴팁 색", () => {
  const paired = defineTheme({ name: "paired", css: ":theme { --own-face: #ffd1dc; --own-text: #331122; }", tokens: { "--color-bg-tooltip": ["var(--own-face, var(--color-primary))", "#222222"], "--color-fg-tooltip": ["var(--own-text, var(--color-fg-on-primary))", "#eeeeee"] } });

  it("이어받아 하나만 다시 적으면 남은 하나는 대신 쓸 색으로 돌아간다", () => {
    expect(defineTheme({ extends: paired, tokens: { "--color-bg-tooltip": "#1e3a8a" } }).tokens!["--color-fg-tooltip"]).toEqual(["var(--color-fg-on-primary)", "#eeeeee"]);
    expect(defineTheme({ extends: paired, tokens: { "--color-fg-tooltip": ["#ffffff", "#ffffff"] } }).tokens!["--color-bg-tooltip"]).toEqual(["var(--color-primary)", "#222222"]);
  });

  it("다크의 색만 바꾸거나 둘 다 적으면 그대로 둔다", () => {
    const face = "var(--own-face, var(--color-primary))";
    expect(defineTheme({ extends: paired, tokens: { "--color-bg-tooltip": [face, "#23485a"] } }).tokens!["--color-fg-tooltip"]).toEqual(paired.tokens!["--color-fg-tooltip"]);
    expect(defineTheme({ extends: paired, tokens: { "--color-bg-tooltip": "#111111", "--color-fg-tooltip": "#ffffff" } }).tokens).toMatchObject({ "--color-fg-tooltip": "#ffffff" });
    expect(defineTheme({ extends: paired, accent: "#2563eb" }).tokens).toEqual(paired.tokens);
  });

  it("테마의 CSS가 아니라 앱이 정하는 변수를 쓴 색은 되돌리지 않는다", () => {
    const branded = defineTheme({ name: "branded", css: "a:theme { color: var(--brand); }", tokens: { "--color-bg-tooltip": "var(--brand, var(--color-bg-surface))", "--color-fg-tooltip": "var(--color-fg-default)" } });
    const text = { "--color-fg-tooltip": "#ffffff" };
    expect(defineTheme({ extends: branded, tokens: text }).tokens).toEqual({ ...branded.tokens, ...text });
    expect(defineTheme({ extends: branded, conditions: [{ when: { width: { below: 600 } }, tokens: text }] }).conditions![0]!.tokens).toEqual(text);
  });

  it("조건에 하나만 적으면 그 조건에서만 남은 하나를 대신 쓸 색으로 되돌린다", () => {
    const when = { width: { below: 600 } };
    const conditions = (tokens: ThemeInput["tokens"], base = paired) => defineTheme({ extends: base, conditions: [{ when, tokens }] });
    const narrow = conditions({ "--color-bg-tooltip": "#1e3a8a" });
    expect(narrow.conditions![0]!.tokens).toEqual({ "--color-bg-tooltip": "#1e3a8a", "--color-fg-tooltip": ["var(--color-fg-on-primary)", "#eeeeee"] });
    expect(narrow.tokens).toEqual(paired.tokens);
    const plain = defineTheme({ name: "plain", tokens: { "--color-bg-tooltip": "#111111", "--color-fg-tooltip": "#ffffff" } });
    expect(conditions({ "--color-bg-tooltip": "#222222" }, plain).conditions![0]!.tokens).toEqual({ "--color-bg-tooltip": "#222222" });
  });
});

describe("직접 쓰는 CSS", () => {
  const own = (text: string, name?: string) => css({ name, accent: "#2563eb", css: text });

  it("테마의 CSS가 정하는 변수를 쓴 토큰은 대신 쓰이는 색으로 대비를 잰다", () => {
    const check = (fallback: string) => buildThemeCss(defineTheme({ tokens: { "--color-bg-tooltip": `var(--acme-face, var(${fallback}))`, "--color-fg-tooltip": "#111827" } })).problems;
    expect(check("--color-bg-surface").filter(({ mode }) => mode === "light")).toEqual([]);
    expect(check("--color-fg-default").filter(({ mode }) => mode === "light").map(({ foreground, ratio }) => [foreground, ratio! < 1.5])).toEqual([["--color-fg-tooltip", true]]);
  });

  it(":theme을 테마의 범위로 바꾸고, 다른 규칙과 같은 범위를 쓴다", () => {
    const output = buildThemeCss(
      defineTheme({ name: "acme", components: { stack: { base: { gap: "1px" } } }, css: '[data-ui="slider"]:theme::-moz-range-track, :theme > svg { color: red; }' }),
    ).css;
    const scope = output.match(/\[data-ui="stack"\](:where\(.+\)) \{/)![1];
    expect(output).toContain(`[data-ui="slider"]${scope}::-moz-range-track, ${scope} > svg { color: red; }`);
    expect(own("a:theme:hover { color: red; }")).toContain("a:where(*):hover { color: red; }");
  });

  it("이름만 등록하는 규칙과 조건은 그대로 두고, 문자열과 주석 안의 괄호에 속지 않는다", () => {
    const text = `
      /* } { */
      @property --acme-a { syntax: "<number>"; inherits: true; initial-value: 0; }
      @media (min-width: 1px) { @supports (scale: 1) { @keyframes acme-b { 50% { scale: 2; } } a:is(b, [title="{,}"]):theme { content: "}"; } } }`;
    expect(own(text, "acme")).toContain('a:is(b, [title="{,}"]):where(');
    expect(own(text, "acme")).not.toContain("} {");
  });

  it.each([
    ["a { color: red; }", '"a"'],
    ["a:theme, b { color: red; }", '"b"'],
    ["@media print { a:theme { color: red; } :root { color: red; } }", '":root"'],
    ["a:themed { color: red; }", '"a:themed"'],
    ["@font-face { font-family: x; }", "@font-face"],
    ["@import 'x.css';", "@import"],
    ["a:theme { color: red;", "닫는 }"],
  ])("테마 밖으로 새거나 읽을 수 없는 규칙은 오류다: %s", (text, message) => {
    expect(() => defineTheme({ name: "acme", css: text })).toThrow(message);
  });

  it("이어받으면 받은 CSS 뒤에 붙고, 범위는 새 테마의 것이다", () => {
    const base = defineTheme({ name: "base", css: "a:theme { color: red; }" });
    const output = css({ name: "acme", extends: base, css: "a:theme { color: blue; }" });
    expect(output.indexOf("color: red")).toBeGreaterThan(-1);
    expect(output.indexOf("color: blue")).toBeGreaterThan(output.indexOf("color: red"));
    expect(output).not.toContain('data-theme="base"');
  });
});

describe("글자, 움직임, 조건", () => {
  it("글자 크기는 컨트롤까지 함께 바뀌고, 비율은 제목에만 쓴다", () => {
    const light = tokenBlocks(css({ text: { base: 18 } }))[0];
    expect(light).toContain("--text-base: 18px;");
    expect(light).toContain("--text-control-large: 18px;");
    const scaled = tokenBlocks(css({ text: { ratio: 1.5 } }))[0];
    expect(scaled).toContain("--text-sm: 14px;");
    expect(scaled).toContain("--text-lg: 24px;");
  });

  it("움직임을 끄면 모든 시간이 0이 된다", () => {
    const light = tokenBlocks(css({ motion: "none" }))[0];
    expect(light).toContain("--transition-duration-control: 0ms;");
    expect(light).toContain("--motion-scale: 0;");
  });

  it("조건은 미디어 쿼리로 감싸고 뒤에 둔다", () => {
    const output = css({
      radius: "medium",
      conditions: [
        { when: { width: { from: 480, below: 768 }, pointer: "coarse" }, text: { base: 18 }, components: { button: { base: { padding: "0 24px" } } } },
        { when: { contrast: "more" }, tokens: { "--color-fg-muted": ["#111111", "#ffffff"] } },
      ],
    });
    const [main, narrow, contrastMore] = output.split("@media (").filter((part) => !part.startsWith("hover"));
    expect(main).toContain("--radius-surface: 12px");
    expect(narrow).toMatch(/^min-width: 480px\) and \(max-width: 767\.98px\) and \(pointer: coarse\) \{/);
    expect(narrow).toContain("--text-base: 18px;");
    expect(narrow).toContain("padding: 0 24px;");
    expect(contrastMore).toContain("--color-fg-muted: #ffffff;");
  });
});

describe("variant와 아이콘", () => {
  const variants = { button: { brand: { backgroundColor: "#111111", color: "#ffffff", ":hover": { backgroundColor: "#333333" } } } };

  it("새 variant의 규칙과 타입을 만들고, 이어받은 테마에서도 조건으로 쓸 수 있다", () => {
    const base = defineTheme({ variants });
    const output = buildThemeCss(base).css;
    expect(output).toMatch(/\[data-ui="button"\]\[data-variant="brand"\]:where\(:not\(:disabled[^{]+\{ background-color: #111111; color: #ffffff; \}/);
    expect(buildVariantTypes(base)).toContain('"button brand": true;');
    expect(buildVariantTypes(defineTheme({}))).toBeUndefined();
    const components = { button: { "variant:brand size:large": { letterSpacing: "0" } } } as ThemeInput["components"];
    expect(css({ extends: base, components })).toContain('[data-variant="brand"][data-size="large"]');
  });

  it("함께 적은 글자색과 배경색이 읽기 어려우면 알려 준다", () => {
    const { problems } = buildThemeCss(defineTheme({ variants: { badge: { sale: { backgroundColor: "#ffd54a", color: "#ffffff" } } } }));
    expect(problems.map(describeContrastProblem)[0]).toContain('badge "color:sale" color / backgroundColor 대비가 1.');
  });

  it("아이콘은 선택자와 값을 벗어나지 않게 감싼다", () => {
    const output = css({ name: "butter", icons: { check: "<svg viewBox=\"0 0 8 8\"><path d='M0 0\")}'/></svg>" } });
    const lines = output.split("\n");
    const image = lines.find((line) => line.startsWith("  --icon-check"))!;
    expect(image).toMatch(/^ {2}--icon-check: url\("[^"'{}\s]+"\);$/);
    expect(image).toContain("xmlns%3D");
    expect(lines).toContain('[data-icon="check"] { --icon: var(--icon-check); }');
    expect(lines.filter((line) => line.startsWith(':is([data-icon="check"])'))).toHaveLength(2);
  });
});

describe("앱의 아이콘", () => {
  const appIcons = { "skip-back": pixelIcon("#.\n##") };

  it("이름만 같은 테마로 아이콘만 더할 수 있다", () => {
    const output = css({ name: "terminal", appIcons });
    expect(output).toContain('[data-icon="skip-back"] { --icon: var(--icon-skip-back); }');
    expect(output).not.toMatch(/--(color|radius|text|font)-|data-ui/);
  });

  it("이어받은 테마의 아이콘과 합친다", () => {
    const output = css({ extends: defineTheme({ name: "butter", appIcons }), appIcons: { guitar: pixelIcon("#") } });
    expect(output).toContain("--icon-skip-back:");
    expect(output).toContain("--icon-guitar:");
  });

  it("도트 그림은 이어진 칸을 묶고, 줄 길이가 다르면 알려 준다", () => {
    expect(pixelIcon(`
      ##.#
      .##.
    `)).toBe('<svg viewBox="0 0 4 2"><path d="M0 0h2v1h-2zM3 0h1v1h-1zM1 1h2v1h-2z"/></svg>');
    expect(() => pixelIcon("##\n#")).toThrow("같은 길이");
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
    [{ radius: 99 }, "0부터 40"],
    [{ motion: "slo" }, '"slow"를 쓰려던'],
    [{ text: { base: 4 } }, "12부터 24"],
    [{ neutral: ["#fff"] }, "[라이트, 다크]"],
    [{ extends: "carrot" }, "defineTheme으로 만든 테마"],
    [{ variants: { tooltip: { a: {} } } }, "모르는 variant를 더할 수 있는 자리"],
    [{ variants: { button: { primary: {} } } }, "이미 있는 이름"],
    [{ variants: { button: { Brand: {} } } }, "소문자"],
    [{ icons: { chek: "<svg viewBox=\"0 0 1 1\"></svg>" } }, '"check"를 쓰려던'],
    [{ icons: { check: "check.svg" } }, "<svg"],
    [{ icons: { check: "<svg></svg>" } }, "viewBox"],
    [{ appIcons: { play: "<svg viewBox=\"0 0 1 1\"></svg>" } }, "라이브러리에 있는 이름"],
    [{ appIcons: { "Skip Back": "<svg viewBox=\"0 0 1 1\"></svg>" } }, "소문자"],
    [{ appIcons: { guitar: "guitar.svg" } }, "<svg"],
    [{ conditions: [{ when: {} }] }, "하나 이상"],
    [{ conditions: [{ when: { width: { from: 700, below: 600 } } }] }, "작아야"],
    [{ conditions: [{ when: { width: { below: 600 } }, accent: "#fff" }] }, "모르는 조건 항목"],
  ])("%j", (input, message) => {
    expect(define(input)).toThrow(message);
  });
});
