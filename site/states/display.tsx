import { Alert } from "@thewrong/ui/alert";
import { Avatar, AvatarGroup } from "@thewrong/ui/avatar";
import { Badge } from "@thewrong/ui/badge";
import { Button } from "@thewrong/ui/button";
import { Card } from "@thewrong/ui/card";
import { Carousel } from "@thewrong/ui/carousel";
import { Chip } from "@thewrong/ui/chip";
import { CodeBlock } from "@thewrong/ui/code-block";
import { CodeDiff } from "@thewrong/ui/code-diff";
import { DescriptionList } from "@thewrong/ui/description-list";
import { EmptyState } from "@thewrong/ui/empty-state";
import { Icon, type IconName } from "@thewrong/ui/icon";
import { Kbd } from "@thewrong/ui/kbd";
import { LevelMeter } from "@thewrong/ui/level-meter";
import { LoadingOverlay } from "@thewrong/ui/loading-overlay";
import { InlineSpinner, LoadingSpinner, Spinner } from "@thewrong/ui/loading-spinner";
import { Progress } from "@thewrong/ui/progress";
import { Skeleton } from "@thewrong/ui/skeleton";
import { Stat } from "@thewrong/ui/stat";
import { StatusDot } from "@thewrong/ui/status-dot";
import { StatusText } from "@thewrong/ui/status-text";
import { Heading, Text } from "@thewrong/ui/text";
import { ICONS } from "@thewrong/ui/theme";
import { Timeline } from "@thewrong/ui/timeline";
import { TruncatedText } from "@thewrong/ui/truncated-text";
import { TypewriterText } from "@thewrong/ui/typewriter-text";
import { TypingDots } from "@thewrong/ui/typing-dots";
import type { ComponentProps } from "react";

import { OFF_ON, ON_OFF, sheet, type Sheet } from "./define";
import { idle, PLUS, REASON } from "./parts";

const COLORS = ["neutral", "primary", "success", "warning", "error", "info"] as const;
const TEXT_COLORS = ["default", "muted", "subtle", "accent", "success", "warning", "error", "inherit"] as const;
const SPINNER = ["medium", "small", "large"] as const;
const LONG = "Ships from the riverside warehouse on Monday morning, before the shop opens, with the courier who came last week.";
const CODE = 'const bag = { name: "Bag", price: 48 };\nconst mug = { name: "Mug", price: 12 };\nexport const cart = [bag, mug];';
const PHOTO = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="#0f766e"/></svg>')}`;

type ChipProps = ComponentProps<typeof Chip>;

export const display: Sheet[] = [
  sheet<ComponentProps<typeof Badge>>({
    name: "Badge",
    looks: { variant: ["fill", "weak"], color: ["neutral", "primary", "secondary", "success", "warning", "error", "info"] },
    alone: { size: ["medium", "xsmall", "small", "large"] },
    skipped: { as: REASON.tag },
    draw: ({ as: _as, ...props }) => <Badge {...(props as Omit<ComponentProps<"span">, "color">)}>New</Badge>,
  }),
  sheet<ChipProps>({
    name: "Chip",
    states: { "~selected": { "not selectable": {}, "not selected": { selected: false, onSelectedChange: idle }, selected: { selected: true, onSelectedChange: idle } }, "~remove": { none: {}, removable: { onRemove: idle } }, disabled: OFF_ON },
    looks: { color: COLORS },
    alone: { size: ["small", "mini", "medium"], "~icon": { none: {}, icon: { leadingIcon: PLUS } } },
    draw: (props) => <Chip {...props}>Bag</Chip>,
  }),
  sheet<ComponentProps<typeof Alert>>({
    name: "Alert",
    isTopAligned: true,
    looks: { "~content": { short: {}, full: { title: "Low stock", actions: <Button size="mini">Order more</Button>, onClose: idle } }, color: ["info", "success", "warning", "error", "neutral"] },
    width: 200,
    draw: (props) => <Alert {...props}>Two bags left.</Alert>,
  }),
  sheet<ComponentProps<typeof Avatar>>({
    name: "Avatar",
    looks: { shape: ["circle", "square"], "~picture": { initials: {}, photo: { src: PHOTO }, icon: { icon: PLUS }, indicator: { indicator: <StatusDot color="success" /> } } },
    alone: { size: ["medium", "mini", "small", "large"] },
    draw: (props) => <div className="flex"><Avatar name="Maya Chen" {...props} /></div>,
  }),
  sheet<ComponentProps<typeof AvatarGroup>>({
    name: "AvatarGroup",
    looks: { "~count": { all: {}, shortened: { max: 2 } }, size: ["medium", "mini", "small", "large"] },
    draw: (props) => <AvatarGroup {...props}>{["Maya Chen", "Leo Park", "Sora Kim", "Jamie Fox"].map((name) => <Avatar key={name} name={name} size={props.size} />)}</AvatarGroup>,
  }),
  sheet<ComponentProps<typeof StatusDot>>({
    name: "StatusDot",
    looks: { isPulsing: OFF_ON, color: COLORS },
    alone: { size: ["small", "mini", "medium"] },
    draw: (props) => <div className="flex"><StatusDot {...props}>Open</StatusDot></div>,
  }),
  sheet<ComponentProps<typeof StatusText>>({
    name: "StatusText",
    states: { loading: OFF_ON, "~icon": { none: {}, icon: { icon: PLUS } } },
    looks: { color: ["neutral", "success", "warning", "error", "info"] },
    alone: { size: ["small", "mini"] },
    draw: (props) => <StatusText {...props}>Saved</StatusText>,
  }),
  sheet<ComponentProps<typeof Stat>>({
    name: "Stat",
    isTopAligned: true,
    looks: { trend: ["flat", "up", "down"], changeColor: [undefined, ...COLORS] },
    alone: { size: ["medium", "small", "large"], "~extra": { none: {}, icon: { icon: PLUS }, unit: { unit: "kg" }, description: { description: "Since last week" } } },
    draw: (props) => <Stat label="Orders" value="47" change="12%" {...props} />,
  }),
  sheet<ComponentProps<typeof Text>>({
    name: "Text",
    looks: { weight: ["regular", "medium", "semibold", "bold"], color: TEXT_COLORS },
    alone: { size: ["medium", "mini", "small", "large"], align: [undefined, "start", "center", "end"], maxLines: [undefined, 1, 2, 3, 4], hasTabularNumbers: OFF_ON },
    skipped: { as: REASON.tag },
    draw: ({ as: _as, ...props }) => <div style={{ width: props.align || props.maxLines ? 130 : undefined }}><Text {...props}>{props.maxLines ? LONG : "Order 1204"}</Text></div>,
  }),
  sheet<ComponentProps<typeof Heading>>({
    name: "Heading",
    looks: { color: TEXT_COLORS },
    alone: { level: [2, 1, 3, 4, 5, 6], size: [undefined, "mini", "small", "medium", "large", "xlarge"], align: [undefined, "start", "center", "end"], maxLines: [undefined, 1, 2, 3, 4] },
    draw: ({ level = 2, ...props }) => <div style={{ width: props.align || props.maxLines ? 170 : undefined }}><Heading level={level} {...props}>{props.maxLines ? LONG : "Orders"}</Heading></div>,
  }),
  sheet<ComponentProps<typeof TruncatedText>>({
    name: "TruncatedText",
    looks: { maxLines: [1, 2, 3, 4] },
    skipped: { position: "말풍선이 뜨는 자리만 바꾼다. Tooltip의 장에서 본다" },
    opens: { by: "hover", on: '[data-ui="truncated-text"]' },
    width: 130,
    draw: (props) => <TruncatedText {...props}>{LONG}</TruncatedText>,
  }),
  sheet<ComponentProps<typeof TypewriterText>>({
    name: "TypewriterText",
    skipped: { animate: "나타나는 움직임만 바꾼다", unit: "나타나는 움직임만 바꾼다" },
    draw: (props) => <TypewriterText text="One letter at a time" {...props} animate={false} />,
  }),
  sheet<ComponentProps<typeof TypingDots>>({ name: "TypingDots", draw: () => <TypingDots label="Typing" /> }),
  sheet<ComponentProps<typeof Icon>>({
    name: "Icon",
    looks: { name: ICONS as readonly IconName[] },
    alone: { size: [24, 16, 32] },
    draw: ({ name = "link", ...props }) => <Icon name={name} {...props} />,
  }),
  sheet<ComponentProps<typeof Kbd>>({ name: "Kbd", looks: { size: ["small", "mini"] }, draw: (props) => <Kbd keys="shift+k" {...props} /> }),
  sheet<ComponentProps<typeof LoadingSpinner>>({ name: "LoadingSpinner", looks: { size: SPINNER }, draw: (props) => <LoadingSpinner {...props} /> }),
  sheet<ComponentProps<typeof InlineSpinner>>({ name: "InlineSpinner", looks: { size: ["small", "medium", "large"] }, draw: (props) => <InlineSpinner {...props} /> }),
  sheet<ComponentProps<typeof Spinner>>({ name: "Spinner", looks: { size: SPINNER }, draw: (props) => <Spinner {...props} /> }),
  sheet<ComponentProps<typeof LoadingOverlay>>({
    name: "LoadingOverlay",
    isTopAligned: true,
    looks: { loading: OFF_ON },
    width: 180,
    draw: ({ loading = false, ...props }) => <LoadingOverlay loading={loading} {...props}><Card>12 tasks done</Card></LoadingOverlay>,
  }),
  sheet<ComponentProps<typeof Skeleton>>({ name: "Skeleton", isTopAligned: true, width: 130, draw: () => <Skeleton style={{ height: 20 }} /> }),
  sheet<ComponentProps<typeof Progress>>({
    name: "Progress",
    looks: { size: ["medium", "small"], "~value": { some: { value: 40 }, none: { value: 0 }, all: { value: 100 }, unknown: { value: undefined } } },
    width: 120,
    draw: (props) => <Progress aria-label="Upload" {...props} />,
  }),
  sheet<ComponentProps<typeof LevelMeter>>({
    name: "LevelMeter",
    looks: { "~value": { middle: { value: 50 }, none: { value: 0 }, high: { value: 80 }, full: { value: 100 } } },
    width: 140,
    draw: ({ value = 50, ...props }) => <LevelMeter aria-label="Volume" value={value} {...props} />,
  }),
  sheet<ComponentProps<typeof EmptyState>>({
    name: "EmptyState",
    isTopAligned: true,
    looks: { size: ["medium", "small"], "~content": { title: {}, full: { description: "New orders show up here.", icon: <Icon name="inbox" />, actions: <Button size="small">Add order</Button> } } },
    width: 230,
    draw: (props) => <EmptyState title="No orders yet" {...props} />,
  }),
  sheet<ComponentProps<typeof DescriptionList>>({
    name: "DescriptionList",
    isTopAligned: true,
    looks: { orientation: ["horizontal", "vertical"], isDivided: OFF_ON },
    alone: { columns: [1, 2, 3] },
    width: 300,
    draw: (props) => <DescriptionList labelWidth={40} items={[{ label: "Name", value: "Jamie" }, { label: "Street", value: "12 Harbor" }, { label: "Note", value: null }]} {...props} />,
  }),
  sheet<ComponentProps<typeof Timeline>>({
    name: "Timeline",
    isTopAligned: true,
    looks: { "~icon": { dot: {}, icon: { items: COLORS.map((color) => ({ title: color, color, icon: PLUS })) } } },
    width: 180,
    draw: (props) => <Timeline items={COLORS.map((color, index) => ({ title: color, color, time: index === 0 ? "09:20" : undefined, description: index === 0 ? "By courier" : undefined }))} {...props} />,
  }),
  sheet<ComponentProps<typeof CodeBlock>>({
    name: "CodeBlock",
    isTopAligned: true,
    looks: { hasLineNumbers: OFF_ON, "~lines": { usual: {}, highlighted: { highlightedLines: [2] } } },
    alone: { hasCopyButton: ON_OFF, isWrapped: OFF_ON, "~frame": { none: {}, title: { title: "cart.ts" }, "max height": { maxHeight: 60 } } },
    width: 240,
    draw: (props) => <CodeBlock code={CODE} {...props} />,
  }),
  sheet<ComponentProps<typeof CodeDiff>>({
    name: "CodeDiff",
    isTopAligned: true,
    looks: { view: ["unified", "split"], hasWordHighlight: ON_OFF },
    alone: { "~change": { some: {}, none: { after: CODE } }, "~title": { none: {}, title: { title: "cart.ts" } } },
    width: 380,
    draw: (props) => <CodeDiff before={CODE} after={CODE.replace("48", "52").replace("export ", "")} {...props} />,
  }),
  sheet<ComponentProps<typeof Carousel>>({
    name: "Carousel",
    isTopAligned: true,
    looks: { "~slide": { first: { value: 0 }, middle: { value: 1 }, last: { value: 4 } } },
    alone: { slidesPerView: [1, 2, 3, 4], hasIndicators: ON_OFF },
    width: 260,
    draw: (props) => <Carousel aria-label="News" onValueChange={idle} {...props}>{["One", "Two", "Three", "Four", "Five"].map((text) => <Card key={text} variant="filled" padding="small">{text}</Card>)}</Carousel>,
  }),
];
