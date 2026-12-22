# Generates the original SANDORA 3D icon set (PIL): a glossy faceted gem built from layers of
# colourful sand with a stream of grains pouring into it.
from PIL import Image, ImageDraw, ImageFilter
import math, random, os
random.seed(7)
S = 1024
def grad_bg(size):
    im = Image.new('RGB', (size, size)); px = im.load()
    for y in range(size):
        for x in range(size):
            d = math.hypot(x - size*0.5, y - size*0.30) / (size*0.8)
            t = min(1, d)
            px[x, y] = (int(95-70*t), int(45-35*t), int(170-100*t))
    return im
def art(size=S):
    im = Image.new('RGBA', (size, size), (0,0,0,0)); d = ImageDraw.Draw(im, 'RGBA')
    k = size/1024
    P = lambda pts: [(x*k, y*k) for x, y in pts]
    # soft shadow
    sh = Image.new('RGBA', (size, size), (0,0,0,0)); ImageDraw.Draw(sh).ellipse(P([(220,820),(804,930)]), fill=(0,0,0,150))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(26*k)))
    d = ImageDraw.Draw(im, 'RGBA')
    gem = [(512,880),(180,430),(300,250),(724,250),(844,430)]
    mask = Image.new('L', (size, size), 0); ImageDraw.Draw(mask).polygon(P(gem), fill=255)
    layers = Image.new('RGBA', (size, size), (0,0,0,0)); ld = ImageDraw.Draw(layers)
    cols = [(255,82,100),(255,170,40),(255,226,70),(90,210,90),(60,170,255),(150,90,235)]
    top, bot = 250, 880; h = (bot-top)/len(cols)
    for i, c in enumerate(cols):
        y0 = top + i*h
        pts = [(100, y0), (924, y0)]
        for xx in range(924, 99, -40):
            pts.append((xx, y0 + h + 10*math.sin(xx/40.0 + i)))
        ld.polygon(P(pts), fill=c+(255,))
    gemim = Image.new('RGBA', (size, size), (0,0,0,0)); gemim.paste(layers, (0,0), mask)
    im.alpha_composite(gemim)
    d = ImageDraw.Draw(im, 'RGBA')
    # facets
    d.polygon(P([(300,250),(724,250),(844,430),(180,430)]), fill=(255,255,255,40))
    d.polygon(P([(300,250),(420,430),(512,250)]), fill=(255,255,255,70))
    d.polygon(P([(724,250),(604,430),(512,250)]), fill=(0,0,0,40))
    d.polygon(P([(180,430),(420,430),(512,880)]), fill=(255,255,255,45))
    d.polygon(P([(844,430),(604,430),(512,880)]), fill=(0,0,0,70))
    d.line(P(gem+[gem[0]]), fill=(255,255,255,200), width=int(14*k), joint='curve')
    d.line(P([(180,430),(844,430)]), fill=(255,255,255,150), width=int(8*k))
    d.polygon(P([(330,290),(420,290),(300,400),(240,400)]), fill=(255,255,255,150))
    # sand stream
    for i in range(170):
        t = random.random(); x = 512 + (t-0.5)*40 + random.gauss(0,10)
        y = 20 + t*250*1.0 + random.random()*30
        c = random.choice(cols); r = random.uniform(7, 13)
        d.ellipse(P([(x-r,y-r),(x+r,y+r)]), fill=c+(255,), outline=(255,255,255,120))
    # nozzle jar tip
    d.rounded_rectangle(P([(450,0),(574,64)]), radius=int(14*k), fill=(255,210,90,255))
    # sparkles
    for cx, cy, r in [(160,200,46),(880,300,34),(820,120,24)]:
        d.polygon(P([(cx,cy-r),(cx+r*0.25,cy-r*0.25),(cx+r,cy),(cx+r*0.25,cy+r*0.25),(cx,cy+r),(cx-r*0.25,cy+r*0.25),(cx-r,cy),(cx-r*0.25,cy-r*0.25)]), fill=(255,255,255,235))
    return im
base = art()
bg = grad_bg(S).convert('RGBA')
full = bg.copy(); full.alpha_composite(base)
res = 'app/src/main/res'
sizes = {'mdpi':48,'hdpi':72,'xhdpi':96,'xxhdpi':144,'xxxhdpi':192}
def rounded(im, r):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle([0,0,im.size[0]-1,im.size[1]-1], radius=r, fill=255)
    o = im.copy(); o.putalpha(m); return o
def circle(im):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).ellipse([0,0,im.size[0]-1,im.size[1]-1], fill=255)
    o = im.copy(); o.putalpha(m); return o
for name, px in sizes.items():
    sq = full.resize((px,px), Image.LANCZOS)
    rounded(sq, int(px*0.22)).save(f'{res}/mipmap-{name}/ic_launcher.png')
    circle(sq).save(f'{res}/mipmap-{name}/ic_launcher_round.png')
# adaptive icon layers (108dp @ xxxhdpi = 432px; content kept inside the 66% safe zone)
fg = Image.new('RGBA', (432,432), (0,0,0,0)); a = art(1024).resize((276,276), Image.LANCZOS); fg.alpha_composite(a, (78,78))
fg.save(f'{res}/drawable-nodpi/ic_launcher_foreground.png')
grad_bg(432).save(f'{res}/drawable-nodpi/ic_launcher_background.png')
sp = Image.new('RGBA', (576,576), (0,0,0,0)); sp.alpha_composite(art(1024).resize((380,380), Image.LANCZOS), (98,98)); sp.save(f'{res}/drawable-nodpi/ic_splash.png')
rounded(full.resize((512,512), Image.LANCZOS), 112).save('app/src/main/assets/www/img/logo.png')
full.resize((512,512)).save('/tmp/icon_preview.png')
print('icons ok')
