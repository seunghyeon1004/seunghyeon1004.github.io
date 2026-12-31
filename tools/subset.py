"""Rebuild the small, renamed WOFF2 font after changing Korean copy."""
from io import BytesIO
from pathlib import Path
import sys
from fontTools import subset
from fontTools.ttLib import TTFont

if len(sys.argv) != 2:
    raise SystemExit("Usage: python tools/subset.py /path/to/PretendardVariable.woff2")

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1]).resolve(strict=True)
dest = root / "assets/fonts/harbour.woff2"
if source == dest:
    raise SystemExit("Pass the full upstream font as the input.")

font = TTFont(source, recalcTimestamp=False)
files = [
    root / "index.html",
    root / "build.mjs",
    *sorted((root / "site").glob("*.mjs")),
    *sorted((root / "assets/js").glob("*.js")),
    *sorted((root / "assets/film").glob("*.vtt")),
]
text = "".join(f.read_text(encoding="utf-8") for f in files)
chars = set(map(ord, text)) | set(range(32, 256)) | {0x2013, 0x2014, 0x2026, 0x2022, 0x2212}
options = subset.Options()
options.name_IDs = [0, 1, 2, 3, 4, 5, 6, 8, 9, 11, 13, 14, 16, 17, 25, 256, 257]
options.layout_features = ["kern", "liga", "calt", "mark", "tnum", "pnum", "locl", "ccmp"]
options.recalc_timestamp = False
subsetter = subset.Subsetter(options=options)
subsetter.populate(unicodes=chars)
subsetter.subset(font)
names = {
    1: "Harbour Sans", 2: "Regular", 3: "Harbour Sans 1.0",
    4: "Harbour Sans", 6: "HarbourSans", 16: "Harbour Sans", 25: "HarbourSans",
}
for record in font["name"].names:
    if record.nameID in names:
        record.string = names[record.nameID].encode(record.getEncoding())

font.flavor = "woff2"
output = BytesIO()
font.save(output)
output.seek(0)
cmap = TTFont(output).getBestCmap()
syllables = {c for c in chars if 0xAC00 <= c <= 0xD7A3}
missing = syllables - cmap.keys()
if missing:
    raise SystemExit(f"Missing Hangul syllables: {len(missing)}")
dest.write_bytes(output.getvalue())
print("Covered", len(syllables), "Hangul syllables,", dest.stat().st_size, "bytes")
