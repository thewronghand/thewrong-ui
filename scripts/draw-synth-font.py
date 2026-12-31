#!/usr/bin/env python3
"""
Black Han Sans를 기울여 src/themes/fonts/synth/display.woff2를 만든다. 기울기를 바꿀 때 돌린다.

  pip install fonttools brotli
  npm i --no-save @fontsource/black-han-sans@5
  python3 scripts/draw-synth-font.py
"""
import math
import tempfile
from pathlib import Path

from fontTools.merge import Merger
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "node_modules/@fontsource/black-han-sans/files"
OUT = ROOT / "src/themes/fonts/synth/display.woff2"
NAME = "SynthDisplay"
DEGREES = 10
# 이 높이(글자 크기의 비율)를 축으로 기울여 글자의 가운데가 옆으로 밀리지 않게 한다.
AXIS = 0.35


def gather(folder):
    """조각으로 나뉜 글꼴에서 겹치지 않는 글자만 모아 하나로 합친다."""
    seen, parts = set(), []
    options = Options(layout_features=[], hinting=False, glyph_names=False)
    options.drop_tables += ["GSUB", "GPOS", "GDEF", "vhea", "vmtx"]
    for index, path in enumerate(sorted(SOURCE.glob("*400-normal*.woff2"))):
        font = TTFont(path)
        new = set(font.getBestCmap()) - seen
        if not new:
            continue
        subsetter = Subsetter(options)
        subsetter.populate(unicodes=new)
        subsetter.subset(font)
        seen |= new
        font.flavor = None
        parts.append(f"{folder}/{index}.ttf")
        font.save(parts[-1])
    return Merger().merge(parts)


def slant(font):
    lean = math.tan(math.radians(DEGREES))
    shift = -lean * AXIS * font["head"].unitsPerEm
    glyphs, slanted = font.getGlyphSet(), {}
    for name in font.getGlyphOrder():
        record, pen = DecomposingRecordingPen(glyphs), TTGlyphPen(None)
        glyphs[name].draw(record)
        record.replay(TransformPen(pen, (1, 0, lean, 1, shift, 0)))
        slanted[name] = pen.glyph()
    for name, glyph in slanted.items():
        font["glyf"][name] = glyph
        glyph.recalcBounds(font["glyf"])
        font["hmtx"][name] = (font["hmtx"][name][0], glyph.xMin if glyph.numberOfContours else 0)


with tempfile.TemporaryDirectory() as folder:
    font = gather(folder)
    slant(font)
    for record in font["name"].names:
        if record.nameID in (1, 3, 4, 6, 16):
            record.string = NAME
    font.flavor = "woff2"
    font.save(OUT)
print(len(font.getBestCmap()), "글자,", OUT.stat().st_size, "바이트")
