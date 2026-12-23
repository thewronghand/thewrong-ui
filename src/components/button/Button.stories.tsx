import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "./Button";
import BasicExample from "./examples/basic";
import LoadingExample from "./examples/loading";
import SizesExample from "./examples/sizes";
import VariantsExample from "./examples/variants";

const meta = {
  title: "Components/Button",
  component: Button,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "tertiary", "danger"],
    },
    appearance: {
      control: "select",
      options: ["filled", "outlined", "transparent"],
    },
    size: {
      control: "select",
      options: ["mini", "small", "medium", "large"],
    },
    display: {
      control: "radio",
      options: ["inline", "block"],
    },
    loading: { control: "boolean" },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: "버튼",
    variant: "primary",
    appearance: "filled",
    size: "medium",
  },
};

export const AllVariants: StoryObj = { render: () => <VariantsExample /> };

export const AllSizes: StoryObj = { render: () => <SizesExample /> };

export const Loading: Story = {
  args: {
    children: "저장 중...",
    loading: true,
  },
};

export const Disabled: Story = {
  args: {
    children: "비활성",
    disabled: true,
  },
};

export const Block: Story = {
  args: {
    children: "전체 너비 버튼",
    display: "block",
  },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
};

export const InlineLink: Story = {
  render: () => (
    <div className="max-w-md text-base leading-7 text-fg-default">
      이용 전 <Button appearance="link" onClick={() => {}}>자세한 안내</Button>를 확인하세요.
      {" "}<Button appearance="link" variant="danger">삭제</Button>
      {" "}<Button appearance="link" disabled>사용할 수 없음</Button>
    </div>
  ),
};

export const LinkContrast: Story = {
  render: () => (
    <div className="grid gap-4">
      {(["bg-surface", "bg-page"] as const).map((background) => (
        <div
          key={background}
          data-background={background}
          className={background === "bg-surface" ? "bg-bg-surface p-4" : "bg-bg-page p-4"}
        >
          {(["primary", "secondary", "tertiary", "danger"] as const).map((variant) => (
            <span key={variant} className="mr-4">
              <Button appearance="link" variant={variant} data-variant={variant}>
                {variant}
              </Button>{" "}
              <Button appearance="link" variant={variant} data-variant={variant} disabled>
                {variant} disabled
              </Button>
            </span>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const LinkDetails: Story = {
  render: () => (
    <div className="grid w-72 gap-4 text-base leading-7 text-fg-default">
      <p>활성: <Button appearance="link" variant="tertiary">자세한 안내</Button>{" "}
        비활성: <Button appearance="link" variant="tertiary" disabled>자세한 안내</Button></p>
      <p>앵커 비활성: <Button as="a" href="#details" appearance="link" variant="tertiary" disabled>자세한 안내</Button></p>
      <p>글꼴: <Button appearance="link" className="text-lg leading-tight font-bold">크고 굵은 안내</Button></p>
      <p>문장 속 <Button as="a" href="#details" appearance="link"
        leadingIcon={<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="currentColor" /></svg>}
        trailingIcon={<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" fill="none" /></svg>}
      >여러 줄에 자연스럽게 이어지는 아주 긴 링크 안내 문구</Button>를 확인하세요.</p>
      <p>버튼도 <Button appearance="link">여러 줄에 자연스럽게 이어지는 아주 긴 버튼 안내 문구</Button>로 표시합니다.</p>
    </div>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
export const 예제_loading: StoryObj = { parameters: { layout: "padded" }, render: () => <LoadingExample /> };
