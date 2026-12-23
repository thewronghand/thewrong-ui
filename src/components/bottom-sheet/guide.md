---
title: BottomSheet
category: 오버레이
summary: 화면 아래에서 올라오는 시트. 끌어내려 닫을 수 있다
---

- 화면 폭과 상관없이 언제나 시트다. 넓은 화면에서 모달이나 드로어로 바꾸려면 `ResponsiveOverlay`를 쓴다.
- 본문에는 기본 여백이 없다. 글이나 폼을 넣을 때는 `padding="medium"`을 준다.
- 저장·취소 버튼은 `footer`에 `ModalActions`를 넣는다.
- 날짜 선택처럼 스스로 시트가 되는 컴포넌트는 시트 안에서 popover로 열린다.
- 시트 위에 시트를 쌓지 않는다. 더 깊은 화면은 `subView`에 `ModalSubView`를 넣는다.
