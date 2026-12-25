import { createRoot } from "react-dom/client";

import { DateInput } from "@/components/date-input";
import { Input } from "@/components/input";
import { SearchBox } from "@/components/search-box";
import { MultiSelect, Select } from "@/components/select";
import { buildThemeCss } from "@/theme";
import { rpg } from "@/themes";
import "@/styles/index.css";
import "@/themes/fonts/rpg.css";

const style = document.createElement("style");
style.textContent = buildThemeCss(rpg).css;
document.head.append(style);

const nothing = () => {};
const OPTIONS = [{ value: "a", label: "가방" }];
const floating = { size: "mini", variant: "box", labelMode: "floating", label: "이름" } as const;

// 글자 크기를 바꾸는 테마에서 칸이 좁아지기 쉬운 자리.
createRoot(document.getElementById("root")!).render(
  <div data-ready="" style={{ display: "grid", gap: 24, justifyItems: "start", padding: 24 }}>
    <DateInput size="mini" aria-label="작은 날짜" value="2026-12-24" onValueChange={nothing} />
    <DateInput size="small" aria-label="날짜" value="2026-12-24" onValueChange={nothing} />
    <Input {...floating} defaultValue="값" />
    <Select {...floating} options={OPTIONS} value="a" onChange={nothing} />
    <MultiSelect {...floating} options={OPTIONS} value={["a"]} onChange={nothing} />
    <SearchBox fields={[{ type: "dateRange", key: "period", label: "기간" }]} values={{ period: "2026-12-01~2026-12-24" }} onSearch={nothing} />
  </div>,
);
