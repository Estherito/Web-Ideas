#!/usr/bin/env python3
"""Bundle index.html + src/*.js + src/styles.css into dist/index.html (inline),
for hosts that only accept a single page plus asset files. Assets are copied
to dist/assets unchanged."""
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
html = (ROOT / "index.html").read_text()
html = re.sub(r'<link rel="stylesheet" href="src/styles.css">',
              lambda m: "<style>\n" + (ROOT / "src/styles.css").read_text() + "\n</style>", html)
for js in ("src/chiwiq-parallax.js", "src/main.js"):
    html = html.replace(f'<script src="{js}"></script>', "<script>\n" + (ROOT / js).read_text() + "\n</script>")
if DIST.exists():
    shutil.rmtree(DIST)
shutil.copytree(ROOT / "assets", DIST / "assets")
(DIST / "index.html").write_text(html)
print(f"wrote {DIST / 'index.html'} ({len(html) / 1024:.0f} KB) + assets")
