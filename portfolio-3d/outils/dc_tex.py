# Textures salle de controle data center (art original, polices OFL Space Grotesk / JetBrains Mono)
import random, math, sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
OUT = sys.argv[1] if len(sys.argv) > 1 else "."
FD = sys.argv[2] if len(sys.argv) > 2 else "."
random.seed(7)
def F(name, size, w="Bold"):
    f = ImageFont.truetype(os.path.join(FD, name + ".ttf"), size)
    try: f.set_variation_by_name(w)
    except Exception: pass
    return f
NAVY=(12,22,38); NAVY2=(20,34,56); CYAN=(70,225,235); TEAL=(26,150,140); AMBER=(255,176,59); GREEN=(80,230,140); RED=(240,84,84); WHITE=(235,242,250); GREY=(120,140,165)
def rr(d, b, r, fill=None, outline=None, width=1): d.rounded_rectangle(b, r, fill=fill, outline=outline, width=width)
def glow(img):
    g = img.filter(ImageFilter.GaussianBlur(6)); return Image.blend(img, Image.composite(g, img, Image.new("L", img.size, 120)), 0.35)

# 1. Face de baie serveur 512x1024
def rack():
    im = Image.new("RGB", (512, 1024), (16, 20, 28)); d = ImageDraw.Draw(im)
    d.rectangle((0,0,511,1023), outline=(40,48,62), width=14)
    y = 30
    while y < 990:
        h = random.choice([28, 28, 56, 84])
        if y + h > 995: h = 995 - y
        d.rectangle((24, y, 488, y+h-3), fill=random.choice([(28,33,44),(34,40,52),(24,28,38)]))
        for x in range(150, 420, 12): d.line((x, y+6, x, y+h-9), fill=(18,22,30), width=4)
        for i in range(random.randint(2, 5)):
            c = random.choice([CYAN, CYAN, GREEN, GREEN, AMBER, (90,140,255)])
            cx = 40 + i*20; cy = y + h//2
            d.ellipse((cx-5, cy-5, cx+5, cy+5), fill=c)
        if random.random() < 0.5: d.rectangle((440, y+6, 476, y+h-9), fill=(50,60,78))
        y += h
    return glow(im)
rack().save(os.path.join(OUT, "dc_baie.jpg"), quality=88)

# 2. Atlas filtres 1024x1024 : 6 cases 512x340
CATS = [("IA & ML", ["LLM", "RAG", "Agents", "NLP"], CYAN),
        ("DATA", ["Python", "SQL", "Pandas", "Dataviz"], GREEN),
        ("WEB", ["Nuxt / Vue", "Three.js", "TypeScript", "Node.js"], AMBER),
        ("ERP", ["Odoo", "QWeb", "KPI", "XML"], (150,130,255)),
        ("CLOUD", ["Docker", "CI/CD", "API REST", "Linux"], (90,170,255))]
def filtres():
    im = Image.new("RGB", (1024, 1024), NAVY); d = ImageDraw.Draw(im)
    ft = F("SpaceGrotesk", 44); fs = F("JetBrainsMono", 26, "Medium"); fx = F("JetBrainsMono", 18, "Regular")
    for k in range(6):
        ox, oy = (k % 2) * 512, (k // 2) * 341
        d.rectangle((ox, oy, ox+511, oy+340), fill=NAVY)
        rr(d, (ox+10, oy+10, ox+501, oy+330), 18, outline=NAVY2, width=4)
        if k < 5:
            name, chips, c = CATS[k]
            d.text((ox+30, oy+22), "FILTRE %02d" % (k+1), font=fx, fill=GREY)
            d.text((ox+30, oy+46), name, font=ft, fill=c)
            d.ellipse((ox+440, oy+34, ox+476, oy+70), outline=c, width=4); d.ellipse((ox+450, oy+44, ox+466, oy+60), fill=c)
            for j, ch in enumerate(chips):
                cx, cy = ox + 30 + (j % 2) * 232, oy + 128 + (j // 2) * 92
                on = j in (0, 2) or (k == 1 and j == 1)
                rr(d, (cx, cy, cx+212, cy+72), 36, fill=c if on else NAVY2, outline=c, width=3)
                d.text((cx+106, cy+36), ch, font=fs, fill=NAVY if on else WHITE, anchor="mm")
        else:
            d.text((ox+30, oy+22), "CIBLE", font=fx, fill=GREY)
            d.text((ox+30, oy+46), "PROJETS", font=ft, fill=WHITE)
            d.text((ox+30, oy+110), "06 / 12", font=F("JetBrainsMono", 64), fill=CYAN)
            for i in range(12):
                x = ox + 30 + i * 37
                d.rectangle((x, oy+220, x+26, oy+290), fill=CYAN if i < 6 else NAVY2)
    return glow(im)
filtres().save(os.path.join(OUT, "dc_filtres.jpg"), quality=90)

# 3. Atlas projets 1024x1024 : 6 ecrans 512x341 (vignettes provisoires)
def projets():
    im = Image.new("RGB", (1024, 1024), (8, 14, 24)); d = ImageDraw.Draw(im)
    ft = F("SpaceGrotesk", 40); fx = F("JetBrainsMono", 20, "Medium")
    cols = [CYAN, GREEN, AMBER, (150,130,255), (90,170,255), RED]
    tags = [["IA", "RAG"], ["DATA", "SQL"], ["WEB", "3D"], ["ERP", "KPI"], ["IA", "AGENTS"], ["DATA", "VIZ"]]
    for k in range(6):
        ox, oy = (k % 2) * 512, (k // 2) * 341; c = cols[k]
        d.rectangle((ox, oy, ox+511, oy+340), fill=(10, 18, 32))
        d.rectangle((ox+6, oy+6, ox+505, oy+334), outline=c, width=6)
        d.text((ox+28, oy+22), "PROJET %02d" % (k+1), font=ft, fill=WHITE)
        tx = ox + 28
        for t in tags[k]:
            w = d.textlength(t, font=fx) + 28
            rr(d, (tx, oy+76, tx+w, oy+110), 17, fill=c); d.text((tx+w/2, oy+93), t, font=fx, fill=NAVY, anchor="mm"); tx += w + 10
        # vignette graphique
        gx, gy = ox+28, oy+130
        rr(d, (gx, gy, gx+456, gy+180), 12, fill=NAVY2)
        if k % 3 == 0:
            pts = [(gx+20+i*42, gy+150-int(60+50*math.sin(i*0.9+k)+i*4)) for i in range(11)]
            d.line(pts, fill=c, width=5)
            for p in pts: d.ellipse((p[0]-5, p[1]-5, p[0]+5, p[1]+5), fill=WHITE)
        elif k % 3 == 1:
            for i in range(9):
                h = random.randint(30, 150); d.rectangle((gx+24+i*48, gy+165-h, gx+56+i*48, gy+165), fill=c)
        else:
            for i in range(7):
                p = (gx+60+random.randint(0, 330), gy+30+random.randint(0, 120))
                q = (gx+60+random.randint(0, 330), gy+30+random.randint(0, 120))
                d.line((p, q), fill=GREY, width=3)
            for i in range(8):
                p = (gx+60+random.randint(0, 340), gy+25+random.randint(0, 130)); d.ellipse((p[0]-11, p[1]-11, p[0]+11, p[1]+11), fill=c)
    return glow(im)
projets().save(os.path.join(OUT, "dc_projets.jpg"), quality=90)

# 4. Grand ecran mural 1024x384
def mur():
    im = Image.new("RGB", (1024, 384), NAVY); d = ImageDraw.Draw(im)
    d.text((40, 30), "SALLE DE CONTRÔLE", font=F("SpaceGrotesk", 56), fill=WHITE)
    d.text((40, 100), "IA & DATA  ·  CHOISIS TES FILTRES, VISE UN PROJET", font=F("JetBrainsMono", 24, "Medium"), fill=CYAN)
    for i in range(3):
        x = 40 + i * 320
        rr(d, (x, 170, x+290, 350), 14, fill=NAVY2)
        d.text((x+20, 186), ["CHARGE CPU", "MODÈLES", "REQUÊTES / S"][i], font=F("JetBrainsMono", 20, "Medium"), fill=GREY)
        if i == 0:
            pts = [(x+20+j*25, 320-int(40+30*math.sin(j*0.8))) for j in range(11)]; d.line(pts, fill=GREEN, width=5)
        elif i == 1:
            d.text((x+20, 220), "12", font=F("SpaceGrotesk", 90), fill=AMBER)
        else:
            for j in range(10):
                h = random.randint(20, 100); d.rectangle((x+20+j*26, 330-h, x+38+j*26, 330), fill=CYAN)
    return glow(im)
mur().save(os.path.join(OUT, "dc_ecran_mur.jpg"), quality=90)

# 5. Sol technique (dalles) 512x512 et moquette salle 512x512
def dalles():
    im = Image.new("RGB", (512, 512), (58, 64, 74)); d = ImageDraw.Draw(im)
    for i in range(2):
        for j in range(2):
            x, y = i*256, j*256
            d.rectangle((x+4, y+4, x+251, y+251), fill=(70, 77, 88), outline=(40, 45, 54), width=6)
            if (i + j) % 2 == 0:
                for a in range(12):
                    for b in range(12): d.ellipse((x+30+a*17, y+30+b*17, x+36+a*17, y+36+b*17), fill=(44, 50, 60))
    return im
dalles().save(os.path.join(OUT, "dc_dalles.jpg"), quality=88)
def moquette():
    im = Image.new("RGB", (512, 512), (30, 40, 56)); px = im.load()
    for x in range(512):
        for y in range(512):
            n = random.randint(-6, 6); r, g, b = px[x, y]; px[x, y] = (r+n, g+n, b+n)
    d = ImageDraw.Draw(im)
    for i in range(0, 512, 128): d.line((i, 0, i, 512), fill=(24, 32, 46), width=3); d.line((0, i, 512, i), fill=(24, 32, 46), width=3)
    return im
moquette().save(os.path.join(OUT, "dc_moquette.jpg"), quality=88)
print("ok")
