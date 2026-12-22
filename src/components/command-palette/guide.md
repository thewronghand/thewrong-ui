---
title: CommandPalette
category: 오버레이
summary: 검색해서 이동하거나 동작을 실행하는 창
---

- `hotkey="mod+k"`를 주면 단축키로 여닫는다. 한글 자판에서도 동작한다.
- 단축키를 모르는 사람도 열 수 있게 버튼을 함께 둔다.
- 화면에 없는 다른 이름으로도 찾게 하려면 `keywords`를 준다.
- 서버에서 찾으면 `onQueryChange`로 검색어를 받아 `groups`를 갱신한다. 이때는 안에서 다시 거르지 않는다.
