"""Match the inspector-open phone captures at native pixel scale."""
from pathlib import Path
import json
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[2] / "outputs/fieldworks-28"
sheet = Image.new("RGB", (780, 396), "#f1eddf")
draw = ImageDraw.Draw(sheet)
for col, (stage, label) in enumerate([("inspector-before", "Fieldworks 27"), ("after", "Fieldworks 28")]):
    rows = json.loads((root / f"{stage}-terrain.json").read_text())
    close = next(row for row in rows if row["width"] == 390 and row["scale"] == "close")
    exposed = sum(point["exposed"] for point in close["throat"])
    x = col * 390
    draw.text((x + 12, 10), f"{label}   |   {exposed}/3 ground points exposed", fill="#354039")
    view = Image.open(root / f"{stage}-close-390.png")
    sheet.paste(view.crop((0, 100, 390, 460)), (x, 32))
    for pt in close["throat"]:
        u, v = x + pt["x"], pt["y"] - 100 + 32
        draw.ellipse((u-5,v-5,u+5,v+5), outline="#262e2c", width=3)
        draw.ellipse((u-4,v-4,u+4,v+4), outline="#fff6ce", width=1)
sheet.save(root / "inspector-comparison.png")
