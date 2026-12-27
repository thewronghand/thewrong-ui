#!/usr/bin/env python3
"""
Noto Serif KR의 외곽선을 잉크가 번진 듯 거칠게 해 src/themes/fonts/paper/를 만든다. 거친 정도나 넣을 글자를 바꿀 때 돌린다.

  pip install fonttools brotli
  python3 scripts/draw-font.py

한글은 KS X 1001의 2,350자만 넣는다. 드문 글자는 원래의 Noto Serif KR로 보인다.
"""
import math
import random
import re
import shutil
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "node_modules/@fontsource-variable/noto-serif-kr"
OUT = ROOT / "src/themes/fonts/paper"
FAMILY = "Paper Myeongjo"
WEIGHTS = {400: "100 500", 700: "501 900"}
# 글자 크기의 1/1000 단위. 흔들리는 폭, 흔들림이 되풀이되는 길이, 점 사이의 거리.
AMOUNT, WAVE, STEP = 15, 110, 28


def is_common(code):
    """한글은 KS X 1001에 있는 글자만 고른다."""
    if not 0xAC00 <= code <= 0xD7A3:
        return True
    try:
        # euc_kr은 KS X 1001에 없는 한글을 8바이트로 풀어 쓴다.
        return len(chr(code).encode("euc_kr")) == 2
    except UnicodeEncodeError:
        return False


def make_noise(seed):
    pick = random.Random(seed)
    waves = []
    for index in range(5):
        x, y = pick.uniform(-1, 1), pick.uniform(-1, 1)
        scale = 2 * math.pi / WAVE / (0.7 + 0.2 * index) / (math.hypot(x, y) or 1)
        waves.append((x * scale, y * scale, pick.uniform(0, 2 * math.pi)))
    return lambda x, y: AMOUNT * sum(math.sin(a * x + b * y + phase) for a, b, phase in waves) / 2.2


def roughen(contour, shift_x, shift_y):
    """외곽선 하나를 잘게 나눠 흔든다. (x, y, 모서리인지)의 목록을 돌려준다."""
    points, here = [], None

    def follow(curve, length):
        count = max(1, round(length / STEP))
        points.extend([*curve(step / count), step == count] for step in range(1, count + 1))

    def line(start, end):
        follow(lambda t: (start[0] + (end[0] - start[0]) * t, start[1] + (end[1] - start[1]) * t), math.dist(start, end))

    for kind, args in contour:
        if kind == "moveTo":
            here = args[0]
            points.append([*here, True])
        elif kind == "lineTo":
            line(here, args[0])
            here = args[0]
        elif kind == "qCurveTo":
            *controls, last = args
            for index, control in enumerate(controls):
                following = controls[index + 1] if index + 1 < len(controls) else None
                end = ((control[0] + following[0]) / 2, (control[1] + following[1]) / 2) if following else last
                start = here
                follow(lambda t: tuple((1 - t) ** 2 * start[k] + 2 * t * (1 - t) * control[k] + t * t * end[k] for k in (0, 1)), math.dist(start, control) + math.dist(control, end))
                points[-1][2] = following is None
                here = end
    if math.dist(points[0][:2], here) > 1:
        line(here, points[0][:2])
    if len(points) > 1:
        points.pop()
    return [(x + shift_x(x, y), y + shift_y(x, y), corner) for x, y, corner in points]


def trace(points, pen):
    """모서리는 각을 지키고 나머지는 매끈하게 잇는다."""
    first = next((index for index, point in enumerate(points) if point[2]), 0)
    points = points[first:] + points[:first]
    place = lambda point: (round(point[0]), round(point[1]))
    pen.moveTo(place(points[0]))
    index, count = 1, len(points)
    while index < count:
        point, following = points[index], points[(index + 1) % count]
        if point[2]:
            pen.lineTo(place(point))
            index += 1
        elif following[2] or index + 1 == count:
            pen.qCurveTo(place(point), place(following))
            index += 2
        else:
            pen.qCurveTo(place(point), place(((point[0] + following[0]) / 2, (point[1] + following[1]) / 2)))
            index += 1
    pen.closePath()


def draw(job):
    file, codes, weight = job
    font = instancer.instantiateVariableFont(TTFont(SOURCE / "files" / file), {"wght": weight})
    options = Options()
    options.layout_features = ["kern", "liga", "ccmp", "locl", "mark", "mkmk"]
    options.hinting = False
    subsetter = Subsetter(options)
    subsetter.populate(unicodes=codes)
    subsetter.subset(font)
    glyphs, shapes, code_of = font.getGlyphSet(), font["glyf"], {name: code for code, name in font.getBestCmap().items()}
    drawn = {}
    for order, name in enumerate(font.getGlyphOrder()):
        recording = DecomposingRecordingPen(glyphs)
        glyphs[name].draw(recording)
        pen, contour = TTGlyphPen(None), []
        seed = code_of.get(name, order)
        shifts = make_noise(seed * 2 + 1), make_noise(seed * 2 + 2)
        for kind, args in recording.value:
            if kind == "closePath":
                points = roughen(contour, *shifts)
                if len(points) > 2:
                    trace(points, pen)
                contour = []
            else:
                contour.append((kind, args))
        drawn[name] = pen.glyph()
    for name, glyph in drawn.items():
        shapes[name] = glyph
        glyph.recalcBounds(shapes)
        font["hmtx"][name] = (font["hmtx"][name][0], getattr(glyph, "xMin", 0))
    # OFL에 따라 원래 이름을 쓰지 않는다. 저작권과 라이선스 표시는 그대로 둔다.
    for record in font["name"].names:
        if record.nameID in (1, 3, 4, 6, 16, 25):
            record.string = FAMILY.replace(" ", "") if record.nameID in (6, 25) else FAMILY
    font.flavor = "woff2"
    name = file.replace("noto-serif-kr-", "").replace("-wght-normal", "").replace(".woff2", f"-{weight}.woff2")
    font.save(OUT / name)
    ranges, start = [], None
    for code in codes:
        if code - 1 not in codes:
            start = code
        if code + 1 not in codes:
            ranges.append(f"U+{start:X}" if start == code else f"U+{start:X}-{code:X}")
    return f'@font-face {{ font-family: "{FAMILY}"; font-weight: {WEIGHTS[weight]}; font-display: swap; src: url(./{name}) format("woff2"); unicode-range: {", ".join(ranges)}; }}'


def main():
    css = (SOURCE / "index.css").read_text()
    jobs = []
    for file in re.findall(r"url\(\./files/([^)]+)\)", css):
        if re.search(r"cyrillic|vietnamese|latin-ext|extra", file):
            continue
        codes = {code for code in TTFont(SOURCE / "files" / file).getBestCmap() if is_common(code)}
        # 한자처럼 한글과 로마자, 문장 부호가 아닌 글자는 원래 글꼴에 맡긴다.
        codes = sorted(code for code in codes if not 0x3400 <= code <= 0x9FFF and not 0xF900 <= code <= 0xFAFF)
        if codes:
            jobs.extend((file, codes, weight) for weight in WEIGHTS)
    shutil.rmtree(OUT, ignore_errors=True)
    OUT.mkdir(parents=True)
    with ProcessPoolExecutor() as pool:
        rules = list(pool.map(draw, jobs, chunksize=4))
    license_text = (SOURCE / "LICENSE").read_text()
    (OUT / "OFL.txt").write_text(f"{FAMILY} is a modified version of Noto Serif KR.\n(c) 2017-2024 Adobe (http://www.adobe.com/).\n{license_text}")
    (OUT / "index.css").write_text("/* scripts/draw-font.py가 만든다. 직접 고치지 않는다. */\n" + "\n".join(rules) + "\n")
    print(f"{len(rules)}개, {sum(path.stat().st_size for path in OUT.iterdir()) / 1e6:.1f}MB")


if __name__ == "__main__":
    main()
