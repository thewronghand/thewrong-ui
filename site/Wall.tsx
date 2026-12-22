import {
  Archive, ArrowRight, Bell, Bold, CalendarDays, Copy, FileText, Folder, Home, Image as ImageIcon, Inbox, Italic, Link2, Mic,
  MoreHorizontal, Package, Pencil, Plus, Search, Settings, Share2, Trash2, Truck, Underline, Users,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Accordion } from "@thewrong/ui/accordion";
import { showActionToast } from "@thewrong/ui/action-toast";
import { Alert } from "@thewrong/ui/alert";
import { Autocomplete } from "@thewrong/ui/autocomplete";
import { Avatar, AvatarGroup } from "@thewrong/ui/avatar";
import { Badge } from "@thewrong/ui/badge";
import { Breadcrumbs } from "@thewrong/ui/breadcrumbs";
import { Button } from "@thewrong/ui/button";
import { ButtonGroup } from "@thewrong/ui/button-group";
import { Card } from "@thewrong/ui/card";
import { Carousel } from "@thewrong/ui/carousel";
import { ChatComposer, ChatMessage, ChatMessageList } from "@thewrong/ui/chat";
import { Checkbox } from "@thewrong/ui/checkbox";
import { CheckboxGroup } from "@thewrong/ui/checkbox-group";
import { Chip } from "@thewrong/ui/chip";
import { CodeBlock } from "@thewrong/ui/code-block";
import { CodeDiff } from "@thewrong/ui/code-diff";
import { Collapsible } from "@thewrong/ui/collapsible";
import { CommandPalette } from "@thewrong/ui/command-palette";
import { ContextMenu } from "@thewrong/ui/context-menu";
import { CopyableText } from "@thewrong/ui/copyable-text";
import { DateInput } from "@thewrong/ui/date-input";
import { DatePicker } from "@thewrong/ui/date-picker";
import { DescriptionList } from "@thewrong/ui/description-list";
import { Divider } from "@thewrong/ui/divider";
import { Drawer } from "@thewrong/ui/drawer";
import { EditableText } from "@thewrong/ui/editable-text";
import { EmptyState } from "@thewrong/ui/empty-state";
import { Field } from "@thewrong/ui/field";
import { FileInput } from "@thewrong/ui/file-input";
import { IconButton } from "@thewrong/ui/icon-button";
import { InfoTooltip } from "@thewrong/ui/info-tooltip";
import { Input } from "@thewrong/ui/input";
import { Kbd } from "@thewrong/ui/kbd";
import { LevelMeter } from "@thewrong/ui/level-meter";
import { List, ListItem } from "@thewrong/ui/list";
import { Spinner } from "@thewrong/ui/loading-spinner";
import { Menu } from "@thewrong/ui/menu";
import { Modal } from "@thewrong/ui/modal";
import { MonthRangePicker } from "@thewrong/ui/month-range-picker";
import { NumberInput } from "@thewrong/ui/number-input";
import { Popover } from "@thewrong/ui/popover";
import { Progress } from "@thewrong/ui/progress";
import { Radio } from "@thewrong/ui/radio";
import { RangeSlider } from "@thewrong/ui/range-slider";
import { Rating } from "@thewrong/ui/rating";
import { SegmentedCodeInput } from "@thewrong/ui/segmented-code-input";
import { SegmentedControl } from "@thewrong/ui/segmented-control";
import { Select } from "@thewrong/ui/select";
import { SideNav } from "@thewrong/ui/side-nav";
import { Skeleton } from "@thewrong/ui/skeleton";
import { Slider } from "@thewrong/ui/slider";
import { SpeedDial } from "@thewrong/ui/speed-dial";
import { Stat } from "@thewrong/ui/stat";
import { StatusDot } from "@thewrong/ui/status-dot";
import { Stepper } from "@thewrong/ui/stepper";
import { Switch } from "@thewrong/ui/switch";
import { MiniTable } from "@thewrong/ui/table";
import { Tabs } from "@thewrong/ui/tabs";
import { TagInput } from "@thewrong/ui/tag-input";
import { Heading, Text } from "@thewrong/ui/text";
import { Textarea } from "@thewrong/ui/textarea";
import { TimeInput } from "@thewrong/ui/time-picker";
import { Timeline } from "@thewrong/ui/timeline";
import { ToggleButton } from "@thewrong/ui/toggle-button";
import { Tooltip } from "@thewrong/ui/tooltip";
import { TransferList } from "@thewrong/ui/transfer-list";
import { TreeView } from "@thewrong/ui/tree-view";
import { TypingDots } from "@thewrong/ui/typing-dots";
import toast from "react-hot-toast";

const noop = () => {};
const Row = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`flex flex-wrap items-center gap-2 ${className}`}>{children}</div>
);
const Pair = ({ children }: { children: ReactNode }) => <div className="grid grid-cols-2 gap-4">{children}</div>;
const Col = ({ children, gap = "gap-3" }: { children: ReactNode; gap?: string }) => <div className={`flex flex-col ${gap}`}>{children}</div>;

function Controls() {
  const [seg, setSeg] = useState("week");
  const [open, setOpen] = useState<"modal" | "drawer" | "palette" | null>(null);
  const close = () => setOpen(null);
  return (
    <Card>
      <Col>
        <Row>
          <Button size="small" trailingIcon={<ArrowRight size={16} />}>시작하기</Button>
          <Button size="small" variant="secondary">미리보기</Button>
          <Button size="small" appearance="outlined">공유</Button>
        </Row>
        <Input size="small" aria-label="검색" placeholder="상품, 주문, 고객 찾기" trailingIcon={<Search size={16} />} />
        <Row className="justify-between">
          <Row><Badge color="primary">신규</Badge><Badge color="success" variant="weak">완료</Badge><Badge color="error" variant="weak">품절</Badge></Row>
          <Row><Checkbox.Line aria-label="선택" checked onCheckedChange={noop} /><Switch defaultChecked aria-label="자동 저장" /></Row>
        </Row>
        <Row className="justify-between">
          <SegmentedControl aria-label="기간" value={seg} onValueChange={setSeg} options={[{ value: "day", label: "일" }, { value: "week", label: "주" }, { value: "month", label: "월" }]} />
          <ButtonGroup aria-label="서식">
            <ToggleButton size="small" aria-label="굵게" defaultPressed><Bold size={16} /></ToggleButton>
            <ToggleButton size="small" aria-label="기울임"><Italic size={16} /></ToggleButton>
            <ToggleButton size="small" aria-label="밑줄"><Underline size={16} /></ToggleButton>
          </ButtonGroup>
        </Row>
        <Divider />
        <Row>
          <Button size="mini" variant="tertiary" onClick={() => setOpen("modal")}>모달</Button>
          <Button size="mini" variant="tertiary" onClick={() => setOpen("drawer")}>드로어</Button>
          <Button size="mini" variant="tertiary" onClick={() => toast.success("저장했습니다")}>토스트</Button>
          <Button size="mini" variant="tertiary" onClick={() => showActionToast({ message: "상품 3개를 지울까요?", actions: [{ label: "취소", variant: "tertiary", appearance: "filled", onClick: noop }, { label: "지우기", variant: "danger", appearance: "filled", onClick: noop }] })}>확인</Button>
          <Button size="mini" variant="tertiary" onClick={() => setOpen("palette")} trailingIcon={<Kbd size="mini" keys="mod+k" />}>명령</Button>
        </Row>
      </Col>
      <Modal open={open === "modal"} onOpenChange={close} title="주문 메모"><div className="p-6"><Textarea aria-label="메모" placeholder="남길 말" /></div></Modal>
      <Drawer open={open === "drawer"} onOpenChange={close} title="주문 상세"><DescriptionList items={ORDER} /></Drawer>
      <CommandPalette open={open === "palette"} onOpenChange={close} groups={[{ label: "이동", items: [{ value: "home", label: "홈", icon: <Home />, onSelect: noop }, { value: "set", label: "설정", icon: <Settings />, onSelect: noop }] }]} />
    </Card>
  );
}

const ORDER = [
  { label: "주문 번호", value: <CopyableText value="A-20261222-001" /> },
  { label: "상태", value: <StatusDot color="success" isPulsing>배송 중</StatusDot> },
  { label: "결제", value: "48,000원" },
];
const STOCK = [
  { name: "캔버스 가방", left: 12, tone: "success", text: "충분" },
  { name: "머그컵", left: 3, tone: "warning", text: "부족" },
  { name: "노트", left: 0, tone: "error", text: "품절" },
] as const;
const PERSON = ["김서연", "박지훈", "이도윤", "최하린", "정민재"];

function Checkout() {
  const [pay, setPay] = useState("card");
  const [area, setArea] = useState("seoul");
  return (
    <Card title="결제" description="배송지와 결제 방법을 고릅니다." headerAction={<InfoTooltip content="결제 정보는 저장하지 않습니다." />} footer={<Button display="block">48,000원 결제</Button>}>
      <Col gap="gap-4">
        <Field label="받는 곳"><Select options={[{ value: "seoul", label: "서울 성동구 성수이로 10" }, { value: "busan", label: "부산 해운대구 센텀로 5" }]} value={area} onValueChange={(v) => setArea(String(v))} size="small" /></Field>
        <Radio.Group aria-label="결제 방법">
          <Radio.Item name="pay" value="card" checked={pay === "card"} onChange={() => setPay("card")}>신용카드</Radio.Item>
          <Radio.Item name="pay" value="bank" checked={pay === "bank"} onChange={() => setPay("bank")}>계좌 이체</Radio.Item>
        </Radio.Group>
        <Row className="justify-between"><Text size="small">수량</Text><NumberInput size="small" defaultValue={2} min={1} max={9} aria-label="수량" className="w-28" /></Row>
      </Col>
    </Card>
  );
}

function Verify() {
  const [code, setCode] = useState("4820");
  return (
    <Card variant="elevated">
      <Col gap="gap-4">
        <div><Heading level={3}>인증번호 입력</Heading><Text size="small" color="muted">문자로 보낸 6자리 숫자</Text></div>
        <SegmentedCodeInput aria-label="인증번호" value={code} onValueChange={setCode} masked={false} />
        <Row className="justify-between"><Text size="small" color="muted">2:41 남음</Text><Button appearance="link">다시 받기</Button></Row>
      </Col>
    </Card>
  );
}

function Filters() {
  const [on, setOn] = useState(["가방", "생활"]);
  return (
    <Card padding="small">
      <Col>
        <Row>{["가방", "생활", "문구", "의류"].map((name) => <Chip key={name} selected={on.includes(name)} onSelectedChange={(s) => setOn(s ? [...on, name] : on.filter((x) => x !== name))}>{name}</Chip>)}</Row>
        <RangeSlider defaultValue={[20, 70]} aria-label="가격" />
        <Row className="justify-between"><Text size="small" color="muted">20,000원</Text><Text size="small" color="muted">70,000원</Text></Row>
      </Col>
    </Card>
  );
}

function Schedule() {
  const [date, setDate] = useState("2026-12-24");
  const [time, setTime] = useState("14:30");
  const [title, setTitle] = useState("연말 재고 점검");
  return (
    <Card>
      <Col>
        <EditableText aria-label="일정 이름" value={title} onCommit={(v) => { setTitle(v); }} className="font-semibold" />
        <Pair><DateInput aria-label="날짜" value={date} onValueChange={setDate} size="small" /><TimeInput precision="minute" value={time} onValueChange={setTime} size="small" /></Pair>
        <TagInput size="small" aria-label="참석자" defaultValue={["서연", "지훈"]} />
        <Row className="justify-between">
          <AvatarGroup max={3} size="small">{PERSON.map((name) => <Avatar key={name} name={name} size="small" />)}</AvatarGroup>
          <DatePicker value={date} onValueChange={setDate}><Button size="small" variant="tertiary" leadingIcon={<CalendarDays size={16} />}>달력</Button></DatePicker>
        </Row>
      </Col>
    </Card>
  );
}

function Player() {
  const [v, setV] = useState(38);
  return (
    <Card variant="filled">
      <Col>
        <Row className="justify-between"><Row><IconButton aria-label="녹음" variant="primary" appearance="filled" shape="circle" size="small"><Mic /></IconButton><Text size="small" weight="semibold">회의 녹음</Text></Row><Text size="small" color="muted">12:08</Text></Row>
        <LevelMeter value={62} aria-label="입력 크기" />
        <Slider aria-label="위치" value={v} onValueChange={setV} />
      </Col>
    </Card>
  );
}

const NAV = [
  { label: "운영", items: [{ value: "home", label: "홈", icon: <Home /> }, { value: "order", label: "주문", icon: <Inbox />, badge: <Badge size="small" color="primary">8</Badge> }, { value: "goods", label: "상품", icon: <Package /> }] },
];
const NAV2 = [
  { label: "설정", items: [{ value: "team", label: "팀", icon: <Users /> }, { value: "noti", label: "알림", icon: <Bell /> }, { value: "etc", label: "환경", icon: <Settings /> }] },
];
const MENU = [{ label: "이름 바꾸기", icon: <Pencil />, onSelect: noop }, { label: "복제", icon: <Copy />, onSelect: noop }, { label: "보관", icon: <Archive />, onSelect: noop }];

/** 컴포넌트를 조합한 카드와 메뉴를 높이가 제각각인 채로 쌓는다. */
export function Wall() {
  return (
    <div className="wall">
      <Controls />
      <Pair>
        <Card padding="small"><SideNav aria-label="운영" sections={NAV} value="order" /></Card>
        <Card padding="small"><SideNav aria-label="설정" sections={NAV2} value="noti" /></Card>
      </Pair>
      <Card title="이번 달 목표" description="12월 31일까지">
        <Col gap="gap-4">
          <Stat label="매출" value="1,248" unit="만원" change="8.2%" trend="up" description="지난달 대비" />
          <Progress value={64} aria-label="매출 목표" />
          <Row className="justify-between"><Text size="small" color="muted">64% 달성</Text><Text size="small">목표 1,950만원</Text></Row>
        </Col>
      </Card>
      <Alert color="warning" title="머그컵이 3개 남았습니다">이번 주 안에 떨어질 수 있습니다.</Alert>
      <Verify />
      <Card padding="none">
        <List isDivided size="small">
          <ListItem leading={<Avatar name="김서연" size="small" indicator={<StatusDot color="success" size="mini" aria-label="접속 중" />} />} description="디자인" trailing={<Badge size="small" variant="weak" color="info">관리자</Badge>}>김서연</ListItem>
          <ListItem leading={<Avatar name="박지훈" size="small" />} description="개발" trailing={<Menu trigger={<IconButton aria-label="더 보기" size="mini"><MoreHorizontal /></IconButton>} items={MENU} />}>박지훈</ListItem>
          <ListItem leading={<Avatar name="이도윤" size="small" />} description="운영" onClick={noop} isSelected>이도윤</ListItem>
        </List>
      </Card>

      <Checkout />
      <Pair>
        <Card padding="small"><Stat size="small" label="방문" value="4,182" change="10%" trend="up" /></Card>
        <Card padding="small"><Stat size="small" label="반품" value="12" change="3%" trend="down" /></Card>
      </Pair>
      <Card title="배송 현황">
        <Timeline items={[
          { title: "배송 출발", time: "오늘 09:20", color: "primary", icon: <Truck /> },
          { title: "상품 준비", time: "어제 18:02", color: "success" },
          { title: "주문 접수", time: "어제 11:40" },
        ]} />
      </Card>
      <Filters />
      <FileInput description="이미지나 PDF, 5MB 이하" />
      <Card><DescriptionList items={ORDER} labelWidth={84} isDivided /></Card>

      <Card padding="small">
        <ChatMessageList>
          <ChatMessage author="서연" avatar={<Avatar name="서연" size="small" />} time="오후 3:02">시안 확인했어요. 버튼만 조금 키울까요?</ChatMessage>
          <ChatMessage side="sent" time="오후 3:04" status="읽음">좋아요, 바로 고칠게요.</ChatMessage>
        </ChatMessageList>
        <Row className="px-2 pb-2"><TypingDots label="입력 중" /></Row>
        <ChatComposer onSend={noop} placeholder="메시지" />
      </Card>
      <Schedule />
      <Card padding="none">
        <MiniTable
          data={[...STOCK]}
          columns={[
            { key: "name", header: "상품", accessor: (r) => r.name },
            { key: "left", header: "남은 수", accessor: (r) => r.left },
            { key: "state", header: "상태", accessor: (r) => <Badge size="small" variant="weak" color={r.tone}>{r.text}</Badge> },
          ]}
        />
      </Card>
      <Player />
      <Card><Tabs aria-label="알림" items={[
        { value: "all", label: "전체", content: <CheckboxGroup aria-label="알림 종류" defaultValue={["order", "stock"]} options={[{ value: "order", label: "새 주문" }, { value: "stock", label: "재고 부족" }, { value: "review", label: "새 후기" }]} /> },
        { value: "mail", label: "이메일", content: "매주 월요일 요약" },
      ]} /></Card>

      <CodeBlock title="theme.mjs" code={'export default defineTheme({\n  name: "my-shop",\n  accent: "#0f766e",\n  radius: "large",\n});'} />
      <Card>
        <Col gap="gap-4">
          <Stepper currentStep={1} steps={[{ id: "a", label: "정보" }, { id: "b", label: "사진" }, { id: "c", label: "공개" }]} />
          <Field label="상품 소개"><Textarea placeholder="무엇이 좋은 상품인가요?" rows={2} /></Field>
          <Row className="justify-between"><Button size="small" variant="tertiary">이전</Button><Button size="small">다음</Button></Row>
        </Col>
      </Card>
      <Card padding="small">
        <TreeView aria-label="파일" defaultValue="cover" defaultExpanded={["shop", "photo"]} items={[
          { value: "shop", label: "쇼핑몰", icon: <Folder />, children: [
            { value: "photo", label: "사진", icon: <Folder />, children: [{ value: "cover", label: "cover.png", icon: <ImageIcon /> }] },
            { value: "readme", label: "안내.md", icon: <FileText /> },
          ] },
        ]} />
      </Card>
      <Card>
        <Row className="justify-between"><div><Text weight="semibold">후기 128개</Text><Text size="small" color="muted">평균 4.6점</Text></div><Rating defaultValue={4} size="small" /></Row>
      </Card>
      <Card padding="small"><Accordion mode="single" defaultValue={["ship"]} items={[
        { value: "ship", title: "배송은 얼마나 걸리나요?", content: "보통 이틀 안에 도착합니다." },
        { value: "back", title: "반품할 수 있나요?", content: "7일 안에 신청하세요." },
      ]} /></Card>
      <Card><EmptyState size="small" icon={<Inbox />} title="새 문의가 없습니다" description="문의가 오면 여기에 모입니다." actions={<Button size="small" appearance="outlined">지난 문의</Button>} /></Card>
      <CodeDiff title="price.ts" before={"const fee = 3000;\nconst free = 50000;"} after={"const fee = 2500;\nconst free = 50000;"} />
      <Card variant="filled" padding="small">
        <Col>
          <Breadcrumbs items={[{ label: "홈", href: "#" }, { label: "상품", href: "#" }, { label: "캔버스 가방" }]} />
          <Row className="justify-between">
            <Row>
              <Tooltip content="링크 복사"><IconButton aria-label="링크" size="small" appearance="outlined"><Link2 /></IconButton></Tooltip>
              <IconButton aria-label="공유" size="small" appearance="outlined"><Share2 /></IconButton>
              <IconButton aria-label="삭제" size="small" variant="danger"><Trash2 /></IconButton>
            </Row>
            <Popover trigger={<Button size="small" variant="secondary">옵션</Button>} content={<div className="p-3"><Text size="small">자유로운 내용</Text></div>} />
          </Row>
        </Col>
      </Card>
      <Card>
        <Col>
          <Autocomplete size="small" aria-label="도시" placeholder="도시 이름" options={["서울", "부산", "대구", "광주"]} />
          <MonthRangePicker value={{ from: { year: 2026, month: 10 }, to: { year: 2026, month: 12 } }} onValueChange={noop}><Button size="small" appearance="outlined" display="block" leadingIcon={<CalendarDays size={16} />}>2026.10 ~ 2026.12</Button></MonthRangePicker>
          <ContextMenu items={MENU}><div className="rounded-surface border border-dashed border-border-subtle p-4 text-center text-sm text-fg-muted">오른쪽 클릭</div></ContextMenu>
        </Col>
      </Card>
      <Card>
        <Row className="flex-nowrap"><Skeleton className="size-10 shrink-0 rounded-full" /><div className="flex w-full flex-col gap-2"><Skeleton className="h-3 w-2/3" /><Skeleton className="h-3 w-full" /></div><Spinner size="small" /></Row>
      </Card>
      <TransferList aria-label="담당" listHeight={130} options={PERSON.map((p) => ({ value: p, label: p }))} defaultValue={["김서연"]} />
      <Card><Carousel aria-label="소식">{["겨울 할인 시작", "새 매장 안내"].map((t) => <div key={t} className="rounded-surface bg-bg-page p-6"><Text weight="semibold">{t}</Text><Text size="small" color="muted">12월 넷째 주</Text></div>)}</Carousel></Card>
      <div className="flex h-14 items-end justify-end"><SpeedDial isFixed={false} aria-label="새로 만들기" icon={<Plus />} actions={[{ label: "문서", icon: <FileText />, onSelect: noop }, { label: "사진", icon: <ImageIcon />, onSelect: noop }]} /></div>
      <Card media={<div className="flex h-36 items-center justify-center bg-primary-subtle text-primary-fg"><Package size={48} strokeWidth={1.25} /></div>} title="캔버스 가방" description="가볍고 튼튼한 매일 가방" footer={<Row className="w-full justify-between"><Text weight="semibold">24,000원</Text><Button size="small">담기</Button></Row>} />
      <Card padding="small">
        <List size="small">
          <ListItem leading={<Pencil size={16} />} trailing={<Kbd size="mini" keys="mod+e" />} onClick={noop}>이름 바꾸기</ListItem>
          <ListItem leading={<Copy size={16} />} trailing={<Kbd size="mini" keys="mod+d" />} onClick={noop}>복제</ListItem>
          <ListItem leading={<Share2 size={16} />} onClick={noop}>공유</ListItem>
        </List>
        <Divider className="my-1" />
        <List size="small"><ListItem leading={<Trash2 size={16} />} onClick={noop}>지우기</ListItem></List>
      </Card>
      <Card title="올리는 중" headerAction={<Text size="small" color="muted">2/3</Text>}>
        <Col>
          {[["cover.png", 100], ["detail.png", 72], ["size.pdf", 18]].map(([name, value]) => <Col key={name} gap="gap-1"><Row className="justify-between"><Text size="small">{name}</Text><Text size="small" color="muted">{value}%</Text></Row><Progress size="small" value={Number(value)} aria-label={String(name)} /></Col>)}
        </Col>
      </Card>
      <Collapsible open><Alert color="success" title="모두 저장했습니다" /></Collapsible>
    </div>
  );
}
