"""Arrange the three equal-size, unresampled board captures from the keyboard preview test."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

out = Path(__file__).resolve().parents[2] / "outputs/fieldworks-08"
paper = "#f0ebdd"
sheet = Image.new("RGB", (1098, 336), paper)
draw = ImageDraw.Draw(sheet)
def font(size):
    try:
        return ImageFont.truetype("georgia.ttf", size)
    except OSError:
        return ImageFont.load_default(size=size)
draw.text((16, 9), "Crownreach   /   Fleet silhouettes", font=font(26), fill="#24443f")
rows = [
    ("three-crowns-line", "Three Crowns", "Ship of the line · stepped stern, three masts"),
    ("needle-bow-frigate", "Needle-bow", "Frigate · long entry, two separated masts"),
    ("wren-sloop", "Wren", "Sloop · low open deck, one spritsail"),
]
for i, (key, name, detail) in enumerate(rows):
    x = 12 + i * 364
    with Image.open(out / (key + "-board.png")) as portrait:
        assert portrait.size == (350, 226)
        sheet.paste(portrait, (x, 48))
    draw.text((x, 278), name, font=font(19), fill="#24443f")
    draw.text((x, 306), detail, font=font(14), fill="#494e41")
sheet.save(out / "fleet-classes-board.png", optimize=True)
