"""Textures du petit atelier cosy (sous-sol v2). Toutes originales, palette sourde."""
import os, random, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
D = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(D, "out_atelier"); os.makedirs(OUT, exist_ok=True)
def F(n, s): return ImageFont.truetype(os.path.join(D, "fonts", n + ".ttf"), s)
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
FS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
def FF(p, s):
    try: return ImageFont.truetype(p, s)
    except Exception: return F("Bungee", s)
PAL = dict(gris=(118,120,122), vert_fonce=(34,64,48), bleu_fonce=(30,44,72), bordeaux=(104,30,42),
           noir=(28,27,28), blanc=(236,230,218), vert_roi=(18,110,74), kraft=(196,160,112), creme=(232,220,196))
R = random.Random(7)

def plancher():
    W = 1024; im = Image.new("RGB", (W, W)); d = ImageDraw.Draw(im)
    pw = W // 6
    for c in range(6):
        y = -R.randint(0, 300)
        while y < W:
            L = R.randint(260, 520)
            base = R.choice([(96,62,40),(110,72,46),(86,56,36),(120,80,52),(100,66,42)])
            d.rectangle((c*pw, y, (c+1)*pw-3, y+L-3), fill=base)
            for k in range(14):
                x = c*pw + R.randint(4, pw-6)
                sh = tuple(max(0, v - R.randint(6, 18)) for v in base)
                d.line((x, y+4, x + R.randint(-3, 3), y+L-8), fill=sh, width=R.randint(1, 3))
            d.rectangle((c*pw-3, y+L-3, (c+1)*pw, y+L), fill=(52,34,22))
            y += L
        d.rectangle(((c+1)*pw-3, 0, (c+1)*pw, W), fill=(52,34,22))
    im.save(os.path.join(OUT, "plancher_fonce.jpg"), quality=85)

def tapis(name, fond, bord, motif, acc):
    W, H = 1024, 768; im = Image.new("RGB", (W, H), fond); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, H), outline=bord, width=70)
    d.rectangle((90, 90, W-90, H-90), outline=acc, width=10)
    d.rectangle((115, 115, W-115, H-115), outline=motif, width=6)
    for i in range(0, W, 40):
        d.polygon([(i, 20), (i+20, 0), (i+40, 20), (i+20, 40)], outline=acc)
        d.polygon([(i, H-20), (i+20, H-40), (i+40, H-20), (i+20, H)], outline=acc)
    cx, cy = W//2, H//2
    for k, r in enumerate((230, 170, 110, 55)):
        col = [motif, acc, bord, acc][k]
        d.polygon([(cx-r*1.4, cy), (cx, cy-r), (cx+r*1.4, cy), (cx, cy+r)], fill=col if k % 2 else None, outline=col, width=8)
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = cx + sx*330, cy + sy*200
            d.ellipse((x-45, y-45, x+45, y+45), outline=motif, width=8)
            d.ellipse((x-15, y-15, x+15, y+15), fill=acc)
    im = im.filter(ImageFilter.GaussianBlur(1.2))
    # grain laine
    px = im.load()
    for _ in range(60000):
        x, y = R.randrange(W), R.randrange(H); r, g, b = px[x, y]; v = R.randint(-14, 14)
        px[x, y] = (max(0, min(255, r+v)), max(0, min(255, g+v)), max(0, min(255, b+v)))
    im.save(os.path.join(OUT, name), quality=85)

def patron_piece(d, pts, ox, oy, s, col):
    P = [(ox + x*s, oy + y*s) for x, y in pts]
    d.line(P + [P[0]], fill=col, width=4)
    # couture (pointilles a l'interieur approx)
    cx = sum(p[0] for p in P)/len(P); cy = sum(p[1] for p in P)/len(P)
    Q = [(cx + (x-cx)*0.92, cy + (y-cy)*0.92) for x, y in P]
    for a, b in zip(Q, Q[1:] + Q[:1]):
        n = int(math.dist(a, b) // 14)
        for k in range(0, n, 2):
            t0, t1 = k/n, (k+1)/n
            d.line((a[0]+(b[0]-a[0])*t0, a[1]+(b[1]-a[1])*t0, a[0]+(b[0]-a[0])*t1, a[1]+(b[1]-a[1])*t1), fill=col, width=2)
    return cx, cy

def plans():
    """Atlas 3 feuilles 512x704 : patron sweat (kraft), plan technique (bleu), patron pantalon (creme)."""
    W, H = 512, 704; atlas = Image.new("RGB", (W*3, H), (0, 0, 0))
    specs = [("kraft", PAL["kraft"], (60, 40, 30), "SWEAT · TAILLE M", "sweat"),
             ("bleu", (34, 58, 96), (225, 232, 240), "PLAN TECHNIQUE", "tech"),
             ("creme", PAL["creme"], PAL["bordeaux"], "PANTALON · PATRON 02", "pant")]
    for i, (_, bg, fg, title, kind) in enumerate(specs):
        p = Image.new("RGB", (W, H), bg); d = ImageDraw.Draw(p)
        if kind == "tech":
            for x in range(0, W, 32): d.line((x, 0, x, H), fill=(52, 80, 122), width=1)
            for y in range(0, H, 32): d.line((0, y, W, y), fill=(52, 80, 122), width=1)
        f = FF(FB, 26); d.text((26, 22), title, font=f, fill=fg)
        d.line((26, 60, W-26, 60), fill=fg, width=2)
        if kind == "sweat":
            front = [(0,0.25),(0.3,0),(0.55,0.08),(0.8,0),(1.1,0.25),(0.95,0.4),(0.9,1.3),(0.2,1.3),(0.15,0.4)]
            cx, cy = patron_piece(d, front, 70, 110, 260, fg)
            d.text((cx-50, cy-10), "DEVANT x1", font=FF(FS, 20), fill=fg)
            sl = [(0,0.12),(0.28,0),(0.56,0.12),(0.5,0.9),(0.06,0.9)]
            cx, cy = patron_piece(d, sl, 70, 480, 220, fg)
            d.text((cx-45, cy), "MANCHE x2", font=FF(FS, 18), fill=fg)
            d.line((380, 470, 380, 660), fill=fg, width=3); d.polygon([(372, 480), (388, 480), (380, 462)], fill=fg)
        elif kind == "tech":
            # silhouette hoodie face
            c = fg; ox, oy = 256, 120
            d.arc((ox-70, oy-30, ox+70, oy+90), 200, 340, fill=c, width=4)
            body = [(ox-80, oy+40), (ox-150, oy+80), (ox-200, oy+330), (ox-160, oy+340), (ox-120, oy+170), (ox-115, oy+440),
                    (ox+115, oy+440), (ox+120, oy+170), (ox+160, oy+340), (ox+200, oy+330), (ox+150, oy+80), (ox+80, oy+40)]
            d.line(body, fill=c, width=4)
            d.rectangle((ox-70, oy+250, ox+70, oy+340), outline=c, width=3)
            d.line((ox-115, oy+410, ox+115, oy+410), fill=c, width=2)
            for k, (yy, lab) in enumerate([(oy+60, "capuche doublée"), (oy+290, "poche kangourou"), (oy+425, "bord-côte 6 cm")]):
                d.line((ox+120, yy, W-30, yy), fill=c, width=1); d.text((W-190, yy-24), lab, font=FF(FS, 17), fill=c)
        else:
            leg = [(0,0),(0.55,0),(0.62,0.2),(0.58,1.6),(0.1,1.6),(0.0,0.3)]
            cx, cy = patron_piece(d, leg, 80, 100, 330, fg)
            d.text((cx-60, cy), "DOS x2", font=FF(FS, 22), fill=fg)
            d.ellipse((360, 520, 470, 630), outline=fg, width=3); d.text((378, 560), "1:1", font=FF(FB, 28), fill=fg)
        # punaises
        for x, y in ((18, 14), (W-30, 14)):
            d.ellipse((x, y, x+14, y+14), fill=(180, 40, 40))
        atlas.paste(p, (i*W, 0))
    atlas.save(os.path.join(OUT, "plans_patrons.jpg"), quality=85)

def posters():
    """Atlas 3 affiches 512x704, palette sourde."""
    W, H = 512, 704; atlas = Image.new("RGB", (W*3, H))
    specs = [("FAIT\nMAIN", PAL["bordeaux"], PAL["creme"], "aiguille"),
             ("ATELIER\nTOULOUSE", PAL["vert_fonce"], PAL["creme"], "bobine"),
             ("COUPE\nCOUD\nPORTE", PAL["bleu_fonce"], PAL["blanc"], "ciseaux")]
    for i, (txt, bg, fg, ic) in enumerate(specs):
        p = Image.new("RGB", (W, H), bg); d = ImageDraw.Draw(p)
        d.rectangle((24, 24, W-24, H-24), outline=fg, width=4)
        cx, cy = W//2, 230
        if ic == "aiguille":
            d.line((cx-120, cy+120, cx+120, cy-120), fill=fg, width=10); d.ellipse((cx+95, cy-140, cx+125, cy-110), outline=bg, width=4)
            d.arc((cx-160, cy-60, cx+60, cy+180), 90, 300, fill=PAL["vert_roi"], width=6)
        elif ic == "bobine":
            d.rectangle((cx-90, cy-130, cx+90, cy-105), fill=fg); d.rectangle((cx-90, cy+105, cx+90, cy+130), fill=fg)
            d.rectangle((cx-70, cy-105, cx+70, cy+105), fill=PAL["vert_roi"])
            for y in range(cy-100, cy+105, 12): d.line((cx-70, y, cx+70, y+6), fill=(14, 80, 54), width=3)
        else:
            for s in (-1, 1):
                d.line((cx, cy, cx+s*150, cy-140), fill=fg, width=14)
                d.ellipse((cx-s*60-38, cy+40, cx-s*60+38, cy+116), outline=fg, width=12)
            d.ellipse((cx-10, cy-10, cx+10, cy+10), fill=PAL["bordeaux"])
        f = FF(FB, 62 if len(txt) < 12 else 50)
        y = 420
        for line in txt.split("\n"):
            tw = d.textlength(line, font=f); d.text(((W-tw)/2, y), line, font=f, fill=fg); y += f.size + 8
        atlas.paste(p, (i*W, 0))
    atlas.save(os.path.join(OUT, "posters_atelier.jpg"), quality=85)

def etapes():
    """5 cartes 384x512 : etapes de fabrication."""
    W, H = 384, 512; atlas = Image.new("RGB", (W*5, H))
    E = [("01", "DESSIN", "je dessine la pièce"), ("02", "PATRON", "je trace le patron"), ("03", "COUPE", "je coupe le tissu"),
         ("04", "COUTURE", "j'assemble à la machine"), ("05", "FINITION", "repassage & étiquette")]
    cols = [PAL["vert_fonce"], PAL["bleu_fonce"], PAL["bordeaux"], PAL["noir"], PAL["vert_roi"]]
    for i, (n, t, s) in enumerate(E):
        p = Image.new("RGB", (W, H), PAL["creme"]); d = ImageDraw.Draw(p)
        d.rectangle((0, 0, W, 190), fill=cols[i])
        f = FF(FB, 110); tw = d.textlength(n, font=f); d.text(((W-tw)/2, 30), n, font=f, fill=PAL["creme"])
        f2 = FF(FB, 46); tw = d.textlength(t, font=f2); d.text(((W-tw)/2, 230), t, font=f2, fill=cols[i])
        f3 = FF(FS, 24); tw = d.textlength(s, font=f3); d.text(((W-tw)/2, 310), s, font=f3, fill=(60, 56, 52))
        d.line((60, 380, W-60, 380), fill=cols[i], width=3)
        for k in range(5):
            x = W/2 - 80 + k*40; r = 11 if k == i else 7
            d.ellipse((x-r, 440-r, x+r, 440+r), fill=cols[i] if k <= i else (200, 192, 176))
        atlas.paste(p, (i*W, 0))
    atlas.save(os.path.join(OUT, "etapes.jpg"), quality=85)

if __name__ == "__main__":
    plancher(); tapis("tapis_bordeaux.jpg", PAL["bordeaux"], PAL["noir"], PAL["creme"], (150, 110, 70))
    tapis("tapis_vert.jpg", PAL["vert_fonce"], PAL["bleu_fonce"], PAL["creme"], PAL["bordeaux"])
    plans(); posters(); etapes()
    print(os.listdir(OUT))
