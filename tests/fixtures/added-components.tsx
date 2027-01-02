import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { createRoot } from "react-dom/client";

import { AppShell } from "@/components/app-shell";
import { Autocomplete } from "@/components/autocomplete";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { Carousel } from "@/components/carousel";
import { ChatComposer, ChatMessage, ChatMessageList } from "@/components/chat";
import { CheckboxGroup } from "@/components/checkbox-group";
import { CodeBlock } from "@/components/code-block";
import { CodeDiff } from "@/components/code-diff";
import { CommandPalette } from "@/components/command-palette";
import { ContextMenu } from "@/components/context-menu";
import { Field, FieldMessage } from "@/components/field";
import { FileInput } from "@/components/file-input";
import { DecimalInput } from "@/components/input";
import { Lightbox } from "@/components/lightbox";
import { LocaleProvider, ko } from "@/components/locale-provider";
import { Menu, type MenuEntry } from "@/components/menu";
import { Modal } from "@/components/modal";
import { NumberInput } from "@/components/number-input";
import { Popover } from "@/components/popover";
import { RangeSlider } from "@/components/range-slider";
import { Rating } from "@/components/rating";
import { Select } from "@/components/select";
import { SideNav } from "@/components/side-nav";
import { SpeedDial } from "@/components/speed-dial";
import { TagInput } from "@/components/tag-input";
import { Tooltip } from "@/components/tooltip";
import { TransferList } from "@/components/transfer-list";
import { TreeView } from "@/components/tree-view";
import "@/styles/index.css";

type Log = (entry: string) => void;

const PIXEL = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="gray"/></svg>');

function MenuCase({ log }: { log: Log }) {
  const [checked, setChecked] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sort, setSort] = useState("new");
  const items: MenuEntry[] = [
    { label: "수정", onSelect: () => log("수정") },
    { label: "잠김", disabled: true, onSelect: () => log("잠김") },
    { label: "이동", children: [{ label: "보관함", onSelect: () => log("보관함") }] },
    { label: "알림", checked, onCheckedChange: setChecked },
    { label: "도움말", href: "#help" },
    { label: "자세히", onSelect: () => setIsModalOpen(true) },
  ];
  return (
    <>
      <Menu trigger={<Button>동작</Button>} items={items} />
      <Button onClick={() => setIsModalOpen(true)}>모달</Button>
      <Modal open={isModalOpen} onOpenChange={setIsModalOpen} aria-label="모달 창">
        <div className="p-6">
          <Menu trigger={<Button>모달 동작</Button>} items={items} />
          <Tooltip content="안내가 열린다"><Popover trigger={<Button>모달 안내</Button>} content="안내" /></Tooltip>
          <Tooltip content="더 할 수 있는 동작"><Menu trigger={<Button>모달 더보기</Button>} items={items} /></Tooltip>
          <ContextMenu items={items} menuLabel="모달 행 동작"><button type="button">모달 오른쪽 클릭 대상</button></ContextMenu>
        </div>
      </Modal>
      <ContextMenu items={items} menuLabel="행 동작"><button type="button">오른쪽 클릭 대상</button></ContextMenu>
      <SpeedDial aria-label="만들기" actions={[{ label: "문서", icon: "D", onSelect: () => log("문서") }, { label: "사진", icon: "P", onSelect: () => log("사진") }]} />
      <Button>빈 버튼</Button>
      <p>안내 앞의 글</p>
      <Tooltip content="안내가 열린다"><Popover trigger={<Button>안내</Button>} content={<button type="button">안쪽 버튼</button>} /></Tooltip>
      <Tooltip content="순서를 정한다"><Select aria-label="정렬" value={sort} onValueChange={setSort} options={[{ value: "new", label: "최신" }, { value: "old", label: "오래된" }]} /></Tooltip>
    </>
  );
}

/** 툴팁으로 감싼 것이 연 창에서, 닫을 때 포커스가 창 안에 없거나 여는 버튼으로 돌아오지 않는다. */
function TooltipCase() {
  const [isOuterOpen, setIsOuterOpen] = useState(false);
  const [inner, setInner] = useState("");
  const [isSaved, setIsSaved] = useState(false);
  return (
    <>
      <Button onClick={() => setIsOuterOpen(true)}>바깥</Button>
      <Modal open={isOuterOpen} onOpenChange={setIsOuterOpen}>
        <div className="p-6">
          <Tooltip content="설명">
            <span>
              <Button onClick={() => setInner("저장")}>저장 창</Button>
              <Modal open={inner === "저장"} onOpenChange={() => setInner("")}><div className="p-6">{isSaved ? "저장했다" : <button type="button" onClick={() => setIsSaved(true)}>저장</button>}</div></Modal>
            </span>
          </Tooltip>
          <Tooltip content="설명">
            <span>
              <Button onClick={() => setInner("글")}>글 창</Button>
              <Modal open={inner === "글"} onOpenChange={() => setInner("")}><p className="p-6">글만 있다</p></Modal>
            </span>
          </Tooltip>
        </div>
      </Modal>
      <button type="button" id="next">다음 자리</button>
      <Tooltip content="설명"><Popover trigger={<Button>옮기는 팝오버</Button>} content="내용" onOpenChange={(open) => { if (!open) document.getElementById("next")?.focus(); }} /></Tooltip>
    </>
  );
}

/** 바깥 문서에서는 포커스가 안쪽 요소가 아니라 그것을 담은 곳에 있는 것으로 보인다. */
function ElsewhereCase({ log }: { log: Log }) {
  const [shadow, setShadow] = useState<ShadowRoot>();
  const [frame, setFrame] = useState<HTMLElement>();
  const content = <Tooltip content="설명"><Menu trigger={<button type="button">대상</button>} items={[{ label: "수정", onSelect: () => log("수정") }]} /></Tooltip>;
  return (
    <>
      <div data-place="shadow" ref={(host) => { if (host && !host.shadowRoot) setShadow(host.attachShadow({ mode: "open" })); }}>{shadow && createPortal(content, shadow)}</div>
      <iframe title="안쪽" ref={(element) => { if (element?.contentDocument && !frame) setFrame(element.contentDocument.body); }}>{frame && createPortal(content, frame)}</iframe>
    </>
  );
}

function PaletteCase({ log }: { log: Log }) {
  const [open, setOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  return (
    <>
      <Modal open={isModalOpen} onOpenChange={setIsModalOpen} aria-label="모달 창"><div className="p-6"><Button>확인</Button></div></Modal>
      <Button onClick={() => setOpen(true)}>검색 열기</Button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        hotkey="mod+k"
        groups={[{ items: [{ value: "home", label: "홈", onSelect: () => log("홈") }, { value: "settings", label: "설정", keywords: ["settings"], onSelect: () => log("설정") }, { value: "modal", label: "창 열기", onSelect: () => setIsModalOpen(true) }] }]}
      />
    </>
  );
}

function InputCase({ log }: { log: Log }) {
  const [range, setRange] = useState<[number, number]>([20, 60]);
  const [hasFileList, setHasFileList] = useState(true);
  const [quantity, setQuantity] = useState<number | null>(1);
  const [volume, setVolume] = useState("-6");
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        log("제출 " + JSON.stringify([...data].map(([key, value]) => [key, value instanceof File ? value.name : value])));
      }}
    >
      <Field label="도시">
        <Autocomplete name="city" options={["서울", "부산", "울산"]} />
        <FieldMessage>거주지를 적으세요</FieldMessage>
      </Field>
      <TagInput aria-label="키워드" name="tag" maxTags={3} onReject={(rejected) => log("거절 " + rejected.join())} />
      <NumberInput aria-label="수량" min={0} max={3} value={quantity} onValueChange={setQuantity} />
      <div style={{ width: 80 }}>
        <DecimalInput showStepButtons size="small" aria-label="음량" allowNegative decimalPlaces={1} min={-30} max={6} step={0.5} value={volume} onValueChange={(next) => { setVolume(next); log("음량 " + JSON.stringify(next)); }} />
        <DecimalInput size="small" aria-label="버튼 없는 음량" defaultValue="-6" allowNegative />
      </div>
      <DecimalInput showStepButtons label="세기" defaultValue="5" readOnly />
      <DecimalInput showStepButtons label="굵기" defaultValue="5" disabled />
      <button type="button" onClick={() => setHasFileList(!hasFileList)}>파일 목록 접기</button>
      <FileInput hasFileList={hasFileList} aria-label="첨부" name="file" multiple accept="image/*" onReject={(rejections) => log("거절 " + rejections.map((item) => item.reason).join())} />
      <div style={{ width: 416 }}>
        <RangeSlider aria-label="가격" value={range} onValueChange={setRange} onValueCommit={(value) => log("확정 " + value.join())} />
      </div>
      <output aria-label="구간">{range.join()}</output>
      <Rating aria-label="점수" name="score" />
      <CheckboxGroup label="알림" name="channel" selectAllLabel="전체" options={[{ value: "a", label: "메일" }, { value: "b", label: "문자" }, { value: "c", label: "팩스", disabled: true }]} />
      <Button type="submit">보내기</Button>
    </form>
  );
}

function ViewCase({ log }: { log: Log }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <TreeView aria-label="파일" onValueChange={(value) => log("트리 " + value)} items={[{ value: "src", label: "src", children: [{ value: "index", label: "index" }] }, { value: "readme", label: "readme" }]} />
      <TransferList aria-label="배정" options={["가", "나", "다"].map((name) => ({ value: name, label: name }))} searchable onValueChange={(value) => log("옮김 " + value.join())} />
      <Carousel aria-label="소식" style={{ width: 320 }} onValueChange={(index) => log("슬라이드 " + index)}>
        {[1, 2, 3].map((number) => <Card key={number}><button type="button">안쪽 {number}</button></Card>)}
      </Carousel>
      <Button onClick={() => setOpen(true)}>사진 보기</Button>
      <Lightbox open={open} onOpenChange={setOpen} images={[{ src: PIXEL, alt: "첫 사진" }, { src: PIXEL + "#2", alt: "둘째 사진" }]} />
      <div style={{ width: 320 }}>
        <Card title="눌리는 카드" onClick={() => log("카드")} headerAction={<Button size="mini" onClick={() => log("카드 안 버튼")}>안쪽 동작</Button>}>본문</Card>
      </div>
      <CodeBlock code="npm install" />
      <CodeDiff title="비교" before={"1\n2\n3\n4\n5\n6\n7\n8\n9"} after={"1\n2\n3\n4\n5\n6\n7\n8\nX"} />
    </>
  );
}

function ChatCase({ log }: { log: Log }) {
  const [messages, setMessages] = useState(Array.from({ length: 20 }, (_, index) => `메시지 ${index + 1}`));
  return (
    <div className="flex flex-col" style={{ height: 320, width: 384 }}>
      <ChatMessageList>{messages.map((message, index) => <ChatMessage key={index}>{message}</ChatMessage>)}</ChatMessageList>
      <ChatComposer onSend={(text) => { log("전송 " + text); setMessages((previous) => [...previous, text]); }} />
      <Button onClick={() => setMessages((previous) => [...previous, "받은 메시지"])}>받기</Button>
    </div>
  );
}

function ShellCase() {
  return (
    <AppShell
      header="작업실"
      sidebar={
        <>
          <SideNav aria-label="주 메뉴" value="week" sections={[{ items: [{ value: "home", label: "홈", href: "#home" }, { value: "docs", label: "문서", children: [{ value: "week", label: "주간", href: "#week" }] }] }]} />
          <Menu trigger={<Button>계정</Button>} items={[{ label: "로그아웃" }]} />
        </>
      }
    >
      본문
    </AppShell>
  );
}

const CASES: Record<string, (log: Log) => ReactNode> = {
  menu: (log) => <MenuCase log={log} />,
  tooltip: () => <TooltipCase />,
  elsewhere: (log) => <ElsewhereCase log={log} />,
  palette: (log) => <PaletteCase log={log} />,
  input: (log) => <InputCase log={log} />,
  view: (log) => <ViewCase log={log} />,
  chat: (log) => <ChatCase log={log} />,
  shell: () => <ShellCase />,
};

function App() {
  const [entries, setEntries] = useState<string[]>([]);
  const name = new URLSearchParams(window.location.search).get("case") ?? "menu";
  // 단축키처럼 effect에서 붙는 것까지 준비된 뒤를 알린다. 자식의 effect가 먼저 돈다.
  useEffect(() => document.documentElement.setAttribute("data-ready", ""), []);
  return (
    <>
      {CASES[name]((entry) => setEntries((previous) => [...previous, entry]))}
      <output aria-label="기록">{entries.join(" | ")}</output>
    </>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<LocaleProvider messages={ko}><App /></LocaleProvider>);
