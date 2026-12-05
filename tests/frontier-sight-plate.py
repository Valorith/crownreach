"""Lay out native-size crops from the real survey screenshots without rescaling."""
from pathlib import Path
import json
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1] / "outputs/fieldworks-26"
rows = json.loads((root / "survey-views.json").read_bytes())
plate = Image.new("RGB", (512, 348), "#f2ecdd")
draw = ImageDraw.Draw(plate)
draw.text((14, 10), "HEARTH QUAY  /  HARBOUR DIOPTER", fill="#2b483e")
draw.text((14, 28), "Matched camera and tide. One image pixel per CSS pixel.", fill="#53685d")
for column, width in enumerate((1120, 390)):
    left = 15 + column * 250
    draw.text((left, 58), f"{width} px viewport", fill="#2b483e")
    for band, scale in enumerate(("close", "middle")):
        top = 104 + 126 * band
        draw.text((left, top - 22), scale.capitalize(), fill="#53685d")
        open_box = None
        for index, occupied in enumerate((False, True)):
            row = next(r for r in rows if (r["width"], r["scale"], r["occupied"]) == (width, scale, occupied))
            x, y, w, h = (row["box"][k] for k in ("x", "y", "w", "h"))
            if occupied:
                assert open_box == (x, y, w, h)
            else:
                open_box = x, y, w, h
            state = "held" if occupied else "open"
            with Image.open(root / f"{state}-{scale}-{width}.png") as shot:
                crop = shot.crop((x - 5, y - 5, x + w + 5, y + h + 5))
            px = left + index * 110
            plate.paste(crop, (px, top))
            draw.text((px, top + (103 if scale == "close" else 77)), state.capitalize(), fill="#2b483e")
plate.save(root / "diopter-comparison.png")
