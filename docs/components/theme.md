<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# 테마 만들기

강조색 하나나 컴포넌트별 모양으로 테마 CSS 만들기.

```tsx
import { buildThemeCss, describeContrastProblem, createPalette, PALETTE_STEPS } from "@thewrong/ui/theme";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

```js
// theme.mjs
import { defineTheme } from "@thewrong/ui/theme";

export default defineTheme({
  name: "honey",
  accent: "#ffd54a",
  radius: "large",
  tokens: { "--color-bg-page": ["#fffdf5", "#111827"] },
  components: {
    button: {
      base: { fontWeight: "700" },
      "variant:primary": { boxShadow: "0 3px 0 #b8860b", ":active": { transform: "translateY(2px)" } },
    },
  },
});
```

```bash
npx @thewrong/ui theme theme.mjs --out theme.css
npx @thewrong/ui theme --accent "#ffd54a" --out theme.css   # 강조색만 바꿀 때
```

만든 `theme.css`를 `styles.css` 다음에 불러온다. `name`을 적었으면 `<html data-theme="honey">`로 켜고, 생략했으면 앱 전체의 기본 테마가 된다.

- `accent` 하나로 버튼, 선택, 포커스, 옅은 배경과 그 위의 글자색을 라이트와 다크 모두 정한다. 밝은 강조색 위의 글자는 어두운 색이 된다.
- 정보 색(`info`)은 강조색과 헷갈리지 않도록 파랑으로 바뀐다. 다른 색을 쓰려면 `info`에 적는다.
- 값 하나는 두 모드에 함께 쓴다. 다르게 하려면 `[라이트, 다크]`로 적는다.
- `components`의 이름과 조건은 각 컴포넌트 문서의 "테마로 바꿀 수 있는 자리"에 있다. 조건 두 개를 함께 걸 때는 `"variant:primary size:large"`처럼 띄어 쓴다.
- 상태는 `:hover`, `:active`, `:focus-visible`, `:focus-within`, `:checked`, `:disabled`를 쓴다. 비활성인 컨트롤에는 `:hover`와 `:active`를 적용하지 않는다.
- 이름이나 값이 틀리면 바로 오류가 난다. 직접 정한 색이 읽기 어려우면 CLI가 어느 짝인지 알려 준다.
- `components`에 적은 모양은 `className`의 Tailwind 유틸보다 우선한다. 화면 하나만 다르게 할 속성은 테마에 넣지 않는다.
- 여러 테마 CSS를 함께 불러오고 `data-theme`으로 바꿀 수 있다. 한 테마 안에 다른 테마를 겹치지는 않는다.
- 만든 CSS만 앱에 들어간다. `@thewrong/ui/theme`은 화면에서 테마를 바로 만들어 보일 때만 앱에서 불러온다.

## 함수와 값

### buildThemeCss

테마를 CSS로 만든다. `styles.css`나 `tokens.css` 다음에 불러온다.

```ts
buildThemeCss(theme: Theme): ThemeCss
```

### describeContrastProblem

대비 문제를 사람이 읽을 한 줄로 바꾼다.

```ts
describeContrastProblem({ mode, foreground, background, ratio, minimum }: ContrastProblem): string
```

### createPalette

강조색 하나를 가장 옅은 50부터 가장 짙은 950까지 11단계로 펼친다.
받은 색은 밝기가 가장 가까운 단계에 그대로 들어간다.

```ts
createPalette(accent: string): Palette
```

### PALETTE_STEPS

```ts
PALETTE_STEPS: readonly [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]
```

### defineTheme

테마를 정의한다. 이름이나 값이 틀리면 바로 오류를 낸다.
CSS로 만드는 것은 `buildThemeCss`나 `npx

```ts
defineTheme(input: ThemeInput): Theme
```

```ts
export default defineTheme({
name: "butter",
accent: "#ffd54a",
radius: "large",
components: { button: { base: { fontWeight: "700" } } },
});
```

## 타입

### ThemeCss

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `css` (필수) | `string` |  |  |
| `problems` (필수) | `ContrastProblem[]` |  | 테마가 바꾼 색 가운데 읽기 어려운 짝. 비어 있으면 모두 기준을 지킨다. |

### Palette

```ts
type Palette = { 100: string; 300: string; 50: string; 200: string; 400: string; 500: string; 600: string; 700: string; 800: string; 900: string; 950: string; }
```

### PaletteStep

```ts
type PaletteStep = 100 | 300 | 50 | 200 | 400 | 500 | 600 | 700 | 800 | 900 | 950
```

### ContrastProblem

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `mode` (필수) | `"light" \| "dark"` |  |  |
| `foreground` (필수) | `string` |  |  |
| `background` (필수) | `string` |  |  |
| `minimum` (필수) | `number` |  |  |
| `ratio` | `number` |  | 실제 대비. 색을 읽을 수 없어 확인하지 못했으면 undefined. |

### ComponentStyles

```ts
type ComponentStyles = { button?: SlotStyles<"button"> | undefined; input?: SlotStyles<"input"> | undefined; kbd?: SlotStyles<"kbd"> | undefined; menu?: SlotStyles<"menu"> | undefined; progress?: SlotStyles<"progress"> | undefined; select?: SlotStyles<"select"> | undefined; table?: SlotStyles<"table"> | undefined; textarea?: SlotStyles<"textarea"> | undefined; switch?: SlotStyles<"switch"> | undefined; text?: SlotStyles<"text"> | undefined; popover?: SlotStyles<"popover"> | undefined; list?: SlotStyles<"list"> | undefined; avatar?: SlotStyles<"avatar"> | undefined; checkbox?: SlotStyles<"checkbox"> | undefined; radio?: SlotStyles<"radio"> | undefined; badge?: SlotStyles<"badge"> | undefined; drawer?: SlotStyles<"drawer"> | undefined; alert?: SlotStyles<"alert"> | undefined; grid?: SlotStyles<"grid"> | undefined; heading?: SlotStyles<"heading"> | undefined; slider?: SlotStyles<"slider"> | undefined; toolbar?: SlotStyles<"toolbar"> | undefined; tooltip?: SlotStyles<"tooltip"> | undefined; accordion?: SlotStyles<"accordion"> | undefined; "accordion-item"?: SlotStyles<"accordion-item"> | undefined; "accordion-trigger"?: SlotStyles<"accordion-trigger"> | undefined; "accordion-content"?: SlotStyles<"accordion-content"> | undefined; "action-toast"?: SlotStyles<"action-toast"> | undefined; "action-toast-backdrop"?: SlotStyles<"action-toast-backdrop"> | undefined; "action-toast-close"?: SlotStyles<"action-toast-close"> | undefined; "alert-icon"?: SlotStyles<"alert-icon"> | undefined; "alert-title"?: SlotStyles<"alert-title"> | undefined; "alert-body"?: SlotStyles<"alert-body"> | undefined; "alert-actions"?: SlotStyles<"alert-actions"> | undefined; "alert-close"?: SlotStyles<"alert-close"> | undefined; "app-shell"?: SlotStyles<"app-shell"> | undefined; "app-shell-header"?: SlotStyles<"app-shell-header"> | undefined; "app-shell-sidebar"?: SlotStyles<"app-shell-sidebar"> | undefined; "app-shell-main"?: SlotStyles<"app-shell-main"> | undefined; "app-shell-footer"?: SlotStyles<"app-shell-footer"> | undefined; "app-shell-navigation"?: SlotStyles<"app-shell-navigation"> | undefined; "app-shell-backdrop"?: SlotStyles<"app-shell-backdrop"> | undefined; autocomplete?: SlotStyles<"autocomplete"> | undefined; "suggestion-panel"?: SlotStyles<"suggestion-panel"> | undefined; "suggestion-option"?: SlotStyles<"suggestion-option"> | undefined; "avatar-group"?: SlotStyles<"avatar-group"> | undefined; "avatar-count"?: SlotStyles<"avatar-count"> | undefined; breadcrumbs?: SlotStyles<"breadcrumbs"> | undefined; "breadcrumbs-item"?: SlotStyles<"breadcrumbs-item"> | undefined; "button-group"?: SlotStyles<"button-group"> | undefined; card?: SlotStyles<"card"> | undefined; "card-media"?: SlotStyles<"card-media"> | undefined; "card-header"?: SlotStyles<"card-header"> | undefined; "card-title"?: SlotStyles<"card-title"> | undefined; "card-description"?: SlotStyles<"card-description"> | undefined; "card-body"?: SlotStyles<"card-body"> | undefined; "card-footer"?: SlotStyles<"card-footer"> | undefined; carousel?: SlotStyles<"carousel"> | undefined; "carousel-slide"?: SlotStyles<"carousel-slide"> | undefined; "carousel-indicator"?: SlotStyles<"carousel-indicator"> | undefined; "chat-composer"?: SlotStyles<"chat-composer"> | undefined; "chat-message"?: SlotStyles<"chat-message"> | undefined; "chat-bubble"?: SlotStyles<"chat-bubble"> | undefined; "chat-message-list"?: SlotStyles<"chat-message-list"> | undefined; "chat-typing"?: SlotStyles<"chat-typing"> | undefined; "chat-scroll-button"?: SlotStyles<"chat-scroll-button"> | undefined; "checkbox-label"?: SlotStyles<"checkbox-label"> | undefined; "checkbox-group"?: SlotStyles<"checkbox-group"> | undefined; "checkbox-group-label"?: SlotStyles<"checkbox-group-label"> | undefined; "checkbox-group-box"?: SlotStyles<"checkbox-group-box"> | undefined; chip?: SlotStyles<"chip"> | undefined; "chip-remove"?: SlotStyles<"chip-remove"> | undefined; "code-block"?: SlotStyles<"code-block"> | undefined; "code-block-title"?: SlotStyles<"code-block-title"> | undefined; "code-block-line"?: SlotStyles<"code-block-line"> | undefined; "code-diff"?: SlotStyles<"code-diff"> | undefined; "code-diff-header"?: SlotStyles<"code-diff-header"> | undefined; "command-palette"?: SlotStyles<"command-palette"> | undefined; "command-palette-backdrop"?: SlotStyles<"command-palette-backdrop"> | undefined; "command-palette-input"?: SlotStyles<"command-palette-input"> | undefined; "command-palette-label"?: SlotStyles<"command-palette-label"> | undefined; "command-palette-item"?: SlotStyles<"command-palette-item"> | undefined; "copyable-text"?: SlotStyles<"copyable-text"> | undefined; "date-input"?: SlotStyles<"date-input"> | undefined; "picker-panel"?: SlotStyles<"picker-panel"> | undefined; "picker-backdrop"?: SlotStyles<"picker-backdrop"> | undefined; "picker-navigation"?: SlotStyles<"picker-navigation"> | undefined; "picker-day"?: SlotStyles<"picker-day"> | undefined; "picker-day-marker"?: SlotStyles<"picker-day-marker"> | undefined; "picker-month"?: SlotStyles<"picker-month"> | undefined; "picker-cancel"?: SlotStyles<"picker-cancel"> | undefined; "picker-apply"?: SlotStyles<"picker-apply"> | undefined; "description-list"?: SlotStyles<"description-list"> | undefined; "description-list-term"?: SlotStyles<"description-list-term"> | undefined; "description-list-value"?: SlotStyles<"description-list-value"> | undefined; divider?: SlotStyles<"divider"> | undefined; "drawer-backdrop"?: SlotStyles<"drawer-backdrop"> | undefined; "drawer-handle"?: SlotStyles<"drawer-handle"> | undefined; "drawer-header"?: SlotStyles<"drawer-header"> | undefined; "drawer-title"?: SlotStyles<"drawer-title"> | undefined; "drawer-close"?: SlotStyles<"drawer-close"> | undefined; "drawer-body"?: SlotStyles<"drawer-body"> | undefined; "editable-text"?: SlotStyles<"editable-text"> | undefined; "empty-state"?: SlotStyles<"empty-state"> | undefined; "empty-state-icon"?: SlotStyles<"empty-state-icon"> | undefined; "empty-state-title"?: SlotStyles<"empty-state-title"> | undefined; "empty-state-description"?: SlotStyles<"empty-state-description"> | undefined; "error-boundary"?: SlotStyles<"error-boundary"> | undefined; "error-boundary-button"?: SlotStyles<"error-boundary-button"> | undefined; field?: SlotStyles<"field"> | undefined; "field-label"?: SlotStyles<"field-label"> | undefined; "field-message"?: SlotStyles<"field-message"> | undefined; "file-input"?: SlotStyles<"file-input"> | undefined; "file-input-item"?: SlotStyles<"file-input-item"> | undefined; "icon-button"?: SlotStyles<"icon-button"> | undefined; "info-tooltip"?: SlotStyles<"info-tooltip"> | undefined; "info-tooltip-content"?: SlotStyles<"info-tooltip-content"> | undefined; "input-label"?: SlotStyles<"input-label"> | undefined; "input-help"?: SlotStyles<"input-help"> | undefined; "kbd-key"?: SlotStyles<"kbd-key"> | undefined; "level-meter"?: SlotStyles<"level-meter"> | undefined; "level-meter-segment"?: SlotStyles<"level-meter-segment"> | undefined; lightbox?: SlotStyles<"lightbox"> | undefined; "lightbox-backdrop"?: SlotStyles<"lightbox-backdrop"> | undefined; "lightbox-control"?: SlotStyles<"lightbox-control"> | undefined; "lightbox-caption"?: SlotStyles<"lightbox-caption"> | undefined; "list-item"?: SlotStyles<"list-item"> | undefined; "loading-spinner"?: SlotStyles<"loading-spinner"> | undefined; spinner?: SlotStyles<"spinner"> | undefined; "menu-item"?: SlotStyles<"menu-item"> | undefined; "menu-label"?: SlotStyles<"menu-label"> | undefined; "menu-separator"?: SlotStyles<"menu-separator"> | undefined; modal?: SlotStyles<"modal"> | undefined; "modal-backdrop"?: SlotStyles<"modal-backdrop"> | undefined; "modal-handle"?: SlotStyles<"modal-handle"> | undefined; "modal-header"?: SlotStyles<"modal-header"> | undefined; "modal-title"?: SlotStyles<"modal-title"> | undefined; "modal-close"?: SlotStyles<"modal-close"> | undefined; "modal-body"?: SlotStyles<"modal-body"> | undefined; "modal-footer"?: SlotStyles<"modal-footer"> | undefined; "modal-sub-view"?: SlotStyles<"modal-sub-view"> | undefined; "modal-sub-view-header"?: SlotStyles<"modal-sub-view-header"> | undefined; "modal-sub-view-backdrop"?: SlotStyles<"modal-sub-view-backdrop"> | undefined; "number-input"?: SlotStyles<"number-input"> | undefined; "number-input-button"?: SlotStyles<"number-input-button"> | undefined; "page-title"?: SlotStyles<"page-title"> | undefined; "page-title-subtitle"?: SlotStyles<"page-title-subtitle"> | undefined; "progress-bar"?: SlotStyles<"progress-bar"> | undefined; "radio-group"?: SlotStyles<"radio-group"> | undefined; "radio-indicator"?: SlotStyles<"radio-indicator"> | undefined; "radio-dot"?: SlotStyles<"radio-dot"> | undefined; "range-slider"?: SlotStyles<"range-slider"> | undefined; rating?: SlotStyles<"rating"> | undefined; "search-box"?: SlotStyles<"search-box"> | undefined; "search-box-chip"?: SlotStyles<"search-box-chip"> | undefined; "search-box-field"?: SlotStyles<"search-box-field"> | undefined; "search-box-panel"?: SlotStyles<"search-box-panel"> | undefined; "search-box-option"?: SlotStyles<"search-box-option"> | undefined; "segmented-code-input"?: SlotStyles<"segmented-code-input"> | undefined; "segmented-code-input-cell"?: SlotStyles<"segmented-code-input-cell"> | undefined; "segmented-control"?: SlotStyles<"segmented-control"> | undefined; "segmented-control-indicator"?: SlotStyles<"segmented-control-indicator"> | undefined; "segmented-control-option"?: SlotStyles<"segmented-control-option"> | undefined; "select-label"?: SlotStyles<"select-label"> | undefined; "select-help"?: SlotStyles<"select-help"> | undefined; "select-panel"?: SlotStyles<"select-panel"> | undefined; "select-option"?: SlotStyles<"select-option"> | undefined; "side-nav"?: SlotStyles<"side-nav"> | undefined; "side-nav-label"?: SlotStyles<"side-nav-label"> | undefined; "side-nav-item"?: SlotStyles<"side-nav-item"> | undefined; skeleton?: SlotStyles<"skeleton"> | undefined; "slider-tooltip"?: SlotStyles<"slider-tooltip"> | undefined; "speed-dial"?: SlotStyles<"speed-dial"> | undefined; "speed-dial-trigger"?: SlotStyles<"speed-dial-trigger"> | undefined; "speed-dial-action"?: SlotStyles<"speed-dial-action"> | undefined; stack?: SlotStyles<"stack"> | undefined; stat?: SlotStyles<"stat"> | undefined; "stat-label"?: SlotStyles<"stat-label"> | undefined; "stat-value"?: SlotStyles<"stat-value"> | undefined; "stat-change"?: SlotStyles<"stat-change"> | undefined; "status-dot"?: SlotStyles<"status-dot"> | undefined; "status-dot-mark"?: SlotStyles<"status-dot-mark"> | undefined; stepper?: SlotStyles<"stepper"> | undefined; "stepper-step"?: SlotStyles<"stepper-step"> | undefined; "stepper-marker"?: SlotStyles<"stepper-marker"> | undefined; "switch-thumb"?: SlotStyles<"switch-thumb"> | undefined; "table-header"?: SlotStyles<"table-header"> | undefined; "table-header-cell"?: SlotStyles<"table-header-cell"> | undefined; "table-row"?: SlotStyles<"table-row"> | undefined; "table-cell"?: SlotStyles<"table-cell"> | undefined; "table-footer"?: SlotStyles<"table-footer"> | undefined; "table-column-settings"?: SlotStyles<"table-column-settings"> | undefined; pagination?: SlotStyles<"pagination"> | undefined; "pagination-button"?: SlotStyles<"pagination-button"> | undefined; "table-checkbox"?: SlotStyles<"table-checkbox"> | undefined; "table-page-layout"?: SlotStyles<"table-page-layout"> | undefined; "table-page-layout-header"?: SlotStyles<"table-page-layout-header"> | undefined; "table-page-layout-card"?: SlotStyles<"table-page-layout-card"> | undefined; tabs?: SlotStyles<"tabs"> | undefined; "tabs-list"?: SlotStyles<"tabs-list"> | undefined; "tabs-tab"?: SlotStyles<"tabs-tab"> | undefined; "tabs-panel"?: SlotStyles<"tabs-panel"> | undefined; "tag-input"?: SlotStyles<"tag-input"> | undefined; "textarea-label"?: SlotStyles<"textarea-label"> | undefined; "textarea-help"?: SlotStyles<"textarea-help"> | undefined; "time-input"?: SlotStyles<"time-input"> | undefined; timeline?: SlotStyles<"timeline"> | undefined; "timeline-item"?: SlotStyles<"timeline-item"> | undefined; "timeline-marker"?: SlotStyles<"timeline-marker"> | undefined; "toast-close"?: SlotStyles<"toast-close"> | undefined; "toggle-button"?: SlotStyles<"toggle-button"> | undefined; "toolbar-title"?: SlotStyles<"toolbar-title"> | undefined; "toolbar-summary"?: SlotStyles<"toolbar-summary"> | undefined; "toolbar-summary-item"?: SlotStyles<"toolbar-summary-item"> | undefined; "toolbar-menu-item"?: SlotStyles<"toolbar-menu-item"> | undefined; "transfer-list"?: SlotStyles<"transfer-list"> | undefined; "transfer-list-pane"?: SlotStyles<"transfer-list-pane"> | undefined; "tree-view"?: SlotStyles<"tree-view"> | undefined; "tree-view-item"?: SlotStyles<"tree-view-item"> | undefined; "typing-dots"?: SlotStyles<"typing-dots"> | undefined; }
```

### SlotStyles

자리 하나의 모양. `base`는 항상, `"variant:primary"`나 `"variant:primary size:large"`는 맞을 때만 적용한다.

```ts
type SlotStyles = { base?: StyleRule; } & { [S in SlotSelector<N>]?: StyleRule | undefined; } & { [S in `${ValueSelector<N>} ${ValueSelector<N>}` | `${ValueSelector<N>} ${States<N>}` | `${States<N>} ${ValueSelector<N>}` | `${States<N>} ${States<N>}`]?: StyleRule | undefined; }
```

### StyleRule

CSS 선언. `":hover"`처럼 상태를 넣으면 그 상태에만 적용한다.

```ts
type StyleRule = StyleDeclarations & { ":hover"?: StyleDeclarations | undefined; ":active"?: StyleDeclarations | undefined; ":focus-visible"?: StyleDeclarations | undefined; ":focus-within"?: StyleDeclarations | undefined; ":checked"?: StyleDeclarations | undefined; ":disabled"?: StyleDeclarations | undefined; }
```

### Theme

```ts
type Theme = Readonly<ThemeInput> & { readonly [validated]: true; }
```

### ThemeInput

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `name` | `string` |  | `data-theme`에 쓸 이름. 생략하면 앱 전체의 기본 테마가 된다. |
| `accent` | `string` |  | 강조색 하나. `#ffd54a`처럼 적는다. 버튼, 선택, 포커스, 옅은 배경과 그 위 글자색을 라이트·다크 모두 정한다. |
| `info` | `string` |  | 정보 상태의 색. 생략하면 강조색을 정한 테마에서는 파랑이다. |
| `radius` | `"none" \| "small" \| "medium" \| "large" \| "full"` |  | 모서리를 둥글게 하는 정도. |
| `font` | `string \| { body?: string; display?: string; control?: string; }` |  | 글꼴. 문자열 하나면 본문, 제목, 컨트롤에 함께 쓴다. |
| `tokens` | `{ "--color-bg-disabled"?: ThemeValue \| undefined; "--color-bg-faint"?: ThemeValue \| undefined; "--color-bg-handle"?: ThemeValue \| undefined; "--color-bg-muted"?: ThemeValue \| undefined; "--color-bg-page"?: ThemeValue \| undefined; "--color-bg-radio-disabled-indicator"?: ThemeValue \| undefined; "--color-bg-subtle"?: ThemeValue \| undefined; "--color-bg-surface"?: ThemeValue \| undefined; "--color-bg-table-header"?: ThemeValue \| undefined; "--color-bg-table-row-even"?: ThemeValue \| undefined; "--color-bg-table-row-hover"?: ThemeValue \| undefined; "--color-bg-table-row-odd"?: ThemeValue \| undefined; "--color-bg-table-row-plain"?: ThemeValue \| undefined; "--color-bg-table-row-selected"?: ThemeValue \| undefined; "--color-bg-table-row-selected-hover"?: ThemeValue \| undefined; "--color-bg-toast"?: ThemeValue \| undefined; "--color-bg-tooltip"?: ThemeValue \| undefined; "--color-border-danger"?: ThemeValue \| undefined; "--color-border-default"?: ThemeValue \| undefined; "--color-border-disabled"?: ThemeValue \| undefined; "--color-border-faint"?: ThemeValue \| undefined; "--color-border-primary"?: ThemeValue \| undefined; "--color-border-subtle"?: ThemeValue \| undefined; "--color-border-table-cell"?: ThemeValue \| undefined; "--color-border-table-header"?: ThemeValue \| undefined; "--color-border-table-row-dashed"?: ThemeValue \| undefined; "--color-error"?: ThemeValue \| undefined; "--color-error-active"?: ThemeValue \| undefined; "--color-error-border"?: ThemeValue \| undefined; "--color-error-fg"?: ThemeValue \| undefined; "--color-error-hover"?: ThemeValue \| undefined; "--color-error-muted"?: ThemeValue \| undefined; "--color-error-subtle"?: ThemeValue \| undefined; "--color-error-surface"?: ThemeValue \| undefined; "--color-fg-accent"?: ThemeValue \| undefined; "--color-fg-danger"?: ThemeValue \| undefined; "--color-fg-danger-placeholder"?: ThemeValue \| undefined; "--color-fg-default"?: ThemeValue \| undefined; "--color-fg-disabled"?: ThemeValue \| undefined; "--color-fg-inverse"?: ThemeValue \| undefined; "--color-fg-muted"?: ThemeValue \| undefined; "--color-fg-on-primary"?: ThemeValue \| undefined; "--color-fg-subtle"?: ThemeValue \| undefined; "--color-focus-danger"?: ThemeValue \| undefined; "--color-focus-primary"?: ThemeValue \| undefined; "--color-focus-primary-soft"?: ThemeValue \| undefined; "--color-icon-disabled"?: ThemeValue \| undefined; "--color-icon-primary"?: ThemeValue \| undefined; "--color-icon-secondary"?: ThemeValue \| undefined; "--color-icon-tertiary"?: ThemeValue \| undefined; "--color-info"?: ThemeValue \| undefined; "--color-info-border"?: ThemeValue \| undefined; "--color-info-fg"?: ThemeValue \| undefined; "--color-info-subtle"?: ThemeValue \| undefined; "--color-neutral-border"?: ThemeValue \| undefined; "--color-neutral-fg"?: ThemeValue \| undefined; "--color-neutral-fill"?: ThemeValue \| undefined; "--color-neutral-subtle"?: ThemeValue \| undefined; "--color-primary"?: ThemeValue \| undefined; "--color-primary-active"?: ThemeValue \| undefined; "--color-primary-border"?: ThemeValue \| undefined; "--color-primary-fg"?: ThemeValue \| undefined; "--color-primary-hover"?: ThemeValue \| undefined; "--color-primary-indicator"?: ThemeValue \| undefined; "--color-primary-subtle"?: ThemeValue \| undefined; "--color-success"?: ThemeValue \| undefined; "--color-success-border"?: ThemeValue \| undefined; "--color-success-fg"?: ThemeValue \| undefined; "--color-success-subtle"?: ThemeValue \| undefined; "--color-toast-tone-info"?: ThemeValue \| undefined; "--color-warning"?: ThemeValue \| undefined; "--color-warning-border"?: ThemeValue \| undefined; "--color-warning-fg"?: ThemeValue \| undefined; "--color-warning-subtle"?: ThemeValue \| undefined; "--color-button-secondary-active"?: ThemeValue \| undefined; "--color-button-secondary-hover"?: ThemeValue \| undefined; "--color-icon-button-primary-active"?: ThemeValue \| undefined; "--color-input-clear-ring"?: ThemeValue \| undefined; "--color-bg-overlay"?: ThemeValue \| undefined; "--color-icon-inverse"?: ThemeValue \| undefined; "--color-fg-toast"?: ThemeValue \| undefined; "--color-fg-toast-muted"?: ThemeValue \| undefined; "--color-fg-toast-hover"?: ThemeValue \| undefined; "--color-bg-toast-backdrop"?: ThemeValue \| undefined; "--color-border-toast"?: ThemeValue \| undefined; "--color-toast-tone-warning"?: ThemeValue \| undefined; "--color-toast-tone-danger"?: ThemeValue \| undefined; "--color-toast-tone-success"?: ThemeValue \| undefined; "--color-bg-toast-tertiary"?: ThemeValue \| undefined; "--color-bg-toast-tertiary-hover"?: ThemeValue \| undefined; "--color-bg-toast-tertiary-active"?: ThemeValue \| undefined; "--color-fg-tooltip"?: ThemeValue \| undefined; "--color-bg-tooltip-badge"?: ThemeValue \| undefined; "--radius-control-mini"?: ThemeValue \| undefined; "--radius-control-small"?: ThemeValue \| undefined; "--radius-control-medium"?: ThemeValue \| undefined; "--radius-control-large"?: ThemeValue \| undefined; "--radius-surface"?: ThemeValue \| undefined; "--radius-badge"?: ThemeValue \| undefined; "--radius-chip"?: ThemeValue \| undefined; "--radius-circle"?: ThemeValue \| undefined; "--radius-checkbox"?: ThemeValue \| undefined; "--radius-toast"?: ThemeValue \| undefined; "--radius-sheet"?: ThemeValue \| undefined; "--radius-tooltip"?: ThemeValue \| undefined; "--radius-level-meter"?: ThemeValue \| undefined; "--text-xs"?: ThemeValue \| undefined; "--text-xs--line-height"?: ThemeValue \| undefined; "--text-sm"?: ThemeValue \| undefined; "--text-sm--line-height"?: ThemeValue \| undefined; "--text-base"?: ThemeValue \| undefined; "--text-base--line-height"?: ThemeValue \| undefined; "--text-lg"?: ThemeValue \| undefined; "--text-lg--line-height"?: ThemeValue \| undefined; "--text-xl"?: ThemeValue \| undefined; "--text-xl--line-height"?: ThemeValue \| undefined; "--text-2xl"?: ThemeValue \| undefined; "--text-2xl--line-height"?: ThemeValue \| undefined; "--text-3xl"?: ThemeValue \| undefined; "--text-3xl--line-height"?: ThemeValue \| undefined; "--text-4xl"?: ThemeValue \| undefined; "--text-4xl--line-height"?: ThemeValue \| undefined; "--text-5xl"?: ThemeValue \| undefined; "--text-5xl--line-height"?: ThemeValue \| undefined; "--font-body"?: ThemeValue \| undefined; "--font-display"?: ThemeValue \| undefined; "--font-control"?: ThemeValue \| undefined; "--font-weight-body-default"?: ThemeValue \| undefined; "--font-weight-button"?: ThemeValue \| undefined; "--font-weight-control-field"?: ThemeValue \| undefined; "--font-weight-table-emphasis"?: ThemeValue \| undefined; "--table-cell-pad-y"?: ThemeValue \| undefined; "--table-header-pad-y"?: ThemeValue \| undefined; "--table-cell-font"?: ThemeValue \| undefined; "--table-header-font"?: ThemeValue \| undefined; "--table-cell-font-weight"?: ThemeValue \| undefined; "--default-transition-duration"?: ThemeValue \| undefined; "--duration-fast"?: ThemeValue \| undefined; "--duration-slow"?: ThemeValue \| undefined; "--border-width-control"?: ThemeValue \| undefined; "--border-width-button"?: ThemeValue \| undefined; "--ring-width-control"?: ThemeValue \| undefined; "--ring-width-button"?: ThemeValue \| undefined; "--ring-width-input-clear"?: ThemeValue \| undefined; "--transition-duration-control"?: ThemeValue \| undefined; "--transition-duration-button"?: ThemeValue \| undefined; "--transition-delay-focus-return"?: ThemeValue \| undefined; "--ease-control"?: ThemeValue \| undefined; "--ease-button"?: ThemeValue \| undefined; "--spacing-button-mini"?: ThemeValue \| undefined; "--spacing-button-small"?: ThemeValue \| undefined; "--spacing-button-medium"?: ThemeValue \| undefined; "--spacing-button-large"?: ThemeValue \| undefined; "--spacing-button-icon-mini"?: ThemeValue \| undefined; "--spacing-button-icon-small"?: ThemeValue \| undefined; "--spacing-button-icon-medium"?: ThemeValue \| undefined; "--spacing-button-icon-large"?: ThemeValue \| undefined; "--spacing-button-spinner-mini"?: ThemeValue \| undefined; "--spacing-button-spinner-small"?: ThemeValue \| undefined; "--spacing-button-spinner-medium"?: ThemeValue \| undefined; "--spacing-button-spinner-large"?: ThemeValue \| undefined; "--opacity-button-spinner-track"?: ThemeValue \| undefined; "--opacity-button-spinner-head"?: ThemeValue \| undefined; "--opacity-button-loading-label"?: ThemeValue \| undefined; "--opacity-button-disabled"?: ThemeValue \| undefined; "--opacity-icon-button-disabled"?: ThemeValue \| undefined; "--spacing-control-mini"?: ThemeValue \| undefined; "--spacing-control-small"?: ThemeValue \| undefined; "--spacing-control-medium"?: ThemeValue \| undefined; "--spacing-control-large"?: ThemeValue \| undefined; "--spacing-control-pad-mini"?: ThemeValue \| undefined; "--spacing-control-pad-small"?: ThemeValue \| undefined; "--spacing-control-pad-medium"?: ThemeValue \| undefined; "--spacing-control-pad-large"?: ThemeValue \| undefined; "--spacing-slot-icon-mini"?: ThemeValue \| undefined; "--spacing-slot-icon-small"?: ThemeValue \| undefined; "--spacing-slot-icon-medium"?: ThemeValue \| undefined; "--spacing-slot-icon-large"?: ThemeValue \| undefined; "--spacing-slot-mini"?: ThemeValue \| undefined; "--spacing-slot-small"?: ThemeValue \| undefined; "--spacing-slot-medium"?: ThemeValue \| undefined; "--spacing-slot-large"?: ThemeValue \| undefined; "--text-control-mini"?: ThemeValue \| undefined; "--text-control-mini--line-height"?: ThemeValue \| undefined; "--text-control-small"?: ThemeValue \| undefined; "--text-control-small--line-height"?: ThemeValue \| undefined; "--text-control-medium"?: ThemeValue \| undefined; "--text-control-medium--line-height"?: ThemeValue \| undefined; "--text-control-large"?: ThemeValue \| undefined; "--text-control-large--line-height"?: ThemeValue \| undefined; "--text-slot-badge-mini"?: ThemeValue \| undefined; "--text-slot-badge-mini--line-height"?: ThemeValue \| undefined; "--text-slot-badge-small"?: ThemeValue \| undefined; "--text-slot-badge-small--line-height"?: ThemeValue \| undefined; "--text-slot-badge-medium"?: ThemeValue \| undefined; "--text-slot-badge-medium--line-height"?: ThemeValue \| undefined; "--text-slot-badge-large"?: ThemeValue \| undefined; "--text-slot-badge-large--line-height"?: ThemeValue \| undefined; "--shadow-control-src"?: ThemeValue \| undefined; "--shadow-surface-src"?: ThemeValue \| undefined; "--shadow-overlay-src"?: ThemeValue \| undefined; "--shadow-tooltip-src"?: ThemeValue \| undefined; }` |  | 토큰을 직접 바꾼다. accent, radius, font가 정한 값보다 우선한다. |
| `components` | `ComponentStyles` |  | 컴포넌트의 모양을 바꾼다. |

### ThemeValue

값 하나는 두 모드에 함께 쓰고, 두 개면 `[라이트, 다크]`다.

```ts
type ThemeValue = string | readonly [light: string, dark: string]
```

### SlotSelector

`"variant:primary"`, `"selected"`처럼 자리 하나를 고르는 말.

```ts
type SlotSelector = ValueSelector<N> | States<N>
```
