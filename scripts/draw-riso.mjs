#!/usr/bin/env node
/**
 * riso 테마의 그림을 만들어 src/themes/riso/images.ts에 적는다. 점의 간격이나 그림자의 모양을 바꿀 때 돌린다.
 *
 *   node scripts/draw-riso.mjs
 *
 * - 망점(DOTS): 점의 한가운데가 희고 멀어질수록 어두운 문턱값. 이 위에 진하기를 곱해 끊으면, 진할수록 점이 커지다가 이어져 면이 된다.
 * - 그림자(SHADOWS): 오른쪽 아래로 비켜 놓인 면에서 멀어질수록 점이 작아진다. 안쪽은 비워 두어 `border-image`나 배경으로 둘러도 그것을 가리지 않는다.
 */
import { writeFileSync } from "node:fs";

/** 45도로 놓인 점의 간격(px). 점은 8px 칸의 네 귀와 한가운데에 있다. */
const PERIOD = 8;
/** 그림자가 밖으로 나가는 폭(px). */
const OUT = 32;
/** 다 드리운 그림자에서 가장 큰 점의 반지름(px). */
const RADIUS = 2.6;
const COLORS = { light: "#3f72b276", dark: "#05040dd9" };
/** 드리워지는 세 단계. 점의 크기에 곱한다. */
const GROWTH = [0.35, 0.7, 1];

/** 그림자를 드리울 모양. `size`는 밖으로 나간 자리까지 더한 한 변이고 `shift`는 비켜 놓인 거리, `reach`는 점이 사라지는 거리다. */
const SHAPES = {
  // 창. 네 귀는 64px, 이어 붙이는 가운데는 16px이다.
  shadow: { size: 144, shift: [9, 13], reach: 17 },
  // 이름표. 네 귀는 44px, 가운데는 8px이다.
  tag: { size: 96, shift: [3, 6], reach: 9 },
  round: { size: 112, shift: [5, 8], reach: 13, isRound: true },
};

const svg = (attributes, body) => `<svg xmlns="http://www.w3.org/2000/svg" ${attributes}>${body}</svg>`;

/** 가장 가까운 점까지의 거리로 칠한다. 귀의 네 점 위에 가운데 점의 마름모를 덮으면 경계의 밝기가 같아 이어진다. */
const threshold = svg(
  'viewBox="0 0 8 8"',
  `<radialGradient id="g"><stop stop-color="#fff"/><stop offset="1" stop-color="#525252"/></radialGradient><g fill="url(#g)"><circle r="4"/><circle cx="8" r="4"/><circle cy="8" r="4"/><circle cx="8" cy="8" r="4"/><path d="M4 0 8 4 4 8 0 4z"/></g>`,
);

function shadow({ size, shift, reach, isRound }, color, growth) {
  const past = (at, by) => Math.max(OUT + by - at, 0, at - (size - OUT + by));
  const distance = (x, y) => (isRound ? Math.max(0, Math.hypot(x - size / 2 - shift[0], y - size / 2 - shift[1]) - (size / 2 - OUT)) : Math.hypot(past(x, shift[0]), past(y, shift[1])));
  /** 안쪽에 온전히 든 점은 그리지 않는다. */
  const isHidden = (x, y) => (isRound ? Math.hypot(x - size / 2, y - size / 2) < size / 2 - OUT - RADIUS - 1 : Math.min(x, y, size - x, size - y) >= OUT + RADIUS);
  const dots = new Map();
  for (let row = 0; row <= (size * 2) / PERIOD; row += 1) for (let x = (row % 2) * (PERIOD / 2); x <= size; x += PERIOD) {
    const y = row * (PERIOD / 2);
    const near = 1 - distance(x, y) / reach;
    if (near <= 0 || isHidden(x, y)) continue;
    const width = (2 * RADIUS * growth * near ** 0.7).toFixed(1);
    if (Number(width) > 0) dots.set(width, [...(dots.get(width) ?? []), [x, y]]);
  }
  const paths = [...dots].map(([width, places]) => {
    let last;
    const path = places.map(([x, y]) => { const move = last ? `m${x - last[0]} ${y - last[1]}` : `M${x} ${y}`; last = [x, y]; return `${move}h0`; }).join("");
    return `<path stroke-width="${width}" d="${path}"/>`;
  });
  const [half, inner] = [size / 2, size - OUT * 2];
  const hole = isRound ? `M${OUT + 0.5} ${half}a${inner / 2 - 0.5} ${inner / 2 - 0.5} 0 1 0 ${inner - 1} 0a${inner / 2 - 0.5} ${inner / 2 - 0.5} 0 1 0 ${1 - inner} 0` : `M${OUT} ${OUT}h${inner}v${inner}h${-inner}z`;
  return svg(
    `width="${size}" height="${size}"`,
    `<clipPath id="c"><path clip-rule="evenodd" d="M0 0h${size}v${size}H0z${hole}"/></clipPath><g clip-path="url(#c)" stroke="${color}" stroke-linecap="round">${paths.join("")}</g>`,
  );
}

const shadows = Object.entries(COLORS).flatMap(([mode, color]) =>
  Object.entries(SHAPES).flatMap(([name, shape]) => GROWTH.map((growth, index) => [`${mode}-${name}-${index + 1}`, shadow(shape, color, growth)])),
);

writeFileSync("src/themes/riso/images.ts", `// scripts/draw-riso.mjs가 만든다. 직접 고치지 않는다.

/** 망점의 문턱값(SVG). 배경의 크기로 간격을 정한다. */
export const DOTS = \`${threshold}\`;

/** 떠 있는 것의 망점 그림자(SVG). 모드, 모양, 드리워지는 단계를 이름으로 한다. */
export const SHADOWS = {
${shadows.map(([name, image]) => `  "${name}": \`${image}\`,`).join("\n")}
} as const;
`);
