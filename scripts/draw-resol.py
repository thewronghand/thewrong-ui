#!/usr/bin/env python3
"""resol 테마에서 쉬지 않고 도는 그림(스피너, 스켈레톤)을 움직이는 WebP로 구워 src/themes/resol/loops.ts에 적는다. 점의 색이나 도는 빠르기를 바꿀 때 돌린다.

    python3 scripts/draw-resol.py   # pip install pillow

키프레임으로 돌리면 요소마다 장면마다 스타일을 다시 계산해, 기다리는 것이 많은 화면이 느려진다. 그림으로 두면 브라우저가 화면 밖에서 스스로 멈춘다.
"""
import base64
import io
import math
from pathlib import Path

from PIL import Image, ImageDraw

SHARP = 4
# 또렷할 때의 면, 굵을 때 갈라져 보이는 색 셋, 스켈레톤의 점.
TONES = {
    "dark": ("#f1f1ef", ("#ff5f52", "#3fcf7f", "#5b93ff"), "#424246"),
    "light": ("#1d1d1f", ("#00a3d4", "#d8327f", "#f0b400"), "#d0d0d3"),
}
SPIN = 96
# 한 바퀴를 도는 동안의 칸 수.
CELLS = (3, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 7, 7, 7, 7, 6, 6, 5, 5, 4, 4, 3, 3, 3)
BONE = 108


def rgb(color):
    return [int(color[at:at + 2], 16) for at in (1, 3, 5)]


def mix(a, b, share):
    return [one + (other - one) * share for one, other in zip(a, b)]


def dots(size, items, back):
    image = Image.new("RGBA", (size * SHARP, size * SHARP), (*back, 0))
    pen = ImageDraw.Draw(image)
    for x, y, radius, color in items:
        box = [(at + side * radius) * SHARP for side in (-1, 1) for at in (x, y)]
        pen.ellipse(box, fill=(*[round(value) for value in color], 255))
    red, green, blue, alpha = image.resize((size, size), Image.BOX).split()
    # 가장자리의 투명도를 여덟 단계로 줄이면 파일이 6분의 1 준다.
    return Image.merge("RGBA", (red, green, blue, alpha.point(lambda value: round(round(value / 36.4) * 36.4))))


def spin(solid, colors):
    for frame, cells in enumerate(CELLS):
        cell = SPIN / cells
        items = []
        for y in range(cells):
            for x in range(cells):
                px, py = (x + 0.5) / cells * 2 - 1, (y + 0.5) / cells * 2 - 1
                if math.hypot(px, py) > 1 - 0.2 / cells:
                    continue
                at = ((math.atan2(py, px) / (math.pi * 2) - frame / len(CELLS) + 2) % 1) * 3
                near, share = int(at), at - int(at)
                hue = mix(colors[near % 3], colors[(near + 1) % 3], share * share * (3 - 2 * share))
                items.append(((x + 0.5) * cell, (y + 0.5) * cell, cell * 0.45, mix(hue, solid, (cells - 3) / 4 * 0.55)))
        yield dots(SPIN, items, solid)


def bone(soft):
    for cell in (36, 27, 18, 12, 9, 12, 18, 27):
        count = BONE // cell
        yield dots(BONE, [((x + 0.5) * cell, (y + 0.5) * cell, cell * 0.47, soft) for x in range(count) for y in range(count)], soft)


def pack(frames, ms):
    first, *rest = frames
    file = io.BytesIO()
    first.save(file, "WEBP", save_all=True, append_images=rest, duration=ms, loop=0, lossless=True, quality=100, method=6)
    return f'url("data:image/webp;base64,{base64.b64encode(file.getvalue()).decode()}")'


lines = []
for mode, (solid, colors, soft) in TONES.items():
    images = {"spin": pack(spin(rgb(solid), [rgb(color) for color in colors]), 71), "bone": pack(bone(rgb(soft)), 260)}
    lines += [f"  {mode}: {{", *[f"    {name}: '{image}'," for name, image in images.items()], "  },"]
target = Path(__file__).parent.parent / "src/themes/resol/loops.ts"
target.write_text("\n".join(["/** 쉬지 않고 도는 그림. scripts/draw-resol.py가 만든다. 직접 고치지 않는다. */", "export const LOOPS = {", *lines, "};", ""]))
