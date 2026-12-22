---
title: UnstyledButton
category: 폼
summary: 모양 없는 네이티브 버튼. 타임라인 블록, 손잡이, 목록 행에 사용
---

- `Button`의 높이·여백·색이 맞지 않는 조작부에 `<button>` 대신 쓴다. 일반 버튼에는 `Button`을 쓴다.
- 호버·`aria-pressed`·비활성의 모양은 호출부가 준다.
- 부모가 `overflow-hidden`이거나 옆 요소가 붙어 바깥 포커스 링이 잘리면 `focusRing="inset"`을 쓴다.
- 배경은 자식이 아니라 버튼에 준다. 배경색이 있는 자식이 버튼을 꽉 채우면 안쪽 링이 가려진다.
