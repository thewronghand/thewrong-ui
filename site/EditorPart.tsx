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
  { value: "", label: "Default" },
  { value: ":hover", label: "Hover" },
  { value: ":active", label: "Pressed" },
  { value: ":focus-visible", label: "Focus" },
];
const COLORS = [
  { property: "backgroundColor", label: "Background" },
  { property: "color", label: "Text" },
  { property: "borderColor", label: "Border" },
];
const LENGTHS = [
  { property: "borderRadius", label: "Radius", max: 40 },
  { property: "borderWidth", label: "Border width", max: 6 },
  { property: "paddingInline", label: "Padding X", max: 48 },
  { property: "paddingBlock", label: "Padding Y", max: 32 },
  { property: "fontSize", label: "Text size", max: 32 },
];
const WEIGHTS = ["400", "500", "600", "700"].map((value) => ({ value, label: value }));
const SHADOWS = [
  { value: "", label: "Unchanged" },
  { value: "none", label: "None" },
  { value: "0 1px 3px rgb(0 0 0 / 0.2)", label: "Soft" },
  { value: "0 8px 24px rgb(0 0 0 / 0.25)", label: "Deep" },
  { value: "4px 4px 0 currentColor", label: "Hard" },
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

/** 직접 적은 속성을 테마가 받아들이는지 미리 본다. */
function isAllowed(place: Place, property: string, value: string): boolean {
  try {
    defineTheme({ components: setStyle(undefined, place, property, value) });
    return true;
  } catch {
    return false;
  }
}

function CustomStyle({ place, onChange }: { place: Place; onChange: (property: string, value: string) => void }) {
  const [property, setProperty] = useState("");
  const [value, setValue] = useState("");
  const hasProblem = property !== "" && value !== "" && !isAllowed(place, property, value);
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (property === "" || value === "" || hasProblem) return;
        onChange(property, value);
        setProperty("");
        setValue("");
      }}
    >
      <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
        <Input size="small" aria-label="CSS property" placeholder="letterSpacing" value={property} onValueChange={setProperty} />
        <Input size="small" aria-label="Value" placeholder="0.02em" value={value} onValueChange={setValue} hasError={hasProblem} />
        <Button size="small" type="submit" variant="tertiary">Add</Button>
      </div>
      {hasProblem && <p className="text-xs text-error-fg">Themes do not accept this. Write the property in camelCase and check the value.</p>}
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
      <Row label="Part">
        <Select aria-label="Part" size="small" options={slotsOf(component).map((name) => ({ value: name, label: name }))} value={place.slot} onValueChange={(slot) => onPlaceChange({ slot, selector: "base", state: "" })} />
      </Row>
      <Row label="When">
        <Select aria-label="When" size="small" options={selectorsOf(place.slot).map((name) => ({ value: name, label: name === "base" ? "Always" : name }))} value={place.selector} onValueChange={(selector) => onPlaceChange({ ...place, selector })} />
      </Row>
      <SegmentedControl aria-label="State" value={place.state} onValueChange={(state) => onPlaceChange({ ...place, state })} options={STATES} />

      {isPreviewReady && !findPreview(place, "light") && (
        <Text size="small" color="muted">This part is not in the preview right now. Your changes show once it opens or changes state.</Text>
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
              <Row key={property} label={label} value={light === undefined && "None"} onReset={reset(property)}>
                <ColorInput label={`${label} color${isPair ? ", light" : ""}`} value={light ?? "#ffffff"} onChange={(color) => change(place, property, isPair ? [color, dark ?? color] : color)} />
                {isPair && <ColorInput label={`${label} color, dark`} value={dark ?? "#000000"} onChange={(color) => change(place, property, [light ?? color, color])} />}
              </Row>
            );
          })}
        </div>
        <Switch size="small" checked={hasOwnDark} onCheckedChange={setHasOwnDark} label="Separate colors for dark mode" />
      </div>

      {LENGTHS.map(({ property, label, max }) => {
        const value = Number.parseFloat(current(property) ?? "0") || 0;
        return (
          <Row key={property} label={label} value={own(property) === undefined ? "Unchanged" : `${own(property)}`} onReset={reset(property)}>
            <Slider aria-label={label} min={0} max={max} value={Math.min(max, Math.round(value))} onValueChange={(next) => change(place, property, `${next}px`)} />
          </Row>
        );
      })}
      <Row label="Text weight" onReset={reset("fontWeight")}>
        <SegmentedControl aria-label="Text weight" value={String(current("fontWeight") ?? "400")} options={WEIGHTS} onValueChange={(weight) => change(place, "fontWeight", weight)} />
      </Row>
      <Row label="Shadow" onReset={reset("boxShadow")}>
        <Select aria-label="Shadow" size="small" options={SHADOWS} value={typeof own("boxShadow") === "string" ? (own("boxShadow") as string) : ""} onValueChange={(shadow) => change(place, "boxShadow", shadow === "" ? undefined : shadow)} />
      </Row>
      <Row label="Other CSS properties">
        <CustomStyle key={describe(place)} place={place} onChange={(property, value) => change(place, property, value)} />
      </Row>

      {changes.length > 0 && (
        <Row label={`Changes to this component: ${changes.length}`}>
          <ul className="flex flex-col gap-1 text-xs">
            {changes.map((item) => (
              <li key={`${describe(item)} ${item.property}`} className="flex items-center justify-between gap-2 rounded-control-small bg-bg-faint px-2 py-1">
                <button type="button" className="min-w-0 cursor-pointer text-left wrap-anywhere" onClick={() => onPlaceChange({ slot: item.slot, selector: item.selector, state: item.state })}>
                  <span className="text-fg-muted">{describe(item)}</span> {item.property}: {typeof item.value === "string" ? item.value : item.value.join(" / ")}
                </button>
                <Button appearance="link" onClick={() => remove(item)} aria-label={`Remove ${describe(item)} ${item.property}`}>Remove</Button>
              </li>
            ))}
          </ul>
        </Row>
      )}
    </div>
  );
}
