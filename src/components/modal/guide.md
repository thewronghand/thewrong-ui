---
title: Modal
category: 오버레이
summary: 화면 가운데에 뜨는 대화상자
---

- 저장·취소 버튼이 있는 폼에는 `StandardModal`, 자유로운 구성에는 `Modal`을 쓴다.
- 모바일에서도 가운데에 뜬다. 바텀시트로 바꾸려면 `ResponsiveOverlay`를 쓴다.
- 열고 나서 값을 불러오는 폼은 빈 폼을 바로 그리고 `loading`을 준다. 본문을 스피너로 바꾸면 값이 올 때 높이가 튄다.
- 편집 화면을 모달 위에 쌓지 않는다. 더 깊은 화면은 `ModalSubView`로 넘긴다.
- 삭제나 버리기처럼 잃는 것이 있는 확인은 모달 위라도 `useConfirm`으로 묻는다. 폼이 함께 필요해 `StandardModal`로 만들면 처음 포커스를 취소에 둔다. `secondaryAction.ref`와 `initialFocus`에 같은 ref를 준다.
- `size`는 내용으로 고른다. 확인과 입력 1~2개는 `small`, 한 열로 쌓는 폼은 `medium`, 두 열 폼은 `large`, 열이 많은 표나 좌우로 나눈 화면은 `xlarge`다. 배치하는 법과 페이지로 보낼 때는 [화면 구성](../patterns.md)의 "모달의 크기와 배치"에 있다.
- 너비는 애니메이션하지 않는다. `size`를 주면 내용이 바뀌어도 폭이 그대로다. `widthPx`는 맞는 단계가 없을 때만 쓴다.
- 높이가 바뀌는 본문은 `AnimatedHeight`로 감싼다.
- `ModalSubView`의 내용은 부모 본문보다 길지 않게 한다.
- 설명은 자동으로 연결하지 않는다. 필요하면 `describedBy`에 요소 id를 준다.
- 머리글 없이 쓰면 `aria-label`로 이름을 준다. 이름이 없으면 스크린리더가 무슨 창인지 읽지 못한다.
