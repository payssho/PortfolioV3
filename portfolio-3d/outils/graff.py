"""Generateur de fresques graffiti originales (cartoon, contours noirs epais).
Polices OFL/Apache : Sedgwick Ave Display, Rubik Wet Paint, Bungee, Permanent Marker, Bangers."""
import math, random, sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

D = os.path.dirname(os.path.abspath(__file__))
F = lambda n, s: ImageFont.truetype(os.path.join(D, "fonts", n + ".ttf"), s)
K = (17, 14, 24, 255)
W = (255, 255, 255, 255)
PAL = {
    "bleu": (38, 112, 240), "cyan": (60, 210, 245), "jaune": (255, 214, 40), "orange": (255, 140, 30),
    "rose": (255, 80, 170), "rouge": (235, 40, 55), "vert": (120, 225, 70), "violet": (140, 70, 230),
    "magenta": (230, 40, 200), "creme": (250, 240, 215), "nuit": (28, 22, 64),
}
def C(n, a=255): return PAL[n] + (a,)

def grad(size, c1, c2):
    w, h = size
    g = Image.new("RGBA", (1, h))
    for y in range(h):
        t = y / max(1, h - 1)
        g.putpixel((0, y), tuple(int(c1[i] * (1 - t) + c2[i] * t) for i in range(3)) + (255,))
    return g.resize((w, h))

def text_mask(txt, font, stroke=0):
    l, t, r, b = font.getbbox(txt, stroke_width=stroke)
    m = Image.new("L", (r - l + 4, b - t + 4), 0)
    ImageDraw.Draw(m).text((2 - l, 2 - t), txt, font=font, fill=255, stroke_width=stroke, stroke_fill=255)
    return m

def blob(d, cx, cy, r, fill, n=14, jit=0.25, outline=K, ow=6, rnd=random):
    pts = []
    for i in range(n):
        a = i / n * 2 * math.pi
        rr = r * (1 + rnd.uniform(-jit, jit))
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    d.polygon(pts, fill=fill, outline=outline, width=ow)

def splatter(d, cx, cy, r, col, rnd):
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=col)
    for _ in range(14):
        a = rnd.uniform(0, 2 * math.pi); dist = rnd.uniform(r * 1.1, r * 2.4); rr = rnd.uniform(r * .08, r * .3)
        x, y = cx + dist * math.cos(a), cy + dist * math.sin(a)
        d.ellipse((x - rr, y - rr, x + rr, y + rr), fill=col)
        d.line((cx, cy, x, y), fill=col, width=int(rr))

def sparkle(d, x, y, s, col=W):
    d.polygon([(x, y - s), (x + s * .22, y - s * .22), (x + s, y), (x + s * .22, y + s * .22), (x, y + s), (x - s * .22, y + s * .22), (x - s, y), (x - s * .22, y - s * .22)], fill=col, outline=K, width=max(2, int(s * .12)))

def star(d, x, y, r, col, rot=0, ow=6):
    pts = []
    for i in range(10):
        a = rot + i * math.pi / 5 - math.pi / 2; rr = r if i % 2 == 0 else r * .45
        pts.append((x + rr * math.cos(a), y + rr * math.sin(a)))
    d.polygon(pts, fill=col, outline=K, width=ow)

def eyeball(d, x, y, r, iris, look=(0.25, 0.1), wings=False):
    if wings:
        for s in (-1, 1):
            d.polygon([(x + s * r * .8, y - r * .2), (x + s * r * 2.1, y - r * 1.0), (x + s * r * 1.9, y - r * .4), (x + s * r * 2.2, y - r * .1), (x + s * r * 1.5, y + r * .3)], fill=W, outline=K, width=int(r * .09))
    d.ellipse((x - r, y - r, x + r, y + r), fill=W, outline=K, width=max(4, int(r * .1)))
    ix, iy = x + look[0] * r, y + look[1] * r
    ir = r * .45
    d.ellipse((ix - ir, iy - ir, ix + ir, iy + ir), fill=iris, outline=K, width=max(3, int(r * .06)))
    pr = ir * .5
    d.ellipse((ix - pr, iy - pr, ix + pr, iy + pr), fill=K)
    d.ellipse((ix - pr * .9, iy - pr * 1.1, ix - pr * .2, iy - pr * .4), fill=W)
    # veines
    for _ in range(3):
        a = random.uniform(0, 6.28)
        d.line((x + r * .95 * math.cos(a), y + r * .95 * math.sin(a), x + r * .7 * math.cos(a + .1), y + r * .7 * math.sin(a + .1)), fill=C("rouge"), width=max(2, int(r * .04)))

def monster(d, x, y, r, col, rnd):
    pts = []
    n = 26
    for i in range(n):
        a = i / n * 2 * math.pi
        rr = r * (1.18 if i % 2 == 0 else .92) * rnd.uniform(.93, 1.07)
        pts.append((x + rr * math.cos(a), y + rr * math.sin(a)))
    d.polygon(pts, fill=col, outline=K, width=int(r * .08))
    for s in (-1, 1):
        eyeball(d, x + s * r * .36, y - r * .25, r * .3, C("bleu"), look=(s * .15 + .1, 0.15))
    # sourire avec dents
    d.chord((x - r * .62, y - r * .2, x + r * .62, y + r * .72), 0, 180, fill=K)
    for i in range(6):
        tx = x - r * .5 + i * r * .2
        d.rectangle((tx, y + r * .26, tx + r * .17, y + r * .38), fill=W)

def spraycan(d, x, y, h, col, rnd, face=True):
    w = h * .42
    d.rounded_rectangle((x - w / 2, y - h / 2, x + w / 2, y + h / 2), radius=w * .25, fill=col, outline=K, width=int(h * .04))
    d.rectangle((x - w / 2 + 3, y - h * .18, x + w / 2 - 3, y + h * .18), fill=W, outline=K, width=int(h * .025))
    d.rounded_rectangle((x - w * .3, y - h / 2 - h * .14, x + w * .3, y - h / 2 + 4), radius=8, fill=(200, 200, 210, 255), outline=K, width=int(h * .035))
    d.rectangle((x - w * .1, y - h / 2 - h * .24, x + w * .1, y - h / 2 - h * .13), fill=K)
    if face:
        for s in (-1, 1):
            ex = x + s * w * .2
            d.ellipse((ex - w * .13, y - h * .14, ex + w * .13, y + h * .02), fill=W, outline=K, width=4)
            d.ellipse((ex - w * .05, y - h * .09, ex + w * .06, y + 0), fill=K)
        d.arc((x - w * .22, y - h * .04, x + w * .22, y + h * .13), 10, 170, fill=K, width=max(4, int(h * .025)))
        # bras + spray
        d.line((x + w / 2, y + h * .1, x + w * 1.0, y - h * .05), fill=K, width=int(h * .035))
        d.ellipse((x + w * .92, y - h * .12, x + w * 1.1, y + h * .02), fill=W, outline=K, width=4)

def bubble(img, txt, font, x, y, c1, c2, ext=(14, 12), ext_col=None, ow=None, rot_jit=8, bounce=0.12, rnd=random, drips=True, shine=True, spacing=-0.06, halo=W):
    """Lettres bulles : extrusion 3D, contour noir, degrade, brillances, coulures."""
    size = font.size
    ow = ow or max(5, size // 16)
    ext_col = ext_col or tuple(int(v * .6) for v in c2[:3]) + (255,)
    cx = x
    d = ImageDraw.Draw(img)
    if halo:
        hx = x
        hr = random.Random(rnd.random())
        # halo (2e contour clair) : passe a part, avant les lettres
        for ch in txt:
            if ch == ' ':
                hx += size * .4; continue
            mh_ = text_mask(ch, font, stroke=int(ow * 1.7))
            l, t, r, b = font.getbbox(ch)
            img.paste(halo, (int(hx - ow * 1.7 + ext[0] * .6), int(y - ow * 1.7 + ext[1] * .6)), mh_)
            hx += r - l + 4 + spacing * size

    for ch in txt:
        if ch == " ":
            cx += size * .4; continue
        ang = rnd.uniform(-rot_jit, rot_jit)
        m = text_mask(ch, font).rotate(ang, expand=True, resample=Image.BICUBIC)
        mo = text_mask(ch, font, stroke=ow).rotate(ang, expand=True, resample=Image.BICUBIC)
        mw, mh = m.size
        ox, oy_ = (mo.size[0] - mw) // 2, (mo.size[1] - mh) // 2
        oy = y + rnd.uniform(-bounce, bounce) * size
        steps = max(abs(ext[0]), abs(ext[1]), 1)
        for i in range(steps, 0, -3):
            dx, dy = ext[0] * i / steps, ext[1] * i / steps
            img.paste(K, (int(cx + dx - ox), int(oy + dy - oy_)), mo)
        for i in range(steps, 0, -3):
            dx, dy = ext[0] * i / steps, ext[1] * i / steps
            img.paste(ext_col, (int(cx + dx), int(oy + dy)), m)
        img.paste(K, (int(cx - ox), int(oy - oy_)), mo)
        img.paste(grad((mw, mh), c1, c2), (int(cx), int(oy)), m)
        if shine:
            sm = Image.new("L", (mw, mh), 0)
            sd = ImageDraw.Draw(sm)
            sd.line((mw * .18, mh * .3, mw * .4, mh * .14), fill=255, width=max(3, size // 16))
            sd.ellipse((mw * .14, mh * .38, mw * .14 + size * .06, mh * .38 + size * .06), fill=255)
            er = max(3, (size // 12) | 1)
            sm = ImageChops.multiply(sm, m.filter(ImageFilter.MinFilter(er)))
            img.paste(W, (int(cx), int(oy)), sm)
        if drips and rnd.random() < .65:
            px = rnd.randint(int(mw * .3), int(mw * .7))
            colv = [m.getpixel((px, yy)) for yy in range(mh)]
            ins = [i for i, v in enumerate(colv) if v > 128]
            if ins:
                bot = max(ins)
                L = rnd.uniform(.15, .45) * size; dw = size * rnd.uniform(.05, .09)
                X, Y = cx + px, oy + bot - 8
                o = ow * .7
                d.rounded_rectangle((X - dw / 2 - o, Y, X + dw / 2 + o, Y + L), radius=dw / 2 + o, fill=K)
                d.ellipse((X - dw * .9 - o, Y + L - dw * .9 - o, X + dw * .9 + o, Y + L + dw * .9 + o), fill=K)
                dc = tuple(c2[:3]) + (255,)
                d.rounded_rectangle((X - dw / 2, Y - 4, X + dw / 2, Y + L), radius=dw / 2, fill=dc)
                d.ellipse((X - dw * .9, Y + L - dw * .9, X + dw * .9, Y + L + dw * .9), fill=dc)
        cx += mw + spacing * size
    return cx

def measure(txt, font, spacing=-0.06):
    w = 0
    for ch in txt:
        if ch == " ": w += font.size * .4; continue
        l, t, r, b = font.getbbox(ch); w += r - l + 4 + spacing * font.size
    return w

TAGS = ["MD", "PAYSSHO", "CRÉA", "31", "TOULOUSE", "FRESH", "DROP", "LIVE", "STYLE", "WAVE", "HYPE", "REC", "KREW", "VIBES", "ZIK", "FLOW", "LOUD", "PIXEL"]

def tags(img, rnd, n, box, cols, sizes=(40, 110)):
    d = ImageDraw.Draw(img)
    x0, y0, x1, y1 = box
    for _ in range(n):
        f = F(rnd.choice(["SedgwickAveDisplay", "PermanentMarker", "SedgwickAveDisplay"]), rnd.randint(*sizes))
        t = rnd.choice(TAGS)
        col = rnd.choice(cols)
        layer = Image.new("RGBA", (f.size * len(t) + 40, f.size * 2), (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ld.text((20, 10), t, font=f, fill=col, stroke_width=max(2, f.size // 22), stroke_fill=K)
        if rnd.random() < .5:
            ld.line((20, f.size * 1.35, 20 + f.size * len(t) * .5, f.size * 1.2), fill=col, width=max(3, f.size // 14))
        layer = layer.rotate(rnd.uniform(-18, 12), expand=True, resample=Image.BICUBIC)
        img.alpha_composite(layer, (rnd.randint(x0, max(x0, x1 - layer.size[0] // 2)), rnd.randint(y0, max(y0, y1 - layer.size[1] // 2))))

def background(size, base1, base2, rnd, blobs, brick=False):
    img = grad(size, base1, base2)
    d = ImageDraw.Draw(img)
    w, h = size
    if brick:
        bh = h // 14
        for r in range(15):
            yy = r * bh
            d.line((0, yy, w, yy), fill=(0, 0, 0, 60), width=3)
            off = (bh) if r % 2 else 0
            for xx in range(-off, w, bh * 2):
                d.line((xx, yy, xx, yy + bh), fill=(0, 0, 0, 60), width=3)
    for col in blobs:
        x, y, r = rnd.randint(0, w), rnd.randint(0, h), rnd.randint(h // 6, h // 2)
        blob(d, x, y, r, col, n=18, jit=.18, outline=None, ow=0, rnd=rnd)
    return img

def finish(img, out, size):
    img = img.resize(size, Image.LANCZOS).convert("RGB")
    img.save(out, quality=88)
    return out
