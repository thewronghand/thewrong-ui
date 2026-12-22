---
title: ThemeScope
category: 유틸
summary: 화면의 한 부분에만 다른 테마나 다크 모드 쓰기
---

- 페이지 전체의 테마에는 쓰지 않는다. `<html>`에 `data-theme`과 `dark`를 붙인다.
- 테마 CSS는 따로 불러와 둔다. 테마 여러 개를 함께 불러와도 된다.
- 어두운 화면 안에 밝은 부분을 둘 때는 `mode="light"`를 쓴다.
- 배경색과 글자색을 함께 바꾼다. 배경을 비우려면 `className="bg-transparent"`를 준다.
- 테마를 바꿀 때마다 따로 정하지 않은 값은 바깥 테마가 아니라 기본값으로 돌아간다. 바깥 테마에서 일부만 바꾸려면 `defineTheme`의 `extends`로 새 테마를 만든다.
