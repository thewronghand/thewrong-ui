---
title: Toast
category: 오버레이
summary: 자동으로 사라지는 알림
---

- 앱 루트에 `ToastProvider`를 한 번 두고 `toast.success(글)`, `toast.error(글)`을 부른다.
- 두 문장 이상이면 뜻이 끊기는 곳에 `\n`을 넣는다. 첫 줄에 결과, 다음 줄에 이유나 할 일을 적는다.
- 저절로 사라지므로 입력칸이나 선택칸을 넣지 않는다. 그런 내용에는 `Modal`이나 `Popover`를 쓴다.
- 입력이 잘못된 것은 토스트가 아니라 그 칸에 `FieldMessage`로 알린다.
- 답이 필요한 짧은 질문에는 `ActionToast`, 지우거나 버리는 확인에는 `useConfirm`을 쓴다.
- `toast`는 이 패키지에서 가져온다. `react-hot-toast`에서 직접 가져오면 인스턴스가 갈려 보이지 않을 수 있다.
