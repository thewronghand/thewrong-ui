<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# ThemeScope

화면의 한 부분에만 다른 테마나 다크 모드 쓰기.

```tsx
import { ThemeScope } from "@thewrong/ui/theme-scope";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 페이지 전체의 테마에는 쓰지 않는다. `<html>`에 `data-theme`과 `dark`를 붙인다.
- 테마 CSS는 따로 불러와 둔다. 테마 여러 개를 함께 불러와도 된다.
- 어두운 화면 안에 밝은 부분을 둘 때는 `mode="light"`를 쓴다.
- 배경색과 글자색을 함께 바꾼다. 배경을 비우려면 `className="bg-transparent"`를 준다.
- 테마를 바꿀 때마다 따로 정하지 않은 값은 바깥 테마가 아니라 기본값으로 돌아간다. 바깥 테마에서 일부만 바꾸려면 `defineTheme`의 `extends`로 새 테마를 만든다.

## ThemeScope

화면의 한 부분에만 다른 테마나 모드를 쓴다. 테마 안에 다른 테마를 넣을 수 있다.

- 안에서 연 `Modal`, `Menu`, `Select` 목록처럼 `document.body`에 그리는 것도 같은 테마를 쓴다.
- 페이지 전체의 테마는 `<html data-theme="…" class="dark">`로 정한다.

```tsx
<ThemeScope theme="carrot" mode="dark" className="rounded-surface p-6">
  <Button>시작하기</Button>
</ThemeScope>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `theme` | `string` |  | 켤 테마의 이름. `defineTheme`의 `name`, `"quiet"`, `"high-contrast"`를 쓰고 `"default"`는 기본 모양으로 되돌린다. 생략하면 바깥 테마를 따른다. |
| `mode` | `"light" \| "dark"` |  | 이 안에서만 쓸 모드. 생략하면 바깥을 따른다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `splash` | `of:menu \| select-panel \| popover \| modal \| drawer \| bottom-sheet \| toast`, `side:top \| right \| bottom \| left`, `type:success \| error \| loading \| blank` |
| `theme-scope` |  |
