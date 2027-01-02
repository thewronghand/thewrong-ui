import { Autocomplete } from "@thewrong/ui/autocomplete";
import { EditableText } from "@thewrong/ui/editable-text";
import { Field, FieldMessage } from "@thewrong/ui/field";
import { FileInput } from "@thewrong/ui/file-input";
import { Icon } from "@thewrong/ui/icon";
import { DecimalInput, Input, PasswordInput } from "@thewrong/ui/input";
import { NumberInput } from "@thewrong/ui/number-input";
import { SegmentedCodeInput } from "@thewrong/ui/segmented-code-input";
import { MultiSelect, Select } from "@thewrong/ui/select";
import { TagInput } from "@thewrong/ui/tag-input";
import { Textarea } from "@thewrong/ui/textarea";
import type { ComponentProps } from "react";

import { OFF_ON, ON_OFF, sheet, type Sheet } from "./define";
import { idle, OPTIONS, REASON } from "./parts";

const SIZES = ["medium", "mini", "small", "large"] as const;
const BOXES = ["box", "line", "big", "hero"] as const;
const MARK = <Icon name="search" size={16} />;
const FILE = new File(["bag"], "receipt.pdf", { type: "application/pdf" });
const NOT_CHECKBOX = { checked: REASON.notCheckbox };

type InputProps = ComponentProps<typeof Input>;
type SelectProps = ComponentProps<typeof Select>;
type MultiSelectProps = ComponentProps<typeof MultiSelect>;

/** 목록의 항목이 가질 수 있는 상태를 모두 담은 것. */
const RICH_OPTIONS = [
  { value: "bag", label: "Bag", description: "In stock", trailing: "$48" },
  { value: "mug", label: "Mug", description: "Few left", trailing: "$12" },
  { value: "pen", label: "Pen", disabled: true, description: "Sold out" },
  { value: "cap", label: "Cap", action: { label: "Remove cap", icon: <Icon name="x" size={14} />, onAction: idle } },
];

export const fields: Sheet[] = [
  sheet<InputProps>({
    name: "Input",
    states: { "~value": { empty: { value: "" }, filled: { value: "Jamie" } }, hasError: OFF_ON, readOnly: OFF_ON, disabled: OFF_ON },
    looks: { variant: BOXES, labelMode: [undefined, "floating"] },
    alone: {
      size: SIZES,
      labelOption: ["appear", "sustain"],
      "~floating": { none: {}, "floating label filled": { labelMode: "floating", floatingLabelFilled: true } },
      "~adornment": { none: {}, icon: { trailingIcon: MARK }, suffix: { suffix: "kg", value: "12" }, badge: { badge: "New", value: "Jamie" }, clearable: { clearable: true, value: "Jamie" } },
      "~help": { none: {}, help: { help: "As on your ID." }, "help with error": { help: "Enter a name.", hasError: true } },
    },
    skipped: NOT_CHECKBOX,
    width: 130,
    draw: (props) => <Input label="Name" placeholder="Full name" onValueChange={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof PasswordInput>>({
    name: "PasswordInput",
    states: { "~value": { empty: { value: "" }, filled: { value: "secret" } }, hasError: OFF_ON, readOnly: OFF_ON, disabled: OFF_ON },
    looks: { variant: BOXES },
    alone: {
      size: SIZES,
      labelOption: ["appear", "sustain"],
      labelMode: [undefined, "floating"],
      "~floating": { none: {}, "floating label filled": { labelMode: "floating", floatingLabelFilled: true } },
      "~clear": { none: {}, clearable: { clearable: true, value: "secret" } },
    },
    skipped: NOT_CHECKBOX,
    width: 130,
    draw: (props) => <PasswordInput label="Password" placeholder="Password" onValueChange={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof DecimalInput>>({
    name: "DecimalInput",
    states: { "~value": { empty: { value: "" }, filled: { value: "12.5" } }, hasError: OFF_ON, readOnly: OFF_ON, disabled: OFF_ON },
    looks: { variant: BOXES },
    alone: {
      size: SIZES,
      labelOption: ["appear", "sustain"],
      labelMode: [undefined, "floating"],
      "~floating": { none: {}, "floating label filled": { labelMode: "floating", floatingLabelFilled: true } },
      "~clear": { none: {}, clearable: { clearable: true, value: "12.5" } },
      "~step buttons": {
        none: {},
        "step buttons": { showStepButtons: true, value: "12.5" },
        "step buttons at minimum": { showStepButtons: true, value: "0", min: 0 },
        "step buttons at maximum": { showStepButtons: true, value: "20", max: 20 },
        "step buttons with error": { showStepButtons: true, value: "12.5", hasError: true },
        "step buttons read-only": { showStepButtons: true, value: "12.5", readOnly: true },
        "step buttons disabled": { showStepButtons: true, value: "12.5", disabled: true },
      },
    },
    skipped: { ...NOT_CHECKBOX, allowNegative: REASON.behavior, emitEmpty: REASON.behavior },
    width: 130,
    draw: (props) => <DecimalInput label="Weight" placeholder="0.00" onValueChange={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof NumberInput>>({
    name: "NumberInput",
    states: { "~value": { filled: { value: 2 }, empty: { value: null } }, hasError: OFF_ON, readOnly: OFF_ON, disabled: OFF_ON },
    alone: { size: SIZES, "~limit": { none: {}, "at minimum": { value: 0, min: 0 }, "at maximum": { value: 9, max: 9 } }, "~suffix": { none: {}, suffix: { suffix: "kg" } } },
    skipped: { ...NOT_CHECKBOX, allowNegative: REASON.behavior },
    width: 160,
    draw: (props) => <NumberInput aria-label="Quantity" placeholder="0" onValueChange={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof Textarea>>({
    name: "Textarea",
    states: { "~value": { empty: { value: "" }, filled: { value: "Ring the bell" } }, hasError: OFF_ON, readOnly: OFF_ON, disabled: OFF_ON },
    alone: { size: SIZES, showCount: OFF_ON, resize: OFF_ON, "~label": { none: {}, label: { label: "Note", value: "Ring the bell" } }, "~help": { none: {}, help: { help: "Optional." }, "with error": { help: "Too short.", hasError: true } } },
    width: 160,
    draw: (props) => <Textarea aria-label="Note" placeholder="Note" rows={2} maxLength={80} onValueChange={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof Autocomplete>>({
    name: "Autocomplete",
    states: { "~value": { empty: { value: "" }, filled: { value: "Bag" } }, hasError: OFF_ON, readOnly: OFF_ON, disabled: OFF_ON },
    alone: { size: SIZES, "~clear": { none: {}, clearable: { clearable: true, value: "Bag" } }, loading: OFF_ON },
    skipped: { ...NOT_CHECKBOX, isFiltered: REASON.behavior },
    opens: { by: "click", axes: ["loading"] },
    width: 140,
    draw: (props) => <Autocomplete aria-label="Product" placeholder="Product" options={OPTIONS} onValueChange={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof TagInput>>({
    name: "TagInput",
    isTopAligned: true,
    states: { "~value": { filled: { value: ["Bag", "Mug"] }, empty: { value: [] } }, hasError: OFF_ON, readOnly: OFF_ON, disabled: OFF_ON },
    alone: { size: SIZES, "~options": { none: {}, options: { options: OPTIONS } } },
    skipped: NOT_CHECKBOX,
    opens: { by: "click", axes: ["~options"], isDefaultClosed: true },
    width: 190,
    draw: (props) => <TagInput aria-label="Tags" placeholder="Add a tag" onValueChange={idle} {...props} />,
  }),
  sheet<SelectProps>({
    name: "Select",
    states: { "~value": { empty: { value: "" }, chosen: { value: "bag" } }, hasError: OFF_ON, disabled: OFF_ON },
    looks: { variant: BOXES, labelMode: [undefined, "floating"] },
    alone: {
      size: SIZES,
      labelOption: ["appear", "sustain"],
      "~floating": { none: {}, "floating label filled": { labelMode: "floating", floatingLabelFilled: true } },
      "~adornment": { none: {}, icon: { trailingIcon: MARK }, suffix: { suffix: "each", value: "bag" }, badge: { badge: "New", value: "bag" }, clearable: { clearable: true, value: "bag" } },
      "~help": { none: {}, help: { help: "What to send." }, "help with error": { help: "Choose one.", hasError: true } },
      "~list": {
        usual: {},
        chosen: { value: "mug" },
        described: { options: RICH_OPTIONS, value: "mug" },
        "chosen disabled": { value: "pen" },
        "no options": { options: [] },
        searchable: { searchable: true, value: "mug" },
        searching: { searchable: true, isSearchLoading: true },
        "more to load": { searchable: true, hasMore: true, onLoadMore: idle },
      },
    },
    skipped: { open: REASON.open, openOnFocus: REASON.behavior },
    opens: { by: "click", axes: ["~list"] },
    width: 140,
    draw: (props) => <Select {...({ label: "Product", options: OPTIONS, value: "", onValueChange: idle, ...props } as SelectProps)} />,
  }),
  sheet<MultiSelectProps>({
    name: "MultiSelect",
    states: { "~value": { empty: { value: [] }, chosen: { value: ["bag", "mug"] } }, hasError: OFF_ON, disabled: OFF_ON },
    looks: { variant: BOXES, labelMode: [undefined, "floating"] },
    alone: {
      size: SIZES,
      labelOption: ["appear", "sustain"],
      "~floating": { none: {}, "floating label filled": { labelMode: "floating", floatingLabelFilled: true } },
      "~clear": { none: {}, clearable: { clearable: true, value: ["bag"] } },
      "~collapse": { none: {}, collapsed: { value: ["bag", "mug", "cap"], options: OPTIONS.map((option) => ({ ...option, label: `${option.label} from the winter line` })) }, "not collapsed": { value: ["bag", "mug", "cap"], options: OPTIONS.map((option) => ({ ...option, label: `${option.label} from the winter line` })), disableAutoCollapse: true } },
      "~list": {
        usual: {},
        chosen: { value: ["mug"], showSelectAll: true },
        "chosen disabled": { value: ["pen"] },
        "all chosen": { value: ["bag", "mug", "cap"], showSelectAll: true },
        "no options": { options: [] },
        searchable: { searchable: true, value: ["mug"] },
        searching: { searchable: true, isSearchLoading: true },
      },
    },
    opens: { by: "click", axes: ["~list"] },
    width: 160,
    draw: (props) => <MultiSelect {...({ label: "Products", options: OPTIONS, value: [], onValueChange: idle, ...props } as MultiSelectProps)} />,
  }),
  sheet<ComponentProps<typeof FileInput>>({
    name: "FileInput",
    isTopAligned: true,
    states: { "~files": { none: { value: [] }, chosen: { value: [FILE] } }, hasError: OFF_ON, disabled: OFF_ON },
    alone: { "~list": { shown: {}, "list hidden": { value: [FILE], hasFileList: false } }, "~description": { none: {}, description: { description: "PDF up to 5 MB" } } },
    skipped: { ...NOT_CHECKBOX, readOnly: "파일 입력에는 읽기 전용이 없다" },
    width: 220,
    draw: (props) => <FileInput label="Choose a file" onValueChange={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof SegmentedCodeInput>>({
    name: "SegmentedCodeInput",
    states: { "~value": { half: { value: "48" }, empty: { value: "" }, full: { value: "4820" } }, hasError: OFF_ON, disabled: OFF_ON },
    looks: { variant: ["box", "line"], masked: ON_OFF },
    skipped: { autoFocus: "들어올 때 포커스를 빼앗는다" },
    opens: { by: "click", on: "input", isInside: true, axes: [] },
    width: 280,
    draw: ({ value = "", ...props }) => <SegmentedCodeInput aria-label="Code" length={4} value={value} onValueChange={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof EditableText>>({
    name: "EditableText",
    states: { "~value": { filled: { value: "Year-end audit" }, empty: { value: "" } }, disabled: OFF_ON },
    alone: { hasError: OFF_ON, size: ["small", "mini", "medium", "large"] },
    skipped: { editing: "고치는 동안 포커스를 가져가므로 눌러서 본다. hasError와 size도 그때 보인다" },
    opens: { by: "click", isInside: true, axes: ["hasError", "size"] },
    width: 150,
    draw: ({ value = "Year-end audit", ...props }) => <EditableText aria-label="Event" placeholder="Name this event" value={value} onCommit={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof Field>>({
    name: "Field",
    looks: { required: OFF_ON, optional: OFF_ON },
    alone: { "~aside": { none: {}, "right label": { rightLabel: "0/20" } } },
    width: 150,
    draw: (props) => <Field label="Name" {...props}><Input placeholder="Full name" /></Field>,
  }),
  sheet<ComponentProps<typeof FieldMessage>>({
    name: "FieldMessage",
    isTopAligned: true,
    looks: { "~message": { error: { children: "Enter a name." }, none: { children: undefined } } },
    skipped: { animated: "나타날 때의 움직임만 바꾼다" },
    width: 150,
    draw: ({ children }) => <Field label="Name"><Input placeholder="Full name" hasError={Boolean(children)} /><FieldMessage>{children}</FieldMessage></Field>,
  }),
];
