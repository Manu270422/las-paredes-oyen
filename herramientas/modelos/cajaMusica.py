# Modelo original de la caja de musica del cuarto de Andres (302), hecho por codigo: le quitaron un diente.
#   blender --background --factory-startup --python herramientas/modelos/cajaMusica.py -- <salida.glb> [<vista.png>]
# 17 x 12 x 8 cm cerrada, con la tapa abierta hacia atras; el frente mira a -y (en el juego, +z). Tres nodos con nombre,
# porque el juego los mueve: caja_cuerpo, caja_cilindro (gira sobre su x) y caja_manivela (gira sobre su x).
import os, random, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from piezas import *

argv = empezar()
random.seed(17)
A = Atlas('caja_musica', 512)


def madera(u, v):
    veta = ruido(u * .5 + .05 * nubes(u, v, 3, 3), v, 7, 5, 52)
    c = np.array((.3, .16, .085)) * (.5 + .8 * veta)[..., None]
    # El barniz se levanto en las orillas y donde se cogia.
    orilla = np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v))
    pelada = escalon(.55, .7, nubes(u, v, 8, 5, 5) + .28 * (1 - escalon(0, .07, orilla)))
    return mezcla(c, np.array((.45, .32, .2)) * (.6 + .6 * veta)[..., None], pelada * .85)


def calcomania(u, v):
    """El papel de la tapa por dentro: una luna y tres ovejas saltando una cerca, casi borradas."""
    c = np.ones(u.shape + (3,)) * np.array((.2, .26, .33)) * (.75 + .45 * nubes(u, v, 21, 3))[..., None]
    c = mezcla(c, (.62, .57, .42), (np.hypot((u - .77) * 1.6, v - .74) < .15) * ~(np.hypot((u - .73) * 1.6, v - .77) < .13) * 1.)
    c = mezcla(c, (.24, .27, .19), (v < .24 + .03 * np.sin(u * 9)) * 1.)
    for k in range(5):
        c = mezcla(c, (.42, .33, .22), ((np.abs(u - .43 - k * .045) < .008) & (v > .16) & (v < .4)) * 1.)
    for y in (.24, .33):
        c = mezcla(c, (.42, .33, .22), ((np.abs(v - y) < .012) & (u > .4) & (u < .64)) * 1.)
    for x, y in ((.17, .3), (.52, .56), (.86, .31)):
        cuerpo = sum(np.exp(-(((u - x - dx) * 1.6 / .055) ** 2 + ((v - y - dy) / .062) ** 2) ** 3) for dx, dy in ((-.035, 0), (0, .02), (.035, 0), (0, -.015)))
        c = mezcla(c, (.62, .59, .5), np.clip(cuerpo, 0, 1))
        c = mezcla(c, (.09, .08, .07), (np.hypot((u - x - .062) * 1.6, v - y - .02) < .035) * 1.)
        for p in (-.03, .025):
            c = mezcla(c, (.09, .08, .07), ((np.abs(u - x - p) < .006) & (v < y - .03) & (v > y - .1)) * 1.)
    rota = escalon(.56, .62, nubes(u, v, 27, 4, 5))
    c = mezcla(c, (.4, .33, .23), rota)
    return mezcla(c, (.12, .09, .06), escalon(.5, .8, nubes(u, v, 29, 3)) * .55)


def pano(u, v):
    return np.array((.27, .06, .07)) * (.5 + .55 * ruido(u, v, 70, 31))[..., None] * (.6 + .6 * nubes(u, v, 33, 3))[..., None]


def laton(u, v):
    c = np.array((.52, .4, .19)) * (.7 + .4 * nubes(u, v, 41, 5))[..., None]
    return mezcla(c, (.13, .16, .11), escalon(.55, .75, nubes(u, v, 43, 5)) * .6)


def acero(u, v):
    c = np.ones(u.shape + (3,)) * np.array((.5, .49, .46)) * (.75 + .3 * nubes(u, v, 51, 5))[..., None]
    return mezcla(c, (.25, .12, .06), escalon(.6, .76, nubes(u, v, 53, 6, 5)) * .7)


A.muestra('madera', 0, 0, .5, .5, madera, .62)
A.muestra('calcomania', .5, 0, .5, .5, calcomania, .85)
A.muestra('pano', 0, .5, .25, .25, pano, .98)
A.muestra('laton', .25, .5, .25, .25, laton, .38, .85)
A.muestra('acero', 0, .75, .25, .25, acero, .34, .9)
A.muestra('hueso', .25, .75, .25, .25, lambda u, v: np.array((.6, .55, .43)) * (.7 + .45 * nubes(u, v, 61, 4))[..., None], .5)
T = Taller(A)

AN, FO, AL, GR = .17, .12, .078, .007
# --- La caja, abierta: cuatro tablas y el fondo, forrada por dentro.
T.pieza(caja(AN, FO, GR), 'madera', poner(0, 0, GR / 2 + .003), bisel=.0012, suave=False)
for s in (-1, 1):
    T.pieza(caja(AN, GR, AL - GR - .003), 'madera', poner(0, s * (FO - GR) / 2, (AL + GR + .003) / 2), bisel=.0012, suave=False)
    T.pieza(caja(GR, FO - 2 * GR, AL - GR - .003), 'madera', poner(s * (AN - GR) / 2, 0, (AL + GR + .003) / 2), bisel=.0012, suave=False)
    for t in (-1, 1):
        T.pieza(bola(.006, 1, (1, 1, .7)), 'laton', poner(s * (AN / 2 - .012), t * (FO / 2 - .012), .003))
T.pieza(caja(AN - 2 * GR, FO - 2 * GR, .0015), 'pano', poner(0, 0, GR + .0045))
for s in (-1, 1):
    T.pieza(caja(AN - 2 * GR, .0015, AL * .55), 'pano', poner(0, s * (FO / 2 - GR - .0008), AL * .27 + GR))
    T.pieza(caja(.0015, FO - 2 * GR, AL * .55), 'pano', poner(s * (AN / 2 - GR - .0008), 0, AL * .27 + GR))
# La tapa, abierta hacia atras, con su papel por dentro y dos bisagras.
TAPA = poner(0, FO / 2 - .001, AL, 0, 0, 0) @ Matrix.Rotation(math.radians(-17), 4, 'X')
T.pieza(caja(AN + .006, .009, FO + .004), 'madera', TAPA @ poner(0, .0045, FO / 2 + .003), bisel=.0015, suave=False)
bm = bmesh.new()
capa = bm.loops.layers.uv.new('UVMap')
f = bm.faces.new([bm.verts.new((x * (AN / 2 - .006), -.0006, z)) for x, z in ((-1, .009), (1, .009), (1, FO - .003), (-1, FO - .003))])
for l, uv in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
    l[capa].uv = uv
bm.transform(TAPA)
o = T.pieza(bm, 'calcomania', suave=False)
for x in (-.05, .05):
    T.pieza(tubo([(x - .011, FO / 2 + .001, AL + .001), (x + .011, FO / 2 + .001, AL + .001)], .0028, 8), 'laton')
# La maquina: la placa, los soportes del cilindro y el peine, con un diente menos.
T.pieza(caja(.118, .07, .0035), 'laton', poner(-.004, -.004, .021), bisel=.0006, suave=False)
for x in (-.054, .048):
    T.pieza(caja(.0045, .019, .034), 'laton', poner(x, .012, .039), bisel=.0006, suave=False)
    T.pieza(torno([(.0045, -.0035), (.0045, .0035), (.003, .0042)], 10), 'acero', poner(x, .012, .049, 0, 90, 0))
DIENTES, FALTA = 18, 11
T.pieza(caja(.1, .012, .006), 'acero', poner(-.003, -.032, .0435), bisel=.0006, suave=False)
T.pieza(caja(.096, .009, .017), 'laton', poner(-.003, -.032, .031), suave=False)
for x in (-.035, .028):
    T.pieza(torno([(.004, 0), (.004, .002), (.0028, .0032)], 10), 'laton', poner(x, -.032, .0465))
for i in range(DIENTES):
    x = -.0485 + i * .00535
    if i == FALTA:
        # Lo que quedo del diente: un munon doblado.
        T.pieza(caja(.0038, .005, .0012), 'acero', poner(x, -.0245, .0465, 24, 0, 8), suave=False)
        continue
    largo = .0355 - i * .00042
    T.pieza(caja(.0041, largo, .0011), 'acero', poner(x, -.026 + largo / 2, .0458, 2.5), suave=False)
# El papelito que se despego del fondo.
T.pieza(caja(.03, .017, .0006), 'hueso', poner(.052, -.043, .014, 6, 0, 22), suave=False)
T.unir('caja_cuerpo')

# --- El cilindro, con sus puas en espiral: gira sobre x.
EJE = Matrix.Translation((-.003, .012, .049))
T.pieza(torno([(.0022, -.055), (.0022, -.049), (.0118, -.049), (.0125, -.048), (.0125, .046), (.0118, .047), (.0022, .047), (.0022, .053)], 28, 6), 'laton', EJE @ poner(0, 0, 0, 0, 90, 0))
for k in range(96):
    i = random.randrange(DIENTES)
    a = random.uniform(0, 2 * math.pi)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=False, segments=3, radius1=.0008, radius2=.0002, depth=.0026)
    T.pieza(bm, 'acero', EJE @ Matrix.Rotation(a, 4, 'X') @ Matrix.Translation((-.0455 + i * .00535, 0, .0136)), suave=False)
T.unir('caja_cilindro', EJE)
# --- La manivela, por el costado derecho.
MAN = Matrix.Translation((AN / 2, .012, .049))
T.pieza(tubo([(-.03, 0, 0), (.009, 0, 0), (.0125, 0, -.003), (.0135, 0, -.0075), (.0145, 0, -.024), (.0165, 0, -.028), (.021, 0, -.0295)], .0021, 8), 'acero', MAN)
T.pieza(torno([(.003, 0), (.0058, .003), (.0068, .009), (.006, .0155), (.003, .018)], 14), 'hueso', MAN @ poner(.02, 0, -.0295, 0, 90, 0))
T.pieza(torno([(.0062, 0), (.0062, .0015), (.0035, .003)], 14), 'laton', MAN @ poner(0, 0, 0, 0, 90, 0))
T.unir('caja_manivela', MAN)

sombra([o for o in bpy.context.scene.objects if o.type == 'MESH'], .06, .25, planos=((Vector((0, 0, 0)), Vector((0, 0, 1))),))
exportar(argv[0], argv[1] if len(argv) > 1 else None, (.1, -.3, .27), (.0, .01, .068), 48)
