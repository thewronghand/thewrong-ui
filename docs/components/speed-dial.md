<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# SpeedDial

화면 구석의 둥근 버튼에서 만들기 동작 몇 가지를 펼치기.

```tsx
import { SpeedDial } from "@thewrong/ui/speed-dial";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 동작은 2~5개로 둔다. 더 많으면 `Menu`가 낫다.
- 기본은 화면 오른쪽 아래에 고정한다. 다른 자리에 두려면 `isFixed={false}`로 끄고 부모가 배치한다.

## SpeedDial

화면 구석의 둥근 버튼을 누르면 위로 펼쳐지는 빠른 동작. 모바일 화면의 주된 만들기 동작에 쓴다.

- 동작이 하나면 펼칠 것이 없으니 `IconButton shape="circle"`로 바로 실행한다.
- 화면에 하나만 둔다. 목록의 마지막 줄을 가리지 않도록 본문 아래에 80px쯤 여백을 준다.
- 키보드: ↑·↓로 옮기고 ESC로 닫는다.

```tsx
<SpeedDial aria-label="새로 만들기" actions={[{ label: "문서", icon: <FileText />, onSelect: createDoc }]} />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `aria-label` (필수) | `string` |  | 여는 버튼의 이름. 예: "새로 만들기". |
| `actions` (필수) | `readonly SpeedDialAction[]` |  | 버튼에서 가까운 순서. 3~6개가 알맞다. |
| `icon` | `ReactNode` | `더하기(열리면 45도 돈다)` | 여는 버튼의 아이콘. |
| `open` | `boolean` |  |  |
| `defaultOpen` | `boolean` | `false` |  |
| `onOpenChange` | `(open: boolean) => void` |  |  |
| `isFixed` | `boolean` | `true` | 화면 오른쪽 아래에 고정한다. false면 부모 흐름에 둔다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `speed-dial` |  |
| `speed-dial-trigger` | `open` |
| `speed-dial-action` |  |
| `speed-dial-label` |  |

## 타입

### SpeedDialAction

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `label` (필수) | `string` |  | 동작 이름. 버튼 옆에 글자로도 보인다. |
| `icon` (필수) | `ReactNode` |  |  |
| `onSelect` (필수) | `() => void` |  |  |
| `disabled` | `boolean` |  |  |
