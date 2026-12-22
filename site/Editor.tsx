import { Alert } from "@thewrong/ui/alert";
import { Badge } from "@thewrong/ui/badge";
import { Button } from "@thewrong/ui/button";
import { Card } from "@thewrong/ui/card";
import { Checkbox } from "@thewrong/ui/checkbox";
import { IconButton } from "@thewrong/ui/icon-button";
import { Input } from "@thewrong/ui/input";
import { Progress } from "@thewrong/ui/progress";
import { SegmentedControl } from "@thewrong/ui/segmented-control";
import { Select } from "@thewrong/ui/select";
import { Switch } from "@thewrong/ui/switch";
import { Tabs } from "@thewrong/ui/tabs";
import { Heading, Text } from "@thewrong/ui/text";
import { describeContrastProblem } from "@thewrong/ui/theme";
import { ThemeScope } from "@thewrong/ui/theme-scope";
import { Plus } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import { FRAMED, Frame } from "./Frame";
import { Code } from "./Code";
import { EditorGlobal } from "./EditorGlobal";
import { EditorPart, selectorsOf, slots, slotsOf, styleable } from "./EditorPart";
import type { Example } from "./examples";
import { buildDraft, EMPTY_DRAFT, isEmptyDraft, MY_THEME, useLook } from "./look";
import { toCode, type Place } from "./theme-code";
import { useExamples } from "./use-examples";

const TABS = [
  { value: "all", label: "전체", content: "받은 알림 12개" },
  { value: "unread", label: "읽지 않음", content: "읽지 않은 알림 3개" },
];
const PERIODS = [
  { value: "day", label: "매일" },
  { value: "week", label: "매주" },
];

/** 테마 전체를 바꿀 때 보는 견본. */
function Sample() {
  const [period, setPeriod] = useState("day");
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Heading level={3}>주문 관리</Heading>
        <IconButton aria-label="주문 추가" appearance="outlined" size="small"><Plus /></IconButton>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="small">저장</Button>
        <Button size="small" variant="secondary">취소</Button>
        <Button size="small" appearance="outlined">내보내기</Button>
        <Button size="small" variant="danger">삭제</Button>
        <Button size="small" disabled>비활성</Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge color="primary">신규</Badge>
        <Badge color="success" variant="weak">완료</Badge>
        <Badge color="warning" variant="weak">확인 필요</Badge>
        <Badge color="error" variant="weak">실패</Badge>
        <Badge color="info" variant="weak">안내</Badge>
      </div>
      <Card title="알림 설정" description="받을 소식과 시간을 고릅니다.">
        <div className="flex flex-col gap-3">
          <Tabs items={TABS} aria-label="알림 종류" />
          <Input size="small" aria-label="이메일" placeholder="you@example.com" />
          <SegmentedControl value={period} onValueChange={setPeriod} options={PERIODS} aria-label="주기" />
          <div className="flex flex-wrap items-center gap-4">
            <Checkbox.Line defaultChecked label="이메일로 받기" />
            <Switch defaultChecked aria-label="알림" />
          </div>
          <Progress value={64} aria-label="저장 공간" />
        </div>
      </Card>
      <Alert color="success" title="저장했습니다">바뀐 설정은 바로 적용됩니다.</Alert>
      <Alert color="error" title="결제하지 못했습니다">카드 정보를 확인해 주세요.</Alert>
    </div>
  );
}

/** 라이트와 다크를 나란히 보여 준다. */
function BothModes({ children }: { children: ReactNode }) {
  return (
    <div className="grid gap-4 @3xl:grid-cols-2">
      {(["light", "dark"] as const).map((mode) => (
        <ThemeScope key={mode} theme={MY_THEME} mode={mode} data-preview={mode} className="min-w-0 rounded-surface border border-border-subtle p-5">
          {children}
        </ThemeScope>
      ))}
    </div>
  );
}

/** 누른 곳에서 가장 가까운, 이 컴포넌트의 자리를 찾는다. */
function findSlot(target: EventTarget | null, component: string): Element | undefined {
  let element = target instanceof Element ? target.closest("[data-ui]") : null;
  if (element?.closest("[data-editor-panel]")) return undefined;
  while (element) {
    if (slots[element.getAttribute("data-ui")!]?.of === component) return element;
    element = element.parentElement?.closest("[data-ui]") ?? null;
  }
  return undefined;
}

/** 자리의 조건 가운데 이 요소에 맞는 것. 종류를 나누는 `variant`나 `color`가 크기보다 앞선다. */
function guessSelector(element: Element): string {
  const known = selectorsOf(element.getAttribute("data-ui")!).filter((selector) => {
    const [name, value] = selector.split(":");
    return selector !== "base" && (value === undefined ? element.hasAttribute(`data-${name}`) : element.getAttribute(`data-${name}`) === value);
  });
  return known.find((selector) => /^(variant|color|tone|side|status):/.test(selector)) ?? "base";
}

/** 고르는 동안 자리에 테두리를 두르고, 누르면 그 자리를 편집 대상으로 삼는다. */
function Picker({ component, onPick }: { component: string; onPick: (place: Place) => void }) {
  const [box, setBox] = useState<{ name: string; rect: DOMRect } | null>(null);
  useEffect(() => {
    const move = (event: PointerEvent) => {
      const element = findSlot(event.target, component);
      setBox(element ? { name: element.getAttribute("data-ui")!, rect: element.getBoundingClientRect() } : null);
    };
    const stop = (event: Event) => {
      const element = findSlot(event.target, component);
      if (!element) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.type === "click") onPick({ slot: element.getAttribute("data-ui")!, selector: guessSelector(element), state: "" });
    };
    const clear = () => setBox(null);
    document.addEventListener("pointermove", move);
    document.addEventListener("scroll", clear, true);
    for (const type of ["pointerdown", "mousedown", "click"]) document.addEventListener(type, stop, true);
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("scroll", clear, true);
      for (const type of ["pointerdown", "mousedown", "click"]) document.removeEventListener(type, stop, true);
    };
  }, [component, onPick]);
  if (!box) return null;
  const { name, rect } = box;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed z-tooltip outline-2 outline-primary outline-dashed" style={{ left: rect.x - 2, top: rect.y - 2, width: rect.width + 4, height: rect.height + 4 }}>
      <span className="absolute bottom-full left-0 mb-1 rounded-control-mini bg-primary px-1.5 py-0.5 text-xs whitespace-nowrap text-fg-on-primary">{name}</span>
    </div>
  );
}

function PartPreview({ component, examples }: { component: string; examples: Example[] | undefined }) {
  return (
    <BothModes>
      <div className="flex flex-col gap-6">
        {examples?.map(({ id, title, Component }) => (
          <div key={id} className="flex min-w-0 flex-col items-start gap-2 *:max-w-full">
            <Text size="small" color="muted">{title}</Text>
            <div className="w-full">{FRAMED.includes(component) ? <Frame height={220} scale={0.6}><Component /></Frame> : <Component />}</div>
          </div>
        ))}
      </div>
    </BothModes>
  );
}

const firstPlace = (component: string): Place => ({ slot: slotsOf(component)[0]!, selector: "base", state: "" });
const COMPONENTS = styleable.map(({ name, title, category }) => ({ value: name, label: title, trailing: category }));

/** 테마 전체와 컴포넌트 하나하나의 모양을 바꾸고, 결과를 테마 파일로 가져간다. */
export function Editor({ section }: { section: string }) {
  const { draft, setDraft, theme, setTheme } = useLook();
  const isPart = styleable.some(({ name }) => name === section);
  const component = isPart ? section : "button";
  const [chosen, setPlace] = useState<Place>(() => firstPlace(component));
  const place = slots[chosen.slot]?.of === component ? chosen : firstPlace(component);
  const examples = useExamples(component);
  const [isPicking, setIsPicking] = useState(true);
  const { problems } = useMemo(() => buildDraft(draft), [draft]);

  return (
    <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-6 p-4 md:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <Heading level={1} size="large">스타일 편집기</Heading>
          <Text color="muted">색과 모양을 바꾸면 아래에 테마 파일이 만들어집니다. 복사해서 앱에 넣으면 똑같이 보입니다.</Text>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="small" appearance="outlined" disabled={isEmptyDraft(draft)} onClick={() => setDraft(EMPTY_DRAFT)}>모두 되돌리기</Button>
          <Button size="small" disabled={isEmptyDraft(draft) && theme !== MY_THEME} onClick={() => setTheme(theme === MY_THEME ? "default" : MY_THEME)}>
            {theme === MY_THEME ? "사이트에서 끄기" : "사이트 전체에 입혀 보기"}
          </Button>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div data-editor-panel="" className="flex min-w-0 flex-col gap-5 rounded-surface border border-border-subtle bg-bg-surface p-4 lg:sticky lg:top-18 lg:max-h-[calc(100dvh-5.5rem)] lg:overflow-y-auto">
          <SegmentedControl
            aria-label="바꿀 범위"
            value={isPart ? "part" : "all"}
            onValueChange={(value) => (location.hash = value === "part" ? `editor--${component}` : "editor")}
            options={[{ value: "all", label: "테마 전체" }, { value: "part", label: "컴포넌트 하나" }]}
          />
          {isPart ? (
            <>
              <Select aria-label="컴포넌트" size="small" searchable options={COMPONENTS} value={component} onValueChange={(name) => name && (location.hash = `editor--${name}`)} />
              <Switch size="small" checked={isPicking} onCheckedChange={setIsPicking} label="미리보기에서 눌러 고르기" />
              <EditorPart component={component} place={place} onPlaceChange={setPlace} isPreviewReady={examples !== undefined} />
              {isPicking && <Picker component={component} onPick={setPlace} />}
            </>
          ) : (
            <EditorGlobal />
          )}
        </div>
        <div className="@container flex min-w-0 flex-col gap-4">
          {isPart ? <PartPreview key={component} component={component} examples={examples} /> : <BothModes><Sample /></BothModes>}
          {problems.length > 0 && (
            <Alert color="warning" title={`읽기 어려운 색 ${problems.length}곳`}>
              {problems.map((problem) => <div key={describeContrastProblem(problem)}>{describeContrastProblem(problem)}</div>)}
            </Alert>
          )}
          <Code title="theme.mjs" code={toCode(draft, MY_THEME)} />
          <Code title="CSS로 만들기" code={`npx @thewrong/ui theme theme.mjs --out theme.css`} />
          <Text size="small" color="muted">
            만든 CSS는 styles.css 다음에 불러오고 {`<html data-theme="${MY_THEME}">`}로 켭니다. 자세한 것은 <a href="#theme" className="text-primary-fg underline underline-offset-4">테마 만들기</a>에 있습니다.
          </Text>
        </div>
      </div>
    </div>
  );
}
