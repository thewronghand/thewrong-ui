# 변경 기록

## 다음 버전

### 새로 생긴 것

- `CoachMark`. 화면에 이미 있는 요소를 테두리로 강조하고 그 옆에 꼬리 달린 안내를 띄운다. 처음 쓰는 사람에게 순서대로 알려 줄 때 쓰고, 단계의 순서는 앱이 정한다. 대상을 따라 움직이고, 대상과 바깥을 막지 않으며, 포커스를 가져가지 않는다. 모달 안에서는 모달의 Tab 순서에 들고, 말풍선 안의 ESC는 말풍선만 닫는다. 상자의 모양과 움직임은 `Popover`와 같아 테마를 고치지 않아도 된다. 강조 테두리와 꼬리는 이름표 `coach-mark-ring`, `coach-mark-arrow`로 꾸민다.
- `useFocusTrap`에 `fallbackFocus`가 있다. 닫힐 때 열기 직전 요소로 돌아가지 못하면 대신 포커스할 요소를 준다.
- `LocaleProvider`의 글에 `guide`, `closeGuide`, `stepOf`가 있다.

### 앱에서 바꿀 것

- 글을 모두 직접 적어 `LocaleProvider`에 넘기는 앱은 위의 세 글을 더한다. `en`이나 `ko`를 펼쳐 일부만 바꿨으면 할 일이 없다.

## 0.24.0

### 새로 생긴 것

- `DecimalInput`에 `showStepButtons`가 있다. 칸 안 오른쪽에 값을 `step`만큼 올리고 내리는 위아래 버튼이 생기고, 누르고 있으면 이어서 바뀐다. 계산과 `min`·`max`에서 멈추는 것은 ↑·↓ 키와 같다. 기본은 꺼져 있다. 테마는 이름표 `input-step-button`으로 꾸민다.

### 고친 것

- `NumberInput`의 버튼을 누르고 있는 동안 `disabled`나 `readOnly`가 되어도 값이 계속 바뀌던 것을 고쳤다.
- `NumberInput`의 버튼을 누르고 있다 범위 끝에 닿은 뒤, 스크린리더나 음성으로 처음 누른 것이 무시되던 것을 고쳤다.
- `paper`와 `riso`에서 `NumberInput`의 꺼진 버튼이 읽기 전용과 비활성 칸의 바탕에 묻히던 것을 고쳤다.

## 0.23.0

### 새로 생긴 것

- 완성된 테마 `akira`. 바탕에 잉크 한 색만 쓴다(다크는 검정에 분홍, 라이트는 흰 종이에 짙은 분홍). 버튼, 고르는 것, 슬라이더, 창과 메뉴는 길이가 다른 가로줄을 앞세워 차고 열린다. 스켈레톤과 로딩 덮개에는 노이즈가 지지직거리고, 스피너는 도는 구체다. 상태는 색 대신 채운 정도(꽉 참, 빗금, 가로줄, 빈칸, 점선)로 가른다. 움직임 줄이기를 켜면 멈춘 무늬만 남는다. 글꼴은 `@fontsource-variable/archivo`와 `pretendard`를 설치하고 `@thewrong/ui/themes/akira-fonts.css`로 불러온다.
- 완성된 테마 `gum`. 종이색 바탕에 1px 검은 선과 분홍을 쓴 네오브루탈리즘 모양이다. 버튼과 칩, 슬라이더의 손잡이는 올리면 그림자를 남기고 떠오르고, 누르면 바닥에 붙는다. 창과 메뉴도 같은 식으로 떠오르며 열린다. 모달과 안쪽 여백이 큰 카드는 왼쪽 아래만 각진 모서리다. 버튼과 입력칸의 높이가 다른 테마보다 크다(보통 48px). 움직임 줄이기를 켜면 뜨지 않고 색으로 알린다. 글꼴은 `@fontsource-variable/schibsted-grotesk`와 `wanted-sans`를 설치하고 `@thewrong/ui/themes/gum-fonts.css`로 불러온다.
- 완성된 테마 `synth`. 노을을 가로살로 끊어 그린 신스웨이브 모양이고, 다크는 밤, 라이트는 새벽이다. 버튼은 하늘이 보이는 창이라 누르면 하루가 지나간다. 체크, 라디오, 고른 날에는 해가 뜨고, 모달과 메뉴는 가로살이 굵어지며 열리고, 시트와 드로어는 네온 선을 앞세워 들어온다. 움직임 줄이기를 켜면 같은 그림이 멈춰 있다. 글꼴은 `pretendard`를 설치하고 `@thewrong/ui/themes/synth-fonts.css`를 불러온다.
- `Modal`, `StandardModal`, `ResponsiveOverlay`에 `size`가 있다. `small` 400px, `medium` 480px, `large` 640px, `xlarge` 960px이고, 지정하지 않으면 전처럼 내용의 폭에 맞춘다. `widthPx`를 함께 주면 `widthPx`를 따른다. 내용으로 크기를 고르고 배치하는 기준은 문서의 "화면 구성"에 있다.
- 이름표 `stepper-connector`(단계를 잇는 선)와 `picker-day-band`(기간의 띠). 테마가 자식의 순서로 찾지 않아도 된다.
- 쓰는 동안 `TagInput`에 더한 `chip`과 `FileInput`에 고른 `file-input-item`에도 `new` 상태가 붙는다. 처음부터 있던 것에는 붙지 않는다.
- `picker-panel`, `suggestion-panel`, `search-box-panel`이 `Menu`처럼 실제로 뜬 쪽을 `side`로 알린다.
- 테마가 `picker-panel`의 `closing`으로 날짜와 시각 창에 닫는 움직임을 넣을 수 있다. 적지 않으면 전처럼 바로 사라진다. `jelly`, `dither`, `riso`와 새 테마 셋의 창은 `Menu`처럼 닫힌다.
- 테마가 달과 해를 넘기는 움직임을 만들 수 있다. 이름표 `picker-grid`가 넘긴 방향을 `turn`으로 알리고, 이름표 `picker-row`가 줄마다 붙는다. 예시는 문서의 "테마 만들기"에 있다.
- 기간의 띠가 `--band-index`(화면에 보이는 띠 가운데의 순서)와 `--band-count`(보이는 날이나 달의 수)를 알리고, `picker-grid`는 지금 보이는 격자에서 골랐는지를 `picked`로 알린다. 테마가 기간을 고를 때 띠를 한 줄로 이어서 차게 할 수 있다. 보이는 만큼만 세므로 1년을 골라도 늦게 차지 않는다. 예시는 문서의 "테마 만들기"에 있다.
- `picker-day`와 `picker-month`, 기간의 띠에 `start`와 `end` 상태가 있다. 월에도 날짜처럼 이름표 `picker-month-band`(기간의 띠)와 `picker-month-marker`(고른 표시)가 있다.

### 바뀐 것

- 시각 창(`TimePicker`, `TimeInput`)의 시·분·초 칸에 값이 있으면 화살표 자리에 X가 보인다. 누르면 그 칸을 비운다.
- `useConfirm`과 `ConfirmDialog`의 폭이 440px에서 400px(`size="small"`)로 줄었다.
- `Input`, `PasswordInput`, `DecimalInput`의 `line`, `big`, `hero`에서 아이콘, 지우기 버튼, 앞뒤에 붙는 글이 테두리 안으로 들어온다. 전에는 상자 밖 오른쪽에 떠 있었다. `className`과 테마의 `input` 모양은 `<input>`이 아니라 그것을 감싼 상자에 걸린다. `className`에 적은 글자색, 글자 크기, 정렬, 여백은 전처럼 글에도 듣는다.
- 비활성인 `Input`, `PasswordInput`, `DecimalInput`의 `line`, `big`, `hero`는 전체를 흐리게 하지 않고 `box`처럼 회색 바탕을 깐다.
- 읽기 전용인 `Input`, `PasswordInput`, `DecimalInput`, `NumberInput`, `Textarea`, `Autocomplete`, `TagInput`에 `TimeInput`처럼 옅은 바탕이 깔린다. 전에는 고칠 수 있는 칸과 똑같아 보였다. 고대비 모드에서는 `DateInput`과 `TimeInput`까지 테두리가 점선이 된다.
- 표의 `variant="striped"`는 줄무늬가 기본보다 진하다. 전에는 기본과 똑같았다. 고대비 모드에서는 두 줄마다 굵은 선이 그어진다. 기본 표의 옅은 줄무늬는 그대로다.
- 테마 셋이 더해져 패키지를 내려받는 크기가 6.8MB에서 7.9MB로 커진다. 앱의 번들에는 불러온 테마만 들어간다.
- 차트의 축에 글자를 적을 때 `formatTick`에 값만 넘어간다. `formatTick`이 없어 대신 쓰이는 `formatValue`도 같다. 전에는 선언에 없던 눈금의 순번이 둘째 인자로 함께 넘어갔다.
- 월 칸의 고른 색과 기간의 색을 칸이 아니라 그 안의 `picker-month-marker`와 `picker-month-band`가 칠한다. 기본 모양은 같다. 칸을 직접 꾸민 테마의 모양도 대부분 그대로다. 예외는 아래 "앱에서 바꿀 것"에 있다.

### 고친 것

- `DateRangePicker`에 끝만 있는 값을 주면 이어질 곳 없는 반 칸짜리 띠가 보이던 것을 고쳤다. `MonthRangePicker`처럼 시작과 끝이 모두 있을 때만 띠를 칠한다.
- 자리가 없어 위나 옆으로 열리는 날짜 창과 `SearchBox`의 선택 목록, 위로 열리는 추천 목록이 `jelly`와 `dither`에서 늘 위에서부터 열리던 것을 고쳤다. 이제 연 칸에 붙은 쪽에서 열린다. 추천 목록은 다른 테마에서도 같다.
- `FileInput`에 처음 고른 파일만 나타나는 움직임 없이 뜨던 것을 고쳤다. 앞의 파일을 지우면 뒤의 파일이 새로 온 것처럼 다시 나타나던 것도 고쳐, 이제 `TagInput`처럼 미끄러져 자리를 채운다.
- 화면이 뜨고 0.7초 안에 더한 태그와 파일이 `jelly`와 `dither`에서, 메시지가 `jelly`에서 움직임 없이 뜨던 것을 고쳤다.
- 테마가 `closing`에 `forwards` 없이 적은 움직임이 끝날 때, Safari에서 사라지기 직전에 한 장면 다시 보일 수 있던 것을 고쳤다. `Drawer`, `BottomSheet`, `ModalSubView`에 적은 짧은 움직임도 끝난 모습에 머물러 `forwards`를 적지 않아도 된다. 닫은 뒤 1초 동안 남는 `toast`에는 그대로 적는다.
- `Tooltip`으로 감싼 `Menu`와 `Select`를 ESC로 닫으면 툴팁이 남아 다음 ESC를 가져가던 것을 고쳤다. `Menu`에서는 가끔, `Select`에서는 늘 그랬다. 이제 감싼 `Menu`, `Select`, `DatePicker`, `Modal`을 닫고 돌아온 포커스로는 툴팁이 뜨지 않는다. 다시 Tab으로 오거나 마우스를 올리면 뜬다.
- `Tooltip`으로 감싼 `Popover`를 ESC로 닫으면 떠 있던 툴팁이 남아 다음 ESC를 가져가던 것을 고쳤다. 이제 함께 닫힌다.
- `Select`를 옵션이 없는 채로 키보드로 연 직후 옵션이 오면 고른 항목이 아니라 첫 항목에서 시작해, 그대로 Enter를 누르면 값이 바뀌던 것을 고쳤다.
- `riso`의 `Tooltip`과 `InfoTooltip`이 닫힐 때 바로 사라지던 것을 고쳤다. 토스트처럼 두 판이 짧게 갈라지며 사라진다.
- `jelly`의 `DateInput`과 `SearchBox`, 라벨이 윗선에 끼는 `Select`에서 테두리가 라벨을 가로지르던 것을 고쳤다.
- `riso`에서 비활성인 `ToggleButton`과 고르는 `Chip`이 쓸 수 있는 것과 똑같아 보이던 것을 고쳤다. `TagInput`의 태그처럼 지우는 `Chip`도 같다. 외곽선 `Button`과 `IconButton`, `FileInput`과 함께 비활성이면 입력칸처럼 회색 바탕이 깔린다.
- `riso`에서 포커스한 `DateInput`의 선이 라벨을 가로지르던 것을 고쳤다.
- `terminal`에서 누르는 `Card`의 포커스 링과 고대비의 윤곽선이 제목을 가로지르던 것, 다크에서 고른 탭, 목록, 트리, 사이드 메뉴와 표의 정렬 버튼에, 두 모드에서 지금 쪽 번호에 포커스 링이 보이지 않던 것을 고쳤다.
- `rpg`에서 읽기 전용 `TimeInput`이 고칠 수 있는 것과 같아 보이던 것, 라벨이 윗선에 끼는 칸의 포커스가 라이트에서 잘 드러나지 않던 것, 끈 `ToggleButton`이 고대비에서 켜졌는지 보이지 않던 것, Firefox의 고대비에서 `DateInput`의 테두리가 라벨을 가로지르던 것을 고쳤다.
- `terminal`과 `rpg`의 `CheckboxGroup`에 오류가 보이지 않던 것을 고쳤다.
- `dither`에서 `CodeBlock`의 강조한 줄이 다른 줄과 거의 같아 보이던 것을 고쳤다.
- `dither`와 `riso`에서 `Slider`의 눈금이 트랙에 묻히던 것을 고쳤다.
- `MultiSelect`의 서버 검색(`onSearchChange`)에서 다른 말을 찾아 옵션을 고르면 먼저 고른 값이 조용히 빠지던 것을 고쳤다. 한 번 받은 옵션은 `options`에서 빠져도 값과 이름이 남는다.
- 검색하는 `Select`가 `clearable`을 켜지 않아도 Backspace와 Delete로 비워지던 것을 고쳤다. 이제 X처럼 `clearable`일 때만 지운다.
- `Select`와 `MultiSelect`의 X를 마우스로 누르면 포커스가 사라지던 것을 고쳤다. 이제 있던 자리에 남는다.
- 비활성인 `Button`, `IconButton`, `ToggleButton`, `TimeInput`, `TreeView`와 `Toolbar` 메뉴의 항목, `Lightbox`의 화살표, 좁은 화면의 `SearchBox` 검색 버튼과 입력칸의 여백에 금지 커서가 나오지 않던 것을 고쳤다. `as="a"`인 `Button`은 그대로다. 비활성인 버튼은 이제 `pointer-events: none`이 아니라서, 누르는 영역 안에 두어도 눌림이 바깥으로 새지 않는다. 올리거나 누를 때의 모양을 직접 적었으면 비활성에서도 보이게 되므로 아래 "앱에서 바꿀 것"을 본다.
- 로딩 중이거나 `clickThrottleMs`로 막힌 `Button`, 비활성인 `as="a"`인 `Button`, 로딩 중인 `IconButton`을 마우스나 Enter로 누르면, 버튼은 눌리지 않아도 바깥의 `onClick`이 불리던 것을 고쳤다.
- `as="a"`인 `Button`이 `<a>`에 `as`와 `disabled` 속성을 남기던 것을 고쳤다.
- `Modal`, `StandardModal`, `Drawer`, `BottomSheet`, `ResponsiveOverlay`가 `aria-label`을 버려, `title` 없이 쓰면 스크린리더가 이름을 읽지 못하던 것을 고쳤다. `title`과 함께 주면 `aria-label`을 읽는다.
- `IconButton`이 앱이 준 `aria-busy`를 버리던 것을 고쳤다. 로딩 중에는 늘 `true`다.
- `useClickOutside`가 `mousedown`과 `touchstart` 대신 `pointerdown`을 듣는다. 비활성인 버튼을 눌러도 실행되고, 터치 한 번에 두 번 실행되던 것이 한 번이 된다. 핸들러가 받는 이벤트는 `PointerEvent`다.
- 비활성인 `Radio.Item`이 고른 것인지, 비활성인 `SideNav` 항목이 현재 항목인지 보이지 않던 것을 고쳤다. `riso`에서 비활성인 현재 항목과 `TreeView`의 고른 항목이 쓸 수 있는 것과 똑같아 보이던 것도 고쳤다.
- `TimeInput`의 `aria-invalid`와 `data-rhf-invalid`가 화면에 드러나지 않던 것을 고쳤다. `DateInput`처럼 테두리가 오류 색이 된다. 테마는 이름표 `time-input`의 `invalid`로 꾸민다.
- `rpg`에서 읽기 전용인 `DateInput`이 고칠 수 있는 칸과 똑같아 보이던 것을 고쳤다.
- 켜진 채 비활성인 `ToggleButton`이 대부분의 테마에서 쓸 수 있는 것과 똑같아 보이던 것을 고쳤다.
- `Table`에 `width`를 적지 않은 컬럼이 있으면 표가 컬럼 폭의 합과 다르게 그려지고, 너비를 처음 끄는 순간 표가 줄던 것을 고쳤다. 이제 처음부터 제목의 폭에 맞춘다. `AccordionTable`의 컬럼 폭도 같다.
- 768px보다 좁은 화면에서 `hideOnMobile` 컬럼을 숨기면 뒤 컬럼이 앞 컬럼의 폭을 쓰던 것을 고쳤다. 모든 표가 같다. 숨긴 컬럼은 CSS로 감추지 않고 그리지 않으므로, 화면이 768px를 넘나들면 그 칸 안의 입력칸에 친 글처럼 컴포넌트가 스스로 가진 상태는 처음으로 돌아간다. `columnGroups`의 `hideOnMobile`은 제목만 숨기고 컬럼은 남기던 것도 고쳤다.
- `AccordionTable`이 `isFetching`을 무시하던 것을 고쳤다. 다른 표처럼 기존 행을 흐리게 덮는다.
- `AccordionTable`이 `loading`으로 시작하면 펼친 내용이 스크롤 영역이 아니라 표 전체의 폭으로 그려지던 것을 고쳤다. `data`를 준 채 `loading`으로 시작하면 `AccordionTable`과 `MiniTable`의 `fillEmptyRows`가 빈 행을 채우지 않던 것도 고쳤다.
- `MergedTable`에서 `selectionColumnAfter`를 준 채 선택 칸을 켜고 끄거나 그 값을 바꾸면, 선택 칸의 앞뒤로 자리를 옮긴 데이터 칸이 새로 만들어져 그 안의 입력칸에 친 글과 포커스가 사라지고 고정한 둘째 컬럼이 첫 컬럼과 겹치던 것을 고쳤다.
- `showActionToast`의 입력칸에 글을 치다 닫고 곧바로 다시 열면 `defaultValue` 대신 치던 글이 남던 것을 고쳤다. 열린 채 내용만 바꾸면 전처럼 치던 글을 지킨다.
- 모든 표에서 `size`를 바꿔도 셀의 크기가 같던 것을 고쳤다. `medium`은 전과 같고, `small`은 머리글의 글자가 12px로 작아지고 여백이 줄고, `large`는 글자가 14px로 커지고 여백이 는다.
- `useMediaQuery`와 `useIsMobile`을 쓰는 화면을 서버에서 그리면, 좁은 화면에서 이어받을 때 서버의 화면과 어긋난다고 React가 경고하던 것을 고쳤다.
- 폭이 내용에 맞춰지는 자리(예: flex 줄)에 둔 `MultiSelect`가 고른 이름과 "1 selected"를 끝없이 오가며 깜빡이던 것을 고쳤다. 이름이 개수 글보다 짧으면 자리가 좁아도 이름을 보인다.

### 앱에서 바꿀 것

**표에 `size="small"`이나 `size="large"`를 준 앱**은 행의 높이와 글자가 달라진다. 전과 같은 모양을 지키려면 `size`를 지운다.

**비활성이 될 수 있는 `Button`, `IconButton`, `ToggleButton`**에 마우스를 올리거나 누를 때의 모양을 직접 적은 앱에 해당한다. 비활성에서도 그 모양이 보여 누를 수 있는 것처럼 보인다.

- `className`의 `hover:`와 `active:`는 `enabled:hover:`와 `enabled:active:`로 바꾼다.
- 앱의 CSS와 `defineTheme`의 `css`에 적은 `:hover`와 `:active`에는 `:not(:disabled)`를 붙인다. `defineTheme`의 `components`에 적은 것은 그대로 둔다.
- `as="a"`인 `Button`은 그대로다. `enabled:`와 `:enabled`는 링크에 걸리지 않으므로, 링크와 함께 쓰는 모양에는 `not-disabled:`와 `:not(:disabled)`를 쓴다.

**`showActionToast`의 `input`**에 친 값을 버튼의 `onClick`에서 검사하고 같은 토스트를 다시 여는 앱에 해당한다. 이제 다시 열면 치던 글이 아니라 `defaultValue`로 시작한다. 치던 글을 지키려면 그 버튼에 `closeOnClick: false`를 주거나, `onClick`이 받은 값을 `defaultValue`로 넘긴다.

**`useClickOutside`**에서 아래에 해당하는 앱만 바꾼다.

- 여닫는 버튼처럼 훅이 알리지 않아야 하는 곳에서 `mousedown`이나 `touchstart`의 전파를 막았으면, `onPointerDown`에서 `event.stopPropagation()`을 부른다. 그대로 두면 창이 닫혔다가 곧바로 다시 열린다.
- 핸들러에서 `event.touches`를 읽었으면 `event.clientX`와 `event.clientY`를 쓴다. 터치인지는 `event.pointerType === "touch"`로 가린다. `instanceof TouchEvent`로 나눈 곳은 타입 오류 없이 지나가지만 그 갈래가 실행되지 않으므로 찾아서 고친다.
- 테스트에서 `mousedown`이나 `touchstart`만 만들어 보냈으면 `pointerdown`을 보낸다.

**`Select`와 `MultiSelect`**의 검색을 쓰는 앱에 해당한다.

- 검색하는 `Select`를 키보드로 비우게 두려면 `clearable`을 켠다. X도 함께 보인다.
- `MultiSelect`의 서버 검색은 `onValueChange`에 `options` 순서가 아니라 고른 순서대로 값을 준다. `options`에 없는 값도 들어 있으므로, `options`에서 값을 빼서 고른 것을 지우던 앱은 `value`에서 직접 뺀다.

**`picker-month`**에 배경, 그림자, 테두리, `::before`나 `::after`처럼 글자와 모서리 말고 다른 것을 적은 테마에 해당한다. `defineTheme`의 `components`에 적은 것은, `paper`, `dither`, `riso`를 이어받은 테마가 아니면 전처럼 보인다. 아래만 바꾼다.

- 테마를 CSS 파일로 만들어 두었으면 다시 만든다.
- `components`가 아니라 CSS로 꾸몄으면 아래 규칙을 함께 적는다. 표시와 띠가 비고 전처럼 칸이 칠한다.
  - `defineTheme`의 `css`: `[data-ui="picker-month"]:theme { --picker-month-inner: transparent; --picker-month-cell: initial; }`
  - 앱의 CSS: `[data-ui="picker-month"] { --picker-month-inner: transparent; --picker-month-cell: initial; }`
- `paper`, `dither`, `riso`는 표시에 제 모양을 칠한다. 이 테마를 이어받아 칸을 꾸몄으면, `selected`와 `current`에 적은 것은 속성 그대로 `picker-month-marker`로, `between`에 적은 것은 `picker-month-band`의 `base`로 옮긴다. `css`에 적은 것도 되돌리는 규칙 대신 이렇게 옮긴다. `dither`와 `riso`에서는 `between`에 적은 배경이 전에는 보이지 않았으므로, 옮기지 말고 지우면 전과 같다. 글자색은 칸에 그대로 둔다. 전과 똑같지는 않으므로 화면을 확인한다. 기간 안의 이번 달은 `current`가 아니라 띠의 색으로 보인다.
- `jelly`를 이어받아 `picker-month`에 테두리나 배경을 적었으면 화면을 확인한다. 테두리와 기간 띠 사이에 틈이 보이고, 고를 수 없는데 고른 달의 색과 진하기가 조금 다르다.

**`Input`, `PasswordInput`, `DecimalInput`**에서 `variant`가 `line`, `big`, `hero`이고 아래에 해당하는 앱만 바꾼다.

- `className`에 `focus:`나 `focus-visible:`, `disabled:`, `placeholder:`를 적었으면 `focus-within:`, `has-disabled:`, `[&_input]:placeholder:`로 바꾼다. `className`이 `<input>`이 아니라 감싼 상자에 걸린다.
- CSS에서 `input[data-ui="input"]`로 찾았으면 `[data-ui="input"]`이나 `[data-ui="input"] input`으로 바꾼다.
- 테마의 `input`에 `:focus`나 `:focus-visible`, `:disabled`를 적었으면 `:focus-within`과 `disabled` 상태로 바꾼다.

## 0.22.0

### 새로 생긴 것

- 완성된 테마 `riso`. 파랑과 분홍 잉크로 찍은 리소그래프 인쇄물 모양이다. 커서 둘레에 망점이 돋고, 누르면 그 자리에서 번져 두 잉크가 겹친 보라가 된다. 고르는 것과 알림, 말풍선에서는 두 색이 따로 와서 겹치고, 떠 있는 창에는 망점 그림자가 진다. 움직임 줄이기를 켜면 끝난 모양만 보인다. 망점은 Chrome, Edge, Firefox와 27.3부터의 Safari에서 보이고, 그보다 낮은 Safari에서는 점 없이 같은 색과 모양이다. 글꼴은 `pretendard`를 설치하고 `@thewrong/ui/themes/riso-fonts.css`로 불러온다.
- 테마가 `Modal`, `Drawer`, `BottomSheet`, `ModalSubView`, `CommandPalette`, `AppShell`의 패널과 백드롭에도 `closing`으로 닫는 움직임을 넣을 수 있다. 컴포넌트가 정한 시간보다 길어도 끝까지 보인 뒤에 사라진다. `Popover`와 `ActionToast`의 `closing`도 같은 방식이 됐다. `ActionToast`는 닫은 지 1초가 되면 움직임이 남아 있어도 사라진다.
- 커서를 따르는 테마를 만들 수 있다. 테마가 `--motion-track`과 `--track-pointer`를 켠 요소에는 커서의 자리가 `--pointer-x`와 `--pointer-y`로, 누른 자리가 `--press-x`와 `--press-y`로 적히고, 누를 때마다 `data-press`가 `a`와 `b`로 번갈아 바뀐다. 켜지 않은 테마에서는 아무것도 적지 않는다.
- 이름표 `speed-dial-label`.

### 바뀐 것

- `Modal`, `Popover`, `ActionToast`와 백드롭의 여닫는 움직임을 CSS로 옮겼다. 테마나 앱이 `animation`을 적으면 원래의 움직임을 대신한다. `Popover`는 닫힐 때 0.15초가 아니라 `Menu`처럼 0.1초에 사라지고, `ResponsiveOverlay`가 시트에서 모달로 바뀔 때 모달의 여는 움직임이 돈다. 여는 도중에 닫거나 닫는 도중에 다시 열면, 있던 모습에서 이어지지 않고 `Menu`처럼 그 움직임의 처음부터 돈다. `Popover`, `Toolbar`, `ActionToast`만 쓰면 `motion`을 설치하지 않아도 된다.
- 움직임 줄이기를 켜면 테마가 `closing`에 적은 움직임을 기다리지 않고 바로 사라진다. `toast`는 예외라 그 안에 넣은 움직임을 테마가 직접 끈다.

### 고친 것

- 자리가 없어 반대쪽으로 뒤집혀 열리는 `Menu`, `Select`, `Popover`, `Tooltip`이 처음 쪽의 움직임으로 시작하던 것을 고쳤다. 쪽마다 다른 움직임을 넣은 테마에서 끝에 튀어 보일 수 있었다.
- 테마가 `closing`에 `forwards` 없이 적은 움직임이 끝난 뒤, 사라지기 전에 한 장면 다시 보이던 것을 고쳤다. `Drawer`, `BottomSheet`, `ModalSubView`는 컴포넌트의 움직임이 더 길면 지금도 `forwards`를 함께 적어야 한다. 닫은 뒤 1초 동안 남는 `toast`에는 늘 적는다.
- `dither`에서 스크롤 영역 바로 안에 넣은 스크롤 영역의 막대가 움직이지 않던 것을 고쳤다. 한 영역에 하나까지 움직인다.
- `jelly`의 스크롤 영역 바로 안에 다른 테마를 넣으면 스크롤할 때 그 안쪽까지 다시 계산하던 것을 고쳤다. 모양은 같다.

### 앱에서 바꿀 것

`modal`, `popover`, `action-toast`나 백드롭에 `animation`을 직접 적은 테마와 앱에 해당한다. 전에는 컴포넌트의 옅어지고 커지는 움직임이 함께 돌았고, 이제는 적은 것만 돈다. 열 때의 것만 적으면 닫을 때는 움직이지 않고 바로 사라지므로 `closing`도 함께 적는다. 원래의 움직임도 함께 돌게 하려면 그 이름을 앞에 적는다.

```ts
popover: { base: { animation: "ui-pop-in 150ms, my-glow 400ms" }, closing: { animation: "ui-pop-out 100ms forwards" } }
```

## 0.21.0

### 새로 생긴 것

- `ActionToast`는 닫히는 동안 `closing` 상태가 붙는다.
- 완성된 테마 `dither`. 가지색의 각진 모양이고, 채우는 것과 띄우는 것이 4px 칸으로 켜지고 꺼진다. 버튼을 누르면 손끝에 칸이 모였다가 물결로 번지고, 슬라이더와 진행률의 채움, 스크롤 막대의 끝은 늦게 따라온다. 움직임 줄이기를 켜면 바로 바뀐다. 글꼴은 `pretendard`를 설치하고 `@thewrong/ui/themes/dither-fonts.css`로 불러온다.
- 이름표 `collapsible`과 `collapsible-content`. `collapsible`에 `expanded` 상태가 있다. `ChatMessageList`에 새로 도착한 `chat-message`에는 도착하는 움직임이 끝날 때까지 `new` 상태가 붙는다.

### 바뀐 것

- `jelly`에 빠져 있던 스크롤바를 더했다. 회색 막대 대신 분홍 젤리이고, 스크롤하면 지나온 쪽으로 늘어나며 방울이 떨어지고 멈추면 다시 붙으며 출렁인다. 방울의 양은 `--splash-drops`를 따른다. 스크롤바의 폭이 8px에서 14px로 늘어, 스크롤이 생기는 상자의 안쪽이 그만큼 좁아진다. 움직임은 스크롤 타임라인을 지원하는 브라우저에서만 보이고, Firefox에서는 색만 바뀐다. 낮은 상자, 바로 안쪽이나 바로 옆의 요소가 100개를 넘는 상자(항목이 많은 `Select` 등), 움직임을 줄인 화면에서는 모양만 같다. 앱이 스크롤 영역에 적은 `transition`과 바로 바깥 요소에 적은 `animation`은 그대로 돌고, 그때도 막대는 모양만 같다.
- 테마를 CSS로 바꿀 때의 대비 검사가 `var(--brand, var(--color-bg-surface))`처럼 대신 쓸 색을 함께 적은 값을 그 색으로 잰다. 전에는 계산할 수 없다고 알렸다. 이제 대비가 낮으면 그 비율을 알린다.

### 고친 것

- 고대비 모드에서 `<html class="ui-scrollbar">`로 켠 페이지 전체의 스크롤 막대가 보이지 않던 것을 고쳤다. 모든 테마가 같다.
- `paper` 테마의 다크에서 보낸 말풍선, 툴팁, 토스트 안에 넣은 글이 거의 보이지 않던 것을 고쳤다. 밝은 쪽지에 분필색 글이 놓이던 것이 까닭이라, 셋 다 다크에서는 어두운 바탕에 밝은 글자다. 말풍선과 토스트는 노란 분필을 옅게 문지른 자리이고, 툴팁은 짙은 초록에 분홍 분필로 줄을 둘렀다. 라이트의 모양은 그대로다.
- `jelly`를 짙은 `accent`로 이어받으면 라이트의 보낸 말풍선, 툴팁, 토스트에 넣은 글이 묻히던 것을 고쳤다. 이 셋은 강조색을 그대로 쓰는 대신, 원래의 분홍만큼 밝고 옅게 한 색에 어두운 글자를 쓴다. 밝은 강조색도 선명하면 조금 옅어진다. `accent`를 바꾸지 않은 `jelly`의 모양은 그대로다. 전처럼 강조색 그대로 칠하려면 `tokens`에 `"--color-bg-tooltip": ["var(--color-primary)", "#5c3440"]`을 적는다.

### 앱에서 바꿀 것

`paper`나 `jelly`에서 보낸 말풍선, 툴팁, 토스트의 색을 앱이 직접 바꾼 경우에 해당한다. 바탕과 글자색이 함께 바뀌어, 전에 적은 색과 어긋나면 글이 묻힌다.

- `paper`에서 다크에도 밝은 바탕이나 어두운 글자색이 걸리게 적었으면(두 모드에 색 하나를 적은 것도 그렇다), 다크의 바탕을 어두운 색으로, 글자를 밝은 색으로 고친다. 이어받은 테마에 적었든 앱의 CSS에 적었든 같다.

  ```ts
  "chat-bubble": { "side:sent": { backgroundColor: ["#ffd1dc", "#5a3a44"] } }
  ```

  말풍선과 툴팁은 바탕과 글자색을 둘 다 바꿨으면 그대로 두어도 된다. 토스트는 둘 다 바꿨어도 고친다. 글은 `color`가 아니라 `--color-fg-toast`를 따르고, 아이콘과 닫기 버튼의 색도 다크에서 밝아졌기 때문이다.

  ```ts
  toast: { base: { "--color-bg-toast": ["#ffd1dc", "#5a3a44"], "--color-fg-toast": ["#222222", "#eef1e6"] } }
  ```

- `jelly`를 짙은 `accent`로 이어받고 `components`나 CSS에서 셋의 바탕이나 글자색을 바꿨으면, 그 자리에 토큰 두 개를 함께 적는다. 전과 같아진다. 라이트의 바탕이 밝아지고 글자가 어두워졌다. 테마의 `tokens`나 `conditions`에 적은 것은 고치지 않아도 된다.

  ```ts
  "chat-bubble": { "side:sent": { "--color-bg-tooltip": "#1e3a8a", "--color-fg-tooltip": "#ffffff" } }
  ```

`jelly`에서 `ui-scrollbar`를 붙인 앱의 스크롤 영역과 그 바로 바깥 요소에 아래를 쓰는 경우에도 해당한다. 막대가 그 두 요소에 전환과 끝나지 않는 애니메이션을 건다.

- `getAnimations()`의 `finished`를 모두 기다렸으면, `animation.timeline === document.timeline && Number.isFinite(animation.effect?.getComputedTiming().endTime)`으로 끝나는 것만 거른다.
- `transition*`과 `animation*` 이벤트를 `propertyName`이나 `animationName`을 보지 않고 받았으면, 앱의 것만 다루게 고친다.

## 0.20.0

### 새로 생긴 것

- 완성된 테마 `paper`. 갱지에 인쇄한 시험지와 관공서 서식 모양이고, 다크는 칠판이다. 고른 칸은 색연필 동그라미와 형광펜, 스위치는 색연필로 칠한 동그라미, 토스트는 포스트잇으로 보인다. 손으로 그은 표시와 버튼, 입력칸, 메뉴, 대화상자의 테두리에는 색연필(다크는 분필)의 결이 있다. 글자와 아이콘은 잉크가 번진 것처럼 외곽선이 거칠다. 글꼴은 `@fontsource-variable/noto-serif-kr`와 `@fontsource/nanum-pen-script`를 설치하고 `@thewrong/ui/themes/paper-fonts.css`로 불러온다. 거친 본문 글꼴 Paper Myeongjo가 패키지에 들어가 내려받는 크기가 0.8MB에서 6.6MB로 커진다. 앱의 번들에는 `paper-fonts.css`를 불러올 때만 들어간다.
- 완성된 테마 `jelly`. 무광 연분홍 젤리 모양이고, 누르거나 고르면 출렁이며 방울이 튄다. 입력칸은 포커스하면 옅은 분홍 띠가 부풀고, 새로 더한 태그와 파일, 도착한 말풍선은 부풀며 나타난다. 움직임 줄이기를 켜면 이 움직임이 모두 꺼진다. 글꼴은 `pretendard`를 설치하고 `@thewrong/ui/themes/jelly-fonts.css`로 불러온다.
- 차트 `BarChart`, `LineChart`, `PieChart`. `@thewrong/ui/chart`에서 가져온다. 막대와 선은 짚거나 방향키로 옮기면 그 자리의 값을 보이고, 스크린리더에는 같은 값을 표로 읽어 준다. 원은 값과 비율을 옆의 목록에 늘 적는다. 외부 차트 라이브러리를 쓰지 않는다.
- 차트 색 토큰 `--color-chart-1` ~ `--color-chart-6`. `accent`나 `neutral`을 정한 테마에서는 `defineTheme`이 강조색에 맞춰 만들고, `tokens`로 바꿀 수 있다. `--chart-line-width`와 `--chart-dot`은 선 굵기와 도트의 크기를 정한다.
- 테마가 움직임에 쓸 수 있는 값을 컴포넌트가 적는다. 고른 칸과 짚은 항목의 자리, 슬라이더와 진행률의 값, 별점, 떠 있는 것이 뜬 쪽, 시트를 끌어 내린 거리 등이다. 고른 칸의 자리처럼 재는 일이 무거운 것은 테마가 `--motion-track`을 켰을 때만 적는다. 이름과 뜻은 `docs/components/theme.md`의 "테마가 움직임에 쓸 수 있는 값"에 있다. 지금 있는 테마의 모양은 그대로다.
- `Select`, `MultiSelect`의 목록과 `Tooltip`에 닫히는 애니메이션을 넣을 수 있다. 테마의 `select-panel`과 `tooltip`에서 `closing`에 적는다. 적지 않으면 전처럼 바로 사라진다.
- `jelly`에서 튀는 방울의 양을 정하는 토큰 `--splash-drops`. 0은 없음, 1은 조금(기본), 2는 많이다. 앱의 `:root`나 `ThemeScope`에서 바꾼다. 다른 테마에서는 0이고 화면이 그대로다.
- `defineTheme`의 `css`. `components`로 적을 수 없는 `@keyframes`나 브라우저가 그리는 부품의 모양을 CSS로 적는다. 선택자에 `:theme`을 붙여 그 테마 안에만 걸리게 한다.
- 이름표 `select-list`, `rating-star`, `rating-star-fill`, `splash`. `checkbox`에 `color` 조건.

### 고친 것

- 고대비 모드에서 테마가 고른 메뉴와 목록, 달력의 날짜에 깐 배경 그림을 뺀다. `rpg`의 고른 목록 앞 ▶가 함께 사라지고 시스템의 강조색으로 보인다. 비활성 라디오와 스위치의 표시도 테마에 따라 흐려지지 않는다.
- 움직임을 줄인 기기에서 진행률을 모르는 `Progress`가 다 찬 막대와 똑같이 보이던 것을 고쳤다. `rpg` 테마와, 고대비 모드의 모든 테마에서 그랬다.
- 비활성 `SegmentedCodeInput`의 칸이 평소와 똑같이 보이던 것을 고쳤다. 이름표 `segmented-code-input-cell`에 `disabled` 상태를 더했다.
- `Kbd`의 글자가 칸의 위쪽으로 치우쳐 보이던 것을 고쳤다. 버튼 안에 넣는 `mini` 크기에서 두드러졌다. CSS `text-box`를 지원하지 않는 브라우저에서는 그대로 보인다.
- `SearchBox`의 "완전일치" 토글이 아이콘을 바꾼 테마(`ink`, `carrot`, `terminal`, `rpg`)에서 키보드 포커스를 표시하지 않던 것을 고쳤다.
- `Modal`, `Drawer`, `BottomSheet`, `AppShell`의 모바일 메뉴 안에서 연 `Menu`와 `ContextMenu`에서 ESC를 누르면 메뉴를 담은 창까지 닫히던 것을 고쳤다. 메뉴만 닫히고, 한 번 더 누르면 창이 닫힌다.
- `Carousel`의 슬라이드 목록에 키보드로 포커스하면 선이 슬라이드에 가려 거의 보이지 않던 것을 고쳤다. 선을 슬라이드 위에 그리고, 사진 위에서도 보이게 안쪽에 바탕색 선을 겹친다.
- 고대비 모드에서 입력칸의 오류가 평소와 똑같이 보이던 것을 고쳤다. `Input`, `Textarea`, `Select`, `MultiSelect`, `NumberInput`, `DateInput`, `Autocomplete`, `TagInput`, `SegmentedCodeInput`, `FileInput`, `CheckboxGroup`의 테두리가 겹줄로 바뀐다.
- 고대비 모드에서 `Chip`과 `FileInput`에 마우스를 올리거나 `FileInput`에 파일을 끌어 오면 테두리가 강조색으로 바뀐다. 라벨을 윗선에 끼운 입력칸에서 선이 라벨을 가로지르던 것도 고쳤다.
- 고대비 모드의 `terminal` 테마에서 고르지 않은 체크박스의 칸이 보이지 않던 것을 고쳤다.
- `BottomSheet`가 순식간에 사라지던 것을 고쳤다. 손잡이로 끌어 닫으면 놓은 자리에서 이어서 내려간다. `ResponsiveOverlay`의 시트와, 모바일에서 시트로 열리는 날짜 선택, `SearchBox`, 표의 프리셋도 함께 바뀐다.
- `SegmentedControl`과 `Radio`를 마우스로 고를 때, `RangeSlider`를 마우스로 끌 때 포커스 링이 뜨던 것을 고쳤다. 키보드로 옮기면 그대로 보인다.
- `MonthPicker`와 `MonthRangePicker`에서 해를 넘기면, 앞의 해에서 고른 달의 색이 새로 보이는 해의 같은 달에 잠깐 남아 있던 것을 고쳤다.

### 앱에서 바꿀 것

- `Carousel`의 슬라이드를 담은 요소가 `data-ui="carousel"`의 바로 아래가 아니라 한 칸 안쪽에 있다. `> div`로 고르던 앱의 CSS만 `[data-ui="carousel"] [role="group"][tabindex="0"]`으로 고친다.
- `npx @thewrong/ui theme`이나 `buildThemeCss`로 미리 만들어 둔 테마 CSS에는 차트 색이 없어 기본 색으로 보인다. 차트를 쓰면 다시 만든다.
- 테마의 대비 검사가 차트 색도 본다. `tokens`로 바탕색만 바꾼 테마는 `buildThemeCss().problems`와 `npx @thewrong/ui theme`의 경고가 늘 수 있다. CSS는 그대로 만들어진다. `accent`를 적어 차트 색을 바탕에 맞추거나 `--color-chart-*`를 직접 적으면 사라진다.
- `BottomSheet`가 닫히는 시간이 0.2초에서 0.4초로 늘었다. 닫힌 뒤의 화면을 정해 둔 시간만큼 기다려 확인하던 테스트는 시트가 사라질 때까지 기다리게 고친다.
- `Select`, `MultiSelect`의 목록과 `Tooltip`은 자리를 `transform` 대신 `left`와 `top`으로 잡는다. 인라인 `transform`을 읽어 자리를 확인하던 곳만 `getBoundingClientRect()`로 고친다.
- 마우스로 골랐을 때의 포커스를 직접 나타내려면 `:focus-visible` 대신 `:focus`를 쓴다.

## 0.19.0

### 고친 것

- 검색되는 `Select`를 열자마자 글자를 치면, 화면이 늦게 그려질 때 먼저 친 글자가 사라지던 것을 고쳤다.
- 접힌 `Collapsible`, `AccordionTable`의 펼침 행, 모바일의 `Toolbar.Summary` 안으로 Tab이 들어가던 것을 고쳤다.
- `Accordion`을 펼치자마자 안쪽 입력칸으로 포커스를 옮기면 무시되던 것을 고쳤다.
- 표의 페이지 이동 줄이 좁은 화면이나 어중간한 폭(기본 테마에서 640~820px쯤)에서 밖으로 넘치던 것을 고쳤다. 번호의 개수를 페이지 입력과 테마의 글꼴까지 셈해 정한다. `Pagination`을 따로 쓸 때도, 내용에 맞춰지는 부모 안에 두거나 옆에 버튼이 생기면 넘치던 것을 함께 고쳤다. 줄이 640~799px일 때는 키보드 안내 버튼에 포커스가 있어도 안내 글을 펼치지 않는다.
- `useInfiniteScroll`과 그것을 쓰는 표가, 행이 늘자마자 끝까지 내리면 가끔 다음 행을 부르지 않고 멈추던 것을 고쳤다.
- `ChatMessageList`가 끊어 내려가는 테마에서 바닥보다 1px쯤 덜 내려갈 수 있던 것을 고쳤다.
- `AccordionTable`이 `hasPreviousPage`, `hasNextPage`, `showTotalCount`, `enablePageJump`를 받고도 쓰지 않던 것을 고쳤다.
- 표의 너비 조절 손잡이가 동작하지 않는 더블 클릭을 안내하던 것을 고쳤다.

### 앱에서 바꿀 것

- **함께 동작하던 이전 이름을 없앴다.** 새 이름으로 바꾼다. 인자와 동작은 그대로다. 남은 곳은 타입 검사에서 오류로 나오지만, props를 객체에 담아 펼쳐 넘기는 곳(`{...props}`)은 나오지 않으므로 이름으로 찾아 고친다.

  | 없앤 이름 | 새 이름 | 컴포넌트 |
  |---|---|---|
  | `isOpen` | `open` | `Modal`, `StandardModal` |
  | `onChange(value)` | `onValueChange(value)` | `Select`, `MultiSelect`, `DecimalInput`, `SegmentedControl`, `SegmentedCodeInput` |
  | `onChange(checked)` | `onCheckedChange(checked)` | `TableCheckbox` |
  | `inputSize`, `selectSize`, `textareaSize` | `size` | `Input` 계열, `Select`, `MultiSelect`, `Textarea`, `EditableText` |
  | `sm`, `md`, `lg` | `small`, `medium`, `large` | `LoadingSpinner`, `InlineSpinner`, `Spinner` |

  `Input`과 `Textarea`의 `onChange(event)`는 그대로다. `Input`에 숫자 `size`와 `inputSize`를 함께 주던 곳은 `size`에 크기 이름을 주고, 폭은 `containerProps`로 정한다.
- 표 컬럼의 `sortDirection`과 `onSort`를 없앴다. 전부터 읽지 않던 값이라 지우기만 한다. 정렬은 `enableSorting`, `serverSideSorting`, `useTableSort`로 정한다.
- `AccordionTable`의 `data-ui="table-footer"`가 테두리와 여백이 있는 바깥 상자에서 그 안의 줄로 옮겨졌다. `PaginatedTable`과 같은 자리다. 이 이름표로 테두리나 배경을 바꾸던 앱만 확인한다.
- `Pagination`의 버튼이 `data-ui="pagination"`의 바로 아래가 아니라 두 칸 안쪽에 있다. `> button`으로 고르던 앱의 CSS만 `[data-ui="pagination-button"]`으로 고친다. 전체가 1쪽이면 버튼이 전처럼 바로 아래에 있으므로 단계를 세어 고르지 않는다. `className`으로 준 간격과 정렬은 그대로 듣고, `flex-wrap`과 `flex-col`은 듣지 않는다.
- 글이나 폭 100%인 입력칸처럼 줄어들 수 있는 요소와 나란히 둔 `Pagination`은 전보다 번호가 적게 보일 수 있다. 번호를 먼저 다 보이려면 그 요소에 `flex: 1; min-width: 0`을 준다.
- `Collapsible`이나 `AccordionTable`의 펼친 행을 그 안쪽의 버튼으로 접으면 포커스가 `body`로 빠진다. 접힌 버튼에 남아 있던 포커스다. 접을 때 앱이 바깥의 요소로 옮긴다.
- 접힌 `Accordion`의 내용을 `visibility: hidden` 대신 `inert`로 막는다. 접힌 내용을 Playwright의 `toBeHidden()`으로 확인하던 앱의 테스트는 머리글 버튼의 `aria-expanded`로 확인한다.

## 0.18.0

### 새로 생긴 것

- `LocaleProvider`: 달력의 요일, 표의 페이지 줄, 빈 목록 안내, 스크린리더가 읽는 이름처럼 컴포넌트가 스스로 쓰는 글의 언어를 정한다. 영어(`en`)와 한국어(`ko`)가 들어 있고, 펼쳐서 일부만 바꾸거나 다른 언어를 만들 수 있다. 표의 페이지 줄처럼 지금까지 prop으로 바꿀 수 없던 글도 바뀐다. 표의 헤더와 컬럼 설정에서 컬럼을 끌어 옮길 때 스크린리더가 읽는 안내는 아직 영어로만 나온다.
- 영어 README와 MIT `LICENSE` 파일. 한국어 README는 `README.ko.md`로 옮겼다.

### 고친 것

- `npx @thewrong/ui doctor`가 완성된 테마(`themes/terminal.css` 등)를 불러오는 줄을 없는 경로라고 알리던 것을 고쳤다.
- `TypingDots`가 `terminal`과 `rpg` 테마에서 멈춰 있던 것을 끊어 움직이게 고쳤다. 다른 테마는 `--ease-pulse`로 정한다.
- `TypingDots`가 떠 있는 동안 테마를 바꾸면 멈추거나, `terminal`과 `rpg`에서도 이전 테마처럼 부드럽게 움직이던 것을 고쳤다.
- `TypingDots`와 `Chat`에는 이제 `motion`이 필요 없다. 이 둘 때문에만 설치했으면 지워도 된다.

### 앱에서 바꿀 것

- **컴포넌트가 스스로 쓰는 글의 기본값이 한국어에서 영어로 바뀌었다.** 한국어 앱은 가장 바깥을 감싼다. 지금까지와 같은 글이 나온다. `ToastProvider`를 쓰면 예제처럼 안쪽에 둔다. 밖에 두면 토스트의 닫기 버튼이 영어로 남는다.

  ```tsx
  import { LocaleProvider, ko } from "@thewrong/ui/locale-provider";
  import { ToastProvider } from "@thewrong/ui/toast";

  <LocaleProvider messages={ko}>
    <ToastProvider>
      <App />
    </ToastProvider>
  </LocaleProvider>
  ```

- 화면 글이나 `aria-label`로 요소를 찾는 앱의 테스트도 같은 `LocaleProvider`로 감싸서 그린다.
- `Toolbar.Summary`의 `totalUnit`은 기본값이 없다. 한국어에서만 "건"이 붙는다.
- `DEFAULT_DATE_RANGE_PRESETS`의 `label`이 영어다. `SearchBox`에 그대로 넘기면 `LocaleProvider`의 언어로 보이고, `label`을 직접 읽어 쓰던 곳만 고친다. 프리셋을 펼쳐 `range`만 바꾼 앱은 `LocaleProvider`로 감싸도 영어 `label`이 그대로 보이므로 `label`도 함께 적는다.
- `motion: "none"`인 테마에서도 `TypingDots`가 `Skeleton`처럼 움직인다. 끊어 움직이게 하려면 `--ease-pulse`를 `steps(2)`로 둔다. 사용자가 움직임 줄이기를 켜면 멈춘다.

## 0.17.0

### 새로 생긴 것

- `LoadingOverlay`: 빈 폼을 그려 둔 채 그 위를 반투명한 덮개와 스피너로 덮는다. 덮인 동안 내용을 누르거나 포커스할 수 없고, 0.2초 안에 끝나면 덮개를 그리지 않는다.
- `Modal`, `StandardModal`, `Drawer`, `BottomSheet`, `ResponsiveOverlay`의 `loading`과 `loadingMessage`: 본문만 덮는다. 닫기 버튼과 취소는 그대로 쓸 수 있고, `StandardModal`의 주 액션은 비활성이 된다.
- `SplitPane`: 경계를 끌어 크기를 바꾸는 두 칸. 옆이나 위아래로 나누고 겹쳐 쓸 수 있다. 키보드로도 옮기고, 두 번 누르면 처음 크기로 돌아간다.
- `useConfirm`, `ConfirmDialog`: 지우거나 버리기 전에 한 줄로 묻는다. 처음 포커스는 취소에 있고, 처리하는 동안 닫히지 않으며, 실패하면 그 안에서 알린다.
- `TruncatedText`: 자리가 모자라면 말줄임하고, 잘렸을 때만 툴팁으로 전체를 보인다.
- `StatusText`: "저장됨", "연결 끊김"처럼 진행과 결과를 알리는 한 줄. 바뀌면 스크린리더가 읽는다.
- `rpg` 테마: 옛날 RPG의 메뉴창. 한글과 영문을 도트 글꼴(Neo둥근모)로 적고, 창에 이중 테두리를 두르고, 고른 항목 앞에서 ▶가 까딱인다. 다크는 남색 창, 라이트는 흰 창이다. 글꼴은 `@kfonts/neodgm`을 설치하고 `themes/rpg-fonts.css`로 불러온다.
- 테마의 `input`, `select` 이름표에 `floating` 상태: `labelMode="floating"`일 때만 모양을 바꾼다. 테두리를 그림으로 그리는 테마가 라벨 자리의 선을 비울 때 쓴다.
- 테마의 이름표 `code-diff-lines`(`CodeDiff`의 줄번호와 코드)와 `date-input-label`(`DateInput`의 라벨).
- 문서 [화면 구성](docs/patterns.md): 설명 글, 버튼, 쓸 수 없는 설정, 재확인, 안내 메시지, 배지, 로딩을 화면에 놓는 기준. `npx @thewrong/ui docs patterns`로도 본다.
- `Tooltip`으로 꺼진 버튼이나 입력칸을 감싸면 꺼진 이유를 알릴 수 있다. 마우스를 올리거나, Tab으로 옮겨 가거나, 터치로 누르면 열리고 스크린리더도 읽는다.
- `Tooltip`의 `className`: 감싼 요소의 클래스. 폭을 채우는 입력칸을 감쌀 때 `w-full`을 준다.
- `InfoTooltip`의 `aria-label`: 물음표의 이름. 기본값은 "도움말"이다.
- `useFocusTrap`이 `focusInside`와 `restoreFocus`를 돌려준다.
- `useFocusTrap`의 `initialFocus: false`: 포커스를 옮기지 않고, 사용자가 안으로 들어왔다가 닫을 때만 돌려준다.

### `terminal` 테마

- 로딩 덮개는 흐림 대신 점무늬로 덮고, 테두리 있는 상자에 스피너와 문구를 담는다.
- `SplitPane`의 경계는 한 줄이고, 잡으면 두 줄이 된다. 16px씩 끊어 끌린다.
- `StatusText`는 아이콘 대신 `[ OK ]`, `[WARN]`, `[FAIL]`, `[INFO]`로 시작한다.
- `Popover`, 날짜·월·시각 피커, `SpeedDial`의 이름표에 흐린 그림자가 남아 있던 것을 고쳤다. 메뉴나 모달처럼 번지지 않는 네모 그림자가 오른쪽 아래로 진다.

### 고친 것

- `Text`와 `Heading`의 `maxLines`를 2 이상으로 주어도 표의 셀과 목록 안에서 한 줄로 잘리던 것을 고쳤다. 이때 띄어쓰기 없는 긴 글도 줄을 바꾼다.
- Windows 고대비 모드에서 아이콘을 바꾼 테마(`terminal`, `ink`, `carrot`)의 고른 메뉴와 눌린 버튼의 아이콘이 사라지던 것을 고쳤다.
- 모달 위에 띄운 확인에서 두 모달을 한꺼번에 닫으면 포커스가 사라지던 것을 고쳤다. 처음에 모달을 연 버튼으로 돌아간다. `ModalSubView`와 그 위의 확인을 함께 닫을 때도 같다.
- `InfoTooltip`이 마우스를 올려야만 열리던 것을 고쳤다. 누르거나 키보드로 포커스해도 열린다. 화면 끝이나 넘친 부분을 자르는 상자 안에서도 잘리지 않는다.
- `ActionToast`가 떠도 키보드 포커스가 뒤의 화면에 남던 것을 고쳤다. 입력칸이나 첫 버튼으로 옮겨 가고, Tab이 토스트 안에서 돌고, 닫으면 원래 자리로 돌아온다. `backdrop: false`이면 하던 일을 막지 않도록 입력칸이 있을 때만 옮기고 가두지 않는다. 사용자가 들어와 닫으면 들어오기 전 자리로 돌아간다.
- `ActionToast`의 메시지가 스크린리더의 설명으로 이어진다.
- `DateRangePicker`에서 고른 기간 안에 든 오늘과 앞뒤 달의 날짜가 바탕에 묻혀 읽기 어렵던 것을 고쳤다. 기간 안의 오늘은 본문색 굵은 글자로 보이고, 앞뒤 달에서는 기간의 띠가 옅어진다.

### 앱에서 바꿀 것

- `InfoTooltip`에 `@floating-ui/react`가 필요하다.
- `InfoTooltip`의 물음표가 버튼이 되어 키보드 포커스를 받는다. 버튼이나 링크 안에 넣었으면 밖으로 옮긴다.
- `InfoTooltip`의 내용은 열린 동안만 `body`에 그린다. 부모 요소를 거쳐 `info-tooltip-content`의 모양을 바꾸던 CSS는 닿지 않으므로 부모를 뺀다. 스크린리더용 사본도 함께 그리므로 `content`에 `id`를 넣지 않는다.
- 이미 `Tooltip`으로 감싼 꺼진 버튼과 입력칸에도 Tab이 멈춘다. 툴팁의 내용이 이름뿐이면 꺼진 동안에는 이유로 바꾼다.
- `npx @thewrong/ui init`으로 앱의 `AGENTS.md`에 지침을 넣었다면 다시 실행한다. 화면 구성 문서의 안내가 더해진다.
- `ActionToast`의 `actions`에서 첫 버튼이 포커스를 받는다. 하던 일을 바꾸는 버튼이 먼저 있으면 취소를 앞으로 옮긴다.
- 지우거나 버리는 확인은 모달 위라도 `ActionToast` 대신 `useConfirm`으로 묻는다. `ActionToast`는 잃는 것이 없는 짧은 질문에 쓴다. 꼭 바꿔야 하는 것은 아니고 권하는 방법이 달라졌다.
- 꺼진 버튼의 이유를 보이려고 직접 만든 요소(`tabIndex`나 `role`을 준 감싸는 요소, 숨긴 설명)가 있으면 `Tooltip`만 남긴다. 두 번 읽힌다.

## 0.16.1

### 새로 생긴 것

- `BottomSheet`: 화면 아래에서 올라오는 시트. 화면 폭과 상관없이 언제나 시트다.
- `ResponsiveOverlay`: 넓은 화면에서는 모달이나 드로어, 640px 미만에서는 바텀시트. `variant`로 `modal`, `standard-modal`, `drawer`를 고른다.
- `ModalActions`: `StandardModal`의 저장·취소 버튼 줄. `Modal`, `Drawer`, `BottomSheet`의 `footer`에 넣는다.
- `Drawer`의 `footer`와 `subView`.
- `--motion-steps` 토큰: 자리를 옮기는 움직임을 몇 번에 끊을지 정한다. `Drawer`, `BottomSheet`, `ModalSubView`, 날짜 선택 시트, `Carousel`, 대화의 "맨 아래로", 표의 프리셋 표시와 컬럼 끌기가 따른다.
- Windows 고대비 모드(forced-colors)를 모든 컴포넌트가 따른다. 배경색으로만 그리던 스위치, 진행 막대, 슬라이더, 고른 항목과 그림자로 그리던 포커스 표시를 시스템 색으로 다시 그린다. `styles.css`와 `tokens.css`에 모두 들어 있다.
- `--ease-spin`, `--ease-pulse`, `--ease-ping`, `--ease-progress` 토큰: 끝없이 도는 움직임의 속도 곡선.
- `DatePicker`, `DateRangePicker`, `DateInput`의 `min`, `max`, `isDateDisabled`: 고를 수 있는 날짜를 정한다. `MonthPicker`와 `MonthRangePicker`는 `min`, `max`를 받는다.
- 달력을 키보드로 움직인다. 화살표로 하루나 한 주, Home·End로 주의 처음과 끝, PageUp·PageDown으로 달, Shift와 함께 누르면 해를 옮긴다. 월은 화살표로 한 달이나 네 달, PageUp·PageDown으로 해를 옮긴다. Tab은 날짜나 월 가운데 한 칸에만 멈춘다.
- `DateInput`의 `disabled`, `readOnly`, `name`, `required`, `ref`. 나머지 입력 속성도 안쪽 `<input>`에 붙는다.
- 달력에 오늘을 표시한다.

### `terminal` 테마

- 바텀시트, 드로어, 서브뷰, 날짜 선택 시트가 여섯 번에 끊어져 여닫힌다. 시트를 덜 끌고 놓았을 때도 끊어져 돌아간다.
- 버튼과 `Autocomplete`의 로딩, `Skeleton`, `StatusDot`, 끝을 모르는 `Progress`, 선택 목록을 불러오는 점이 끊어져 움직인다.
- 대화의 "맨 아래로", 표의 프리셋 표시와 컬럼 끌기도 끊어져 움직이고, `LevelMeter`의 칸은 바로 켜지고 꺼진다.

### 고친 것

- `ThemeScope`로 감싼 곳에서 연 모달, 드로어, 시트가 페이지 전체 테마의 움직임을 따르던 것을 고쳤다.
- 열어 둔 채 화면 폭이 바뀌면 시트가 작아지거나 화면 밖으로 밀리던 것을 고쳤다.
- 마우스로 시트를 한 번 끌었다 놓으면 다음부터 끌리지 않던 것을 고쳤다. Safari에서도 같다.
- `Select`에서 고르자마자 모달을 열면 포커스가 모달 밖에 남던 것을 고쳤다. 모달을 닫으면 `Select`로 돌아온다.
- `Tooltip`의 설명(`aria-describedby`)이 감싼 `span`이 아니라 안쪽 버튼에 이어져, 포커스하면 스크린리더가 읽는다. 원래 있던 설명은 남긴다.
- Firefox에서 `Slider`가 `snapPoints`에 붙었다가 손을 떼면 떨어지던 것과, 밖에서 손을 떼도 값 툴팁이 남던 것을 고쳤다.
- 비활성 `Checkbox`가 활성과 똑같이 보이던 것을 고쳤다. 상자와 라벨이 옅어진다.
- 고른 `Radio`의 점이 세로로 길쭉하던 것을 고쳤다.
- 오류 상태의 입력칸(`Input`, `Select`, `Textarea`, `NumberInput`, `SegmentedCodeInput`)도 포커스를 표시한다.
- 기본 테마에서 페이지와 카드 위의 글자, 상태 색 바탕의 글자 대비를 4.5:1 이상으로 맞췄다. 라이트의 힌트, 성공, 주의 글자가 진해지고 다크의 보조 글자가 밝아졌다. `success`와 `warning`(다크에서는 `info`도)으로 채운 배지의 글자는 흰색에서 짙은 색으로 바뀌었다.
- `carrot` 테마의 `Toolbar` 요약 항목도 배지처럼 파스텔 바탕 없이 테두리와 글자로 상태를 나타낸다.
- `Carousel`과 `virtualized` 표를 키보드로 스크롤할 수 있다. 표의 "페이지당 개수"와 검색 조건의 선택 상자에 이름이 붙었다. `TypewriterText`의 전체 글이 보통 글자로 읽힌다.
- `ChatMessageList`가 답변을 따라 내려간 직후에 위로 올리면 올린 것을 놓치고 다시 끌어내리던 것을 고쳤다.
- Safari에서 메시지를 여러 줄로 쓰거나 보내면 `ChatMessageList`가 바닥을 따라가지 않던 것을 고쳤다.
- `terminal`에서 답변이 길어지는 중에 대화의 "맨 아래로"를 누르면 중간에 멈추던 것을 고쳤다.
- 움직임 감소를 켜도 대화의 "맨 아래로"가 부드럽게 스크롤되던 것을 고쳤다.
- 날짜, 월, 시각 피커의 버튼을 감싸던 요소에 열림 상태가 붙어 axe에서 critical 오류가 나던 것을 고쳤다. 이제 감싸는 요소 없이 버튼에 바로 붙는다.
- 달력을 열면 고른 날로 포커스가 옮겨 가고, 닫으면 버튼으로 돌아온다. 모바일 시트는 포커스를 가둔다.
- `Modal` 안에서 피커를 열고 ESC를 누르면 피커만 닫힌다.
- 피커에서 고르자마자 모달을 열면 포커스가 모달 밖에 남거나, 모달을 닫은 뒤 사라지던 것을 고쳤다.
- `npx @thewrong/ui doctor`가 설치된 패키지의 버전을 끝자리까지 비교한다.
- 달을 넘길 때 달력의 높이가 바뀌어 버튼이 움직이던 것을 고쳤다.

### 앱에서 바꿀 것

- **`Modal`, `StandardModal`, `Drawer`는 모바일에서도 바텀시트로 바뀌지 않는다.** 지금처럼 바뀌어야 하는 곳은 `ResponsiveOverlay`로 옮긴다. 나머지 prop은 그대로 둔다.

  | 이전 | 이후 |
  |---|---|
  | `<Modal …>` | `<ResponsiveOverlay …>` |
  | `<StandardModal …>` | `<ResponsiveOverlay variant="standard-modal" …>` |
  | `<Drawer …>` | `<ResponsiveOverlay variant="drawer" …>` |

  `ResponsiveOverlay`는 이전 이름 `isOpen`을 받지 않으므로 `open`으로 적는다.
- `Drawer`의 `children`에 넣은 `ModalSubView`는 `subView`로 옮긴다. 그대로 두면 본문과 함께 스크롤된다. 서브뷰는 이제 본문만 덮고 드로어의 머리글은 그대로 보인다.
- `Drawer` 본문 안의 `position: fixed`와, 안쪽에 `position: relative`인 부모가 없는 `position: absolute`는 이제 화면이나 드로어가 아니라 본문을 기준으로 놓여 함께 스크롤된다. 바닥에 붙인 버튼 줄은 `footer`로 옮긴다. 드로어 전체를 덮던 로딩 막은 본문만 덮는다.
- 날짜 컴포넌트의 이전 이름을 지웠다.

  | 이전 | 이후 | 컴포넌트 |
  |---|---|---|
  | `onApply` | `onValueChange` | `DatePicker`, `DateRangePicker`, `MonthRangePicker`, `TimePicker` |
  | `onChange` | `onValueChange` | `MonthPicker`, `DateInput`, `TimeInput` |
  | `ariaLabel` | `aria-label` | `DateInput`, `TimeInput` |

- 날짜, 월, 시각 피커의 `children`에는 버튼 하나만 넣는다. 직접 만든 버튼은 받은 props와 `ref`를 안쪽 버튼에 넘겨야 한다. 감싸는 요소가 없어졌으므로 `TimePicker`의 `referenceClassName`도 지웠다. 폭은 버튼에 준다.
- 모바일의 날짜, 월, 시각 시트는 `BottomSheet`로 바뀌어 제목과 닫기 버튼이 보인다. 테마에서 `picker-panel`의 `sheet`와 `picker-backdrop` 이름표는 `bottom-sheet`, `bottom-sheet-backdrop`으로 바꾼다. `picker-apply`, `picker-cancel`은 없어지고 `button`을 따른다.
- `@floating-ui/react`는 0.26.28 이상이어야 한다.
- `picker-day-marker`는 고르지 않은 날에도 붙는다. 고른 날의 모양만 바꾸려면 `selected`에 적는다.
- `useBottomSheetDrag`가 `dragControls`, `handleDragEnd`, `startDrag` 대신 `sheetProps`와 `handleProps`를 돌려준다. 각각 시트와 손잡이에 펼친다.
- 테마에서 `modal-handle`, `drawer-handle` 이름표는 `bottom-sheet-handle`로 바꾼다. 바텀시트일 때는 `modal`, `drawer`가 아니라 `bottom-sheet` 이름표가 붙으므로, 시트의 모양을 바꿨다면 그 규칙도 옮긴다.
- 테마 토큰 `--carousel-steps`는 `--motion-steps`로 바꾼다.
- `Tooltip`의 설명을 읽히려고 버튼에 `aria-describedby`나 숨긴 글을 따로 넣었다면 지운다. 두 번 읽힌다.
- `Select`에서 고른 뒤 모달을 여는 곳에 `setTimeout`이나 수동 `focus()`로 막아 둔 것이 있으면 지운다.
- `success`, `warning`, `info` 색으로 채운 자리에 흰 글자를 직접 적었다면 `text-fg-on-success`, `text-fg-on-warning`, `text-fg-on-info`로 바꾼다.
- CSS나 `defineTheme`의 `tokens`로 `--color-success`, `--color-warning`, `--color-info`를 직접 바꿨다면 그 위의 글자색 `--color-fg-on-success`, `--color-fg-on-warning`, `--color-fg-on-info`도 함께 정한다. 어두운 색으로 바꾼 자리에서는 기본 글자색을 읽기 어렵다. `defineTheme`의 `success`, `warning`, `info`로 정한 색은 글자색이 저절로 맞는다.
- `thewrong-ui theme`과 `buildThemeCss`가 상태 색과 툴팁, 토스트, 옅은 바탕 위 보조 글자의 대비도 검사한다. 직접 만든 테마에 경고가 새로 나올 수 있다.

## 0.16.0

### 새로 생긴 것

- 스크롤이 생기는 모든 자리와 `Textarea`의 스크롤바가 테마를 따른다. 표와 날짜 선택의 스크롤바도 같은 모양으로 맞췄다. Mac에서도 스크롤바가 항상 보인다.
- `--scrollbar-*` 토큰: 스크롤바의 굵기, 모서리, 색, 무늬를 테마에서 바꾼다.
- `ui-scrollbar` 클래스: 앱이 만든 스크롤 영역이나 페이지에 같은 스크롤바를 쓴다.

### `terminal`, `ink` 테마

- 스크롤바가 각진다. `terminal`은 점무늬 트랙 위에 막대를 그린다.

### 앱에서 바꿀 것

- 문서에 없던 내부 클래스 `scrollbar-table`과 `scrollbar-brand`를 지웠다. 앱에서 쓰고 있었다면 `ui-scrollbar`로 바꾼다.

## 0.15.0

### 새로 생긴 것

- `InfiniteTable`: 끝까지 내리면 다음 행을 불러오는 표. 화면에 보이는 행만 그린다.
- `MergedTable`: 이어진 행의 같은 값을 세로로 합쳐 보이는 표.
- 표의 `errorMessage`와 `onRetry`: 결과가 없는 것과 조회에 실패한 것을 구분하고 다시 시도 버튼을 보인다.
- `Table`, `PaginatedTable`의 `showHeaderFilters`와 컬럼의 `headerFilter`: 헤더 아래에 컬럼별 필터 행을 보인다.
- `columnGroups`의 `collapsible`: 컬럼 그룹을 첫 컬럼만 남기고 접는다. `collapsedGroupKeys`로 접힘을 직접 관리할 수 있다.
- `Table`의 `virtualized`, `scrollRef`, `scrollEndSlot`.

### 고친 것

- `Table`, `PaginatedTable`, `AccordionTable`에서 `sticky` 컬럼이 둘 이상이면 가로 스크롤할 때 서로 겹치던 것을 고쳤다. 이제 차례로 옆에 붙는다.
- `sticky` 컬럼이 고정된 동안 오른쪽 구분선이 사라지고 그 틈으로 뒤의 글자가 비치던 것을 고쳤다.
- `columnGroups`에 속한 컬럼의 `sticky`가 본문에만 적용돼 헤더와 어긋나던 것을 고쳤다. 그룹에 속한 컬럼은 고정되지 않는다.

## 0.14.0

### 새로 생긴 것

- `Drawer`의 `padding`: 본문 안쪽 여백. 기본은 지금처럼 여백이 없다.
- `--carousel-steps` 토큰: `Carousel`이 몇 번에 나눠 넘어갈지 정한다.
- 테마에서 고를 수 있는 자리 `toast`, `toast-icon`, `toast-message`.

### `terminal` 테마

- 토스트에 테두리가 생기고 아이콘 대신 `[ OK ]`, `[FAIL]`, `[INFO]`로 상태를 알린다. 한 줄씩 올라오고 닫으면 바로 사라진다. 확인 토스트에도 같은 테두리가 생긴다.
- 캐러셀이 여섯 번에 나눠 끊어지며 넘어간다.
- 달력에서 고른 날짜가 네모로 보인다.

### 고친 것

- 아이콘을 바꾼 테마(`terminal`, `ink`, `carrot`)에서 `Checkbox`의 체크를 풀어도 표시가 남던 것을 고쳤다.
- `terminal` 다크에서 `CheckboxGroup`과 `TableCheckbox`의 체크 표시가 어두워 보이지 않던 것을 고쳤다.
- `motion: "none"`인 테마에서 `Carousel`이 계속 부드럽게 넘어가던 것을 고쳤다.

## 0.13.0

### 새로 생긴 것

- `Icon`: 테마를 따르는 아이콘 컴포넌트. `<Icon name="play" size={16} />`
- `ICONS`에 아이콘 24개를 더했다: `archive`, `arrow-right`, `bell`, `bold`, `calendar-days`, `file-plus`, `file-text`, `folder`, `house`, `image`, `inbox`, `italic`, `link`, `mic`, `moon`, `package`, `paintbrush`, `pencil`, `share`, `sun`, `trash`, `truck`, `underline`, `users`.
- `createIcon`과 테마의 `appIcons`: 라이브러리에 없는 아이콘을 앱에서 등록하고, 테마마다 다른 그림을 넣는다.
- `pixelIcon`: `#`과 `.`으로 그린 도트 그림을 아이콘 SVG로 바꾼다.
- `--slider-*` 토큰: `Slider`와 `RangeSlider`의 트랙, 손잡이, 눈금의 모양을 테마에서 바꾼다.

### `terminal` 테마

- 슬라이더가 각진 트랙과 세로 막대 손잡이로 보인다. 남은 부분은 `Progress`와 같은 점무늬다.
- 레벨 미터의 칸, 물음표 도움말, 빈 화면의 아이콘 자리, 스켈레톤이 각진다.
- 로딩 표시가 부드럽게 돌지 않고 여덟 칸으로 끊어 돈다.
- 아이콘 67개를 모두 12칸 도트 그림으로 다시 그렸다.

`Timeline`을 빼면 다른 테마의 모양은 그대로다.

### 고친 것

- `carrot` 테마에서 `Timeline`의 아이콘 없는 점이 흰색이라 보이지 않던 것을 고쳤다. `timeline-marker` 이름표에 아이콘이 있을 때의 `icon` 상태가 생겼다.

### 앱에서 바꿀 것

꼭 바꿔야 하는 것은 없다. `terminal`을 쓰는 앱은 아래를 확인한다.

- 비활성 슬라이더의 트랙 색을 덮은 CSS(`.ui-slider:disabled::-webkit-slider-runnable-track` 등)를 지운다. 남겨 두면 채운 부분과 점무늬가 한 색으로 덮인다.
- `lucide-react`에서 직접 불러온 아이콘 가운데 `ICONS`에 있는 것은 `Icon`으로 바꾼다.
- `appIcons`에 위의 24개와 같은 이름을 쓸 수 없다. 0.13.0부터 라이브러리에 있는 이름이라, 그림을 바꾸려면 `icons`에 적는다.
- `ICONS`에 없는 아이콘은 `createIcon`으로 감싸고 `appIcons`에 도트 그림을 넣는다. 방법은 [테마 만들기](docs/components/theme.md)의 "앱의 아이콘도 바꾸기"에 있다.
