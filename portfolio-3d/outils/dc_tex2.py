# Textures aile Parcours data (art original, polices OFL)
import math, os, sys, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
OUT, FD = sys.argv[1], sys.argv[2]
def F(n, s, w="Bold"):
    f = ImageFont.truetype(os.path.join(FD, n + ".ttf"), s)
    try: f.set_variation_by_name(w)
    except Exception: pass
    return f
NAVY=(12,22,38); NAVY2=(22,36,58); CYAN=(70,225,235); GREEN=(80,230,140); AMBER=(255,176,59); VIOLET=(150,130,255); WHITE=(235,242,250); GREY=(125,145,170)
def glow(im):
    g = im.filter(ImageFilter.GaussianBlur(7)); return Image.blend(im, Image.composite(g, im, Image.new("L", im.size, 120)), 0.35)
# Frise 2048x512 : 4 etapes reliees par un "cable de donnees"
STEPS = [("01", "ÉTUDES", ["Diplôme · à compléter", "Maths, stats, algo"], CYAN),
         ("02", "PREMIERS MODÈLES", ["Projets data / ML", "à compléter"], GREEN),
         ("03", "1LIFE", ["Dev IA & data", "Pipelines, LLM, RAG"], AMBER),
         ("04", "ET ENSUITE ?", ["Ton équipe ?", "Parlons-en"], VIOLET)]
im = Image.new("RGB", (2048, 512), NAVY); d = ImageDraw.Draw(im)
d.text((60, 36), "MON PARCOURS DATA", font=F("SpaceGrotesk", 64), fill=WHITE)
d.text((60, 112), "des études à l'IA en production", font=F("JetBrainsMono", 28, "Medium"), fill=CYAN)
y = 300; d.line((80, y, 1990, y), fill=NAVY2, width=14)
for i in range(60):
    x = 80 + i * 32; d.rectangle((x, y-3, x+14, y+3), fill=CYAN if i % 3 else WHITE)
for k, (n, t, lines, c) in enumerate(STEPS):
    cx = 250 + k * 500
    d.ellipse((cx-34, y-34, cx+34, y+34), fill=NAVY, outline=c, width=8); d.ellipse((cx-14, y-14, cx+14, y+14), fill=c)
    d.text((cx, y-70), n, font=F("JetBrainsMono", 34), fill=c, anchor="mm")
    d.rounded_rectangle((cx-210, y+60, cx+210, y+200), 18, fill=NAVY2, outline=c, width=4)
    d.text((cx, y+92), t, font=F("SpaceGrotesk", 34), fill=WHITE, anchor="mm")
    for j, l in enumerate(lines): d.text((cx, y+138+j*34), l, font=F("JetBrainsMono", 24, "Medium"), fill=GREY if j else c, anchor="mm")
glow(im).save(os.path.join(OUT, "dc_frise_data.jpg"), quality=90)
# Radar competences 1024x768
im = Image.new("RGB", (1024, 768), NAVY); d = ImageDraw.Draw(im)
d.text((50, 36), "COMPÉTENCES DATA SCIENCE", font=F("SpaceGrotesk", 50), fill=WHITE)
d.text((50, 100), "niveaux indicatifs · à ajuster", font=F("JetBrainsMono", 22, "Medium"), fill=GREY)
SK = [("Python", .9), ("SQL", .8), ("Machine learning", .7), ("Deep learning", .6), ("LLM / RAG", .85), ("Dataviz", .75)]
cx, cy, R = 330, 440, 230
for r in (0.25, 0.5, 0.75, 1):
    pts = [(cx + R*r*math.cos(-math.pi/2 + i*2*math.pi/6), cy + R*r*math.sin(-math.pi/2 + i*2*math.pi/6)) for i in range(6)]
    d.polygon(pts, outline=NAVY2, width=3)
for i in range(6):
    a = -math.pi/2 + i*2*math.pi/6; d.line((cx, cy, cx+R*math.cos(a), cy+R*math.sin(a)), fill=NAVY2, width=3)
pts = [(cx + R*v*math.cos(-math.pi/2 + i*2*math.pi/6), cy + R*v*math.sin(-math.pi/2 + i*2*math.pi/6)) for i, (_, v) in enumerate(SK)]
ov = Image.new("RGB", im.size, NAVY); ImageDraw.Draw(ov).polygon(pts, fill=(30, 120, 130)); im = Image.blend(im, ov, 0.0); d = ImageDraw.Draw(im)
d.polygon(pts, fill=(24, 90, 104), outline=CYAN, width=5)
for p in pts: d.ellipse((p[0]-9, p[1]-9, p[0]+9, p[1]+9), fill=WHITE)
for i, (n, v) in enumerate(SK):
    y = 200 + i * 86; c = [CYAN, GREEN, AMBER, VIOLET, CYAN, GREEN][i]
    d.text((640, y), n, font=F("JetBrainsMono", 26, "Medium"), fill=WHITE)
    d.rounded_rectangle((640, y+38, 980, y+56), 9, fill=NAVY2); d.rounded_rectangle((640, y+38, 640+int(340*v), y+56), 9, fill=c)
glow(im).save(os.path.join(OUT, "dc_radar.jpg"), quality=90)
# Panneaux signalétique 1024x256 x2 (PROJETS -> / <- PARCOURS)
for name, txt, arrow in (("dc_panneau_projets.jpg", "PROJETS", "→"), ("dc_panneau_parcours.jpg", "PARCOURS", "←")):
    im = Image.new("RGB", (1024, 256), NAVY); d = ImageDraw.Draw(im)
    d.rounded_rectangle((8, 8, 1015, 247), 30, outline=CYAN, width=6)
    s = txt + "  " + arrow if arrow == "→" else arrow + "  " + txt
    d.text((512, 128), s, font=F("SpaceGrotesk", 110), fill=CYAN, anchor="mm")
    glow(im).save(os.path.join(OUT, name), quality=90)
print("ok")
