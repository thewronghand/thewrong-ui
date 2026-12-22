---
title: 훅
category: 유틸
summary: 화면 크기, 스크롤, 포커스, 무한 스크롤 등 화면 코드에서 쓰는 훅
---

- 이 진입점은 모든 훅을 한 번에 불러온다. `useBottomSheetDrag`는 `motion`, `useVirtualRows`는 `@tanstack/react-virtual`이 필요하다.
- `useAwaitableOverlay`를 쓸 때는 오버레이가 닫히는 모든 경로에서 취소를 알린다. 빠뜨리면 기다리는 Promise가 끝나지 않는다.
