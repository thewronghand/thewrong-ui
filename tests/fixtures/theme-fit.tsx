import { createRoot } from "react-dom/client";

import { Button } from "@/components/button";
import { DateInput } from "@/components/date-input";
import { Field } from "@/components/field";
import { Input } from "@/components/input";
import { LocaleProvider, en, ko } from "@/components/locale-provider";
import { SearchBox } from "@/components/search-box";
import { MultiSelect, Select } from "@/components/select";
import { ColumnPresetSelector } from "@/components/table";
import { PaginationFooter } from "@/components/table/components/PaginationFooter";
import { buildThemeCss } from "@/theme";
import { rpg } from "@/themes";
import "@/styles/index.css";
import "@/themes/fonts/rpg.css";

const style = document.createElement("style");
style.textContent = buildThemeCss(rpg).css;
document.head.append(style);

const nothing = () => {};
const OPTIONS = [{ value: "a", label: "가방" }];
const COLUMNS = [{ key: "name", header: "Name", accessor: () => "" }];
const floating = { size: "mini", variant: "box", labelMode: "floating", label: "이름" } as const;

// 글자 크기를 바꾸는 테마에서 칸이 좁아지기 쉬운 자리.
createRoot(document.getElementById("root")!).render(
  <LocaleProvider messages={ko}>
    <div data-ready="" style={{ display: "grid", gap: 24, justifyItems: "start", padding: 24 }}>
      <DateInput size="mini" aria-label="작은 날짜" value="2026-12-24" onValueChange={nothing} />
      <DateInput size="small" aria-label="날짜" value="2026-12-24" onValueChange={nothing} />
      <div style={{ display: "flex" }}>
        <Field label="시작"><DateInput size="mini" value="2026-12-24" onValueChange={nothing} /></Field>
        <Field label="끝"><DateInput size="small" value="2026-12-24" onValueChange={nothing} /></Field>
      </div>
      <div data-case="묶음 옆" style={{ display: "flex" }}>
        <div style={{ display: "flex" }}>
          <DateInput size="mini" aria-label="묶은 시작일" value="2026-12-24" onValueChange={nothing} />
          <DateInput size="mini" aria-label="묶은 종료일" value="2026-12-24" onValueChange={nothing} />
        </div>
        <Button size="mini">찾기</Button>
      </div>
      <Input {...floating} defaultValue="값" />
      <Select {...floating} options={OPTIONS} value="a" onChange={nothing} />
      <MultiSelect {...floating} options={OPTIONS} value={["a"]} onChange={nothing} />
      <SearchBox fields={[{ type: "dateRange", key: "period", label: "기간" }]} values={{ period: "2026-12-01~2026-12-24" }} onSearch={nothing} />
      {/* 기본 문구인 영어는 한국어보다 길다. */}
      <LocaleProvider messages={en}>
        <div data-case="영어 프리셋">
          <ColumnPresetSelector
            columns={COLUMNS}
            activePreset={2}
            columnOrder={["name"]}
            hiddenColumns={[]}
            columnWidths={{}}
            isDirty={false}
            hasPreset={() => true}
            onApplyPreset={nothing}
            onSaveActivePreset={() => true}
            onResetActivePreset={nothing}
            onColumnOrderChange={nothing}
            onHiddenColumnsChange={nothing}
            onSetColumnWidth={nothing}
          />
        </div>
      </LocaleProvider>
      {/* 페이지 입력이 번호 옆으로 올라오는 폭(640px) 언저리. */}
      {[["ko", ko], ["en", en]].map(([name, messages]) => (
        <LocaleProvider key={name as string} messages={messages as typeof ko}>
          {[600, 640, 660, 700, 760, 820, 900, 1200].map((width) => (
            <div key={width} data-paging={`${name as string} ${width}`} style={{ width }}>
              <PaginationFooter currentPage={12} totalPages={4000} totalElements={123400} pageSize={30} onPageChange={nothing} onPageSizeChange={nothing} />
            </div>
          ))}
        </LocaleProvider>
      ))}
    </div>
  </LocaleProvider>,
);
