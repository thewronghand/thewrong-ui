<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Toolbar

표 위의 제목, 요약 칩, 버튼 줄.

```tsx
import { Toolbar } from "@thewrong/ui/toolbar";
```

함께 설치할 패키지: `motion`, `@floating-ui/react`

## 언제 어떻게 쓰나

- `Toolbar.Left`에 컨트롤, `Toolbar.Right`에 액션 버튼을 둔다. 건수와 합계는 `Toolbar.Summary`에 둔다.
- 모바일에서 버튼이 많으면 `Toolbar.Right`에 `collapseOnMobile`을 준다.

## Toolbar

테이블 위에 놓이는 표준 툴바 — 컴파운드 컴포넌트.

자식 슬롯:
- `<Toolbar.Title>`: 영역 타이틀(옵션). 패딩 없는 16px text-fg-muted 텍스트.
- `<Toolbar.Summary>`: 데이터 요약 칩 영역 (옵션, mini summary). collapsible로 펼치기/접기.
- `<Toolbar.Left>`: 좌측 컨트롤 (ColumnPresetSelector 등).
- `<Toolbar.Right>`: 우측 액션 (엑셀 다운로드, 등록 버튼 등).

레이아웃 규칙:
- Summary가 있으면 윗줄. Left+Right는 아랫줄.
- Summary가 없으면 Left+Right만 한 줄.
- Left만 있으면 좌측 한 줄. Right만 있으면 우측 한 줄.

`<Toolbar.Summary collapsible>`은 모바일에서 첫 자식만 노출하고 셰브론으로 펼치기.
데스크톱에서는 collapsible 무시(전체 노출).

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` | `ReactNode` |  |  |
| `className` | `string` | `""` | 바깥 요소에 병합하는 클래스. |

## Toolbar.Title

영역 제목. 요약과 버튼 위에 한 줄로 그린다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` | `ReactNode` |  |  |
| `className` | `string` | `""` |  |

## Toolbar.Summary

데이터 요약 칩 영역. `totalElements`를 주면 "총 N건" 칩을 함께 그린다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `totalElements` | `number` |  | 총 건수 — 트리거 칩에 "총 N건"으로 표시. 조회 API의 totalElements를 그대로 넘긴다. 칩 자체는 Toolbar.Summary가 자체 렌더(neutral outline 스타일). |
| `totalUnit` | `string` | `"건"` | "건" 대신 다른 단위가 필요하면 override. 기본 "건". |
| `totalPrefix` | `string` | `""` | "총"과 숫자 사이에 들어갈 대상명. 기본 빈 문자열. 예: "MID" → "총 MID 89건". |
| `collapsible` | `boolean` | `false` | 모바일에서 트리거 칩만 노출하고 셰브론으로 펼치기. 기본 false. |
| `defaultCollapsed` | `boolean` | `true` | 초기 접힘 여부 (collapsible일 때만 의미). 기본 true(접힘 시작). |
| `children` | `ReactNode` |  |  |
| `className` | `string` | `""` | 바깥 요소에 병합하는 클래스. |

## Toolbar.Summary.Item

Toolbar.Summary 안에 들어가는 칩.

variant별 색감:
- neutral: 외곽선 + 회색 텍스트 (총합/기본 칩, 모바일 토글 트리거에 적합)
- info: 옅은 파랑 (정보성)
- success: 옅은 초록 (입금/플러스)
- error: 옅은 빨강 (출금/마이너스) — `danger`도 동일 alias
- warning: 옅은 노랑 (차액/주의)

사이즈: 14px font, 가로 10px / 세로 4px 패딩. 칩 간 간격은 부모 컨테이너의 gap-2(8px).

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `variant` | `"neutral" \| "info" \| "success" \| "warning" \| "error" \| "danger"` | `"neutral"` | 색. 상태에 맞춰 고른다. |
| `children` | `ReactNode` |  |  |
| `className` | `string` | `""` | 바깥 요소에 병합하는 클래스. |

## Toolbar.Left

왼쪽 컨트롤 영역.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` | `ReactNode` |  |  |
| `className` | `string` | `""` | 바깥 요소에 병합하는 클래스. |

## Toolbar.Right

오른쪽 액션 영역. `collapseOnMobile`이면 모바일에서 버튼 하나로 묶는다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `collapseOnMobile` | `boolean` | `false` | 모바일에서 자식이 여러 개면 단일 트리거 버튼 + 팝오버 안에 세로 배치로 묶는다. 자식이 1개면 그대로 노출. 기본 false. |
| `collapseTriggerLabel` | `ReactNode` | `"작업"` | collapseOnMobile일 때 트리거 버튼 라벨. 기본 "작업". |
| `collapseTriggerIcon` | `ReactNode` |  | collapseOnMobile일 때 트리거 버튼 아이콘. 기본 Wrench. |
| `children` | `ReactNode` |  |  |
| `className` | `string` | `""` | 바깥 요소에 병합하는 클래스. |

## Toolbar.MenuItem

모바일 작업 팝오버 등 평탄 메뉴의 아이템.

좌측 정렬 + 선택적 leading icon + 라벨 + hover bg. 일반 Button(가운데 정렬)과 시각 구분.
호출처는 `<Toolbar.MenuItem icon={<Send/>} onClick={...}>관리자 이체</Toolbar.MenuItem>` 형태로 사용.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `icon` | `ReactNode` |  | 글자 앞 아이콘. |
| `children` | `ReactNode` |  |  |
| `onClick` | `() => void` |  | 누르면 호출한다. |
| `disabled` | `boolean` |  | 누를 수 없게 한다. |
| `className` | `string` | `""` | 바깥 요소에 병합하는 클래스. |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `toolbar` |  |
| `toolbar-title` |  |
| `toolbar-summary` |  |
| `toolbar-summary-item` | `variant:neutral \| info \| success \| warning \| error` |
| `toolbar-menu-item` |  |
