import { createRoot } from "react-dom/client";

import { Button } from "@/components/button";
import { DateInput } from "@/components/date-input";
import { Field } from "@/components/field";
import { Input } from "@/components/input";
import { LocaleProvider, en, ko } from "@/components/locale-provider";
import { SearchBox } from "@/components/search-box";
import { MultiSelect, Select } from "@/components/select";
import { AccordionTable, ColumnPresetSelector, Pagination } from "@/components/table";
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

const PAGING = { currentPage: 12, totalPages: 4000, totalElements: 123400, pageSize: 30, onPageChange: nothing, onPageSizeChange: nothing };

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
      {/* 테스트가 폭을 바꿔 가며 본다. 내용에 맞춰지는 부모에 바로 넣은 Pagination도 같은 폭을 쓴다. */}
      {([["ko", ko], ["en", en]] as const).map(([name, messages]) => (
        <LocaleProvider key={name} messages={messages}>
          <div data-paging={`${name} footer`} style={{ width: 640 }}>
            <PaginationFooter {...PAGING} />
          </div>
          <div data-paging={`${name} accordion`} style={{ width: 640 }}>
            <AccordionTable data={[]} columns={COLUMNS} fillEmptyRows={false} {...PAGING} />
          </div>
          <div data-paging={`${name} shrink`} style={{ width: 640, display: "flex", justifyContent: "flex-end" }}>
            <div style={{ minWidth: 0 }}><Pagination currentPage={12} totalPages={4000} onPageChange={nothing} /></div>
          </div>
          {/* 안의 내용만큼 끝없이 늘어나는 부모. */}
          <div data-paging={`${name} grow`} style={{ width: 640, display: "flex" }}>
            <div><Pagination currentPage={3990} totalPages={4000} onPageChange={nothing} /></div>
          </div>
          <div data-paging={`${name} inline`} style={{ width: 640 }}>
            <div style={{ display: "inline-block" }}><Pagination currentPage={3990} totalPages={4000} onPageChange={nothing} /></div>
          </div>
        </LocaleProvider>
      ))}
      {[[1234, 5000], [12345, 50000], [12, 40]].map(([page, total]) => (
        <div key={total} data-narrow={`${page}/${total}`} style={{ width: 288 }}>
          <Pagination currentPage={page} totalPages={total} onPageChange={nothing} />
        </div>
      ))}
    </div>
  </LocaleProvider>,
);
