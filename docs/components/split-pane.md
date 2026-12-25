<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# SplitPane

경계를 끌어 크기를 바꾸는 두 칸.

```tsx
import { SplitPane } from "@thewrong/ui/split-pane";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 부모에 높이가 있어야 한다. 부모를 꽉 채우고 두 칸이 따로 스크롤된다.
- 셋 이상으로 나누려면 본문 안에 `SplitPane`을 또 넣는다. 안쪽 경계를 끌어도 바깥 경계는 움직이지 않는다.
- 안에 또 넣을 때는 바깥의 `minMainSize`를 안쪽 두 칸의 최소 크기를 더한 것보다 크게 준다. 그러지 않으면 안쪽이 좁아져 넘친다.
- 크기를 기억하려면 `onPanelSizeCommit`에서 저장한다. `onPanelSizeChange`는 끄는 동안 계속 부른다.
- 창이 좁아 줄여 그린 크기는 알리지 않는다. 창이 다시 넓어지면 사용자가 정한 크기로 돌아온다.
- `panel`을 비우면 칸과 경계가 사라진다. 접는 버튼은 앱이 만들어 `panel`을 비운다. 본문의 상태는 그대로 남는다.
- 모바일에서는 옆으로 나누기에 좁다. `orientation`을 `vertical`로 바꾸거나 패널을 `Drawer`로 옮긴다.
- 경계마다 `handleLabel`에 무엇의 크기인지 적는다. "인스펙터 폭 조절"처럼 쓴다.
- 앱 전체의 메뉴와 본문을 나누는 틀에는 `AppShell`을 쓴다.

## SplitPane

경계를 끌어 크기를 바꾸는 두 칸. 편집기의 옆 패널이나 아래 타임라인처럼 사용자가 자리를 나누는 화면에 쓴다.

- **부모에 높이가 있어야 한다.** 부모를 꽉 채우고 두 칸이 따로 스크롤된다. 높이가 없으면 내용만큼만 커진다.
- **크기는 px로 정한다.** 창이 넓어져도 옆 패널은 그대로이고 본문이 늘어난다. 비율로 나누려면 `Grid`를 쓴다.
- **키보드**: 경계에서 화살표로 16px, Shift와 함께 64px 옮긴다. Home과 End는 최소와 최대, Enter는 처음 크기다.
- **기억하기**: `onPanelSizeCommit`에서 저장하고 `panelSize`로 돌려준다. 저장한 값이 없으면 `undefined`로 둔다.
  끄는 동안에는 `panelSize`가 그대로여도 경계가 포인터를 따라가고, 놓으면 `panelSize`를 따른다.
- 끊어 움직이는 테마(`--motion-steps`)에서는 16px씩 끊어져 끌린다.

```tsx
<SplitPane panel={<Inspector />} panelSide="end" defaultPanelSize={320} minPanelSize={260} maxPanelSize={560} handleLabel="인스펙터 폭 조절">
  <Editor />
</SplitPane>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `panel` (필수) | `ReactNode` |  | 크기를 바꾸는 칸. 비우면(`null`, `false`) 경계도 사라지고 본문이 전체를 채운다. 본문은 다시 만들지 않는다. |
| `children` (필수) | `ReactNode` |  | 남은 자리를 채우는 본문. 안에 `SplitPane`을 또 넣으면 더 나눌 수 있다. |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | `horizontal`은 옆으로, `vertical`은 위아래로 나눈다. |
| `panelSide` | `"start" \| "end"` | `"start"` | 크기를 바꾸는 칸의 자리. `start`는 왼쪽이나 위, `end`는 오른쪽이나 아래다. |
| `panelSize` | `number` |  | 칸의 크기(px, 제어). 자리가 모자라면 화면에서만 줄여 그리고, 이 값은 그대로 둔다. |
| `defaultPanelSize` | `number` | `280` | 처음 크기(px). 경계를 두 번 누르거나 Enter를 누르면 이 크기로 돌아온다. 최소와 최대를 넘으면 그 안으로 맞춘다. |
| `onPanelSizeChange` | `(size: number) => void` |  | 끄는 동안 크기가 바뀔 때마다 부른다. |
| `onPanelSizeCommit` | `(size: number) => void` |  | 손을 뗐을 때, 키보드로 옮겼을 때, 처음 크기로 되돌렸을 때 한 번 부른다. 저장은 여기서 한다. |
| `minPanelSize` | `number` | `160` | 칸의 최소 크기(px). |
| `maxPanelSize` | `number` |  | 칸의 최대 크기(px). 생략하면 본문의 최소 크기만 남기고 늘어난다. |
| `minMainSize` | `number` | `160` | 본문에 남길 최소 크기(px). 칸의 최소 크기까지 지킬 수 없을 만큼 좁으면 본문이 더 줄어든다. |
| `handleLabel` | `string` | `"Resize"` | 경계의 이름. 스크린리더가 읽는다. 무엇의 크기인지 적는다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `split-pane` | `orientation:horizontal \| vertical` |
| `split-pane-panel` |  |
| `split-pane-main` |  |
| `split-pane-handle` | `orientation:horizontal \| vertical`, `dragging` |
