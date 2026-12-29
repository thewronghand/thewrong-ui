<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Collapsible

제목을 눌러 여닫는 영역.

```tsx
import { Collapsible } from "@thewrong/ui/collapsible";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 한 영역을 접고 펼 때 쓴다. 표의 행을 펼칠 때는 `AccordionTable`을 쓴다.

## Collapsible

자식 콘텐츠 높이를 부드럽게 펼치고 접는 컴포넌트.

구현은 CSS grid의 `grid-template-rows: 0fr ↔ 1fr` 트릭이라 JS 측정 없이도 height auto
트랜지션이 동작한다 (Chrome 117+ / Safari 17.4+ / Firefox 117+).

모달 안에서 영역을 부드럽게 늘리고 줄일 때 사용. 모달 외곽 자체는 Collapsible로 감싸지 말 것
(시트 위치/스크롤 컨테이너 동작과 충돌 가능). 모달 안의 내용 블록을 감싸는 용도.

접힌 동안 안쪽은 `inert`라 Tab과 포커스가 들어가지 않는다. 안쪽의 버튼으로 접으면 포커스가 `body`로 빠지므로,
여닫는 버튼은 바깥에 두거나 접을 때 앱이 바깥의 요소로 포커스를 옮긴다.

```tsx
<Collapsible open={showDetail}>
  <div className="px-4 py-3">상세 정보</div>
</Collapsible>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `open` (필수) | `boolean` |  | true면 펼침, false면 접힘. |
| `children` (필수) | `ReactNode` |  |  |
| `durationMs` | `number` | `200` | 접힘 → 펼침/그 반대 모션 시간. 기본 200ms. |
| `ease` | `string` | `"cubic-bezier(0.16, 1, 0.3, 1)"` | ease. 기본 ease-out. |
| `unmountWhenClosed` | `boolean` | `false` | 접힘 상태에서 콘텐츠를 DOM에서 제거할지 여부. 기본 false(렌더 유지 + height 0). true면 unmount하면서 모션은 사라진다(다음 펼침 때 처음부터). |
| `fade` | `boolean` | `true` | 접힘 상태에서 opacity 0으로 만들지 여부. 기본 true. |
| `className` | `string` | `""` | 추가 className(외부 wrapper에 적용). |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `collapsible` | `expanded` |
| `collapsible-content` |  |
