# 화면 구성

컴포넌트를 골랐다면 화면에 어떻게 놓을지 여기서 정한다. 무엇을 쓸지는 [컴포넌트 고르기](choosing.md)에서 찾는다.

## 설명 글

- **화면만 보고 알 수 있으면 적지 않는다.** 제목이나 라벨을 문장으로 되풀이하는 글은 지운다. 이미 아는 화면에서 읽을 것만 늘린다.
- **늘 보여야 하는 것이 아니면 툴팁으로 뺀다.** 라벨을 보충하는 설명은 `InfoTooltip`, 버튼을 보충하는 설명은 `Tooltip`에 둔다.
- **같은 설명을 두 곳에 두지 않는다.** 툴팁에 적었으면 옆에 다시 적지 않는다.
- **누르기 전에 꼭 알아야 하는 것은 화면에 적는다.** 툴팁은 열어야 읽혀서 지나치기 쉽다.

다음은 줄이지 않는다: 오류와 주의, 진행 상황, 동작의 결과, 대화상자의 본문, 선택지를 견주는 설명, 빈 화면의 안내, `aria-label`처럼 스크린리더가 읽는 글.

## 버튼

- **강조 버튼(`variant="primary"`)은 한 묶음에 하나만 둔다.** 묶음은 화면의 버튼 줄이나 모달 하나다. 패널마다 따로 적용하는 편집 화면이면 패널마다 하나까지 둔다. 나머지는 `variant="secondary"`와 `appearance="outlined"`로 낮춘다.
- **버튼에는 하는 일을 적는다.** "확인"이나 "예"보다 "버리기", "계속 편집", "변경사항 저장"처럼 쓴다. 질문을 읽지 않아도 무엇이 일어날지 안다.
- **도구가 많은 화면은 `IconButton`과 `Tooltip`으로 채운다.** 편집기와 도구 줄이 그렇다. 툴팁에는 이름을 먼저, 이어서 하는 일과 단축키를 적는다.
- **그 화면에서 자주 쓰는 주된 동작에는 글자를 남긴다.** 저장이나 내보내기는 `leadingIcon`과 글자가 함께 있는 `Button`으로 둔다.
- **꺼진 버튼은 왜 꺼졌는지 툴팁으로 알린다.** "먼저 파일을 넣어 주세요"처럼 켜는 방법을 적는다. 이유가 없으면(`null`) 툴팁은 열리지 않는다. 눌러서 처리 중인 버튼에는 `disabled` 대신 `loading`을 준다.

```tsx
const reason = file ? null : "먼저 파일을 넣어 주세요";

<Tooltip content={reason}>
  <Button disabled={Boolean(reason)} onClick={save}>저장</Button>
</Tooltip>
```

## 지금 쓸 수 없는 설정

- **숨기지 않고 꺼 둔다(`disabled`).** 무엇이 있는지 미리 알 수 있고, 다시 켰을 때 입력한 값이 남아 있으며, 화면 높이가 바뀌지 않는다.
- 여러 칸이 한꺼번에 꺼지면 이유는 묶음에 한 번만 알린다.
- 아직 내용이 없는 편집 화면도 빈 화면 대신 틀을 꺼진 채로 보인다. 처음에 할 일 하나만 켜 둔다.

## 재확인

| 상황 | 방법 |
|---|---|
| 되돌릴 수 있는 동작 | 묻지 않고 실행한 뒤 실행 취소를 준다 |
| 지우거나 버리는 것처럼 잃는 것이 있는 동작 | `StandardModal`. 다른 모달이 열려 있어도 그 위에 띄운다 |
| 잃는 것은 없지만 답이 필요한 짧은 질문 | `ActionToast` |

- 토스트는 화면 가장자리에 떠서 지나치기 쉽다. 잃는 것이 있으면 가운데에서 묻는다.
- 모달 위에는 확인만 띄운다. 편집하는 화면은 쌓지 않고 `ModalSubView`로 넘긴다.
- 제목과 버튼에는 하는 일을, 본문에는 그 결과를 적는다. 여러 개를 지우면 몇 개인지, 되돌릴 수 없으면 무엇인지까지 적는다.
- `variant="danger"`는 잃게 만드는 버튼에만 준다. 취소에는 주지 않는다.
- 처음 포커스는 취소에 둔다. Enter를 이어서 눌러도 지워지지 않는다.
- `ActionToast`의 첫 버튼에는 하던 일을 그대로 두는 쪽을 놓는다.
- 처리하는 동안 누른 버튼에 `loading`을 주고, 끝난 뒤에 닫는다. 그동안 ESC로도 닫히지 않게 `dismissible={false}`를 준다. 실패하면 닫지 않고 그 안에서 알린다.

```tsx
const cancelRef = useRef<HTMLButtonElement>(null);

<StandardModal
  open={open}
  onOpenChange={setOpen}
  title="프로젝트 삭제"
  initialFocus={cancelRef}
  describedBy="delete-result"
  dismissible={!isRemoving}
  secondaryAction={{ label: "취소", onClick: () => setOpen(false), disabled: isRemoving, ref: cancelRef }}
  primaryAction={{ label: "삭제", variant: "danger", onClick: remove, loading: isRemoving }}
>
  <p id="delete-result">파일 12개도 함께 지워지며 되돌릴 수 없습니다.</p>
</StandardModal>
```

## 안내 메시지

- **뜻이 끊기는 곳에서 줄을 바꾼다.** 첫 줄에 결과를, 다음 줄에 이유나 할 일을 적는다. `toast`와 `ActionToast`는 `\n`에서 줄을 바꾸고 낱말 중간에서 끊지 않는다.
- 다른 곳의 문장은 `<br />`이나 문단으로 나눈다. 낱말 중간에서 끊기면 `word-break: keep-all`을 준다.
- 입력이 잘못된 것은 토스트가 아니라 그 칸에 `FieldMessage`로 알린다. 토스트는 사라지고, 어느 칸인지도 알 수 없다.
- 되돌릴 수 있는 동작의 결과에는 실행 취소를 함께 준다.

```tsx
toast.error("저장하지 못했습니다.\n인터넷 연결을 확인하고 다시 눌러 주세요.");

showActionToast({
  message: "3개를 보관함으로 옮겼습니다.",
  tone: "info",
  backdrop: false,
  duration: 5000,
  actions: [{ label: "실행 취소", onClick: undo }],
});
```

## 상태 배지

- **`Badge`는 눈에 띄어야 하는 상태에만 단다.** 모든 행에 "정상"을 달면 살펴볼 행이 묻힌다. 정상인 행은 비워 둔다.
- 기간, 개수, 날짜 같은 값은 배지가 아니라 글자로 적는다.

## 로딩

| 상황 | 방법 |
|---|---|
| 폼이 아니고 보통 1초 안에 끝남 | 표시하지 않는다. 잠깐 깜박이면 더 느리게 느껴진다 |
| 값을 불러와 채우는 폼이나 모달 | 빈 폼을 바로 띄우고 그 위에 반투명한 막과 스피너를 덮는다. `Modal`, `Drawer`, `BottomSheet`에는 `loading`을 주고, 그 밖의 폼은 `LoadingOverlay`로 감싼다. 금방 끝나면 막을 그리지 않는다 |
| 나올 목록이나 글의 배치를 앎 | `Skeleton` |
| 배치를 모르거나 자리가 좁음 | `LoadingSpinner`, `InlineSpinner` |
| 10초를 넘음 | `Progress`와 지금 하는 일 |
| 버튼을 누른 뒤 | 걸리는 시간과 상관없이 그 버튼의 `loading` |

- 불러오는 동안 모달이나 폼을 스피너 하나로 바꾸지 않는다. 다 불러왔을 때 높이가 갑자기 바뀐다.
- 위의 `loading`과 `LoadingOverlay`는 아래의 칸을 바로 막는다. 막을 직접 만들면 아래의 칸에 `inert`를 준다. 누르거나 Tab으로 들어가 적은 것이 불러온 값에 덮이지 않게 한다. React 18은 `inert={true}`를 넘기지 않으므로 ref로 `element.inert = true`를 준다.
- 같은 자리에 회색 자리표시(`Skeleton`)와 스피너를 함께 띄우지 않는다. 폼 위에 덮는 막과 스피너는 여기에 들지 않는다.
- 진행률을 모르면 `Progress`의 `value`를 비운다. 지어낸 숫자를 보이지 않는다.
