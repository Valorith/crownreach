"""Crop paired screenshots at the same native pixel scale and camera location."""
from pathlib import Path
from PIL import Image, ImageDraw
root = Path(__file__).resolve().parents[2] / "outputs/fieldworks-27"
pairs = [("close", 390, (28, 115, 354, 399)), ("district", 1120, (387, 198, 713, 482))]
plate = Image.new("RGB", (652, 632), "#eeeade")
draw = ImageDraw.Draw(plate)
for row, (zoom, width, rect) in enumerate(pairs):
    for col, stage in enumerate(("before", "after")):
        src = Image.open(root / f"{stage}-{zoom}-{width}.png")
        x, y = col * 326, row * 316
        draw.text((x + 10, y + 8), f"{stage.capitalize()}   |   {zoom}   |   {width} px", fill="#373e36")
        plate.paste(src.crop(rect), (x, y + 28))
plate.save(root / "pass-comparison.png")
