import { Button } from "@thewrong/ui/button";
import { ButtonGroup } from "@thewrong/ui/button-group";
import { Checkbox } from "@thewrong/ui/checkbox";
import { CheckboxGroup } from "@thewrong/ui/checkbox-group";
import { CopyableText } from "@thewrong/ui/copyable-text";
import { Icon } from "@thewrong/ui/icon";
import { IconButton } from "@thewrong/ui/icon-button";
import { Radio } from "@thewrong/ui/radio";
import { RangeSlider } from "@thewrong/ui/range-slider";
import { Rating } from "@thewrong/ui/rating";
import { SegmentedControl } from "@thewrong/ui/segmented-control";
import { Slider } from "@thewrong/ui/slider";
import { Switch } from "@thewrong/ui/switch";
import { ToggleButton } from "@thewrong/ui/toggle-button";
import { TransferList } from "@thewrong/ui/transfer-list";
import { UnstyledButton } from "@thewrong/ui/unstyled-button";
import type { ComponentProps } from "react";

import { OFF_ON, sheet, type Definition, type Sheet } from "./define";
import { idle, LASTING, OPTIONS, PAIR, PLUS, REASON } from "./parts";

const VARIANTS = ["primary", "secondary", "tertiary", "danger"] as const;
const SIZES = ["medium", "mini", "small", "large"] as const;

type ButtonProps = ComponentProps<typeof Button>;
type PlainButtonProps = Exclude<ButtonProps, { as: "a" }>;
type CheckboxProps = ComponentProps<typeof Checkbox.Circle>;
const checkbox = (name: string, Box: typeof Checkbox.Circle): Sheet =>
  sheet<CheckboxProps>({
    name,
    states: { checked: OFF_ON, disabled: OFF_ON },
    looks: { baseColor: ["primary", "secondary", "neutral"], inputType: ["checkbox", "radio"] },
    alone: { "~label": { none: {}, label: { label: "Bag" } }, size: [24, 16, 32] },
    skipped: { readOnly: "체크하는 입력에는 읽기 전용이 없다" },
    draw: (props) => <Box aria-label="Bag" onChange={idle} {...props} />,
  });

/** 셋 이상 가운데 처음, 일부, 모두를 고른 것. */
const PICKED: Definition<ComponentProps<typeof CheckboxGroup>>["states"] = {
  "~picked": { none: { value: [] }, some: { value: ["bag"] }, all: { value: ["bag", "mug"] } },
};

export const buttons: Sheet[] = [
  sheet<ButtonProps>({
    name: "Button",
    states: { loading: OFF_ON, disabled: OFF_ON },
    looks: { variant: VARIANTS, appearance: ["filled", "outlined", "transparent", "link"] },
    alone: { size: SIZES, display: ["inline", "block"], color: [undefined, "inherit"], "~icon": { none: {}, "leading icon": { leadingIcon: PLUS }, "trailing icon": { trailingIcon: PLUS } } },
    skipped: { type: REASON.behavior, as: REASON.tag },
    // color는 link 모양에서만 부모의 색을 따른다.
    draw: (props) => <Button {...(props as PlainButtonProps)} appearance={props.color ? "link" : props.appearance}>Save</Button>,
  }),
  sheet<ComponentProps<typeof IconButton>>({
    name: "IconButton",
    states: { loading: OFF_ON, disabled: OFF_ON },
    looks: { variant: ["secondary", "primary", "tertiary", "danger"], appearance: ["transparent", "filled", "outlined"] },
    alone: { size: SIZES, shape: ["square", "circle"] },
    draw: (props) => <IconButton aria-label="Add" {...props}><Icon name="plus" /></IconButton>,
  }),
  sheet<ComponentProps<typeof ToggleButton>>({
    name: "ToggleButton",
    states: { pressed: OFF_ON, disabled: OFF_ON },
    alone: { size: SIZES },
    skipped: { defaultPressed: "pressed와 모양이 같다" },
    draw: (props) => <ToggleButton {...props}>Bold</ToggleButton>,
  }),
  sheet<ComponentProps<typeof ButtonGroup>>({
    name: "ButtonGroup",
    isTopAligned: true,
    looks: { orientation: ["horizontal", "vertical"], isAttached: [true, false] },
    draw: (props) => (
      <ButtonGroup aria-label="View" {...props}>
        <Button size="small" appearance="outlined">Day</Button>
        <Button size="small" appearance="outlined">Week</Button>
        <Button size="small" appearance="outlined" disabled>Month</Button>
      </ButtonGroup>
    ),
  }),
  sheet<ComponentProps<typeof UnstyledButton>>({
    name: "UnstyledButton",
    states: { disabled: OFF_ON },
    looks: { focusRing: ["outside", "inset"] },
    draw: (props) => <UnstyledButton {...props}>Read more</UnstyledButton>,
  }),
  sheet<ComponentProps<typeof CopyableText>>({
    name: "CopyableText",
    looks: { iconOnly: OFF_ON },
    opens: { by: "click", isInside: true },
    draw: (props) => <CopyableText value="ORD-1204" feedbackDurationMs={LASTING} {...props} />,
  }),
  checkbox("Checkbox.Circle", Checkbox.Circle),
  checkbox("Checkbox.Line", Checkbox.Line),
  checkbox("Checkbox.LineTransparent", Checkbox.LineTransparent),
  sheet<ComponentProps<typeof CheckboxGroup>>({
    name: "CheckboxGroup",
    isTopAligned: true,
    states: { ...PICKED, disabled: OFF_ON, hasError: OFF_ON },
    alone: {
      orientation: ["vertical", "horizontal"],
      "~option": { usual: {}, "option disabled": { options: OPTIONS, value: ["pen"] }, "option described": { options: PAIR.map((option) => ({ ...option, description: "In stock" })) } },
      "~help": { none: {}, help: { help: "Pick at least one." } },
    },
    draw: (props) => <CheckboxGroup label="Products" selectAllLabel="All" options={PAIR} onValueChange={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof Radio.Item>>({
    name: "Radio.Item",
    states: { checked: OFF_ON, disabled: OFF_ON },
    looks: { contentAlignment: ["start", "center"], "~icon": { none: {}, icon: { leadingIcon: PLUS } } },
    skipped: { readOnly: "고르는 입력에는 읽기 전용이 없다" },
    width: 130,
    draw: (props, id) => <Radio.Item name={id} value="bag" onChange={idle} {...props}>Bag</Radio.Item>,
  }),
  sheet<ComponentProps<typeof Radio.Group>>({
    name: "Radio.Group",
    isTopAligned: true,
    looks: { equalizeLabelWidth: OFF_ON },
    draw: (props, id) => (
      <Radio.Group aria-label="Sort by" {...props}>
        {["Newest", "Oldest first", "Price"].map((label, index) => <Radio.Item key={label} name={id} value={label} checked={index === 0} disabled={index === 2} onChange={idle}>{label}</Radio.Item>)}
      </Radio.Group>
    ),
  }),
  sheet<ComponentProps<typeof Switch>>({
    name: "Switch",
    states: { checked: OFF_ON, disabled: OFF_ON },
    looks: { size: ["medium", "small"] },
    alone: { "~label": { none: {}, label: { label: "Alerts" } } },
    skipped: { readOnly: "켜고 끄는 입력에는 읽기 전용이 없다" },
    draw: (props) => <Switch aria-label="Alerts" onChange={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof SegmentedControl>>({
    name: "SegmentedControl",
    states: { "~selected": { first: { value: "bag" }, last: { value: "mug" }, none: { value: "" } }, disabled: OFF_ON },
    alone: { "~option": { usual: {}, icon: { options: PAIR.map((option) => ({ ...option, icon: PLUS })) }, "option disabled": { options: OPTIONS }, "selected option disabled": { options: OPTIONS, value: "pen" } } },
    draw: ({ value = "bag", ...props }) => <SegmentedControl aria-label="Products" options={PAIR} value={value} onValueChange={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof Slider>>({
    name: "Slider",
    states: { "~value": { middle: { value: 40 }, empty: { value: 0 }, full: { value: 100 } }, disabled: OFF_ON, "~marks": { none: {}, marks: { snapPoints: [0, 25, 50, 75, 100] } } },
    alone: { valueTooltip: OFF_ON },
    opens: { by: "hover", on: "input", axes: ["valueTooltip"], isDefaultClosed: true },
    skipped: { checked: REASON.notCheckbox, readOnly: "range 입력은 읽기 전용을 지원하지 않는다" },
    width: 130,
    draw: (props) => <Slider aria-label="Volume" onValueChange={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof RangeSlider>>({
    name: "RangeSlider",
    states: { "~value": { middle: { value: [20, 70] }, full: { value: [0, 100] }, together: { value: [50, 50] } }, disabled: OFF_ON },
    alone: { "~format": { none: {}, formatted: { formatValue: (value: number) => `$${value}` } } },
    width: 150,
    draw: (props) => <RangeSlider aria-label="Price" onValueChange={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof Rating>>({
    name: "Rating",
    states: { "~value": { some: { value: 3 }, none: { value: 0 }, all: { value: 5 } }, readOnly: OFF_ON, disabled: OFF_ON },
    alone: { size: ["medium", "small", "large"], "~half": { whole: {}, half: { value: 3.5, readOnly: true } } },
    draw: (props) => <Rating aria-label="Rating" onValueChange={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof TransferList>>({
    name: "TransferList",
    isTopAligned: true,
    states: { "~chosen": { some: { value: ["mug"] }, none: { value: [] }, all: { value: OPTIONS.map(({ value }) => value) } }, disabled: OFF_ON },
    alone: { searchable: OFF_ON },
    width: 400,
    draw: (props) => <TransferList options={OPTIONS} listHeight={130} onValueChange={idle} {...props} />,
  }),
];
