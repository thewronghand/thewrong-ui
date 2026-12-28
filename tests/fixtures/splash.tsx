import { useState, type CSSProperties } from "react";
import { createRoot } from "react-dom/client";

import { BottomSheet } from "@/components/bottom-sheet";
import { Button } from "@/components/button";
import { Drawer } from "@/components/drawer";
import { LocaleProvider, ko } from "@/components/locale-provider";
import { Menu } from "@/components/menu";
import { Modal } from "@/components/modal";
import { NumberInput } from "@/components/number-input";
import { Popover } from "@/components/popover";
import { Progress } from "@/components/progress";
import { Rating } from "@/components/rating";
import { SegmentedControl } from "@/components/segmented-control";
import { MultiSelect, Select } from "@/components/select";
import { Slider } from "@/components/slider";
import { ThemeScope } from "@/components/theme-scope";
import { ToastProvider, toast } from "@/components/toast";
import "@/styles/index.css";
import { buildThemeCss, defineTheme } from "@/theme";
import { jelly } from "@/themes";

const params = new URLSearchParams(location.search);
/** `css` 칸의 규칙이 걸리는 자리를 색으로 본다. */
const marked = defineTheme({ name: "marked", css: '[data-ui="button"]:theme { outline: 3px solid rgb(1, 2, 3); }' });
const style = document.createElement("style");
style.textContent = [...[jelly, marked].map((theme) => buildThemeCss(theme).css), params.has("drops") ? `:root { --splash-drops: ${params.get("drops")}; }` : ""].join("\n");
// 앱이 `:root`에 적은 값은 테마 CSS보다 먼저 와도 이겨야 한다.
if (params.has("first")) style.textContent = `:root { --splash-drops: ${params.get("first")}; }\n${style.textContent}`;
document.head.append(style);
if (params.has("theme")) document.documentElement.dataset.theme = params.get("theme")!;

const FRUITS = ["사과", "바나나", "포도"].map((label, index) => ({ value: String(index), label }));
const LAYERS = { Modal, Drawer, BottomSheet };

function Layer({ name }: { name: keyof typeof LAYERS }) {
  const [isOpen, setIsOpen] = useState(false);
  const Shell = LAYERS[name];
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>{name}</Button>
      <Shell open={isOpen} onOpenChange={setIsOpen} title={name}>
        <p>내용</p>
        {name !== "Modal" && <Layer name="Modal" />}
      </Shell>
    </>
  );
}

function App() {
  const [fruit, setFruit] = useState("0");
  const [fruits, setFruits] = useState<string[]>([]);
  const [amount, setAmount] = useState<number | null>(3);
  return (
    <LocaleProvider messages={ko}>
      <ToastProvider>
        <main data-ready className="flex flex-wrap items-start gap-4 p-24" style={{ width: 900 }}>
          <Menu trigger={<Button>Menu</Button>} items={[{ label: "첫째", onSelect: () => {} }, { label: "더", children: [{ label: "안쪽", onSelect: () => {} }] }]} />
          <div className="w-60"><Select aria-label="Select" options={FRUITS} value={fruit} onValueChange={setFruit} /></div>
          <div className="w-60"><MultiSelect aria-label="MultiSelect" options={FRUITS} value={fruits} onValueChange={setFruits} /></div>
          <Popover trigger={<Button>Popover</Button>} content="내용" />
          <Layer name="Modal" />
          <Layer name="Drawer" />
          <Layer name="BottomSheet" />
          <Button onClick={() => toast.success("저장했어요")}>Toast</Button>
          <NumberInput aria-label="수량" value={amount} onValueChange={setAmount} />
          <ThemeScope theme="jelly" style={{ "--splash-drops": 2 } as CSSProperties}>
            <Popover trigger={<Button>많이</Button>} content="내용" />
            <ThemeScope theme="marked"><Button>marked</Button><Popover trigger={<Button>안쪽 다른 테마</Button>} content="내용" /></ThemeScope>
          </ThemeScope>
          <ThemeScope theme="marked"><Button>marked</Button><ThemeScope theme="jelly"><Button>jelly</Button></ThemeScope></ThemeScope>
        </main>
        <section className="p-6">
          <Rating aria-label="셋" max={3} value={2.4} readOnly />
          <Rating aria-label="열" max={10} value={7.5} readOnly />
          {(["ltr", "rtl"] as const).map((dir) => <div key={dir} dir={dir}><SegmentedControl aria-label={dir} value="b" options={["a", "b", "c"].map((value) => ({ value, label: value.repeat(4) }))} /></div>)}
        </section>
        <div style={{ height: 1500 }} />
        <Slider aria-label="멀리" defaultValue={3} />
        <Progress aria-label="멀리" value={40} />
      </ToastProvider>
    </LocaleProvider>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
