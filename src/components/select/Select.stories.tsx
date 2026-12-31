import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "storybook/test";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { Select } from "./Select";
import type { SelectOption } from "./types";
import BasicExample from "./examples/basic";
import MultipleExample from "./examples/multiple";
import SearchExample from "./examples/search";

/**
 * Select — floating-ui 기반 단일 선택. 트리거 폭과 패널 폭이 정합되고 a11y 키보드 동작을 갖춘다.
 *
 * 트리거 외관(슬롯/사이즈/variant)은 Input과 동일 토큰을 공유한다.
 * searchable로 옵션 검색(클라이언트 필터/서버 검색)을 켤 수 있고, 옵션에 description/trailing을 줄 수 있다.
 */
const meta = {
  title: "Components/Select",
  component: Select,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "단일 선택 Select. box variant + size 토큰은 Input과 정합. description/trailing 옵션, searchable 지원.",
      },
    },
  },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Select>;

export default meta;
// Select props가 discriminated union(searchable 여부)이라 StoryObj<typeof meta>는 args를
// never로 강제한다. 모든 케이스를 render로 그리므로 args 없는 느슨한 StoryObj로 둔다.
type Story = StoryObj;

const story = (text: string) => ({ docs: { description: { story: text } } });

const COUNTRIES: SelectOption[] = [
  { value: "kr", label: "대한민국" },
  { value: "us", label: "미국" },
  { value: "jp", label: "일본" },
  { value: "cn", label: "중국" },
  { value: "de", label: "독일" },
];

export const 기본: Story = {
  parameters: story("가장 기본. value/onValueChange 제어. placeholder는 미선택 시 노출."),
  render: () => {
    const [value, setValue] = useState("");
    return (
      <Select
        variant="box"
        options={COUNTRIES}
        value={value}
        onValueChange={setValue}
        placeholder="국가 선택"
      />
    );
  },
};

export const 사이즈: Story = {
  parameters: story("mini / small / medium / large — Input과 동일한 height·rounded·padding 토큰."),
  render: () => {
    const [v, setV] = useState("");
    return (
      <div className="flex flex-col gap-3">
        {(["mini", "small", "medium", "large"] as const).map((s) => (
          <Select
            key={s}
            variant="box"
            size={s}
            options={COUNTRIES}
            value={v}
            onValueChange={setV}
            placeholder={s}
            labelOption="sustain"
            label={s}
          />
        ))}
      </div>
    );
  },
};

export const 상태별: Story = {
  parameters: story("default / filled / error / disabled."),
  render: () => {
    const [v, setV] = useState("kr");
    return (
      <div className="flex flex-col gap-3">
        <Select variant="box" options={COUNTRIES} value="" onValueChange={() => {}} placeholder="default" labelOption="sustain" label="default" />
        <Select variant="box" options={COUNTRIES} value={v} onValueChange={setV} labelOption="sustain" label="filled" />
        <Select variant="box" options={COUNTRIES} value="us" onValueChange={() => {}} hasError help="필수 항목이에요" labelOption="sustain" label="error" />
        <Select variant="box" options={COUNTRIES} value="jp" onValueChange={() => {}} disabled labelOption="sustain" label="disabled" />
      </div>
    );
  },
};

export const 옵션_description_trailing: Story = {
  parameters: story("옵션마다 라벨 아래 description, 우측 trailing 표시 가능. 트리거에는 라벨만 노출된다."),
  render: () => {
    const [v, setV] = useState("");
    const accounts: SelectOption[] = [
      { value: "1", label: "신한 110-***", description: "기업 주거래", trailing: "₩ 1,250,000" },
      { value: "2", label: "국민 220-***", description: "정산 전용", trailing: "₩ 80,000" },
      { value: "3", label: "우리 330-***", description: "예비비", trailing: "₩ 5,400,000" },
    ];
    return (
      <Select
        variant="box"
        options={accounts}
        value={v}
        onValueChange={setV}
        placeholder="출금 계좌 선택"
        labelOption="sustain"
        label="출금 계좌"
      />
    );
  },
};

export const Searchable_클라이언트필터: Story = {
  parameters: story("searchable=true. 트리거 자체가 input — 클릭하면 펼쳐지고 입력하면 클라이언트 측에서 옵션 필터링. 선택 시 chip처럼 동작(닫힌 상태 readonly), Backspace로 클리어."),
  render: () => {
    const [v, setV] = useState("");
    const many: SelectOption[] = Array.from({ length: 30 }, (_, i) => ({
      value: String(i),
      label: `옵션 ${i + 1} - ${["서울", "부산", "대구", "인천", "광주"][i % 5]}`,
    }));
    return (
      <Select
        variant="box"
        searchable
        clearable
        options={many}
        value={v}
        onValueChange={setV}
        placeholder="검색해서 선택"
        searchPlaceholder="도시 검색..."
        labelOption="sustain"
        label="지역"
      />
    );
  },
};

const MODELS = [
  { value: "htdemucs", label: "Demucs (기본)", description: "설치됨" },
  {
    value: "roformer",
    label: "Mel-Band RoFormer",
    description: "고품질 · 약 900MB",
  },
  {
    value: "karaoke",
    label: "RoFormer 가라오케",
    description: "백킹 보컬 유지 · 약 900MB",
  },
];

export const 항목_액션_설치_버튼: Story = {
  name: "항목 액션(설치 버튼)",
  parameters: story(
    [
      '옵션의 `action`으로 항목 우측에 아이콘 버튼을 둔다. 미설치 모델은 비활성(선택 불가) + `+` 설치 버튼 → 누르면 같은 자리에 `status`로 진행률(예: "37%") → 완료 후 `disabled`·`action`을 빼서 선택 가능해진다.',
      "",
      "**동작 정책**",
      "- 버튼을 눌러도 항목 선택·목록 닫힘·포커스 이동이 일어나지 않는다. 목록은 열린 채 남아 진행률을 볼 수 있다.",
      "- 비활성 옵션에서도 액션은 동작하고, 그런 옵션은 키보드 탐색에서 건너뛰지 않는다.",
      '- 키보드: 활성 옵션에서 `Shift+Enter`. 활성 행에만 `⇧↵` 힌트가 보이고, 옵션에 `aria-keyshortcuts`와 "설치: Shift+Enter" 설명이 붙는다(액션이 비활성이면 단축키는 붙지 않는다).',
      "- `action`·`status`는 `Select`만 그린다. `MultiSelect`·`SearchBoxFloatingSelect`·`SearchBoxMultiSelect`는 무시한다.",
      "- 버튼은 포인터 전용(포커스 불가 요소 + `aria-hidden`) — listbox는 option만 담고 option 안의 포커스 가능 요소는 nested-interactive가 되므로, 보조기술에는 설명·단축키로 노출한다.",
      "",
      "**권장** — 진행 중에는 `action`을 빼고 `status`로 상태를 보인다(같은 우측 자리).",
      "**안티패턴** — `status`에 버튼·링크를 넣는 것. option 내부는 표현용이라 보조기술이 그 버튼에 닿지 못한다.",
      "**대안** — 버튼에 직접 Tab 포커스가 필요한 화면이면 listbox가 아닌 grid 패턴이 필요해 이 Select 범위 밖이다. 액션을 목록 밖(옵션 선택 후 별도 버튼)에 둔다.",
    ].join("\n"),
  ),
  render: () => {
    const [value, setValue] = useState("htdemucs");
    const [progress, setProgress] = useState<Record<string, number>>({
      htdemucs: 100,
    });
    // 진행 중인 모델을 0.15초마다 올린다(설치 시뮬레이션).
    useEffect(() => {
      const running = Object.entries(progress).some(([, p]) => p < 100);
      if (!running) return;
      const timer = window.setTimeout(() => {
        setProgress((prev) =>
          Object.fromEntries(
            Object.entries(prev).map(([k, p]) => [
              k,
              p < 100 ? Math.min(100, p + 9) : p,
            ]),
          ),
        );
      }, 150);
      return () => window.clearTimeout(timer);
    }, [progress]);
    const options: SelectOption[] = MODELS.map((model) => {
      const p = progress[model.value];
      if (p === 100) return { ...model, description: "설치됨" };
      if (p !== undefined) return { ...model, disabled: true, status: `${p}%` };
      return {
        ...model,
        disabled: true,
        action: {
          label: "설치",
          icon: <Plus aria-hidden />,
          onAction: () =>
            setProgress((prev) => ({ ...prev, [model.value]: 0 })),
        },
      };
    });
    return (
      <Select
        variant="box"
        options={options}
        value={value}
        onValueChange={setValue}
        labelOption="sustain"
        label="보컬 분리 모델"
      />
    );
  },
};

export const 플로팅_라벨: Story = {
  name: "플로팅 라벨",
  parameters: story(
    [
      '`labelMode="floating"` — 라벨이 필드 안(placeholder 자리)에 있다가 값이 있거나 포커스·열림이면 위 테두리의 노치(테두리가 끊긴 틈)로 작게 떠오른다. 필드 위 라벨 줄이 없어 세로 공간을 아낀다. `MultiSelect`·`Input`도 같은 계약이다.',
      "",
      "**제약**",
      "- box variant 전용. line/big/hero는 테두리 모양이 달라 `labelMode`를 무시하고 `labelOption`대로 그린다.",
      "- 이 모드에서는 `labelOption`을 보지 않는다. 라벨이 쉬는 동안 placeholder는 그리지 않고, 떠오른 뒤 값이 없을 때만 보인다.",
      "- 쉬는 라벨은 트리거 텍스트 영역 폭까지만 쓰고 넘치면 말줄임한다(suffix·아이콘·badge·clearable 슬롯과 겹치지 않게). 떠오르면 필드 폭 안에서 다시 넓어진다.",
      "- 노치는 테두리를 끊어 만들므로 필드 바깥 배경색과 무관하다. 포커스 테두리색은 이름 있는 그룹(`group/floating`) 기준이라 소비자 조상의 `.group`에는 반응하지 않는다.",
      "- 비활성 필드에서 라벨 뒤를 필드색으로 채우려면 `floatingLabelFilled`.",
      "- 떠오른 라벨은 노치가 위 테두리에 걸쳐 필드 위로 약 7px 나온다 — `overflow-hidden` 부모 안에서는 필드 위 여백(예: `pt-2`)을 둔다.",
      "- 이 모드에서 `className`은 트리거가 아니라 노치 프레임에 붙는다. 폭·바깥 여백은 `containerProps.className`으로 조정한다.",
      "",
      "**권장** — 세로 공간이 빠듯한 모달·툴바의 폼. **대안** — 라벨을 늘 보여야 하면 `labelOption=\"sustain\"`.",
    ].join("\n"),
  ),
  render: () => {
    const [value, setValue] = useState("");
    const [filled, setFilled] = useState("kr");
    const [search, setSearch] = useState("");
    return (
      <div className="flex flex-col gap-5 pt-2">
        {(["mini", "small", "medium", "large"] as const).map((size) => (
          <Select
            key={size}
            variant="box"
            size={size}
            label={`국가 (${size})`}
            labelMode="floating"
            placeholder="국가 선택"
            options={COUNTRIES}
            value={value}
            onValueChange={setValue}
          />
        ))}
        <Select
          variant="box"
          label="값 있음"
          labelMode="floating"
          options={COUNTRIES}
          value={filled}
          onValueChange={setFilled}
        />
        <Select
          variant="box"
          searchable
          label="검색형"
          labelMode="floating"
          placeholder="검색해서 선택"
          options={COUNTRIES}
          value={search}
          onValueChange={setSearch}
        />
        <Select
          variant="box"
          label="오류"
          labelMode="floating"
          hasError
          help="필수 항목이에요"
          options={COUNTRIES}
          value=""
          onValueChange={() => {}}
        />
        <Select
          variant="box"
          label="비활성"
          labelMode="floating"
          disabled
          options={COUNTRIES}
          value="jp"
          onValueChange={() => {}}
        />
        <Select
          variant="box"
          label="비활성(채움)"
          labelMode="floating"
          floatingLabelFilled
          disabled
          options={COUNTRIES}
          value="jp"
          onValueChange={() => {}}
        />
        <Select
          variant="box"
          label="슬롯과 함께 쓰는 아주 긴 플로팅 라벨"
          labelMode="floating"
          suffix="단위"
          badge={<span>NEW</span>}
          clearable
          options={COUNTRIES}
          value=""
          onValueChange={() => {}}
        />
      </div>
    );
  },
};

export const 긴_라벨: Story = {
  name: "긴 라벨",
  parameters: story("200px 트리거의 긴 라벨 말줄임과 패널의 420px 폭 상한을 확인한다."),
  render: () => {
    const [value, setValue] = useState("long");
    const options: SelectOption[] = [
      { value: "long", label: "길이가 매우 긴 선택 옵션 라벨로 패널 폭과 트리거의 말줄임을 확인합니다. ".repeat(4) },
      { value: "short", label: "짧은 옵션" },
    ];
    return (
      <div className="w-[200px]">
        <Select variant="box" options={options} value={value} onValueChange={setValue} />
      </div>
    );
  },
};

export const 좁은_컨테이너: Story = {
  name: "좁은 컨테이너",
  parameters: story("108px 컨테이너에서 검색형과 일반 트리거의 선택된 긴 라벨을 비교한다."),
  render: () => {
    const [searchValue, setSearchValue] = useState("long");
    const [value, setValue] = useState("long");
    const options: SelectOption[] = [
      { value: "long", label: "아주 길게 표시되는 선택 항목" },
      { value: "short", label: "짧은 항목" },
    ];
    return (
      <div className="flex flex-col gap-3">
        <div className="w-[108px]">
          <Select variant="box" searchable label="검색형" options={options} value={searchValue} onValueChange={setSearchValue} />
        </div>
        <div className="w-[108px]">
          <Select variant="box" label="일반" options={options} value={value} onValueChange={setValue} />
        </div>
      </div>
    );
  },
};

export const AccessibilityName: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("combobox", { name: "시각 라벨 배송 국가" })).toBeTruthy();
    await expect(canvas.getByRole("combobox", { name: "검색 국가" })).toBeTruthy();
    await expect(canvas.queryByRole("combobox", { name: "무시되는 이름" })).toBeNull();
  },
  render: () => {
    const [value, setValue] = useState("");
    return (
      <div className="flex flex-col gap-3">
        <Select variant="box" options={COUNTRIES} value={value} onValueChange={setValue} label="시각 라벨" labelOption="sustain" aria-label="시각 라벨 배송 국가" />
        <span id="search-country-label">검색 국가</span>
        <Select variant="box" options={COUNTRIES} value={value} onValueChange={setValue} searchable aria-label="무시되는 이름" aria-labelledby="search-country-label" />
      </div>
    );
  },
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
export const 예제_multiple: StoryObj = { parameters: { layout: "padded" }, render: () => <MultipleExample /> };
export const 예제_search: StoryObj = { parameters: { layout: "padded" }, render: () => <SearchExample /> };
