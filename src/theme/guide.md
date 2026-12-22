---
title: 테마 만들기
category: 유틸
summary: 강조색 하나나 컴포넌트별 모양으로 테마 CSS 만들기
---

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
