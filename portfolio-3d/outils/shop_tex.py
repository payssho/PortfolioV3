"""Textures de la boutique streetwear (toutes originales)."""
import sys, os, random, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from graff import *
import murals
OUT = os.path.join(D, "out_shop"); os.makedirs(OUT, exist_ok=True)

def save(img, name, size=None, q=85):
    im = img.convert("RGB")
    if size: im = im.resize(size, Image.LANCZOS)
    p = os.path.join(OUT, name); im.save(p, quality=q); return p

def posters():
    """Atlas 4x2 d'affiches 256x384 (rendu final 1024x768)."""
    rnd = random.Random(31); random.seed(31)
    W_, H_ = 512, 768
    atlas = Image.new("RGBA", (W_ * 4, H_ * 2), W)
    specs = [
        ("DROP 01", (255, 214, 40), (235, 40, 55), "eye"),
        ("FAIT MAIN", (250, 240, 215), (38, 112, 240), "can"),
        ("TOULOUSE 31", (255, 80, 170), (28, 22, 64), "star"),
        ("SOUND", (60, 210, 245), (17, 14, 24), "monster"),
        ("SKATE CLUB", (120, 225, 70), (17, 14, 24), "star"),
        ("NEW SEASON", (255, 140, 30), (250, 240, 215), "eye"),
        ("STREET", (140, 70, 230), (255, 214, 40), "can"),
        ("STAY COZY", (235, 40, 55), (250, 240, 215), "monster"),
    ]
    for i, (txt, bg, fg, ch) in enumerate(specs):
        p = Image.new("RGBA", (W_, H_), bg + (255,))
        d = ImageDraw.Draw(p)
        for k in range(6):
            r = rnd.randint(60, 180); x = rnd.randint(0, W_); y = rnd.randint(0, H_)
            d.ellipse((x - r, y - r, x + r, y + r), fill=tuple(min(255, int(c * 0.88)) for c in bg) + (255,))
        cx, cy = W_ // 2, int(H_ * 0.42)
        if ch == "eye": eyeball(d, cx, cy, 150, C("bleu"))
        elif ch == "can": spraycan(d, cx - 40, cy, 300, C("rose"), rnd)
        elif ch == "star": star(d, cx, cy, 170, C("jaune"), 0.1, ow=10)
        else: monster(d, cx, cy, 140, C("orange"), rnd)
        f = F("Bungee", 70 if len(txt) < 9 else 52)
        tw = d.textlength(txt, font=f)
        d.text(((W_ - tw) / 2, H_ * 0.76), txt, font=f, fill=fg + (255,), stroke_width=4, stroke_fill=K)
        d.rectangle((0, 0, W_ - 1, H_ - 1), outline=K, width=10)
        atlas.paste(p, ((i % 4) * W_, (i // 4) * H_))
    return save(atlas, "posters.jpg", (1024, 768))

def decks():
    """Atlas de 6 planches (une colonne = une planche, ratio 1:4)."""
    rnd = random.Random(8); random.seed(8)
    cw, chh = 256, 1024
    atlas = Image.new("RGBA", (cw * 6, chh), W)
    cols = [((255, 214, 40), (235, 40, 55)), ((38, 112, 240), (60, 210, 245)), ((17, 14, 24), (255, 80, 170)),
            ((120, 225, 70), (28, 22, 64)), ((250, 240, 215), (255, 140, 30)), ((140, 70, 230), (255, 214, 40))]
    for i, (c1, c2) in enumerate(cols):
        p = grad((cw, chh), c1, c2); d = ImageDraw.Draw(p)
        k = i % 3
        if k == 0: eyeball(d, cw // 2, chh // 2, 90, C("violet"))
        elif k == 1: monster(d, cw // 2, chh // 2, 85, C("rose"), rnd)
        else: star(d, cw // 2, chh // 2, 100, C("jaune"), 0.3, ow=8)
        f = F("SedgwickAveDisplay", 90)
        lay = Image.new("RGBA", (chh, 160), (0, 0, 0, 0))
        ImageDraw.Draw(lay).text((40, 10), ["FRESH", "MD", "ZIK", "31", "WAVE", "COZY"][i], font=f, fill=W, stroke_width=5, stroke_fill=K)
        lay = lay.rotate(90, expand=True); p.alpha_composite(lay, (cw // 2 - 80, 40))
        atlas.paste(p, (i * cw, 0))
    return save(atlas, "decks.jpg", (768, 512))

def carrelage():
    """Carrelage vert facon atelier (tuile 8x8 carreaux)."""
    n, s = 8, 64
    img = Image.new("RGB", (n * s, n * s), (40, 80, 64)); d = ImageDraw.Draw(img)
    rnd = random.Random(2)
    for i in range(n):
        for j in range(n):
            g = rnd.randint(-8, 8)
            d.rectangle((i * s + 3, j * s + 3, i * s + s - 3, j * s + s - 3), fill=(52 + g, 112 + g, 86 + g))
            d.line((i * s + 8, j * s + 10, i * s + 22, j * s + 8), fill=(90, 150, 120), width=3)
    return save(img, "carrelage_vert.jpg")

def briques():
    img = Image.new("RGB", (512, 512), (214, 196, 178)); d = ImageDraw.Draw(img)
    rnd = random.Random(5); bh, bw = 32, 96
    for r in range(512 // bh):
        off = (bw // 2) if r % 2 else 0
        for x in range(-bw, 512 + bw, bw):
            c = rnd.choice([(178, 84, 58), (190, 96, 66), (165, 76, 54), (198, 108, 74)])
            d.rectangle((x + off + 3, r * bh + 3, x + off + bw - 3, r * bh + bh - 3), fill=c)
    return save(img, "briques.jpg")

def parquet():
    img = Image.new("RGB", (512, 512), (150, 100, 60)); d = ImageDraw.Draw(img)
    rnd = random.Random(9); pw = 64
    for i in range(512 // pw):
        y = rnd.randint(0, 300)
        for yy in (y - 512, y, y + 300):
            c = rnd.choice([(196, 140, 88), (184, 128, 78), (206, 152, 98), (176, 122, 72)])
            d.rectangle((i * pw + 2, yy, i * pw + pw - 2, yy + 300 - 3), fill=c)
            d.line((i * pw + 2, yy, i * pw + pw - 2, yy), fill=(120, 80, 48), width=3)
    return save(img, "parquet.jpg")

def fresque_atelier():
    rnd = random.Random(44); random.seed(44)
    img = Image.open(os.path.join(OUT, "briques.jpg")).convert("RGBA").resize((1024, 1024))
    img = img.crop((0, 0, 1024, 512)).resize((2048, 1024))
    murals.piece(img, "FAIT MAIN", "SedgwickAveDisplay", 300, 1024, 470, C("cyan"), C("bleu"), rnd, ext=(30, 26), rot_jit=6, ext_col=C("violet"), halo=W)
    murals.characters(img, rnd, [("bombe", 230, 560, 260), ("eclat", 1800, 200, 45), ("etoile", 1820, 760, 70), ("splash", 330, 180, 50)])
    return save(img, "fresque_fait_main.jpg", (1024, 512))

if __name__ == "__main__":
    for f in (posters, decks, carrelage, briques, parquet, fresque_atelier): print(f())
