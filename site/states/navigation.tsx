import { Breadcrumbs } from "@thewrong/ui/breadcrumbs";
import { Button } from "@thewrong/ui/button";
import { Icon } from "@thewrong/ui/icon";
import { SideNav } from "@thewrong/ui/side-nav";
import { Stepper, StepperContent } from "@thewrong/ui/stepper";
import { Tabs } from "@thewrong/ui/tabs";
import { Text } from "@thewrong/ui/text";
import { ThemeScope } from "@thewrong/ui/theme-scope";
import { VisuallyHidden } from "@thewrong/ui/visually-hidden";
import type { ComponentProps } from "react";

import { OFF_ON, sheet, type Sheet } from "./define";
import { idle, OPTIONS, PAIR, REASON } from "./parts";

const LEVELS = ["Home", "Products", "Winter", "Bags"].map((label, index) => ({ label, href: index < 3 ? "#states" : undefined }));
const TABS = PAIR.map((item) => ({ ...item, content: <Text size="small">{item.label}</Text> }));
/** `currentStep`이 2일 때 다섯 상태가 모두 나온다. */
const STEPS = ["Info", "Photo", "Price", "Review", "Share", "Done"].map((label, index) => ({ id: label, label, skipped: index === 1 || index === 4 }));
const NAV = PAIR.map((item) => ({ ...item, icon: <Icon name="folder" /> }));

export const navigation: Sheet[] = [
  sheet<ComponentProps<typeof Tabs>>({
    name: "Tabs",
    isTopAligned: true,
    looks: { "~selected": { first: { value: "bag" }, last: { value: "mug" } }, "~option": { usual: {}, disabled: { items: OPTIONS.map((item) => ({ ...item, content: item.label })) } } },
    skipped: { keepMounted: REASON.behavior, activation: REASON.behavior },
    width: 220,
    draw: (props) => <Tabs aria-label="Products" items={TABS} onValueChange={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof Breadcrumbs>>({
    name: "Breadcrumbs",
    looks: { "~levels": { all: {}, shortened: { maxItems: 3 }, "own separator": { separator: "/" }, icon: { items: LEVELS.map((item) => ({ ...item, icon: <Icon name="folder" size={14} /> })) } } },
    draw: (props) => <Breadcrumbs items={LEVELS} {...props} />,
  }),
  sheet<ComponentProps<typeof SideNav>>({
    name: "SideNav",
    isTopAligned: true,
    states: {
      "~current": { none: { value: "" }, current: { value: "bag" } },
      "~option": { usual: {}, disabled: { sections: [{ items: NAV.map((item) => ({ ...item, disabled: true })) }] }, badge: { sections: [{ items: NAV.map((item) => ({ ...item, badge: "3" })) }] } },
    },
    alone: { "~children": { none: {}, closed: { sections: [{ label: "Shop", items: [{ ...PAIR[0], value: "shop", label: "Shop", children: PAIR }] }] }, "current inside": { value: "mug", sections: [{ label: "Shop", items: [{ value: "shop", label: "Shop", children: PAIR }] }] } } },
    width: 170,
    draw: (props) => <SideNav aria-label="Shop" sections={[{ items: NAV }]} onValueChange={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof Stepper>>({
    name: "Stepper",
    isTopAligned: true,
    looks: { orientation: ["horizontal", "vertical"], "~press": { still: {}, pressable: { allowNonLinear: true, onStepChange: idle } } },
    alone: { "~step": { middle: {}, first: { currentStep: 0 }, last: { currentStep: 5 } }, "~text": { none: {}, described: { orientation: "vertical", steps: STEPS.map((step) => ({ ...step, description: "Two minutes" })) } } },
    skipped: { stepContentTransition: "내용이 바뀔 때의 움직임만 정한다" },
    width: 440,
    draw: (props) => <Stepper aria-label="Add a product" steps={STEPS} currentStep={2} {...props} />,
  }),
  sheet<ComponentProps<typeof StepperContent>>({
    name: "StepperContent",
    skipped: { direction: "바뀔 때의 움직임만 정한다", transition: "바뀔 때의 움직임만 정한다", slideDirection: "바뀔 때의 움직임만 정한다" },
    draw: (props) => <StepperContent stepKey="info" {...props}><Text size="small">Name and price</Text></StepperContent>,
  }),
];

export const utilities: Sheet[] = [
  sheet<ComponentProps<typeof ThemeScope>>({
    name: "ThemeScope",
    looks: { theme: [undefined, "ink", "carrot"], mode: [undefined, "light", "dark"] },
    draw: (props) => <ThemeScope {...props} style={{ padding: 12 }}><Button size="small">Save</Button></ThemeScope>,
  }),
  sheet<ComponentProps<typeof VisuallyHidden>>({
    name: "VisuallyHidden",
    looks: { isShownOnFocus: OFF_ON },
    draw: ({ isShownOnFocus }) => <Text size="small">12{isShownOnFocus ? <VisuallyHidden isShownOnFocus><a href="#states--visually-hidden"> Tab to see me</a></VisuallyHidden> : <VisuallyHidden> left in stock</VisuallyHidden>}</Text>,
  }),
];
