#!/usr/bin/env python3
"""
Pretendard의 한글을 가로로 넓혀 src/themes/fonts/akira/를 만든다. 폭이나 넣을 글자를 바꿀 때 돌린다.

  pip install fonttools brotli
  python3 scripts/draw-wide-font.py

akira 테마의 제목과 버튼은 넓은 폭의 Archivo다. 그 옆에 놓이는 한글이 좁아 보이지 않게 한다.
한글은 KS X 1001의 2,350자만 넣는다. 드문 글자는 원래의 Pretendard로 보인다.
"""
import re
import shutil
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "node_modules/pretendard/dist/web/variable"
OUT = ROOT / "src/themes/fonts/akira"
FAMILY = "Akira Wide"
# 굵기마다 맡는 범위와 넓히는 배율. 굵을수록 Archivo도 넓다.
WEIGHTS = {700: ("500 799", 1.18), 900: ("800 1000", 1.28)}


def is_wanted(code):
    """한글은 KS X 1001에 있는 글자만, 그 밖에는 낱자와 원화 기호만 고른다. 나머지는 앞에 놓이는 Archivo에 있다."""
    if code == 0x20A9 or 0x3131 <= code <= 0x3163:
        return True
    if not 0xAC00 <= code <= 0xD7A3:
        return False
    try:
        # euc_kr은 KS X 1001에 없는 한글을 8바이트로 풀어 쓴다.
        return len(chr(code).encode("euc_kr")) == 2
    except UnicodeEncodeError:
        return False


def draw(job):
    file, codes, weight, scale, out = job
    font = instancer.instantiateVariableFont(TTFont(file), {"wght": weight})
    options = Options()
    options.layout_features = []
    options.hinting = False
    subsetter = Subsetter(options)
    subsetter.populate(unicodes=codes)
    subsetter.subset(font)
    glyphs, shapes = font.getGlyphSet(), font["glyf"]
    drawn = {}
    for name in font.getGlyphOrder():
        recording, pen = DecomposingRecordingPen(glyphs), TTGlyphPen(None)
        glyphs[name].draw(recording)
        recording.replay(TransformPen(pen, (scale, 0, 0, 1, 0, 0)))
        drawn[name] = pen.glyph()
    for name, glyph in drawn.items():
        shapes[name] = glyph
        glyph.recalcBounds(shapes)
        font["hmtx"][name] = (round(font["hmtx"][name][0] * scale), getattr(glyph, "xMin", 0))
    # OFL에 따라 원래 이름을 쓰지 않는다. 저작권과 라이선스 표시는 그대로 둔다.
    for record in font["name"].names:
        if record.nameID in (1, 3, 4, 6, 16, 25):
            record.string = FAMILY.replace(" ", "") if record.nameID in (6, 25) else FAMILY
    font.flavor = "woff2"
    font.save(OUT / out)


def read_ranges(text):
    for part in text.replace("U+", "").split(","):
        start, _, end = part.strip().partition("-")
        yield from range(int(start, 16), int(end or start, 16) + 1)


def write_ranges(codes):
    runs = []
    for code in sorted(codes):
        if runs and runs[-1][1] == code - 1:
            runs[-1][1] = code
        else:
            runs.append([code, code])
    return ", ".join(f"U+{start:X}" if start == end else f"U+{start:X}-{end:X}" for start, end in runs)


def main():
    source = (SOURCE / "pretendardvariable-dynamic-subset.css").read_text()
    faces = re.findall(r"src: url\(\./([^)]+)\)[^;]*;\s*unicode-range: ([^;]+);", source)
    shutil.rmtree(OUT, ignore_errors=True)
    OUT.mkdir(parents=True)
    jobs, rules = [], []
    for file, ranges in faces:
        codes = [code for code in read_ranges(ranges) if is_wanted(code)]
        if not codes:
            continue
        for weight, (span, scale) in WEIGHTS.items():
            out = f"korean-{re.search(r'(\d+)\.woff2$', file)[1]}-{weight}.woff2"
            jobs.append((SOURCE / file, codes, weight, scale, out))
            rules.append(f'@font-face {{ font-family: "{FAMILY}"; font-weight: {span}; font-display: swap; src: url(./{out}) format("woff2"); unicode-range: {write_ranges(codes)}; }}')
    with ProcessPoolExecutor() as pool:
        list(pool.map(draw, jobs))
    (OUT / "index.css").write_text("/* scripts/draw-wide-font.py가 만든다. 직접 고치지 않는다. */\n" + "\n".join(rules) + "\n")
    license = (ROOT / "node_modules/pretendard/dist/LICENSE.txt").read_text()
    (OUT / "OFL.txt").write_text(f"{FAMILY} is a modified version of Pretendard.\n{license}")
    print(f"{len(jobs)}개, {sum(path.stat().st_size for path in OUT.glob('*.woff2')) / 1024:.0f}KB")


if __name__ == "__main__":
    main()
