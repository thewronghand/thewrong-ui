---
title: ResponsiveOverlay
category: 오버레이
summary: 넓은 화면에서는 모달이나 드로어, 640px 미만에서는 바텀시트
---

- `variant`로 넓은 화면의 모양을 고르고, 나머지는 그 컴포넌트의 prop을 그대로 준다. `modal`(기본)은 `Modal`, `standard-modal`은 `StandardModal`, `drawer`는 `Drawer`다.
- `size`는 `modal`과 `standard-modal`에만 있다. `drawer`의 폭은 `widthPx`로 주고, 기본값 480px도 `drawer`의 것이다.
- `Modal`, `Drawer`, `BottomSheet`는 화면 폭을 보지 않는다. 폭에 따라 바뀌는 것은 이 컴포넌트뿐이다.
- 짧은 확인처럼 모바일에서도 가운데에 뜨는 편이 나은 것은 `Modal`이나 `StandardModal`을 바로 쓴다.
- 열려 있는 동안 화면을 돌려도 내용은 그대로라 입력하던 값이 남는다.
- 다른 폭에서 바꾸려면 `useMediaQuery`로 직접 `Modal`과 `BottomSheet`를 고른다. 이때는 폭이 바뀌면 내용이 새로 그려진다.
