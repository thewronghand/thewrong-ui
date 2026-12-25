import { createRequire } from "node:module";

const { PNG } = createRequire(import.meta.url)("pngjs");

export const readPng = (buffer) => PNG.sync.read(buffer);
export const writePng = (image) => PNG.sync.write(image);

/** 그림의 한 부분. 그림 밖으로 나간 자리는 투명하다. */
export function copy(image, x, y, width, height) {
  const part = new PNG({ width, height, fill: true });
  part.data.fill(0);
  const [left, top] = [Math.max(0, x), Math.max(0, y)];
  const [right, bottom] = [Math.min(image.width, x + width), Math.min(image.height, y + height)];
  if (right > left && bottom > top) PNG.bitblt(image, part, left, top, right - left, bottom - top, left - x, top - y);
  return part;
}

/** 왼쪽 위 모서리와 색이 다른 자리를 모두 담는 네모. 없으면 `null`이다. */
function findContent({ width, height, data }) {
  const pixels = new Uint32Array(data.buffer, data.byteOffset, width * height);
  let [left, top, right, bottom] = [width, height, -1, -1];
  for (let y = 0, i = 0; y < height; y++)
    for (let x = 0; x < width; x++, i++) {
      if (pixels[i] === pixels[0]) continue;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      bottom = y;
    }
  return bottom < 0 ? null : { left, top, right, bottom };
}

export const isBlank = (image) => findContent(image) === null;

/** 둘레의 빈 바탕을 여백만 남기고 잘라 낸다. 떠 있는 자리가 옮겨져도 모양이 같으면 같은 그림이 된다. */
export function trim(image, margin) {
  const box = findContent(image);
  if (!box) return image;
  const left = Math.max(0, box.left - margin);
  const top = Math.max(0, box.top - margin);
  return copy(image, left, top, Math.min(image.width, box.right + 1 + margin) - left, Math.min(image.height, box.bottom + 1 + margin) - top);
}

export const isSame = (a, b) => a.width === b.width && a.height === b.height && a.data.equals(b.data);
