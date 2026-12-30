# Modelo original del colchon y la almohada del cuarto de Andres (302), hechos por codigo.
#   blender --background --factory-startup --python herramientas/modelos/colchon302.py -- <salida.glb> [<vista.png>]
# Van sobre el somier de la cama de hierro (cama_hierro_01, de Poly Haven): 82 x 184 cm. La cabecera queda en +y (en el
# juego, -z). El hundimiento es el de alguien de poco mas de un metro.
import os, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from piezas import *

argv = empezar()
AN, LA, GR = .82, 1.84, .085
A = Atlas('colchon', 1024)

CREMA, AZUL, PARDO = (.57, .535, .45), (.255, .285, .34), (.31, .235, .15)


def rayado(x, u, v, s):
    """Tela de colchon: rayas azules sobre crema, desgastadas. `x`: a lo ancho, en metros."""
    p = (x / .052) % 1
    raya = escalon(.07, .1, p) * (1 - escalon(.24, .27, p)) + .75 * (escalon(.36, .38, p) - escalon(.41, .43, p)) + .75 * (escalon(.86, .88, p) - escalon(.91, .93, p))
    gastada = .35 + .65 * nubes(u, v, s + 3, 5)
    c = mezcla(CREMA, AZUL, np.clip(raya, 0, 1) * gastada * .85)
    hilo = 1 - .07 * np.sin(u * 2 * np.pi * 330) ** 2 - .06 * np.sin(v * 2 * np.pi * 640) ** 2
    return c * hilo[..., None] * (.8 + .32 * nubes(u, v, s, 3))[..., None]


def cercos(c, u, v, lista, ancho, alto, s):
    """Las manchas que dejo el agua al secarse: por dentro apenas amarillas, y en la orilla el cerco pardo."""
    for k, (x, y, r, fuerza) in enumerate(lista):
        dx, dy = (u - .5) * ancho - x, (v - .5) * alto - y
        d = np.hypot(dx, dy) / r + (nubes(u, v * alto / ancho, s + k * 5, 4, 5) - .5) * .85
        dentro = 1 - escalon(.9, 1.0, d)
        orilla = np.exp(-((d - .95) / .04) ** 2) * escalon(.25, .8, nubes(u, v * alto / ancho, s + k, 5, 3))
        c = mezcla(c, c * np.array((.9, .82, .64)), dentro * fuerza * (.55 + .6 * escalon(.3, 1, d)))
        c = mezcla(c, PARDO, np.clip(orilla * fuerza * .6, 0, .7))
    return c


def tapa(u, v):
    c = rayado((u - .5) * AN, u, v, 11)
    c = cercos(c, u, v, [(.03, -.05, .2, .8), (-.05, .0, .27, .7), (.06, -.12, .13, .9), (-.2, .55, .1, .5), (.1, .72, .16, .45), (.24, -.62, .09, .4)], AN, LA, 40)
    borde = np.minimum(np.minimum(u, 1 - u) * AN, np.minimum(v, 1 - v) * LA)
    c = c * (.62 + .38 * escalon(0, .05, borde))[..., None]
    w = v * LA / AN
    moho = escalon(.56, .74, nubes(u, w, 90, 6, 5)) * escalon(.42, .7, nubes(u, w, 95, 2))
    return mezcla(c, (.13, .13, .105), moho * .5)


def lado(u, v):
    c = rayado(u * 1.3, u, v, 23) * (.55 + .4 * v)[..., None]
    return mezcla(c, (.16, .13, .095), escalon(.4, .7, nubes(u, v, 61, 4)) * .55)


def funda(u, v):
    c = np.ones(u.shape + (3,)) * np.array((.56, .53, .46)) * (.82 + .26 * nubes(u, v, 71, 3))[..., None]
    c = c * (1 - .05 * np.sin(u * 2 * np.pi * 210) ** 2 - .05 * np.sin(v * 2 * np.pi * 160) ** 2)[..., None]
    return cercos(c, u, v, [(.02, .01, .13, .9), (-.07, -.02, .09, .8), (.14, .06, .07, .5)], .52, .36, 120)


A.muestra('tapa', 0, 0, .5, 1, tapa)
A.muestra('lado', .5, 0, .5, .125, lado)
A.muestra('funda', .5, .15, .5, .36, funda)
T = Taller(A)

BOTONES = [(x, y) for y in (-.69, -.345, 0, .345, .69) for x in (-.2, .2)]


def alto(x, y):
    """La cara de arriba: abombada, con los botones hundidos y el lugar donde dormia."""
    h = GR * (1 - .1 * (2 * x / AN) ** 4)
    for bx, by in BOTONES:
        h -= .011 * math.exp(-((x - bx) ** 2 + (y - by) ** 2) / .0016)
    # Los hombros, la cadera y las piernas recogidas: acostado de lado, contra la pared.
    for bx, by, rx, ry, k in ((.1, .3, .13, .2, .02), (.07, -.02, .14, .17, .023), (-.02, -.25, .11, .16, .014), (.09, .6, .09, .1, .012)):
        h -= k * math.exp(-(((x - bx) / rx) ** 2 + ((y - by) / ry) ** 2))
    return h


secciones = []
NX, NY = 26, 60
for j in range(NY + 1):
    t = j / NY
    y = (t - .5) * LA
    # Las puntas se redondean.
    fuera = max(0, abs(y) - (LA / 2 - .03)) / .03
    enc = math.sqrt(max(0, 1 - fuera ** 2)) if fuera < 1 else 0
    w = AN / 2 - .02 * (1 - enc) + .004 * math.sin(y * 9)
    fila = []
    for i in range(NX + 1):
        x = (i / NX * 2 - 1) * (w - .012)
        fila.append((x, y, .012 + (alto(x, y) - .012) * (.45 + .55 * enc)))
    fila.append((w, y, GR * .72 * (.5 + .5 * enc)))
    fila.append((w, y, .018))
    for i in range(6):
        fila.append(((1 - i / 5 * 2) * (w - .012), y, .002 + .004 * math.sin(i * 2 + y * 8) ** 2))
    fila.append((-w, y, .018))
    fila.append((-w, y, GR * .72 * (.5 + .5 * enc)))
    secciones.append(fila)
bm = anillos(secciones)
capa = bm.loops.layers.uv.get('UVMap')
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
de_arriba = [c for c in bm.faces if c.normal.z > .3]
otras = [c for c in bm.faces if c.normal.z <= .3]
for c in de_arriba:
    for l in c.loops:
        l[capa].uv = (l.vert.co.x / AN + .5, l.vert.co.y / LA + .5)
for c in otras:
    for l in c.loops:
        l[capa].uv = ((l.vert.co.y / LA + .5) if abs(c.normal.y) < .7 else (l.vert.co.x / AN + .5) * .45, min(1, max(0, l.vert.co.z / GR)))
# Dos mallas: cada una va a su muestra del atlas.
bm2 = bm.copy()
bmesh.ops.delete(bm, geom=[c for c in bm.faces if c.normal.z <= .3], context='FACES')
bmesh.ops.delete(bm2, geom=[c for c in bm2.faces if c.normal.z > .3], context='FACES')
T.pieza(bm, 'tapa')
T.pieza(bm2, 'lado')
for bx, by in BOTONES:
    if (bx, by) == (.2, -.345):
        continue  # a uno se le salio el hilo
    T.pieza(bola(.009, 1, (1, 1, .45)), 'funda', poner(bx, by, alto(bx, by) + .002))

# La almohada: sin funda, aplastada hacia un lado y con el hueco de la cabeza.
NU, NV = 30, 15
def almohada(signo):
    bm = bmesh.new()
    capa = bm.loops.layers.uv.new('UVMap')
    g = [[None] * (NU + 1) for _ in range(NV + 1)]
    for j in range(NV + 1):
        for i in range(NU + 1):
            a, b = i / NU * 2 - 1, j / NV * 2 - 1
            pinza = 1 - .07 * (1 - abs(b)) * abs(a) ** 6 - .05 * (1 - abs(a)) * abs(b) ** 6
            x, y = a * .25 * (1 - .07 * (1 - b * b) * abs(a) ** 3), b * .165 * (1 - .09 * (1 - a * a) * abs(b) ** 3)
            h = (max(0, 1 - a ** 4) * max(0, 1 - b ** 4)) ** .62 * .052 * (1.05 + .25 * a) * pinza
            h -= .021 * math.exp(-(((a - .12) / .42) ** 2 + (b / .5) ** 2)) if signo > 0 else 0
            h += .0035 * math.sin(a * 9 + b * 5) * (1 - a * a) * (1 - b * b)
            g[j][i] = bm.verts.new((x, y, .03 + (max(.0, h) if signo > 0 else -min(.028, h * .7))))
    for j in range(NV):
        for i in range(NU):
            c = bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]))
            for l, (p, q) in zip(c.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))):
                l[capa].uv = (p / NU, q / NV)
    return bm
M = poner(.06, .7, alto(.06, .7) - .012, 0, -2, 7)
T.pieza(almohada(1), 'funda', M)
T.pieza(almohada(-1), 'funda', M)
o = T.unir('colchon')
bpy.ops.object.select_all(action='DESELECT')
sombra([o], .1, .45)
exportar(argv[0], argv[1] if len(argv) > 1 else None, (-1.15, -1.35, 1.15), (0, .05, 0), 42)
