import { getExample } from "./basics";
import { components } from "./examples";
import { FRAMED, Frame } from "./Frame";

/**
 * 칸의 폭(px). 높이가 비슷한 것끼리 줄을 이루도록 낮은 것부터 적는다.
 * 여기에 없는 컴포넌트도 맨 뒤에 나오므로, 새로 만들었을 때 꼭 고칠 필요는 없다.
 */
const WIDTHS: Record<string, number> = {
  button: 240, "icon-button": 120, badge: 200, switch: 80, checkbox: 90, "toggle-button": 110, "button-group": 205, "segmented-control": 165, chip: 200,
  icon: 150, kbd: 80, "status-dot": 130, avatar: 140, rating: 130, input: 190, select: 160, autocomplete: 160, "number-input": 130, "tag-input": 230,
  "date-input": 160, "time-picker": 130, "date-picker": 140, "month-range-picker": 150, slider: 160, "range-slider": 160, progress: 150, "level-meter": 170,
  menu: 90, popover: 110, tooltip: 110, "info-tooltip": 90, modal: 90, drawer: 90, "bottom-sheet": 90, "responsive-overlay": 90, lightbox: 110, "command-palette": 130, toast: 90, "action-toast": 110,
  breadcrumbs: 190, "copyable-text": 130, "editable-text": 120, text: 170, "typewriter-text": 175, "typing-dots": 100, "loading-spinner": 120,
  divider: 130, "table-checkbox": 120, "unstyled-button": 130, "error-boundary": 200, "visually-hidden": 140,
  alert: 260, stat: 150, stepper: 250, field: 170, textarea: 190, "segmented-code-input": 250, tabs: 190, "speed-dial": 110, skeleton: 160,
  toolbar: 300, "page-title": 170, "context-menu": 150, "theme-scope": 150, "locale-provider": 210, grid: 150, stack: 110, collapsible: 170, "animated-height": 170,
  card: 210, "side-nav": 160, "tree-view": 190, timeline: 220, radio: 180, "checkbox-group": 150, accordion: 230, chart: 260, "chart-line": 300, "chart-pie": 395, list: 210, "description-list": 210,
  table: 210, chat: 240, "file-input": 250, "empty-state": 210, carousel: 220,
  "code-block": 380, "code-diff": 380, "search-box": 380, "transfer-list": 380, "split-pane": 380, "app-shell": 380, "table-page-layout": 380,
};
const ORDER = Object.keys(WIDTHS);
const position = (name: string) => (name in WIDTHS ? ORDER.indexOf(name) : ORDER.length);
/** 한 문서에 모양이 다른 컴포넌트가 여럿이면 칸도 나눈다. */
const SPLIT: Record<string, { id: string; title: string }[]> = {
  chart: [{ id: "basic", title: "BarChart" }, { id: "line", title: "LineChart" }, { id: "pie", title: "PieChart" }],
};
const cells = components
  .flatMap(({ name, title }) =>
    (SPLIT[name] ?? [{ id: "basic", title }]).map(({ id, title: label }) => ({ name, key: id === "basic" ? name : `${name}-${id}`, title: label, Example: getExample(name, id) })),
  )
  .sort((a, b) => position(a.key) - position(b.key));

/** 모든 컴포넌트의 대표 예제를 이름과 함께 늘어놓는다. */
export function Board() {
  return (
    <div className="board">
      {cells.map(({ name, key, title, Example }) => (
        <section key={key} data-cell={key} style={{ flexBasis: WIDTHS[key] ?? 260 }}>
          <a href={`#${name}`} className="w-fit text-xs text-fg-muted hover:text-primary-fg hover:underline">{title}</a>
          <div>{FRAMED.includes(name) ? <Frame height={190} scale={0.5}><Example /></Frame> : <Example />}</div>
        </section>
      ))}
    </div>
  );
}
