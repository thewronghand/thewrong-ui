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

/** 색이 `tolerance`(0~255)보다 많이 다른 픽셀의 수. 하나라도 `limit`보다 많이 다르거나 크기가 다르면 무한대다. */
function countOdd(a, b, tolerance, limit) {
  if (a.width !== b.width || a.height !== b.height) return Infinity;
  if (a.data.equals(b.data)) return 0;
  const odd = new Set();
  for (let index = 0; index < a.data.length; index++) {
    const difference = Math.abs(a.data[index] - b.data[index]);
    if (difference > limit) return Infinity;
    if (difference > tolerance) odd.add(index >> 2);
  }
  return odd.size;
}

/**
 * 눈으로는 같은 그림인지. 안에서 스크롤되는 상자의 둥근 모서리는 같은 페이지도 찍을 때마다 색이 1~2(0~255)씩 다르고, 드물게 몇 픽셀은 그보다 조금 더 다르다.
 * 어디서나 `2`까지, 그리고 `8`픽셀까지는 `16`까지 다른 것을 같다고 본다.
 */
export const isAlike = (a, b) => countOdd(a, b, 2, 16) <= 8;

/** 다시 찍으면 같을 수도 있을 만큼 조금만 다른지. 앞서 찍은 모양에 따라 가로줄 하나가 1px 밀려 그려지기도 한다. */
export const isSlight = (a, b) => countOdd(a, b, 2, 255) <= 2000;
