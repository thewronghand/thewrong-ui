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
import { BarChart } from "@thewrong/ui/chart";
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
import { BottomSheet } from "@thewrong/ui/bottom-sheet";
import { EditableText } from "@thewrong/ui/editable-text";
import { EmptyState } from "@thewrong/ui/empty-state";
import { Field } from "@thewrong/ui/field";
import { FileInput } from "@thewrong/ui/file-input";
import { Icon } from "@thewrong/ui/icon";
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

import { useStack } from "./use-stack";

const noop = () => {};
const Row = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`flex flex-wrap items-center gap-2 ${className}`}>{children}</div>
);
const Pair = ({ children }: { children: ReactNode }) => <div className="grid grid-cols-2 gap-4">{children}</div>;
const Col = ({ children, gap = "gap-3" }: { children: ReactNode; gap?: string }) => <div className={`flex flex-col ${gap}`}>{children}</div>;

function Controls() {
  const [seg, setSeg] = useState("week");
  const [open, setOpen] = useState<"modal" | "drawer" | "sheet" | "palette" | null>(null);
  const close = () => setOpen(null);
  return (
    <Card>
      <Col>
        <Row>
          <Button size="small" trailingIcon={<Icon name="arrow-right" size={16} />}>Get started</Button>
          <Button size="small" variant="secondary">Preview</Button>
          <Button size="small" appearance="outlined">Share</Button>
        </Row>
        <Input size="small" aria-label="Search" placeholder="Search products, orders, customers" trailingIcon={<Icon name="search" size={16} />} />
        <Row className="justify-between">
          <Row><Badge color="primary">New</Badge><Badge color="success" variant="weak">Done</Badge><Badge color="error" variant="weak">Sold out</Badge></Row>
          <Row><Checkbox.Line aria-label="Select" checked onCheckedChange={noop} /><Switch defaultChecked aria-label="Auto-save" /></Row>
        </Row>
        <Row className="justify-between">
          <SegmentedControl aria-label="Period" value={seg} onValueChange={setSeg} options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]} />
          <ButtonGroup aria-label="Formatting">
            <ToggleButton size="small" aria-label="Bold" defaultPressed><Icon name="bold" size={16} /></ToggleButton>
            <ToggleButton size="small" aria-label="Italic"><Icon name="italic" size={16} /></ToggleButton>
            <ToggleButton size="small" aria-label="Underline"><Icon name="underline" size={16} /></ToggleButton>
          </ButtonGroup>
        </Row>
        <Divider />
        <Row>
          <Button size="mini" variant="tertiary" onClick={() => setOpen("modal")}>Modal</Button>
          <Button size="mini" variant="tertiary" onClick={() => setOpen("drawer")}>Drawer</Button>
          <Button size="mini" variant="tertiary" onClick={() => setOpen("sheet")}>Sheet</Button>
          <Button size="mini" variant="tertiary" onClick={() => toast.success("Saved")}>Toast</Button>
          <Button size="mini" variant="tertiary" onClick={() => showActionToast({ message: "3 products archived", tone: "info", backdrop: false, duration: 5000, actions: [{ label: "Undo", variant: "tertiary", appearance: "filled", onClick: noop }] })}>Undo</Button>
          <Button size="mini" variant="tertiary" onClick={() => setOpen("palette")} trailingIcon={<Kbd size="mini" keys="mod+k" />}>Commands</Button>
        </Row>
      </Col>
      <Modal open={open === "modal"} onOpenChange={close} title="Order note"><div className="p-6"><Textarea aria-label="Note" placeholder="Leave a note" /></div></Modal>
      <Drawer open={open === "drawer"} onOpenChange={close} title="Order details" padding="medium"><DescriptionList items={ORDER} /></Drawer>
      <BottomSheet open={open === "sheet"} onOpenChange={close} title="Order details" padding="medium"><DescriptionList items={ORDER} /></BottomSheet>
      <CommandPalette open={open === "palette"} onOpenChange={close} groups={[{ label: "Go to", items: [{ value: "home", label: "Home", icon: <Icon name="house" />, onSelect: noop }, { value: "set", label: "Settings", icon: <Icon name="settings" />, onSelect: noop }] }]} />
    </Card>
  );
}

const ORDER = [
  { label: "Order", value: <CopyableText value="A-20261222-001" /> },
  { label: "Status", value: <StatusDot color="success" isPulsing>In transit</StatusDot> },
  { label: "Payment", value: "$48.00" },
];
const STOCK = [
  { name: "Canvas bag", left: 12, tone: "success", text: "In stock" },
  { name: "Mugs", left: 3, tone: "warning", text: "Low" },
  { name: "Notebooks", left: 0, tone: "error", text: "Sold out" },
] as const;
const PERSON = ["Maya Chen", "Leo Park", "Nora Diaz", "Sam Reed", "Ivy Cole"];

function Checkout() {
  const [pay, setPay] = useState("card");
  const [area, setArea] = useState("seoul");
  return (
    <Card title="Payment" description="Choose where to ship and how to pay." headerAction={<InfoTooltip aria-label="Payment help" content="We never store payment details." />} footer={<Button display="block">Pay $48.00</Button>}>
      <Col gap="gap-4">
        <Field label="Ship to"><Select options={[{ value: "seoul", label: "10 Seongsui-ro, Seoul" }, { value: "busan", label: "5 Centum-ro, Busan" }]} value={area} onValueChange={(v) => setArea(String(v))} size="small" /></Field>
        <Radio.Group aria-label="Payment method">
          <Radio.Item name="pay" value="card" checked={pay === "card"} onChange={() => setPay("card")}>Credit card</Radio.Item>
          <Radio.Item name="pay" value="bank" checked={pay === "bank"} onChange={() => setPay("bank")}>Bank transfer</Radio.Item>
        </Radio.Group>
        <Row className="justify-between"><Text size="small">Quantity</Text><NumberInput size="small" defaultValue={2} min={1} max={9} aria-label="Quantity" className="w-28" /></Row>
      </Col>
    </Card>
  );
}

function Verify() {
  const [code, setCode] = useState("4820");
  return (
    <Card variant="elevated">
      <Col gap="gap-4">
        <div><Heading level={3}>Enter your code</Heading><Text size="small" color="muted">The 6 digits we texted you</Text></div>
        <SegmentedCodeInput aria-label="Verification code" value={code} onValueChange={setCode} masked={false} />
        <Row className="justify-between"><Text size="small" color="muted">2:41 left</Text><Button appearance="link">Send again</Button></Row>
      </Col>
    </Card>
  );
}

function Filters() {
  const [on, setOn] = useState(["Bags", "Home"]);
  return (
    <Card padding="small">
      <Col>
        <Row>{["Bags", "Home", "Office", "Clothing"].map((name) => <Chip key={name} selected={on.includes(name)} onSelectedChange={(s) => setOn(s ? [...on, name] : on.filter((x) => x !== name))}>{name}</Chip>)}</Row>
        <RangeSlider defaultValue={[20, 70]} aria-label="Price" />
        <Row className="justify-between"><Text size="small" color="muted">$20</Text><Text size="small" color="muted">$70</Text></Row>
      </Col>
    </Card>
  );
}

function Schedule() {
  const [date, setDate] = useState("2026-12-24");
  const [time, setTime] = useState("14:30");
  const [title, setTitle] = useState("Year-end stock check");
  return (
    <Card>
      <Col>
        <EditableText aria-label="Event name" value={title} onCommit={(v) => { setTitle(v); }} className="font-semibold" />
        <Pair><DateInput aria-label="Date" value={date} onValueChange={setDate} size="small" /><TimeInput precision="minute" value={time} onValueChange={setTime} size="small" /></Pair>
        <TagInput size="small" aria-label="Attendees" defaultValue={["Maya", "Leo"]} />
        <Row className="justify-between">
          <AvatarGroup max={3} size="small">{PERSON.map((name) => <Avatar key={name} name={name} size="small" />)}</AvatarGroup>
          <DatePicker value={date} onValueChange={setDate}><Button size="small" variant="tertiary" leadingIcon={<Icon name="calendar-days" size={16} />}>Calendar</Button></DatePicker>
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
        <Row className="justify-between"><Row><IconButton aria-label="Record" variant="primary" appearance="filled" shape="circle" size="small"><Icon name="mic" /></IconButton><Text size="small" weight="semibold">Meeting recording</Text></Row><Text size="small" color="muted">12:08</Text></Row>
        <LevelMeter value={62} aria-label="Input level" />
        <Slider aria-label="Position" value={v} onValueChange={setV} />
      </Col>
    </Card>
  );
}

const NAV = [
  { label: "Operations", items: [{ value: "home", label: "Home", icon: <Icon name="house" /> }, { value: "order", label: "Orders", icon: <Icon name="inbox" />, badge: <Badge size="small" color="primary">8</Badge> }, { value: "goods", label: "Products", icon: <Icon name="package" /> }] },
];
const NAV2 = [
  { label: "Settings", items: [{ value: "team", label: "Team", icon: <Icon name="users" /> }, { value: "noti", label: "Notifications", icon: <Icon name="bell" /> }, { value: "etc", label: "Preferences", icon: <Icon name="settings" /> }] },
];
const MENU = [{ label: "Rename", icon: <Icon name="pencil" />, onSelect: noop }, { label: "Duplicate", icon: <Icon name="copy" />, onSelect: noop }, { label: "Archive", icon: <Icon name="archive" />, onSelect: noop }];

/** 컴포넌트를 조합한 카드와 메뉴를 높이가 제각각인 채로 쌓는다. */
export function Wall() {
  const stackRef = useStack();
  return (
    <div ref={stackRef} className="wall">
      <Controls />
      <Pair>
        <Card padding="small"><SideNav aria-label="Operations" sections={NAV} value="order" /></Card>
        <Card padding="small"><SideNav aria-label="Settings" sections={NAV2} value="noti" /></Card>
      </Pair>
      <Card title="Goal for this month" description="Through December 31">
        <Col gap="gap-4">
          <Stat label="Sales" value="1,248" unit="orders" change="8.2%" trend="up" description="vs. last month" />
          <Progress value={64} aria-label="Sales goal" />
          <Row className="justify-between"><Text size="small" color="muted">64% reached</Text><Text size="small">Goal 1,950</Text></Row>
        </Col>
      </Card>
      <Alert color="warning" title="Only 3 mugs left">They may run out this week.</Alert>
      <Verify />
      <Card padding="none">
        <List isDivided size="small">
          <ListItem leading={<Avatar name="Maya Chen" size="small" indicator={<StatusDot color="success" size="mini" aria-label="Online" />} />} description="Design" trailing={<Badge size="small" variant="weak" color="info">Admin</Badge>}>Maya Chen</ListItem>
          <ListItem leading={<Avatar name="Leo Park" size="small" />} description="Engineering" trailing={<Menu trigger={<IconButton aria-label="More" size="mini"><Icon name="ellipsis" /></IconButton>} items={MENU} />}>Leo Park</ListItem>
          <ListItem leading={<Avatar name="Nora Diaz" size="small" />} description="Operations" onClick={noop} isSelected>Nora Diaz</ListItem>
        </List>
      </Card>

      <Checkout />
      <Pair>
        <Card padding="small"><Stat size="small" label="Visits" value="4,182" change="10%" trend="up" /></Card>
        <Card padding="small"><Stat size="small" label="Returns" value="12" change="3%" trend="down" /></Card>
      </Pair>
      <Card title="Orders this week">
        <BarChart
          aria-label="Orders this week"
          height={170}
          isStacked
          data={[{ day: "Mon", web: 42, store: 18 }, { day: "Tue", web: 58, store: 21 }, { day: "Wed", web: 51, store: 26 }, { day: "Thu", web: 74, store: 19 }, { day: "Fri", web: 96, store: 34 }]}
          category="day"
          series={[{ key: "web", label: "Web" }, { key: "store", label: "Store" }]}
        />
      </Card>
      <Card title="Delivery">
        <Timeline items={[
          { title: "Shipped", time: "Today, 9:20 AM", color: "primary", icon: <Icon name="truck" /> },
          { title: "Packed", time: "Yesterday, 6:02 PM", color: "success" },
          { title: "Ordered", time: "Yesterday, 11:40 AM" },
        ]} />
      </Card>
      <Filters />
      <FileInput label="Drop a file or click to choose" description="Images or PDF, up to 5 MB" />
      <Card><DescriptionList items={ORDER} labelWidth={84} isDivided /></Card>

      <Card padding="small">
        <ChatMessageList>
          <ChatMessage author="Maya" avatar={<Avatar name="Maya" size="small" />} time="3:02 PM">Saw the draft. Could the button be bigger?</ChatMessage>
          <ChatMessage side="sent" time="3:04 PM" status="Read">Sure, on it.</ChatMessage>
        </ChatMessageList>
        <Row className="px-2 pb-2"><TypingDots label="Typing" /></Row>
        <ChatComposer onSend={noop} placeholder="Message" />
      </Card>
      <Schedule />
      <Card padding="none">
        <MiniTable
          data={[...STOCK]}
          columns={[
            { key: "name", header: "Product", accessor: (r) => r.name },
            { key: "left", header: "Left", accessor: (r) => r.left },
            { key: "state", header: "Status", accessor: (r) => <Badge size="small" variant="weak" color={r.tone}>{r.text}</Badge> },
          ]}
        />
      </Card>
      <Player />
      <Card><Tabs aria-label="Notifications" items={[
        { value: "all", label: "All", content: <CheckboxGroup aria-label="Notification types" defaultValue={["order", "stock"]} options={[{ value: "order", label: "New orders" }, { value: "stock", label: "Low stock" }, { value: "review", label: "New reviews" }]} /> },
        { value: "mail", label: "Email", content: "A summary every Monday" },
      ]} /></Card>

      <CodeBlock title="theme.mjs" code={'export default defineTheme({\n  name: "my-shop",\n  accent: "#0f766e",\n  radius: "large",\n});'} />
      <Card>
        <Col gap="gap-4">
          <Stepper currentStep={1} steps={[{ id: "a", label: "Info" }, { id: "b", label: "Photo" }, { id: "c", label: "Publish" }]} />
          <Field label="Product description"><Textarea placeholder="What makes it good?" rows={2} /></Field>
          <Row className="justify-between"><Button size="small" variant="tertiary">Back</Button><Button size="small">Next</Button></Row>
        </Col>
      </Card>
      <Card padding="small">
        <TreeView aria-label="Files" defaultValue="cover" defaultExpanded={["shop", "photo"]} items={[
          { value: "shop", label: "Shop", icon: <Icon name="folder" />, children: [
            { value: "photo", label: "Photo", icon: <Icon name="folder" />, children: [{ value: "cover", label: "cover.png", icon: <Icon name="image" /> }] },
            { value: "readme", label: "readme.md", icon: <Icon name="file-text" /> },
          ] },
        ]} />
      </Card>
      <Card>
        <Row className="justify-between"><div><Text weight="semibold">128 reviews</Text><Text size="small" color="muted">4.6 on average</Text></div><Rating defaultValue={4} size="small" /></Row>
      </Card>
      <Card padding="small"><Accordion mode="single" defaultValue={["ship"]} items={[
        { value: "ship", title: "How long does shipping take?", content: "Usually two days." },
        { value: "back", title: "Can I return it?", content: "Yes, within 7 days." },
      ]} /></Card>
      <Card><EmptyState size="small" icon={<Icon name="inbox" />} title="No new messages" description="They will show up here." actions={<Button size="small" appearance="outlined">Past messages</Button>} /></Card>
      <CodeDiff title="price.ts" before={"const fee = 3000;\nconst free = 50000;"} after={"const fee = 2500;\nconst free = 50000;"} />
      <Card variant="filled" padding="small">
        <Col>
          <Breadcrumbs items={[{ label: "Home", href: "#" }, { label: "Products", href: "#" }, { label: "Canvas bag" }]} />
          <Row className="justify-between">
            <Row>
              <Tooltip content="Copy link"><IconButton aria-label="Link" size="small" appearance="outlined"><Icon name="link" /></IconButton></Tooltip>
              <IconButton aria-label="Share" size="small" appearance="outlined"><Icon name="share" /></IconButton>
              <IconButton aria-label="Delete" size="small" variant="danger"><Icon name="trash" /></IconButton>
            </Row>
            <Popover trigger={<Button size="small" variant="secondary">Options</Button>} content={<div className="p-3"><Text size="small">Anything goes here</Text></div>} />
          </Row>
        </Col>
      </Card>
      <Card>
        <Col>
          <Autocomplete size="small" aria-label="City" placeholder="City name" options={["Seoul", "Busan", "Daegu", "Gwangju"]} />
          <MonthRangePicker value={{ from: { year: 2026, month: 10 }, to: { year: 2026, month: 12 } }} onValueChange={noop}><Button size="small" appearance="outlined" display="block" leadingIcon={<Icon name="calendar-days" size={16} />}>2026.10 ~ 2026.12</Button></MonthRangePicker>
          <ContextMenu items={MENU}><div className="rounded-surface border border-dashed border-border-subtle p-4 text-center text-sm text-fg-muted">Right-click me</div></ContextMenu>
        </Col>
      </Card>
      <Card>
        <Row className="flex-nowrap"><Skeleton className="size-10 shrink-0 rounded-full" /><div className="flex w-full flex-col gap-2"><Skeleton className="h-3 w-2/3" /><Skeleton className="h-3 w-full" /></div><Spinner size="small" /></Row>
      </Card>
      <TransferList aria-label="Assignees" sourceLabel="Available" targetLabel="Selected" listHeight={130} options={PERSON.map((p) => ({ value: p, label: p }))} defaultValue={["Maya Chen"]} />
      <Card><Carousel aria-label="News">{["Winter sale is on", "A new store opens"].map((t) => <div key={t} className="rounded-surface bg-bg-page p-6"><Text weight="semibold">{t}</Text><Text size="small" color="muted">Fourth week of December</Text></div>)}</Carousel></Card>
      <div className="flex h-14 items-end justify-end"><SpeedDial isFixed={false} aria-label="Create new" icon={<Icon name="plus" />} actions={[{ label: "Document", icon: <Icon name="file-text" />, onSelect: noop }, { label: "Photo", icon: <Icon name="image" />, onSelect: noop }]} /></div>
      <Card media={<div className="flex h-36 items-center justify-center bg-primary-subtle text-primary-fg"><Icon name="package" size={48} strokeWidth={1.25} /></div>} title="Canvas bag" description="A light, sturdy everyday bag" footer={<Row className="w-full justify-between"><Text weight="semibold">$24.00</Text><Button size="small">Add to cart</Button></Row>} />
      <Card padding="small">
        <List size="small">
          <ListItem leading={<Icon name="pencil" size={16} />} trailing={<Kbd size="mini" keys="mod+e" />} onClick={noop}>Rename</ListItem>
          <ListItem leading={<Icon name="copy" size={16} />} trailing={<Kbd size="mini" keys="mod+d" />} onClick={noop}>Duplicate</ListItem>
          <ListItem leading={<Icon name="share" size={16} />} onClick={noop}>Share</ListItem>
        </List>
        <Divider className="my-1" />
        <List size="small"><ListItem leading={<Icon name="trash" size={16} />} onClick={noop}>Delete</ListItem></List>
      </Card>
      <Card title="Uploading" headerAction={<Text size="small" color="muted">2/3</Text>}>
        <Col>
          {[["cover.png", 100], ["detail.png", 72], ["size.pdf", 18]].map(([name, value]) => <Col key={name} gap="gap-1"><Row className="justify-between"><Text size="small">{name}</Text><Text size="small" color="muted">{value}%</Text></Row><Progress size="small" value={Number(value)} aria-label={String(name)} /></Col>)}
        </Col>
      </Card>
      <Collapsible open><Alert color="success" title="All saved" /></Collapsible>
    </div>
  );
}
