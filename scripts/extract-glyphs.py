"""Writes scripts/glyphs.json: letter outlines and kerning from Unbounded, Red Hat Text and Red Hat Mono (SIL OFL 1.1).

GitHub shows README images without outside fonts, so every word in assets/ is drawn as outlines.
You only need this again to add characters or fonts:
  pip install fonttools uharfbuzz
  python scripts/extract-glyphs.py <folder with Unbounded.ttf, RedHatText.ttf and RedHatMono.ttf>
"""
import io, json, pathlib, sys
import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

CHARS = "".join(map(chr, range(32, 127))) + "−–·’"
out = {}
for name, file, weight in (("display", "Unbounded", 700), ("text", "RedHatText", 600), ("mono", "RedHatMono", 500)):
    font = instantiateVariableFont(TTFont(pathlib.Path(sys.argv[1]) / f"{file}.ttf"), {"wght": weight})
    data = io.BytesIO(); font.save(data)
    hb_font = hb.Font(hb.Face(data.getvalue()))
    cmap, glyphs = font.getBestCmap(), font.getGlyphSet()

    def width(text):
        buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties()
        hb.shape(hb_font, buf, {"kern": True, "liga": False})
        return sum(p.x_advance for p in buf.glyph_positions)

    chars = [c for c in CHARS if ord(c) in cmap]
    adv = {c: width(c) for c in chars}
    paths = {}
    for c in chars:
        pen = SVGPathPen(glyphs, ntos=lambda v: str(round(v)))
        glyphs[cmap[ord(c)]].draw(pen)
        paths[c] = pen.getCommands()
    kern = {a + b: k for a in chars for b in chars if (k := width(a + b) - adv[a] - adv[b])}
    out[name] = {"unitsPerEm": font["head"].unitsPerEm, "advance": adv, "path": paths, "kern": kern}
pathlib.Path(__file__).with_name("glyphs.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
