---
title: Radio
category: 폼
summary: 설명을 담을 수 있는 라디오 행. Radio.Group과 Radio.Item
---

- 같은 그룹에 같은 `name`을 주고 `fieldset`과 `legend`로 묶는다.
- input이 행 전체를 덮으므로 행 안의 버튼이나 글자 선택은 동작하지 않는다. 따로 누를 것은 행 밖에 둔다.
- Playwright에서는 `getByRole("radio", { name }).check()`로 누른다.
