import type { Meta, StoryObj } from "@storybook/react";
import { StatusDot } from "@/components/status-dot";
import { Avatar, AvatarGroup } from "./Avatar";
import BasicExample from "./examples/basic";
import SizesExample from "./examples/sizes";

/** 사람이나 팀을 나타내는 그림. 사진이 없거나 못 불러오면 이름 글자로 바뀐다. */
const meta: Meta<typeof Avatar> = {
  title: "Components/Avatar",
  component: Avatar,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Avatar>;

const PHOTO = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="tan"/><circle cx="20" cy="16" r="7" fill="white"/><ellipse cx="20" cy="36" rx="13" ry="11" fill="white"/></svg>');

export const Default: Story = { args: { name: "홍길동", src: PHOTO } };

export const 크기와대체글자: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      {(["mini", "small", "medium", "large"] as const).map((size) => (
        <div key={size} className="flex items-center gap-3">
          <Avatar size={size} name="홍길동" src={PHOTO} />
          <Avatar size={size} name="김서연" />
          <Avatar size={size} name="Ada Lovelace" />
          <Avatar size={size} name="디자인팀" shape="square" />
          <Avatar size={size} name="없는 사진" src="data:image/png;base64,AAAA" />
          <Avatar size={size} name="이온라인" indicator={<StatusDot color="success" aria-label="온라인" />} />
        </div>
      ))}
    </div>
  ),
};

export const 묶음: Story = {
  render: () => (
    <AvatarGroup max={3} aria-label="참여자">
      <Avatar name="홍길동" src={PHOTO} />
      <Avatar name="김서연" />
      <Avatar name="Ada Lovelace" />
      <Avatar name="박민수" />
      <Avatar name="최유리" />
    </AvatarGroup>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
export const 예제_sizes: StoryObj = { parameters: { layout: "padded" }, render: () => <SizesExample /> };
