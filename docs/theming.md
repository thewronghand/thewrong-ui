# 스타일과 테마

| 바꾸려는 것 | 방법 |
|---|---|
| 완성된 테마 쓰기 | `import "@thewrong/ui/themes/carrot.css"`와 `<html data-theme="carrot">` |
| 강조색 하나 | `npx @thewrong/ui theme --accent "#ffd54a" --out theme.css` |
| 화면의 한 부분만 다른 테마나 다크 | `ThemeScope` |
| 회색과 상태 색, 모서리, 글꼴, 움직임, 컴포넌트 모양, 새 variant, 아이콘 | `defineTheme`. 사용법은 `npx @thewrong/ui docs theme` |
| 토큰 몇 개 | 아래처럼 CSS 변수를 덮는다 |
| 앱이 만든 스크롤 영역이나 페이지의 스크롤바 | `className="ui-scrollbar"`. 페이지는 `<html>`에 붙인다 |
| 화면 하나의 폭과 여백 | `className` |

강조색은 `--color-primary`만 덮지 말고 첫 번째 방법을 쓴다. hover, 포커스, 옅은 배경과 버튼 글자색까지 함께 맞춘다.

## 토큰을 직접 덮을 때

```css
/* styles.css 뒤에 불러오는 파일 */
:root {
  --color-bg-page: #fafaf9;
}
.dark {
  --color-bg-surface: #0b1220;
}
```

내 Tailwind v4에서 토큰 유틸을 쓰려면 다음을 추가한다.

```css
@import "tailwindcss";
@import "@thewrong/ui/tokens.css"; /* bg-bg-surface, rounded-control-medium, z-floating 등을 만든다 */
@custom-variant dark (&:where(.dark, .dark *)); /* 내 dark:도 .dark 클래스를 따르게 할 때 */
```

다크 화면 안에 `ThemeScope mode="light"`를 쓰면 `dark` 선언을 다음으로 바꾼다. 밝은 부분에서 `dark:`가 꺼진다.

```css
@custom-variant dark (&:where(.dark, .dark *):where(:not(.dark .light, .dark .light *), .dark .light .dark, .dark .light .dark *));
```

컴파일한 내 CSS와 `styles.css`를 함께 쓸 수 있다.

- **전역 색 교체 = CSS Variable 토큰 오버라이드** (대부분 이걸로 충분, 코드 변경 0).
  - 층: 프리미티브 `--p-*`(원료, 직접 참조 금지) → 시맨틱(역할). 시맨틱 변수명 = 유틸 이름(`--color-bg-surface` → `bg-bg-surface`).
  - 시맨틱: `--color-primary*` · `--color-fg-*` · `--color-bg-*` · `--color-border-*` · `--color-icon-*` · `--color-{error,success,warning,info,neutral}-*` · `--radius-*` · `--spacing-control-*` · `--shadow-*-src` · `--z-*`. 그림자 유틸은 `--shadow-*-src`를 참조한다. 덮어쓸 때는 시맨틱만 덮는다.
  - 로드 순서: 별도 사용자 오버라이드 CSS는 `styles.css`와 `tokens.css`를 컴파일한 소비자 CSS 뒤에 둔다. 다크 값은 오버라이드의 `.dark` 블록에 따로 적는다.
  - 시맨틱 토큰은 조상의 `.dark`를 따른다. Modal·Drawer·Tooltip·Popover·Select·DatePicker 등 body로 portal되는 컴포넌트에도 적용하고 `:root` 오버라이드와 함께 쓰려면 `<html>`에 붙인다. `<body>`에 붙여도 포털은 덮지만 `:root` 값이 body의 다크 선언보다 우선하지는 않는다. `styles.css`의 `dark:` 유틸은 `.dark`를 따른다.
  - `styles.css`와 `tokens.css`에는 `quiet`, `high-contrast` 테마가 포함되어 있다. `data-theme`으로 선택하며 `.dark`와 조합할 수 있다. 페이지 전체의 테마는 `<html>`에 지정한다. 다른 테마나 모드를 화면의 한 부분에만 쓸 때는 `ThemeScope`로 감싼다. 테마 안에 다른 테마를 넣을 수 있고, 안에서 연 Modal·Menu·Select 목록에도 이어진다. 테마 안에 다른 테마를 넣거나 모드를 바꾸면 `:root`에 덮은 색은 그 안으로 이어지지 않는다.
  - 테마 활성 시 테마의 다크 선언은 특이도(0,2,0)가 `.dark`(0,1,0)보다 높다. 테마 위의 다크 값은 오버라이드 CSS에서 배치에 맞는 같은 테마 선택자로 재선언한다.
  - Chrome 111 미만, Safari 16.2 미만, Firefox 113 미만은 `color-mix`를 지원하지 않아 배포 CSS의 `high-contrast` 보조 버튼 상태·입력 지우기 링에 기본 테마 폴백 색이 적용된다(avocado와 같은 구조). `--color-icon-button-primary-active`에는 정적 폴백이 없으므로 지원 브라우저를 쓰거나 명시적 색을 덮어쓴다.
  - `tokens.css`는 소비자 variant를 강제하지 않으므로 `@custom-variant dark`를 포함하지 않는다. 소비자 Tailwind의 `dark:`는 기본적으로 `prefers-color-scheme`을 따르며, `.dark`로 바꾸려면 자기 CSS에 `@custom-variant dark (&:where(.dark, .dark *));`를 넣는다.
- **인스턴스별 스타일 = `className` prop** (이 컴포넌트 하나만 폭·여백·배경 다르게). 많은 컴포넌트가 className을 받아 tailwind-merge로 병합. 오버레이(Modal·Drawer·ActionToast·Popover)는 className이 백드롭이 아니라 **시트/카드**에 병합된다.
- floating·고정좌표 컴포넌트(Tooltip·DatePicker 등)의 떠 있는 상자에는 className을 줄 수 없다(위치 깨짐 방지). 색은 토큰 오버라이드로 바꾼다. `Tooltip`의 `className`은 감싼 요소에 붙는다.
