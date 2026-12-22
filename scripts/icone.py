# Desenha o ícone do Peão Passado: um peão Staunton original, esculpido em 3D (sólido de revolução)
# e iluminado aqui mesmo. Uso: python scripts/icone.py [tamanho] (precisa de numpy, scipy e Pillow)
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import distance_transform_edt, map_coordinates, gaussian_filter
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
N = int(sys.argv[1]) if len(sys.argv) > 1 else 1024
Q, W, H = 700, 1.3, 2.6     # pontos por unidade; meia largura e altura do perfil
Y0 = .3

def bez(a, b, c, d, n=40):
    t = np.linspace(0, 1, n)[:, None]; a, b, c, d = map(np.array, (a, b, c, d))
    return ((1-t)**3*a + 3*(1-t)**2*t*b + 3*(1-t)*t*t*c + t**3*d).tolist()
def perfil():
    im = Image.new('L', (int(2*W*Q), int(H*Q)), 0); d = ImageDraw.Draw(im)
    X = lambda p: [((W+s*x)*Q, (y+Y0)*Q) for x, y in p for s in (1,)]
    def rev(p): d.polygon(X(p) + [(2*W*Q-x, y) for x, y in X(p)][::-1], fill=255)
    def disco(r, y0, y1):     # anel de borda arredondada
        k = (y1-y0)/2; d.rounded_rectangle([(W-r)*Q, (y0+Y0)*Q, (W+r)*Q, (y1+Y0)*Q], radius=k*Q, fill=255)
    disco(.66, 0, .2)
    rev(bez((.60, .16), (.60, .30), (.50, .34), (.45, .40)))
    disco(.47, .37, .47)
    rev(bez((.41, .44), (.36, .72), (.19, .80), (.175, 1.16)))
    disco(.35, 1.10, 1.22)
    disco(.24, 1.19, 1.28)
    d.ellipse([(W-.335)*Q, (1.21+Y0)*Q, (W+.335)*Q, (1.88+Y0)*Q], fill=255)
    a = np.asarray(im) > 127
    s = (distance_transform_edt(~a) - distance_transform_edt(a)) / Q
    return gaussian_filter(s, .011*Q)      # amacia as quinas
SD = perfil()
def sdf(p):
    r = np.hypot(p[0], p[2]); c = np.array([(p[1]+Y0)*Q, (W+r)*Q])
    s = map_coordinates(SD, c, order=1, mode='nearest')
    return s + np.maximum(0, r-W) 
def normal(p):
    e = .006; g = []
    for k in range(3):
        o = np.zeros((3, 1)); o[k] = e; g.append(sdf(p+o)-sdf(p-o))
    g = np.array(g); return g/np.maximum(1e-9, np.linalg.norm(g, axis=0))
def peao(n, ss=2):
    m = n*ss; tilt = np.radians(13)
    f = np.array([0, -np.sin(tilt), -np.cos(tilt)]); u = np.array([0, np.cos(tilt), -np.sin(tilt)]); r = np.array([1., 0, 0])
    v = np.linspace(-1.12, 1.12, m); gx, gy = np.meshgrid(v, -v)
    o = (np.array([0, .94, 0])[:, None] + r[:, None]*gx.ravel() + u[:, None]*gy.ravel() - f[:, None]*3)
    t = np.full(m*m, 1.6); act = np.arange(m*m); hit = np.zeros(m*m, bool)
    for _ in range(90):
        s = sdf(o[:, act] + f[:, None]*t[act]); t[act] += s*.9
        ok = s < .0012; hit[act[ok]] = True; act = act[(~ok) & (t[act] < 4.6)]
        if not len(act): break
    I = np.where(hit)[0]; P = o[:, I] + f[:, None]*t[I]; Nn = normal(P)
    un = lambda a: np.array(a, float)/np.linalg.norm(a)
    def luz(L, k=9):         # sombra suave
        q = np.ones(P.shape[1]); d = np.full(P.shape[1], .05)
        for _ in range(26):
            s = sdf(P + Nn*.012 + L[:, None]*d); q = np.minimum(q, np.clip(k*s/d, 0, 1)); d += np.clip(s, .025, .16)
        return q
    ao = np.ones(P.shape[1])
    for k, h in enumerate((.04, .09, .17, .28)): ao -= np.clip(h - sdf(P+Nn*h), 0, 1)*(1.5/1.6**k)
    ao = np.clip(ao, .25, 1); V = -f
    K, F = un([-.62, .80, .72]), un([.9, .15, .55])
    dk = np.clip((K@Nn + .18)/1.18, 0, 1)*(.25+.75*luz(K)); df = np.clip(F@Nn, 0, 1)
    fres = (1 - np.clip(V@Nn, 0, 1))**3; ceu = Nn[1]*.5+.5
    lin = lambda h: (np.array([int(h[i:i+2], 16) for i in (1, 3, 5)])/255)**2.2
    base = lin('#fbefe3')[:, None]
    c = base*(lin('#fff6ea')[:, None]*dk*.80 + lin('#e59aa2')[:, None]*df*.20 + (lin('#7a3542')[:, None]*(1-ceu) + lin('#ffe9e0')[:, None]*ceu)*.36*ao)
    c = c*(.45+.55*ao) + lin('#ffc9c4')[:, None]*fres*.30*np.clip(Nn[0]*.7+.5, 0, 1)
    for L, e, g in ((K, 60, .26), (K, 12, .07)):
        hh = L+V; hh /= np.linalg.norm(hh); c += np.clip(hh@Nn, 0, 1)**e*g
    A = np.zeros((m*m, 4)); A[I, :3] = np.clip(c.T, 0, 1)**(1/2.2)*255; A[I, 3] = 255
    im = Image.fromarray(A.astype('uint8').reshape(m, m, 4))
    # reduz com alfa pré-multiplicado para não sujar a borda
    return im.convert('RGBa').resize((n, n), Image.LANCZOS).convert('RGBA')
def fundo(n):
    y, x = np.mgrid[0:n, 0:n]/n
    a, b, c = (np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], float) for h in ('#df8c94', '#bc6470', '#7c3441'))
    d = np.clip(np.hypot(x-.36, y-.30)/.95, 0, 1)[..., None]
    q = np.where(d < .5, a+(b-a)*d*2, b+(c-b)*(d-.5)*2)
    q += np.random.default_rng(1).normal(0, .7, (n, n, 1))
    return Image.fromarray(np.clip(q, 0, 255).astype('uint8')).convert('RGBA')
def cena(n, P, esc, fd=True):
    im = fundo(n) if fd else Image.new('RGBA', (n, n)); s = int(n*esc); p = P.resize((s, s), Image.LANCZOS); x = (n-s)//2; y = x-int(n*.022)
    a = Image.new('L', (n, n), 0); d = ImageDraw.Draw(a); cy = y+s*.905
    d.ellipse([n/2-s*.31, cy-s*.045, n/2+s*.40, cy+s*.065], fill=150)
    sh = Image.new('RGBA', (n, n), (58, 16, 26, 255)); sh.putalpha(a.filter(ImageFilter.GaussianBlur(n*.022)))
    im.alpha_composite(sh); im.alpha_composite(p, (x, y)); return im
def cantos(im, r=.225):
    n = im.width; m = Image.new('L', (n*4, n*4), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, n*4-1, n*4-1], radius=r*n*4, fill=255)
    o = im.copy(); o.putalpha(m.resize((n, n), Image.LANCZOS)); return o
if __name__ == '__main__':
    P = peao(N); out = lambda *p: os.path.join(R, *p)
    cheio = cena(1024, P, .90)
    if '--ver' in sys.argv:
        c = Image.new('RGBA', (1500, 1040), (20, 21, 23, 255)); q = cantos(cheio); c.alpha_composite(q.resize((900, 900), Image.LANCZOS), (40, 60)); y = 60
        for k in (256, 128, 64, 48, 34, 24, 16): c.alpha_composite(q.resize((k, k), Image.LANCZOS), (1040, y)); y += k+28
        c.save(out('previa', 'icone-novo.png')); sys.exit()
    cheio.convert('RGB').save(out('assets', 'icon-only.png')); fundo(1024).convert('RGB').save(out('assets', 'icon-background.png'))
    cena(1024, P, .64, False).save(out('assets', 'icon-foreground.png'))
    q = cantos(cheio); w = Image.new('RGBA', (1024, 1024)); w.alpha_composite(q.resize((944, 944), Image.LANCZOS), (40, 40)); w.save(out('build', 'icon.png'))
    q.resize((192, 192), Image.LANCZOS).save(out('src', 'icone.webp'), quality=90, method=6)
    for nome, cor in (('splash-dark', '#191a1f'), ('splash', '#f4f4f6')):
        s = Image.new('RGB', (2732, 2732), cor); k = q.resize((420, 420), Image.LANCZOS); s.paste(k, (1156, 1156), k); s.save(out('assets', nome+'.png'))
