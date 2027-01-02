import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createRoot } from "react-dom/client";

import { showActionToast } from "@/components/action-toast";
import { Button } from "@/components/button";
import { Checkbox } from "@/components/checkbox";
import { CoachMark, type CoachMarkProps } from "@/components/coach-mark";
import { Collapsible } from "@/components/collapsible";
import { LocaleProvider, ko } from "@/components/locale-provider";
import { Menu } from "@/components/menu";
import { Modal, ModalSubView, StandardModal } from "@/components/modal";
import { Popover } from "@/components/popover";
import { Progress } from "@/components/progress";
import { Select } from "@/components/select";
import { Textarea } from "@/components/textarea";
import { ToastProvider } from "@/components/toast";
import { buildThemeCss } from "@/theme";
import * as themes from "@/themes";
import "@/styles/index.css";
import "@/themes/fonts/akira.css";
import "@/themes/fonts/dither.css";
import "@/themes/fonts/gum.css";
import "@/themes/fonts/jelly.css";
import "@/themes/fonts/paper.css";
import "@/themes/fonts/riso.css";
import "@/themes/fonts/rpg.css";
import "@/themes/fonts/synth.css";
import "@/themes/fonts/terminal.css";

const style = document.createElement("style");
style.textContent = Object.values(themes).map((theme) => buildThemeCss(theme).css).join("\n");
document.head.append(style);

const query = new URLSearchParams(location.search);
const nothing = () => {};
const LANGUAGES = [{ value: "ko", label: "한국어" }, { value: "ja", label: "일본어" }];
const LONG = "길게 적은 안내입니다. ".repeat(60);

/** `onOpenChange`가 부른 값을 화면에 남긴다. */
function useCalls() {
  const [calls, setCalls] = useState<boolean[]>([]);
  return { record: (open: boolean) => setCalls((list) => [...list, open]), output: <output aria-label="불린 값">{calls.join()}</output> };
}

/** 모달 안의 여러 단계. 마지막 단계의 대상은 모달 아래쪽 버튼이라 말풍선이 모달 밖으로 나간다. */
function ModalTour() {
  const [open, setOpen] = useState(query.has("open"));
  const [step, setStep] = useState(Number(query.get("step") ?? 1));
  const [percent, setPercent] = useState(20);
  const [format, setFormat] = useState<HTMLElement | null>(null);
  const [language, setLanguage] = useState<HTMLElement | null>(null);
  const [lyrics, setLyrics] = useState<HTMLElement | null>(null);
  const save = useRef<HTMLButtonElement>(null);
  const [value, setValue] = useState("ko");
  const [isAsking, setIsAsking] = useState(false);
  const { record, output } = useCalls();
  const close = (next: boolean) => {
    record(next);
    setStep(0);
  };
  const steps: Record<number, Partial<CoachMarkProps> & { target: CoachMarkProps["target"] }> = {
    1: { target: format, title: "파일 형식", children: <>그림은 금방 나와요.<br />영상은 10분 넘게 걸리기도 해요.</>, actions: <Button size="small" onClick={() => setStep(2)}>다음</Button> },
    2: { target: language, children: "먼저 언어를 골라 주세요", actions: <><Button size="small" appearance="outlined" variant="secondary" onClick={() => setStep(1)}>이전</Button><Button key="go" size="small" onClick={() => setStep(3)}>계속</Button></> },
    3: { target: lyrics, title: "파일을 만드는 중", placement: "top", children: <><p>{percent}%</p><Progress value={percent} aria-label="만들기" /></> },
    4: { target: save, title: "저장하기", children: "누르면 파일로 받아요.", actions: <Button size="small" onClick={() => setIsAsking(true)}>물어보기</Button> },
  };
  return (
    <>
      <Button onClick={() => { setOpen(true); setStep(1); }}>모달 열기</Button>
      <Button onClick={() => setPercent((now) => now + 10)} style={{ position: "fixed", right: 0, top: 0, zIndex: 999 }}>진행</Button>
      {output}
      <StandardModal open={open} onOpenChange={setOpen} size="large" title="내보내기" primaryAction={{ label: "저장", onClick: nothing, ref: save }} secondaryAction={{ label: "취소", onClick: () => setOpen(false) }}>
        <div style={{ display: "grid", gap: 20 }}>
          <div ref={setFormat} data-target="1" style={{ display: "flex", gap: 24 }}><Checkbox.Line label="영상" /><Checkbox.Line label="그림" defaultChecked /></div>
          <div ref={setLanguage} data-target="2" style={{ width: 240 }}><Select aria-label="언어" value={value} onValueChange={setValue} options={LANGUAGES} /></div>
          <div ref={setLyrics} data-target="3"><Textarea aria-label="가사" rows={4} placeholder="가사" /></div>
          {query.has("tall") && <div style={{ height: 1200 }}>긴 내용</div>}
        </div>
        <CoachMark open={step > 0} onOpenChange={close} step={step} stepCount={7} {...(steps[step] ?? { target: null })} />
      </StandardModal>
      <Modal open={isAsking} onOpenChange={setIsAsking} title="위에 뜬 모달"><div style={{ padding: 16 }}><Button onClick={() => setIsAsking(false)}>알겠어요</Button></div></Modal>
    </>
  );
}

/** 페이지의 스크롤 영역 안에 있는 대상. 가리고, 감추고, 지우고, 옮긴다. */
function PageTour() {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [state, setState] = useState<"shown" | "hidden" | "gone">("shown");
  const [open, setOpen] = useState(!query.has("closed"));
  const [width, setWidth] = useState(120);
  const [isCovered, setIsCovered] = useState(false);
  const { record, output } = useCalls();
  return (
    <div style={{ padding: 24, display: "grid", gap: 12, justifyItems: "start" }}>
      <input aria-label="앞 칸" />
      <Button onClick={() => setOpen(true)}>안내 열기</Button>
      <Button onClick={() => setState("hidden")}>감추기</Button>
      <Button onClick={() => setState("gone")}>지우기</Button>
      <Button onClick={() => setState("shown")}>되돌리기</Button>
      <Button onClick={() => setWidth(300)}>넓히기</Button>
      <Button onClick={() => setIsCovered(true)}>덮기</Button>
      {output}
      <div data-scroller style={{ width: 500, height: 200, overflow: "auto", border: "1px solid", scrollBehavior: "auto" }}>
        <div style={{ height: query.has("below") ? 900 : 60 }} />
        {state !== "gone" && <button ref={setTarget} data-target="page" style={{ display: state === "hidden" ? "none" : "block", width, height: 32, marginLeft: 60 }} onClick={() => record(true)}>대상</button>}
        <div style={{ height: 1200 }} />
      </div>
      <input aria-label="뒤 칸" />
      <CoachMark open={open} onOpenChange={(next) => { record(next); setOpen(next); }} target={target} title="여기예요" actions={<Button size="small" onClick={() => setOpen(false)}>끝내기</Button>}>눌러 보세요.</CoachMark>
      <Modal open={isCovered} onOpenChange={setIsCovered} title="덮은 모달"><div style={{ padding: 16 }}>내용</div></Modal>
    </div>
  );
}

/** 어느 쪽에도 자리가 없는 크기의 대상. */
function Sized() {
  const target = useRef<HTMLDivElement>(null);
  const [left, top, width, height] = (query.get("box") ?? "0,0,100,100").split(",");
  const text = query.has("long") ? LONG : "여기에 붙여 넣으세요.";
  return (
    <>
      <div ref={target} data-target="sized" style={{ position: "fixed", left, top, width, height, background: "var(--color-bg-subtle)" }} />
      <CoachMark open onOpenChange={nothing} target={target} placement={(query.get("side") ?? "bottom") as CoachMarkProps["placement"]} title="본문" step={1} stepCount={2} actions={<Button size="small">다음</Button>}>{text}</CoachMark>
    </>
  );
}

/** 대상이 여는 것들. 팝오버의 포털은 말풍선보다 먼저 만들어진다. */
function Openers() {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [inner, setInner] = useState<HTMLElement | null>(null);
  const openers: Record<string, ReactNode> = {
    select: <Select aria-label="언어" value="ko" onValueChange={nothing} options={LANGUAGES} />,
    menu: <Menu trigger={<Button>더보기</Button>} items={LANGUAGES.map(({ label }) => ({ label, onSelect: nothing }))} />,
    popover: <Popover trigger={<Button>설정</Button>} content={<Button ref={setInner}>안쪽 버튼</Button>} />,
  };
  return (
    <div style={{ padding: 200 }}>
      <div ref={setTarget} style={{ width: 200 }}>{openers[query.get("opener") ?? "select"]}</div>
      <CoachMark open onOpenChange={nothing} target={query.has("inner") ? inner : target} title="고르기">눌러서 여세요.</CoachMark>
    </div>
  );
}

/** 앱이 직접 만든 목록. `document`에서 ESC를 듣는다. */
function HomemadeList() {
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => {
    const close = ({ key }: KeyboardEvent) => { if (key === "Escape") setIsOpen(false); };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, []);
  return <button type="button" aria-haspopup="listbox" aria-expanded={isOpen} onClick={() => setIsOpen(true)}>직접 만든 목록</button>;
}

/** ref 객체, 안에 든 Select, `onOpenChange`가 없는 것. */
function Small() {
  const late = useRef<HTMLButtonElement>(null);
  const [step, setStep] = useState(1);
  const { record, output } = useCalls();
  const isForced = query.has("forced");
  return (
    <div style={{ padding: 120 }}>
      <CoachMark open={step > 0} onOpenChange={isForced ? undefined : record} target={late} title="고르기" actions={<Button size="small" onClick={() => setStep(2)}>끝</Button>}>
        {query.has("bare") ? "글" : <Select aria-label="안쪽 언어" value="ko" onValueChange={nothing} options={LANGUAGES} />}
        {!query.has("bare") && <><button type="button" aria-expanded>펼친 버튼</button><HomemadeList /></>}
      </CoachMark>
      <button ref={late} type="button">대상</button>
      {output}
    </div>
  );
}

/** 안내를 켤 때 대상이 이미 있고, 켠 채 대상을 바꾼다. `object`는 ref 객체로 준다. */
function Swap() {
  const [a, setA] = useState<HTMLElement | null>(null);
  const [b, setB] = useState<HTMLElement | null>(null);
  const [first, second] = [useRef<HTMLButtonElement>(null), useRef<HTMLButtonElement>(null)];
  const [isOn, setIsOn] = useState(false);
  const [isSecond, setIsSecond] = useState(false);
  const isObject = query.has("object");
  const [one, other] = isObject ? [first, second] : [a, b];
  return (
    <div style={{ padding: 40, display: "flex", gap: 120 }}>
      <Button onClick={() => setIsOn(true)}>켜기</Button>
      <Button onClick={() => setIsSecond(true)}>바꾸기</Button>
      <button ref={isObject ? first : setA} data-target="a" type="button">하나</button>
      <button ref={isObject ? second : setB} data-target="b" type="button">둘</button>
      {isOn && <CoachMark open target={isSecond ? other : one} title="바꾸기" />}
    </div>
  );
}

/** 대상을 그리는 자식만 다시 그려 ref 객체의 요소를 간다. */
function Renewed({ target }: { target: RefObject<HTMLDivElement | null> }) {
  const [version, setVersion] = useState(0);
  return (
    <>
      <Button onClick={() => setVersion((now) => now + 1)}>새로 그리기</Button>
      <div key={version} ref={target} data-target="renewed" style={{ width: 120 + version * 60, height: 32 }}>대상</div>
    </>
  );
}
function Renew() {
  const target = useRef<HTMLDivElement>(null);
  const [, setCount] = useState(0);
  return (
    <div style={{ padding: 40 }}>
      <Renewed target={target} />
      <Button onClick={() => setCount((now) => now + 1)} style={{ position: "fixed", right: 0, bottom: 0 }}>부모 그리기</Button>
      <CoachMark open target={target} title="새로 그린 것" />
    </div>
  );
}

/** 단계마다 다른 자리. 2단계는 스크롤해야 보이거나(`scroll`) 팝오버 안에 있다. */
function Walk() {
  const [elements, setElements] = useState<Record<number, HTMLElement | null>>({});
  const [step, setStep] = useState(1);
  const [refs] = useState(() => [1, 2, 3].map((number) => (node: HTMLElement | null) => setElements((all) => ({ ...all, [number]: node }))));
  const isScroll = query.has("scroll");
  return (
    <div style={{ padding: 40 }}>
      <Button onClick={() => setStep(1)}>처음부터</Button>
      <div ref={refs[0]} style={{ width: 120, marginTop: 20 }}>첫 대상</div>
      {isScroll ? <div style={{ height: 3000 }} /> : <Popover open onOpenChange={nothing} trigger={<Button>설정</Button>} content={<div ref={refs[1]} data-target="2" style={{ padding: 8 }}>안쪽 대상</div>} />}
      {isScroll && <div ref={refs[1]} data-target="2" style={{ width: 120 }}>먼 대상</div>}
      <div ref={refs[2]} data-target="3" style={{ width: 120, marginTop: 200, marginBottom: 800 }}>셋째 대상</div>
      <CoachMark open target={elements[step] ?? null} step={step} stepCount={3} title={`${step}단계`} actions={<Button size="small" onClick={() => setStep((now) => Math.min(3, now + 1))}>다음</Button>} />
    </div>
  );
}

/** 대상을 가리는 여러 가지. 토스트와 서브뷰는 덮고, 나머지는 대상이 안 보이게 된다. */
function Covers() {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [isSubOpen, setIsSubOpen] = useState(false);
  const [isFolded, setIsFolded] = useState(false);
  const [isInvisible, setIsInvisible] = useState(false);
  const ask = () => showActionToast({ message: "지울까요?", tone: "warning", backdrop: true, actions: [{ label: "그만두기", onClick: nothing }] });
  const coverers: Record<string, () => void> = { 토스트: ask, 서브뷰: () => setIsSubOpen(true), 접기: () => setIsFolded(true), 안보이기: () => setIsInvisible(true) };
  const body = (
    <div style={{ padding: 16, width: 400, height: 420 }}>
      {Object.entries(coverers).map(([name, run]) => <Button key={name} size="small" onClick={run}>{name}</Button>)}
      <Collapsible open={!isFolded}><button ref={setTarget} data-target="covered" type="button" style={{ margin: "80px 20px", visibility: isInvisible ? "hidden" : undefined }}>대상</button></Collapsible>
      <Button size="small" onClick={() => { setIsFolded(false); setIsInvisible(false); }}>되돌리기</Button>
      <CoachMark open target={target} title="가려질 것" placement="right" actions={<Button size="small">안쪽</Button>} />
    </div>
  );
  const view = <ModalSubView open={isSubOpen} onOpenChange={setIsSubOpen} title="서브뷰" variant={query.has("drawer") ? "drawer" : "full"}>내용</ModalSubView>;
  return <><Modal open onOpenChange={nothing} title="바탕" subView={view}>{body}</Modal><ToastProvider /></>;
}

/** 팝오버의 `content` 안에 그린 안내. */
function InPopover() {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [step, setStep] = useState(1);
  return (
    <div style={{ padding: 40 }}>
      <Popover
        trigger={<Button>설정</Button>}
        content={(
          <div style={{ width: 200 }}>
            <button ref={setTarget} type="button">안쪽 대상</button>
            <CoachMark open={step > 0} onOpenChange={() => setStep(0)} target={target} title={`${step}단계`} actions={<Button size="small" onClick={() => setStep(2)}>다음</Button>}>
              <Select aria-label="안쪽 언어" value="ko" onValueChange={nothing} options={LANGUAGES} />
            </CoachMark>
          </div>
        )}
      />
    </div>
  );
}

const SCENES: Record<string, () => ReactNode> = { modal: () => <ModalTour />, page: () => <PageTour />, sized: () => <Sized />, openers: () => <Openers />, small: () => <Small />, swap: () => <Swap />, renew: () => <Renew />, walk: () => <Walk />, covers: () => <Covers />, inPopover: () => <InPopover /> };

function Page() {
  useEffect(() => { document.documentElement.dataset.ready = ""; }, []);
  return SCENES[query.get("scene") ?? "modal"]();
}

const theme = query.get("theme");
if (theme) document.documentElement.dataset.theme = theme;
document.documentElement.classList.toggle("dark", query.has("dark"));
const root = document.getElementById("root");
if (root) createRoot(root).render(<LocaleProvider messages={ko}><Page /></LocaleProvider>);
