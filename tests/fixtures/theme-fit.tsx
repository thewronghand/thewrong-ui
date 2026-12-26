import { useState } from "react";
import { createRoot } from "react-dom/client";

import { Button } from "@/components/button";
import { DateInput } from "@/components/date-input";
import { Field } from "@/components/field";
import { Input } from "@/components/input";
import { LocaleProvider, en, ko } from "@/components/locale-provider";
import { Modal } from "@/components/modal";
import { SearchBox } from "@/components/search-box";
import { MultiSelect, Select } from "@/components/select";
import { AccordionTable, ColumnPresetSelector, PaginatedTable, Pagination } from "@/components/table";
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

const LONG = "아주 긴 제목이라 한 줄에 다 들어가지 않는 글입니다. ".repeat(6);

// 열리는 동안 줄여 그리는 자리.
function TableModals() {
  const [width, setWidth] = useState<number>();
  return (
    <>
      {[480, 660, 880].map((next) => <button key={next} type="button" onClick={() => setWidth(next)}>{`표 모달 ${next}`}</button>)}
      <Modal open={width !== undefined} onClose={() => setWidth(undefined)} title="표" widthPx={width}>
        <div data-modal-paging=""><PaginatedTable data={[]} columns={COLUMNS} fillEmptyRows={false} {...PAGING} currentPage={1234} totalPages={5000} /></div>
      </Modal>
    </>
  );
}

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
      <Select {...floating} options={OPTIONS} value="a" onValueChange={nothing} />
      <MultiSelect {...floating} options={OPTIONS} value={["a"]} onValueChange={nothing} />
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
          <div data-paging={`${name} accordion-off`} style={{ width: 640 }}>
            <AccordionTable data={[]} columns={COLUMNS} fillEmptyRows={false} {...PAGING} hasPreviousPage={false} hasNextPage={false} showTotalCount={false} enablePageJump={false} />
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
          <div data-paging={`${name} beside`} style={{ width: 640, display: "flex", justifyContent: "space-between" }}>
            <button type="button" data-beside="" style={{ width: 50, flexShrink: 0 }}>All</button>
            <div><Pagination currentPage={50} totalPages={400} onPageChange={nothing} /></div>
            <button type="button" data-beside="" style={{ width: 100, flexShrink: 0 }}>Export</button>
          </div>
          <div data-paging={`${name} absolute`} style={{ width: 640, height: 32, position: "relative" }}>
            <div style={{ position: "absolute", left: 0 }}><Pagination currentPage={50} totalPages={400} onPageChange={nothing} /></div>
          </div>
        </LocaleProvider>
      ))}
      {/* 줄어들 수 있는 이웃. */}
      <div data-neighbor="말줄임" style={{ width: 700, display: "flex", gap: 12 }}>
        <span style={{ minWidth: 0, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>{LONG}</span>
        <Pagination currentPage={50} totalPages={400} onPageChange={nothing} />
      </div>
      <div data-neighbor="줄바꿈" style={{ width: 700, display: "flex", gap: 12 }}>
        <span>{LONG}</span>
        <div><Pagination currentPage={50} totalPages={400} onPageChange={nothing} /></div>
      </div>
      <div data-neighbor="표의 칸" style={{ width: 700 }}>
        <table><tbody><tr><td><span>{LONG}</span></td><td><Pagination currentPage={50} totalPages={400} onPageChange={nothing} /></td></tr></tbody></table>
      </div>
      <div data-neighbor="남는 자리만 쓰는 글" style={{ width: 700, display: "flex", gap: 12 }}>
        <span style={{ flex: 1, minWidth: 0, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>{LONG}</span>
        <Pagination currentPage={50} totalPages={400} onPageChange={nothing} />
      </div>
      {[0, 401].flatMap((current) => [300, 360].map((width) => (
        <div key={`${current}/${width}`} data-stray={`${current}/${width}`} style={{ width }}><Pagination currentPage={current} totalPages={400} onPageChange={nothing} /></div>
      )))}
      {[0, 4001].map((current) => (
        <div key={current} data-stray={`${current} footer`} style={{ width: 640 }}><PaginationFooter {...PAGING} currentPage={current} /></div>
      ))}
      {[4, 11, 20].map((max) => (
        <div key={max} data-max={max} style={{ width: 1200, display: "flex", justifyContent: "flex-end" }}>
          <Pagination currentPage={50} totalPages={400} maxPageButtons={max} onPageChange={nothing} />
        </div>
      ))}
      <Pagination data-testid="spread" className="justify-between" style={{ width: 900 }} currentPage={50} totalPages={400} onPageChange={nothing} />
      <Pagination data-testid="own-width" style={{ width: 300 }} currentPage={50} totalPages={400} onPageChange={nothing} />
      <TableModals />
      {[[1234, 5000], [12345, 50000], [12, 40]].map(([page, total]) => (
        <div key={total} data-narrow={`${page}/${total}`} style={{ width: 288 }}>
          <Pagination currentPage={page} totalPages={total} onPageChange={nothing} />
        </div>
      ))}
    </div>
  </LocaleProvider>,
);
