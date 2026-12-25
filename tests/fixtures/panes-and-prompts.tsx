import { StrictMode, useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { createRoot } from "react-dom/client";

import { Button } from "@/components/button";
import { ChatMessage } from "@/components/chat";
import { ConfirmDialog, useConfirm, type ConfirmOptions } from "@/components/confirm-dialog";
import { List, ListItem } from "@/components/list";
import { LocaleProvider, ko } from "@/components/locale-provider";
import { Modal } from "@/components/modal";
import { SplitPane, type SplitPaneProps } from "@/components/split-pane";
import { StatusText, type StatusTextProps } from "@/components/status-text";
import { Table } from "@/components/table";
import { Heading, Text, type TextProps } from "@/components/text";
import { TruncatedText } from "@/components/truncated-text";
import "@/styles/index.css";
import { buildThemeCss } from "@/theme";
import { rpg, terminal } from "@/themes";

const style = document.createElement("style");
style.textContent = [terminal, rpg].map((theme) => buildThemeCss(theme).css).join("\n");
document.head.append(style);

const LONG = "강변 공연장 둘째 날 앙코르까지 모두 담은 실황 녹음 최종본.wav";
const FILE = "vocals_take_12_final_mixdown_48khz_stereo_master_2026.wav";
const LINES = "첫 줄\n둘째 줄\n셋째 줄";
const noop = () => {};

/** 마지막으로 알린 크기와 저장한 횟수를 화면에 적는다. */
function Pane({ name, style, dir, ...props }: Partial<SplitPaneProps> & { name: string }) {
  const [changes, setChanges] = useState<number[]>([]);
  const [commits, setCommits] = useState<number[]>([]);
  return (
    <section aria-label={name}>
      <div dir={dir} style={{ width: 600, height: 200, ...style }}>
        <SplitPane panel="칸" handleLabel={`${name} 경계`} defaultPanelSize={200} minPanelSize={100} minMainSize={150}
          onPanelSizeChange={(size) => setChanges((list) => [...list, size])} onPanelSizeCommit={(size) => setCommits((list) => [...list, size])} {...props}>
          {props.children ?? "본문"}
        </SplitPane>
      </div>
      <output aria-label={`${name} 바뀜`}>{changes.join(",")}</output>
      <output aria-label={`${name} 저장`}>{commits.join(",")}</output>
    </section>
  );
}

function Resizing() {
  const [width, setWidth] = useState(600);
  return (
    <>
      <Button onClick={() => setWidth(320)}>좁히기</Button>
      <Button onClick={() => setWidth(600)}>넓히기</Button>
      <Pane name="좁아지는" style={{ width }} defaultPanelSize={300} />
    </>
  );
}

function Folding() {
  const [isShown, setIsShown] = useState(true);
  return (
    <>
      <Button onClick={() => setIsShown((value) => !value)}>접기</Button>
      <Button onClick={() => setTimeout(() => setIsShown(false), 300)}>곧 접기</Button>
      <Pane name="접는" panel={isShown && "칸"}><input aria-label="본문 입력" /></Pane>
    </>
  );
}

/** 문서가 권하는 대로 저장할 때만 상태를 바꾸고 `panelSize`로 돌려준다. */
function Remembering() {
  const [saved, setSaved] = useState<number>();
  return <section aria-label="기억하는"><div style={{ width: 600, height: 100 }}><SplitPane panel="칸" handleLabel="기억하는 경계" panelSize={saved} onPanelSizeCommit={setSaved} defaultPanelSize={200}>본문</SplitPane></div></section>;
}

/** 크기를 앱이 정하고 바꾸지 않는다. */
const Fixed = () => <Pane name="고정한" panelSize={200} />;

const REMOVE: ConfirmOptions = { title: "곡 삭제", description: "녹음 3개도 함께 지워집니다.", confirmLabel: "삭제" };
let finish: (error?: Error) => void = noop;
const pending = () => new Promise<void>((resolve, reject) => { finish = (error) => (error ? reject(error) : resolve()); });

function Ask({ name, onAnswer, options }: { name: string; onAnswer: (answer: string) => void; options?: Partial<ConfirmOptions> }) {
  const { confirm, cancel, isOpen, dialog } = useConfirm();
  useEffect(() => {
    Object.assign(window, { cancelAsk: cancel, askAgain: () => confirm(REMOVE).then((answer) => onAnswer(`두 번째 ${answer}`)) });
  });
  return (
    <>
      <Button onClick={() => void confirm({ ...REMOVE, ...options }).then((answer) => onAnswer(`${name} ${answer}`))}>{name}</Button>
      <output aria-label={`${name} 열림`}>{String(isOpen)}</output>
      {dialog}
    </>
  );
}

/** 다른 일을 기다린 뒤에 묻는다. */
function AskLate({ onAnswer }: { onAnswer: (answer: string) => void }) {
  const { confirm, dialog } = useConfirm();
  const ask = async () => {
    await pending();
    onAnswer(`늦게 ${await confirm(REMOVE)}`);
  };
  return <><Button onClick={() => void ask()}>늦게 묻기</Button>{dialog}</>;
}

/** 앞의 답을 받자마자 이어서 묻는다. */
function AskTwice({ onAnswer }: { onAnswer: (answer: string) => void }) {
  const { confirm, dialog } = useConfirm();
  const ask = async () => {
    const first = await confirm(REMOVE);
    onAnswer(`이어서 ${first} ${await confirm({ ...REMOVE, title: "휴지통 비우기", confirmLabel: "비우기" })}`);
  };
  return <><Button onClick={() => void ask()}>이어서 묻기</Button>{dialog}</>;
}

function Prompts() {
  const [answers, setAnswers] = useState<string[]>([]);
  const [isShown, setIsShown] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const add = (answer: string) => setAnswers((list) => [...list, answer]);
  Object.assign(window, { hideAsk: () => setIsShown(false), finishAsk: (message?: string) => finish(message ? new Error(message) : undefined) });
  return (
    <>
      {isShown && <Ask name="지우기" onAnswer={add} />}
      {isShown && <Ask name="기다려 지우기" onAnswer={add} options={{ onConfirm: pending, errorMessage: (error) => `실패: ${(error as Error).message}` }} />}
      <Ask name="바로 실패" onAnswer={add} options={{ onConfirm: () => { throw new Error("막힘"); } }} />
      <AskTwice onAnswer={add} />
      {isShown && <AskLate onAnswer={add} />}
      <Button onClick={() => setIsAsking(true)}>직접 열기</Button>
      <ConfirmDialog {...REMOVE} open={isAsking} onOpenChange={setIsAsking} onConfirm={() => add("직접 실행")} />
      <Button onClick={() => setIsFormOpen(true)}>폼 열기</Button>
      <Modal open={isFormOpen} onOpenChange={setIsFormOpen} title="폼"><Ask name="모달 위에서" onAnswer={add} /><Ask name="모달 위에서 기다려" onAnswer={add} options={{ onConfirm: pending }} /></Modal>
      <output aria-label="답">{answers.join(",")}</output>
    </>
  );
}

function Clipped({ name, width, ...props }: ComponentProps<typeof TruncatedText> & { name: string; width: number }) {
  return <div role="group" aria-label={name} style={{ width, fontSize: 14 }}><TruncatedText {...props} /></div>;
}

const HeadingTwo = ({ children, maxLines }: Pick<TextProps, "children" | "maxLines">) => <Heading level={2} size="mini" maxLines={maxLines}>{children}</Heading>;
HeadingTwo.displayName = "Heading";

function Shrinking() {
  const [text, setText] = useState(LONG);
  return <><Button onClick={() => setTimeout(() => setText("짧은 이름"), 600)}>곧 줄이기</Button><Clipped name="짧아지는 글" width={160}>{text}</Clipped></>;
}

const STATES: StatusTextProps[] = [{}, { loading: true, color: "error", children: "저장하는 중…" }, { color: "success", children: "저장됨" }, { color: "error", children: "연결 끊김" }, { color: "warning", icon: null, children: "오프라인" }];
function Changing() {
  const [step, setStep] = useState(0);
  return <><Button onClick={() => setStep((value) => value + 1)}>다음 상태</Button><StatusText data-testid="status" {...STATES[step % STATES.length]} /></>;
}

const Group = ({ children }: { children: ReactNode }) => <div style={{ padding: 40, display: "grid", gap: 16, justifyItems: "start" }}>{children}</div>;

const PARTS: Record<string, ReactNode> = {
  panes: (
    <Group>
      <Pane name="왼쪽" />
      <Pane name="오른쪽" panelSide="end" maxPanelSize={300} />
      <Pane name="아래" orientation="vertical" panelSide="end" style={{ height: 300 }} defaultPanelSize={100} minPanelSize={60} minMainSize={60} />
      <Pane name="오른쪽부터 쓰는" dir="rtl" />
      <Pane name="반으로 줄인" style={{ zoom: 1, transform: "scale(0.5)", transformOrigin: "0 0" }} />
      <Pane name="끊어지는" style={{ ["--motion-steps" as string]: 6 }} />
      <Pane name="겹친"><SplitPane panel="안쪽" orientation="vertical" defaultPanelSize={80} minPanelSize={40} minMainSize={40} handleLabel="안쪽 경계">남은 자리</SplitPane></Pane>
      <Resizing />
      <Folding />
      <Fixed />
      <Remembering />
      <Pane name="기본이 최대를 넘는" maxPanelSize={240} defaultPanelSize={280} />
      <Pane name="여백 있는" className="p-4" defaultPanelSize={500} />
    </Group>
  ),
  prompts: <Group><Prompts /></Group>,
  texts: (
    <Group>
      <Clipped name="긴 글" width={160}>{LONG}</Clipped>
      <Clipped name="짧은 글" width={160}>데모.wav</Clipped>
      <Clipped name="두 줄로 잘림" width={120} maxLines={2}>{LONG}</Clipped>
      <Clipped name="두 줄에 맞음" width={400} maxLines={2}>{LONG}</Clipped>
      <Clipped name="Tab이 멈추는 글" width={160} tabIndex={0}>{LONG}</Clipped>
      <div role="group" aria-label="남은 폭" style={{ display: "flex", width: 200 }}><TruncatedText className="flex-1">{LONG}</TruncatedText><span>끝</span></div>
      <Clipped name="띄어쓰기 없는 파일 이름" width={160} maxLines={2}>{FILE}</Clipped>
      <Shrinking />
      <div role="group" aria-label="표의 셀" style={{ width: 160 }}>
        <Table data={[{ id: "1", name: FILE }]} columns={[{ key: "name", header: "이름", width: 160, accessor: () => <TruncatedText maxLines={2}>{FILE}</TruncatedText> }]} />
      </div>
      {[Text, HeadingTwo].map((Part) => (
        <div key={Part.displayName} role="group" aria-label={`${Part.displayName} 여러 줄`} style={{ width: 160 }}>
          <Part maxLines={2}>{FILE}</Part>
          <Table data={[{ id: "1" }]} columns={[{ key: "name", header: "이름", width: 160, accessor: () => <Part maxLines={2}>{FILE}</Part> }]} />
          <List><ListItem description={<Part maxLines={2}>{LONG}</Part>}><Part maxLines={2}>{LONG}</Part></ListItem></List>
        </div>
      ))}
      <div role="group" aria-label="줄바꿈 문자" style={{ width: 300 }}>
        {[Text, HeadingTwo, TruncatedText].map((Part) => <div key={Part.displayName} style={{ whiteSpace: "pre-line" }}><Part maxLines={4}>{LINES}</Part></div>)}
        <ChatMessage author="나"><Text maxLines={4}>{LINES}</Text></ChatMessage>
      </div>
      <div role="group" aria-label="목록의 제목" style={{ width: 160 }}><List><ListItem><TruncatedText maxLines={2}>{LONG}</TruncatedText></ListItem></List></div>
      <Changing />
      <div style={{ width: 220 }}><StatusText data-testid="한 줄 상태" color="success"><TruncatedText>{LONG}</TruncatedText></StatusText></div>
    </Group>
  ),
};

createRoot(document.getElementById("root")!).render(
  <LocaleProvider messages={ko}>
    <StrictMode><div data-ready="">{PARTS[new URLSearchParams(location.search).get("part") ?? "panes"]}</div></StrictMode>
  </LocaleProvider>,
);
