import sys, random, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from graff import *
OUT = os.path.join(D, "out"); os.makedirs(OUT, exist_ok=True)

def piece(img, txt, fontname, size, cx, cy, c1, c2, rnd, **kw):
    f = F(fontname, size)
    w = measure(txt, f)
    return bubble(img, txt, f, cx - w / 2, cy - size * .6, c1, c2, rnd=rnd, **kw)

def characters(img, rnd, spots):
    d = ImageDraw.Draw(img)
    for kind, x, y, s in spots:
        if kind == "eye": eyeball(d, x, y, s, C(rnd.choice(["bleu", "vert", "violet"])), look=(rnd.uniform(-.3, .3), rnd.uniform(-.2, .3)), wings=rnd.random() < .5)
        elif kind == "monstre": monster(d, x, y, s, C(rnd.choice(["rouge", "orange", "rose"])), rnd)
        elif kind == "bombe": spraycan(d, x, y, s, C(rnd.choice(["jaune", "cyan", "rose", "vert"])), rnd)
        elif kind == "etoile": star(d, x, y, s, C(rnd.choice(["jaune", "orange", "cyan"])), rnd.uniform(0, 1))
        elif kind == "eclat": sparkle(d, x, y, s)
        elif kind == "splash": splatter(d, x, y, s, C(rnd.choice(["rose", "cyan", "jaune", "vert"])), rnd)

def scene(seed=1):
    """Fond de scene DJ : piece 'LIVE' + persos, fond violet nuit."""
    rnd = random.Random(seed); random.seed(seed)
    img = background((2048, 1024), (70, 30, 140), (30, 16, 70), rnd, [C("magenta", 90), C("bleu", 90), C("violet", 120)] * 2)
    tags(img, rnd, 40, (0, 0, 2048, 1024), [C("cyan"), C("rose"), C("jaune"), C("vert"), W], (40, 90))
    characters(img, rnd, [("splash", 300, 300, 70), ("splash", 1700, 760, 60), ("splash", 1050, 180, 50)])
    piece(img, "LIVE", "Bungee", 400, 1024, 470, C("jaune"), C("orange"), rnd, ext=(60, 48), rot_jit=9, ext_col=C("magenta"), halo=C("cyan"))
    characters(img, rnd, [("monstre", 230, 720, 150), ("eye", 1820, 260, 120), ("bombe", 1830, 700, 260), ("etoile", 300, 200, 80), ("etoile", 1600, 140, 50), ("eclat", 640, 170, 40), ("eclat", 1450, 820, 45), ("eclat", 520, 860, 30)])
    return finish(img, os.path.join(OUT, "graff_scene.jpg"), (1024, 512))

def tagwall(seed=2):
    """Mur de tag libre : tags denses bleu nuit en bordure, centre plus libre."""
    rnd = random.Random(seed); random.seed(seed)
    img = background((2048, 1024), (24, 40, 110), (14, 20, 60), rnd, [C("bleu", 80)] * 4, brick=True)
    tags(img, rnd, 70, (0, 0, 2048, 330), [C("jaune"), C("orange"), C("rouge"), C("cyan"), C("rose")], (50, 110))
    tags(img, rnd, 50, (0, 760, 2048, 1024), [C("jaune"), C("orange"), C("rouge"), C("cyan"), C("rose")], (50, 100))
    piece(img, "À TOI !", "SedgwickAveDisplay", 260, 1024, 520, C("cyan"), C("bleu"), rnd, ext=(10, 10), rot_jit=4, drips=True)
    characters(img, rnd, [("bombe", 220, 560, 300), ("bombe", 1840, 540, 260), ("eclat", 520, 420, 40), ("eclat", 1550, 640, 40), ("etoile", 1600, 380, 60)])
    return finish(img, os.path.join(OUT, "graff_tag.jpg"), (1024, 512))

def atelier(seed=3):
    rnd = random.Random(seed); random.seed(seed)
    img = background((2048, 1024), (255, 120, 60), (230, 40, 120), rnd, [C("jaune", 110), C("rose", 110), C("orange", 110)] * 2)
    tags(img, rnd, 30, (0, 0, 2048, 1024), [W, C("nuit"), C("jaune")], (40, 80))
    piece(img, "STYLE", "SedgwickAveDisplay", 330, 1040, 470, C("cyan"), C("bleu"), rnd, ext=(16, 16), rot_jit=10)
    characters(img, rnd, [("eye", 240, 300, 150), ("monstre", 1800, 330, 130), ("monstre", 1650, 780, 90), ("splash", 300, 820, 60), ("eclat", 700, 150, 45), ("etoile", 1300, 870, 70)])
    return finish(img, os.path.join(OUT, "graff_atelier.jpg"), (1024, 512))

def shop(seed=4):
    rnd = random.Random(seed); random.seed(seed)
    img = background((2048, 1024), (40, 190, 220), (30, 90, 200), rnd, [C("vert", 100), C("cyan", 100), C("violet", 80)] * 2)
    tags(img, rnd, 35, (0, 0, 2048, 1024), [W, C("jaune"), C("rose")], (40, 90))
    piece(img, "SHOP", "Bungee", 360, 1024, 440, C("rose"), C("magenta"), rnd, ext=(20, 18), rot_jit=7)
    characters(img, rnd, [("bombe", 240, 560, 280), ("eye", 1800, 300, 110), ("etoile", 1820, 760, 90), ("eclat", 600, 160, 40), ("splash", 1500, 860, 50)])
    return finish(img, os.path.join(OUT, "graff_shop.jpg"), (1024, 512))

def panneau(n, c_bg, c1, c2, seed):
    rnd = random.Random(seed); random.seed(seed)
    img = background((1024, 1024), c_bg[0], c_bg[1], rnd, [C("creme", 60), C("magenta", 60)] * 2)
    tags(img, rnd, 18, (0, 0, 1024, 1024), [W, C("nuit"), C("jaune")], (30, 60))
    piece(img, "COLLECTION", "Bangers", 120, 512, 110, C("creme"), C("jaune"), rnd, ext=(6, 6), rot_jit=4, drips=False, shine=False)
    piece(img, n, "Bungee", 180, 512, 260, c1, c2, rnd, ext=(10, 10), rot_jit=6)
    characters(img, rnd, [("eclat", 120, 900, 40), ("etoile", 900, 880, 50), ("splash", 880, 170, 35)])
    return finish(img, os.path.join(OUT, "graff_panneau_%s.jpg" % n), (512, 512))

def soon(seed=9):
    """Panneau vide : fond blanc casse tague + bandeau rouge (bandeau en 3D a part)."""
    rnd = random.Random(seed); random.seed(seed)
    img = background((1024, 1024), (235, 228, 215), (205, 200, 190), rnd, [C("nuit", 25)] * 3)
    tags(img, rnd, 25, (0, 0, 1024, 1024), [C("nuit"), C("violet"), C("rouge")], (30, 70))
    characters(img, rnd, [("eye", 820, 200, 80), ("splash", 200, 820, 40)])
    return finish(img, os.path.join(OUT, "graff_soon.jpg"), (512, 512))

if __name__ == "__main__":
    which = sys.argv[1:] or ["scene", "tagwall", "atelier", "shop", "panneaux", "soon"]
    for w in which:
        if w == "panneaux":
            print(panneau("01", ((255, 214, 40), (255, 150, 30)), C("rose"), C("magenta"), 11))
            print(panneau("02", ((60, 150, 255), (40, 60, 200)), C("jaune"), C("orange"), 12))
        else:
            print(globals()[w]())
