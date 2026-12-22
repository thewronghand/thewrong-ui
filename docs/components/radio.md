<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Radio

설명을 담을 수 있는 라디오 행. Radio.Group과 Radio.Item.

```tsx
import { Radio, RadioGroup, RadioItem } from "@thewrong/ui/radio";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 같은 그룹에 같은 `name`을 주고 `fieldset`과 `legend`로 묶는다.
- input이 행 전체를 덮으므로 행 안의 버튼이나 글자 선택은 동작하지 않는다. 따로 누를 것은 행 밖에 둔다.
- Playwright에서는 `getByRole("radio", { name }).check()`로 누른다.

## Radio.Group

`RadioGroup`라는 이름으로도 내보낸다.

Radio.Item의 배치만 담당하는 그룹입니다. 선택 semantics는 바깥 fieldset과 각
Item의 동일한 name이 담당하므로 legend 등 도메인 마크업을 강제하지 않습니다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `equalizeLabelWidth` | `boolean` | `false` | 그룹 안 라벨의 자연 너비를 측정해 가장 긴 라벨과 동일한 슬롯 너비를 사용합니다. `contentAlignment="center"`인 Item과 조합하면 문구 길이가 달라도 콘텐츠 묶음의 시작점과 시각적 중심을 함께 유지할 수 있습니다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## Radio.Item

`RadioItem`라는 이름으로도 내보낸다.

전체 행을 클릭할 수 있는 네이티브 radio 항목.

선택 semantics는 `fieldset`/`legend`와 동일한 `name`으로 구성합니다.
Radio.Group은 선택 동작을 바꾸지 않고 항목 간 레이아웃만 조율합니다.
라벨은 자연 너비 측정을 위해 기본적으로 줄바꿈하지 않습니다. 긴 문구는 폭과
`whitespace-normal`을 지정한 자식으로 전달해 줄바꿈할 수 있습니다.
input이 카드 전체를 덮으므로 children 안의 인터랙티브 요소와 텍스트 선택은 동작하지 않습니다.
별도 조작이나 텍스트 선택이 필요하면 해당 요소를 Radio.Item 바깥에 배치하세요.
Playwright에서 항목 텍스트 클릭은 투명 input에 가로채이므로
`getByRole("radio", { name: "E-mail" }).check()`로 선택하세요.

```tsx
<fieldset>
  <legend>알림 방식</legend>
  <Radio.Group equalizeLabelWidth>
    <Radio.Item name="notification" value="email" checked={value === "email"}>
      E-mail
    </Radio.Item>
  </Radio.Group>
</fieldset>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  | 행의 주 라벨. 전체 행을 클릭하면 이 radio가 선택됩니다. |
| `leadingIcon` | `ReactNode` |  | 라벨 앞에 표시할 선택적 아이콘. |
| `contentAlignment` | `"start" \| "center"` | `"start"` | 선택 indicator를 왼쪽에 유지한 채 아이콘과 라벨 묶음의 정렬을 결정합니다. |
| `className` | `string` |  | 행 컨테이너에 추가할 클래스. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `radio-group` |  |
| `radio` |  |
| `radio-indicator` |  |
| `radio-dot` |  |
