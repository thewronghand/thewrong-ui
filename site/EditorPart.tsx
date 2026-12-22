import { Button } from "@thewrong/ui/button";
import { Input } from "@thewrong/ui/input";
import { SegmentedControl } from "@thewrong/ui/segmented-control";
import { Select } from "@thewrong/ui/select";
import { Slider } from "@thewrong/ui/slider";
import { Switch } from "@thewrong/ui/switch";
import { Text } from "@thewrong/ui/text";
import { defineTheme, type ThemeValue } from "@thewrong/ui/theme";
import { useEffect, useState } from "react";

import { SLOTS, type SlotDefinition } from "@/theme/slots";

import { ColorInput, Row } from "./EditorGlobal";
import { components } from "./examples";
import { getBase, useLook } from "./look";
import { getStyle, listStyles, setStyle, type Change, type Place } from "./theme-code";

export const slots = SLOTS as Readonly<Record<string, SlotDefinition>>;
export const slotsOf = (component: string) => Object.keys(slots).filter((name) => slots[name]!.of === component);
/** 테마가 바꿀 자리가 있는 컴포넌트. */
export const styleable = components.filter(({ name }) => slotsOf(name).length > 0);

/**
 * 자리의 조건. `"variant:primary"`, `"selected"`처럼 테마 파일에 적는 말 그대로다.
 * 색과 채움이 따로인 버튼은 `"variant:primary appearance:filled"`처럼 둘을 묶은 것도 넣는다.
 */
export function selectorsOf(slot: string): string[] {
  const { values = {}, states = [] } = slots[slot]!;
  const { variant = [], appearance = [] } = values;
  const pairs = variant.flatMap((color) => appearance.map((fill) => `variant:${color} appearance:${fill}`));
  return ["base", ...pairs, ...Object.entries(values).flatMap(([key, items]) => items.map((item) => `${key}:${item}`)), ...states];
}

const STATES = [
  { value: "", label: "평소" },
  { value: ":hover", label: "올렸을 때" },
  { value: ":active", label: "누를 때" },
  { value: ":focus-visible", label: "포커스" },
];
const COLORS = [
  { property: "backgroundColor", label: "배경" },
  { property: "color", label: "글자" },
  { property: "borderColor", label: "테두리" },
];
const LENGTHS = [
  { property: "borderRadius", label: "모서리", max: 40 },
  { property: "borderWidth", label: "테두리 두께", max: 6 },
  { property: "paddingInline", label: "좌우 여백", max: 48 },
  { property: "paddingBlock", label: "위아래 여백", max: 32 },
  { property: "fontSize", label: "글자 크기", max: 32 },
];
const WEIGHTS = ["400", "500", "600", "700"].map((value) => ({ value, label: value }));
const SHADOWS = [
  { value: "", label: "그대로" },
  { value: "none", label: "없음" },
  { value: "0 1px 3px rgb(0 0 0 / 0.2)", label: "옅게" },
  { value: "0 8px 24px rgb(0 0 0 / 0.25)", label: "짙게" },
  { value: "4px 4px 0 currentColor", label: "딱딱하게" },
];

/** 브라우저가 계산한 색을 #rrggbb로 바꾼다. 투명하면 undefined다. */
function toHex(color: string): string | undefined {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;
  if (alpha === 0) return undefined;
  return `#${[red, green, blue].map((part) => part!.toString(16).padStart(2, "0")).join("")}`;
}

/** 테마 파일의 조건을 CSS 선택자로 바꾼다. */
export function toCssSelector(selector: string): string {
  if (selector === "base") return "*";
  return selector
    .split(" ")
    .map((part) => {
      const [name, value] = part.split(":");
      return value === undefined ? `[data-${name}]` : `[data-${name}="${value}"]`;
    })
    .join("");
}

/** 미리보기에서 그 자리를 찾는다. */
const findPreview = ({ slot, selector }: Place, mode: "light" | "dark"): Element | null =>
  [...document.querySelectorAll(`[data-preview="${mode}"] [data-ui="${slot}"]`)].find((element) => element.matches(toCssSelector(selector))) ?? null;

/** 지금 보이는 모양을 읽는다. */
function readCurrent(place: Place, property: string, mode: "light" | "dark"): string | undefined {
  const element = findPreview(place, mode);
  if (!element) return undefined;
  const styles = getComputedStyle(element);
  return styles[(property === "borderColor" ? "borderTopColor" : property === "borderWidth" ? "borderTopWidth" : property === "borderRadius" ? "borderTopLeftRadius" : property) as "color"];
}

/** 직접 적은 속성이 테마 규칙에 맞는지 미리 본다. 맞으면 undefined다. */
function findProblem(place: Place, property: string, value: string): string | undefined {
  try {
    defineTheme({ components: setStyle(undefined, place, property, value) });
    return undefined;
  } catch (error) {
    return (error as Error).message;
  }
}

function CustomStyle({ place, onChange }: { place: Place; onChange: (property: string, value: string) => void }) {
  const [property, setProperty] = useState("");
  const [value, setValue] = useState("");
  const problem = property !== "" && value !== "" ? findProblem(place, property, value) : undefined;
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (property === "" || value === "" || problem) return;
        onChange(property, value);
        setProperty("");
        setValue("");
      }}
    >
      <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
        <Input size="small" aria-label="CSS 속성" placeholder="letterSpacing" value={property} onValueChange={setProperty} />
        <Input size="small" aria-label="값" placeholder="0.02em" value={value} onValueChange={setValue} hasError={problem !== undefined} />
        <Button size="small" type="submit" variant="tertiary">넣기</Button>
      </div>
      {problem && <p className="text-xs text-error-fg">{problem}</p>}
    </form>
  );
}

const describe = ({ slot, selector, state }: Place) => [slot, selector !== "base" && selector, STATES.find(({ value }) => value === state && value !== "")?.label ?? state].filter(Boolean).join(" · ");

/** 컴포넌트 하나의 자리를 골라 모양을 바꾼다. */
export function EditorPart({ component, place, onPlaceChange, isPreviewReady }: { component: string; place: Place; onPlaceChange: (place: Place) => void; isPreviewReady: boolean }) {
  const { draft, setDraft } = useLook();
  // 지금 모양은 미리보기가 그려진 뒤에야 읽을 수 있다.
  const [, setReadCount] = useState(0);
  useEffect(() => setReadCount((count) => count + 1), [draft, place.slot, place.selector, isPreviewReady]);
  const [hasOwnDark, setHasOwnDark] = useState(false);
  const styles = draft.input.components;
  const inherited = getBase(draft.base)?.components;
  const change = (at: Place, property: string, value: ThemeValue | undefined) => {
    const { components: _previous, ...rest } = draft.input;
    const next = setStyle(styles, at, property, value);
    setDraft({ ...draft, input: next ? { ...rest, components: next } : rest });
  };
  const own = (property: string) => getStyle(styles, place, property);
  const reset = (property: string) => (own(property) === undefined ? undefined : () => change(place, property, undefined));
  const current = (property: string, mode: "light" | "dark" = "light") => {
    const value = own(property) ?? getStyle(inherited, place, property);
    return (Array.isArray(value) ? (value[mode === "light" ? 0 : 1] as string) : (value as string | undefined)) ?? readCurrent(place, property, mode);
  };
  const changes = listStyles(styles).filter(({ slot }) => slots[slot]?.of === component);
  const remove = ({ property, value: _value, ...at }: Change) => change(at, property, undefined);

  return (
    <div className="flex flex-col gap-5">
      <Row label="바꿀 자리">
        <Select aria-label="바꿀 자리" size="small" options={slotsOf(component).map((name) => ({ value: name, label: name }))} value={place.slot} onValueChange={(slot) => onPlaceChange({ slot, selector: "base", state: "" })} />
      </Row>
      <Row label="어떤 때">
        <Select aria-label="어떤 때" size="small" options={selectorsOf(place.slot).map((name) => ({ value: name, label: name === "base" ? "항상" : name }))} value={place.selector} onValueChange={(selector) => onPlaceChange({ ...place, selector })} />
      </Row>
      <SegmentedControl aria-label="상태" value={place.state} onValueChange={(state) => onPlaceChange({ ...place, state })} options={STATES} />

      {isPreviewReady && !findPreview(place, "light") && (
        <Text size="small" color="muted">지금 미리보기에는 이 자리가 없습니다. 바꾼 모양은 열거나 상태가 바뀌면 보입니다.</Text>
      )}

      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-3 gap-3">
          {COLORS.map(({ property, label }) => {
            const [light, dark] = (["light", "dark"] as const).map((mode) => {
              const color = current(property, mode);
              return color === undefined ? undefined : toHex(color);
            });
            const value = own(property);
            const isPair = hasOwnDark || Array.isArray(value);
            return (
              <Row key={property} label={label} value={light === undefined && "투명"} onReset={reset(property)}>
                <ColorInput label={`${label}색${isPair ? ", 라이트" : ""}`} value={light ?? "#ffffff"} onChange={(color) => change(place, property, isPair ? [color, dark ?? color] : color)} />
                {isPair && <ColorInput label={`${label}색, 다크`} value={dark ?? "#000000"} onChange={(color) => change(place, property, [light ?? color, color])} />}
              </Row>
            );
          })}
        </div>
        <Switch size="small" checked={hasOwnDark} onCheckedChange={setHasOwnDark} label="다크의 색을 따로 정하기" />
      </div>

      {LENGTHS.map(({ property, label, max }) => {
        const value = Number.parseFloat(current(property) ?? "0") || 0;
        return (
          <Row key={property} label={label} value={own(property) === undefined ? "그대로" : `${own(property)}`} onReset={reset(property)}>
            <Slider aria-label={label} min={0} max={max} value={Math.min(max, Math.round(value))} onValueChange={(next) => change(place, property, `${next}px`)} />
          </Row>
        );
      })}
      <Row label="글자 굵기" onReset={reset("fontWeight")}>
        <SegmentedControl aria-label="글자 굵기" value={String(current("fontWeight") ?? "400")} options={WEIGHTS} onValueChange={(weight) => change(place, "fontWeight", weight)} />
      </Row>
      <Row label="그림자" onReset={reset("boxShadow")}>
        <Select aria-label="그림자" size="small" options={SHADOWS} value={typeof own("boxShadow") === "string" ? (own("boxShadow") as string) : ""} onValueChange={(shadow) => change(place, "boxShadow", shadow === "" ? undefined : shadow)} />
      </Row>
      <Row label="다른 CSS 속성">
        <CustomStyle key={describe(place)} place={place} onChange={(property, value) => change(place, property, value)} />
      </Row>

      {changes.length > 0 && (
        <Row label={`이 컴포넌트에서 바꾼 것 ${changes.length}개`}>
          <ul className="flex flex-col gap-1 text-xs">
            {changes.map((item) => (
              <li key={`${describe(item)} ${item.property}`} className="flex items-center justify-between gap-2 rounded-control-small bg-bg-faint px-2 py-1">
                <button type="button" className="min-w-0 cursor-pointer text-left wrap-anywhere" onClick={() => onPlaceChange({ slot: item.slot, selector: item.selector, state: item.state })}>
                  <span className="text-fg-muted">{describe(item)}</span> {item.property}: {typeof item.value === "string" ? item.value : item.value.join(" / ")}
                </button>
                <Button appearance="link" onClick={() => remove(item)} aria-label={`${describe(item)} ${item.property} 지우기`}>지우기</Button>
              </li>
            ))}
          </ul>
        </Row>
      )}
    </div>
  );
}
