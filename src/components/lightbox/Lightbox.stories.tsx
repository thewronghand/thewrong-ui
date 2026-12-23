import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Lightbox } from "./Lightbox";
import BasicExample from "./examples/basic";

/** 이미지를 화면 가득 크게 보는 창. */
const meta: Meta<typeof Lightbox> = {
  title: "Components/Lightbox",
  component: Lightbox,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Lightbox>;

const makeImage = (color: string, label: string) =>
  "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="1200" height="800" fill="${color}"/><text x="600" y="430" font-size="90" text-anchor="middle" fill="white" font-family="sans-serif">${label}</text></svg>`);
const PHOTOS = [
  { src: makeImage("teal", "A"), alt: "청록색 바탕의 A", caption: "첫 번째 사진" },
  { src: makeImage("indigo", "B"), alt: "남색 바탕의 B", caption: "두 번째 사진" },
  { src: makeImage("tomato", "C"), alt: "주황색 바탕의 C" },
];

function Demo({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const [index, setIndex] = useState(0);
  return (
    <>
      <div className="flex gap-2">
        {PHOTOS.map((photo, position) => (
          <button
            key={photo.src}
            type="button"
            onClick={() => {
              setIndex(position);
              setOpen(true);
            }}
            className="cursor-zoom-in overflow-hidden rounded-surface"
          >
            <img src={photo.src} alt={`${photo.alt} 크게 보기`} className="h-20" />
          </button>
        ))}
      </div>
      <Lightbox images={PHOTOS} open={open} onOpenChange={setOpen} value={index} onValueChange={setIndex} />
    </>
  );
}

export const Default: Story = { render: () => <Demo /> };
export const 열린상태: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <Demo defaultOpen />,
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
