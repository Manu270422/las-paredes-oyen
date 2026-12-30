# Modelos originales del Piso 2 (la administracion, el 202 de don Hernando y el 203), hechos por codigo. Uno por ejecucion:
#   blender --background --factory-startup --python herramientas/modelos/piso2.py -- <cual> <salida.glb> [<vista.png>]
# <cual>: escritorio, despacho (lo que hay encima: el sello con que contestaba), archivador (cuatro cajones con nombre: el juego
# los mueve), tablero (las llaves), ropero (dos puertas con nombre), jaula, herramientas (con lo que clavaba los colchones),
# rollo (los que no alcanzo a clavar), cama (sin tender), nevera, carton (una caja de trasteo) o legajos (lo que hay en un estante de la administracion). El frente mira a -y (en el juego, +z). Las letras son un alfabeto de trazos propio.
import os, random, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from piezas import *

argv = empezar()
CUAL, SALIDA, VISTA = argv[0], argv[1], argv[2] if len(argv) > 2 else None
random.seed(202)
R = random.Random(202)
TAU = 2 * math.pi


# --- Lo que se pinta -------------------------------------------------------------------------------------------------------
def madera(base=(.26, .135, .07), pelada=(.42, .3, .19), semilla=3, cuanto=.7):
    def f(u, v):
        veta = ruido(u * .5 + .05 * nubes(u, v, semilla, 3), v, 7, semilla + 2, 52)
        c = np.array(base) * (.5 + .8 * veta)[..., None]
        orilla = np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v))
        t = escalon(.56, .72, nubes(u, v, semilla + 5, 5, 5) + .26 * (1 - escalon(0, .06, orilla)))
        c = mezcla(c, np.array(pelada) * (.6 + .6 * veta)[..., None], t * cuanto)
        return c * (.75 + .35 * nubes(u, v, semilla + 9, 2))[..., None]
    return f


def liso(color, semilla, grano=.35, mancha=None, cuanto=.6, celdas=4):
    def f(u, v):
        c = np.ones(u.shape + (3,)) * np.array(color) * (1 - grano / 2 + grano * nubes(u, v, semilla, celdas))[..., None]
        if mancha is not None:
            c = mezcla(c, mancha, escalon(.54, .74, nubes(u, v, semilla + 3, 4, 5)) * cuanto)
        return c
    return f


def tela(color, semilla, amarillo=(.5, .4, .24), cuanto=.5):
    def f(u, v):
        hilo = .9 + .1 * np.sin(u * 700) * np.sin(v * 700)
        c = np.ones(u.shape + (3,)) * np.array(color) * (hilo * (.82 + .26 * nubes(u, v, semilla, 4)))[..., None]
        return mezcla(c, amarillo, escalon(.5, .8, nubes(u, v, semilla + 3, 3, 5)) * cuanto)
    return f


def esmaltado(color, semilla, oxido=(.2, .09, .04)):
    """Lamina de oficina: pintura al horno, rayada, con oxido en las orillas."""
    def f(u, v):
        c = np.ones(u.shape + (3,)) * np.array(color) * (.86 + .2 * nubes(u, v, semilla, 3))[..., None]
        raya = ruido(u, v * .2, 90, semilla + 1, 9)
        c = mezcla(c, np.array(color) * 1.5, escalon(.9, .97, raya) * .5)
        orilla = np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v))
        t = escalon(.62, .78, nubes(u, v, semilla + 5, 7, 5) + .3 * (1 - escalon(0, .05, orilla)))
        return mezcla(c, np.array(oxido) * (.6 + .8 * nubes(u, v, semilla + 8, 12, 3))[..., None], t * .85)
    return f


LETRAS = {
    'F': [[(1, 1), (0, 1), (0, 0)], [(0, .52), (.72, .52)]], 'G': [[(1, .82), (.72, 1), (.28, 1), (0, .7), (0, .3), (.28, 0), (.72, 0), (1, .2), (1, .46), (.6, .46)]], 'Z': [[(0, 1), (1, 1), (0, 0), (1, 0)]], 'K': [[(0, 0), (0, 1)], [(.95, 1), (0, .45)], [(.3, .62), (1, 0)]],
    '6': [[(.9, .92), (.6, 1), (.25, .9), (0, .5), (0, .25), (.28, 0), (.72, 0), (1, .28), (.74, .55), (.28, .55), (0, .3)]], '7': [[(0, 1), (1, 1), (.35, 0)]], '8': [[(.3, .54), (.05, .77), (.3, 1), (.7, 1), (.95, .77), (.7, .54), (.3, .54), (0, .27), (.3, 0), (.7, 0), (1, .27), (.7, .54)]], '9': [[(.1, .08), (.4, 0), (.75, .1), (1, .5), (1, .75), (.72, 1), (.28, 1), (0, .72), (.26, .45), (.72, .45), (1, .7)]],
    'A': [[(0, 0), (.5, 1), (1, 0)], [(.2, .38), (.8, .38)]], 'B': [[(0, 0), (0, 1), (.7, 1), (.9, .78), (.7, .54), (0, .54)], [(.7, .54), (1, .28), (.75, 0), (0, 0)]],
    'C': [[(1, .82), (.72, 1), (.28, 1), (0, .7), (0, .3), (.28, 0), (.72, 0), (1, .18)]], 'D': [[(0, 0), (0, 1), (.6, 1), (1, .66), (1, .34), (.6, 0), (0, 0)]],
    'E': [[(1, 1), (0, 1), (0, 0), (1, 0)], [(0, .52), (.72, .52)]], 'H': [[(0, 0), (0, 1)], [(1, 0), (1, 1)], [(0, .5), (1, .5)]], 'I': [[(.5, 0), (.5, 1)], [(.2, 1), (.8, 1)], [(.2, 0), (.8, 0)]],
    'L': [[(0, 1), (0, 0), (1, 0)]], 'M': [[(0, 0), (0, 1), (.5, .45), (1, 1), (1, 0)]], 'N': [[(0, 0), (0, 1), (1, 0), (1, 1)]], 'O': [[(.3, 0), (0, .3), (0, .7), (.3, 1), (.7, 1), (1, .7), (1, .3), (.7, 0), (.3, 0)]],
    'P': [[(0, 0), (0, 1), (.75, 1), (1, .75), (.75, .47), (0, .47)]], 'Q': [[(.3, 0), (0, .3), (0, .7), (.3, 1), (.7, 1), (1, .7), (1, .3), (.7, 0), (.3, 0)], [(.6, .3), (1, -.06)]],
    'R': [[(0, 0), (0, 1), (.75, 1), (1, .76), (.75, .5), (0, .5)], [(.5, .5), (1, 0)]], 'S': [[(1, .84), (.7, 1), (.25, 1), (0, .78), (.2, .55), (.8, .45), (1, .22), (.75, 0), (.25, 0), (0, .16)]],
    'T': [[(0, 1), (1, 1)], [(.5, 1), (.5, 0)]], 'U': [[(0, 1), (0, .28), (.28, 0), (.72, 0), (1, .28), (1, 1)]], 'V': [[(0, 1), (.5, 0), (1, 1)]], 'Y': [[(0, 1), (.5, .5), (1, 1)], [(.5, .5), (.5, 0)]],
    'J': [[(.8, 1), (.8, .25), (.55, 0), (.25, 0), (0, .2)]], 'Í': [[(.5, 0), (.5, .82)], [(.2, .82), (.8, .82)], [(.2, 0), (.8, 0)], [(.45, .96), (.72, 1.18)]], '.': [[(.4, 0), (.5, .04)]],
    '0': [[(.3, 0), (0, .3), (0, .7), (.3, 1), (.7, 1), (1, .7), (1, .3), (.7, 0), (.3, 0)]], '1': [[(.15, .78), (.5, 1), (.5, 0)], [(.15, 0), (.85, 0)]], '2': [[(0, .76), (.25, 1), (.75, 1), (1, .74), (.9, .5), (0, 0), (1, 0)]],
    '3': [[(0, .86), (.3, 1), (.75, 1), (.95, .76), (.72, .54), (.35, .54)], [(.72, .54), (1, .27), (.75, 0), (.25, 0), (0, .15)]], '4': [[(.72, 0), (.72, 1), (0, .32), (1, .32)]],
    '5': [[(.95, 1), (.12, 1), (.05, .56), (.6, .62), (1, .34), (.75, 0), (.25, 0), (0, .14)]], 'º': [[(.35, .62), (.2, .8), (.35, 1), (.6, 1), (.75, .8), (.6, .62), (.35, .62)]], ' ': [],
}


def texto(u, v, cadena, x, y, alto, grueso=.13, forma=1., ancho=.6, ladeo=0):
    """Mascara (0..1) de una linea de letras: (x, y) es donde empieza abajo; `forma`: ancho/alto de la muestra."""
    m = np.zeros_like(u)
    U, V = (u - x) * forma / alto, (v - y) / alto
    U, V = U * math.cos(ladeo) + V * math.sin(ladeo), V * math.cos(ladeo) - U * math.sin(ladeo)
    for k, q in enumerate(cadena):
        for trazo in LETRAS[q]:
            for (ax, ay), (bx, by) in zip(trazo, trazo[1:]):
                ax2, bx2 = k * ancho * 1.38 + ax * ancho, k * ancho * 1.38 + bx * ancho
                dx, dy = bx2 - ax2, by - ay
                t = np.clip(((U - ax2) * dx + (V - ay) * dy) / (dx * dx + dy * dy + 1e-9), 0, 1)
                m = np.maximum(m, 1 - escalon(grueso * .35, grueso * .62, np.hypot(U - ax2 - t * dx, V - ay - t * dy)))
    return m


def ancho_de(cadena, alto, forma=1., ancho=.6):
    return (len(cadena) * ancho * 1.38 - ancho * .38) * alto / forma


def papel(semilla, renglones=14, tinta=(.1, .1, .13), sello=False, color=(.5, .46, .36)):
    """Una hoja escrita; con `sello`, cruzada por la respuesta de siempre."""
    r = np.random.default_rng(semilla)
    largos = r.uniform(.45, .95, renglones)

    def f(u, v):
        c = np.ones(u.shape + (3,)) * np.array(color) * (.85 + .25 * nubes(u, v, semilla, 3))[..., None]
        fila = np.clip(((1 - v) * (renglones + 3)).astype(int) - 1, 0, renglones - 1)
        dentro = ((1 - v) * (renglones + 3) % 1 < .42) & (u > .09) & (u < .09 + largos[fila] * .82) & (v > .1) & (v < .92)
        c = mezcla(c, tinta, dentro * escalon(.4, .52, ruido(u, v, 60, semilla + 1, renglones * 2)) * .75)
        if sello:
            m = np.maximum(texto(u, v, 'SON LAS', .25, .45, .072, .2, .75, ladeo=.16), texto(u, v, 'TUBERÍAS', .2, .325, .072, .2, .75, ladeo=.16))
            c = mezcla(c, (.36, .03, .03), m * (.55 + .45 * escalon(.3, .6, nubes(u, v, semilla + 4, 9, 3))))
        return mezcla(c, (.3, .22, .12), escalon(.62, .8, nubes(u, v, semilla + 7, 3, 4)) * .5)
    return f


def rotulo(cadena, semilla=5, alto=.62, fondo=(.55, .5, .38), tinta=(.06, .05, .05), forma=3., ladeo=0):
    def f(u, v):
        c = np.ones(u.shape + (3,)) * np.array(fondo) * (.8 + .3 * nubes(u, v, semilla, 4))[..., None]
        return mezcla(c, tinta, texto(u, v, cadena, .5 - ancho_de(cadena, alto, forma) / 2, .5 - alto / 2, alto, .2, forma, ladeo=ladeo) * .92)
    return f


def mallas():
    return [o for o in bpy.context.scene.objects if o.type == 'MESH']


PISO = ((Vector((0, 0, 0)), Vector((0, 0, 1))),)
DETRAS = ((Vector((0, 0, 0)), Vector((0, -1, 0))),)


# --- El escritorio de la administracion: 1,2 x 0,76 x 0,6 m, lo mismo que el de cajas --------------------------------------------
def escritorio():
    A = Atlas('escritorio_admin', 1024)
    A.muestra('madera', 0, 0, .5, .5, madera((.2, .11, .06), semilla=11, cuanto=.55), .55)
    A.muestra('frente', .5, 0, .5, .5, madera((.17, .09, .05), semilla=17, cuanto=.8), .6)

    def cubierta(u, v):
        c = madera((.2, .11, .06), semilla=23, cuanto=.5)(u, v)
        # El hule verde del centro, gastado donde se apoyaba, y los aros de los pocillos.
        dentro = (np.abs(u - .5) < .43) & (np.abs(v - .5) < .38)
        hule = np.ones(u.shape + (3,)) * np.array((.045, .085, .06)) * (.8 + .5 * nubes(u, v, 29, 4))[..., None]
        hule = mezcla(hule, (.16, .13, .08), escalon(.55, .75, nubes(u, v, 33, 5, 5) + .22 * np.exp(-((u - .32) ** 2 + (v - .32) ** 2) / .03)) * .8)
        c = np.where(dentro[..., None], hule, c)
        for x, y in ((.78, .7), (.81, .66), (.2, .75)):
            c = mezcla(c, (.05, .03, .02), (np.abs(np.hypot((u - x) * 2, v - y) - .075) < .008) * .6)
        return c
    A.muestra('cubierta', 0, .5, 1, .375, cubierta, lambda u, v: .5 + .3 * nubes(u, v, 37, 6))
    A.muestra('laton', 0, .875, .125, .125, liso((.42, .31, .13), 41, .5, (.1, .1, .07), .7), .4, .85)
    A.muestra('oscuro', .125, .875, .125, .125, liso((.03, .022, .016), 43, .3), .95)
    T = Taller(A)
    T.pieza(caja(1.2, .6, .034), 'madera', poner(0, 0, .743), bisel=.005, suave=False)
    # La cubierta, un pelo por encima: es la que se ve.
    bm = bmesh.new()
    capa = bm.loops.layers.uv.new('UVMap')
    q = [bm.verts.new(p) for p in ((-.592, -.292, .7601), (.592, -.292, .7601), (.592, .292, .7601), (-.592, .292, .7601))]
    cara = bm.faces.new(q)
    for l, uv in zip(cara.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
        l[capa].uv = uv
    T.pieza(bm, 'cubierta', suave=False)
    T.pieza(caja(.034, .54, .726), 'madera', poner(-.575, 0, .363), bisel=.004, suave=False)
    T.pieza(caja(.4, .54, .66), 'madera', poner(.39, 0, .396), bisel=.004, suave=False)
    T.pieza(caja(.38, .5, .066), 'oscuro', poner(.39, .01, .033), suave=False)
    T.pieza(caja(.8, .02, .36), 'frente', poner(-.19, .2, .54), suave=False)
    # El cajon del centro y los tres del costado; el de abajo quedo a medio cerrar.
    T.pieza(caja(.7, .02, .1), 'frente', poner(-.195, -.27, .67), bisel=.004, suave=False)
    for z, h, sale in ((.635, .15, 0), (.45, .19, 0), (.21, .25, .018)):
        T.pieza(caja(.36, .022, h), 'frente', poner(.39, -.275 - sale, z), bisel=.005, suave=False)
        if sale:
            T.pieza(caja(.33, .02, h - .03), 'oscuro', poner(.39, -.272, z), suave=False)
    for x, y, z in ((-.195, -.283, .67), (.39, -.289, .635), (.39, -.289, .45), (.39, -.289, .24)):
        T.pieza(tubo([(x - .04, y + .004, z), (x - .035, y - .008, z - .002), (x, y - .0105, z - .004), (x + .035, y - .008, z - .002), (x + .04, y + .004, z)], .0036, 6), 'laton')
        T.pieza(torno([(.008, 0), (.008, .002), (.001, .003)], 10), 'laton', poner(x - .04, y + .003, z, 90))
        T.pieza(torno([(.008, 0), (.008, .002), (.001, .003)], 10), 'laton', poner(x + .04, y + .003, z, 90))
    T.unir('escritorio')
    sombra(mallas(), .2, .3, planos=PISO)
    exportar(SALIDA, VISTA, (-1.1, -1.6, 1.35), (0, 0, .4), 40)


# --- Lo que hay encima ------------------------------------------------------------------------------------------------------
def despacho():
    A = Atlas('despacho', 1024)
    for k in range(4):
        A.muestra(f'hoja{k}', .25 * k, 0, .25, .34, papel(50 + k * 7, 13, sello=k != 1), .95)
    A.muestra('negro', 0, .34, .125, .125, liso((.02, .02, .022), 61, .4), .45)
    A.muestra('madera', .125, .34, .125, .125, madera((.3, .15, .07), semilla=63), .5)
    A.muestra('goma', .25, .34, .125, .125, liso((.2, .03, .03), 65, .4), .9)
    A.muestra('tampon', .375, .34, .125, .125, liso((.16, .012, .015), 67, .7), .97)
    A.muestra('lata', .5, .34, .25, .125, esmaltado((.16, .17, .15), 69), .5, .3)
    A.muestra('verde', .75, .34, .25, .125, esmaltado((.05, .1, .07), 71), .4, .2)
    A.muestra('carton', 0, .47, .5, .25, liso((.33, .24, .13), 73, .4, (.18, .12, .07), .7), .95)
    A.muestra('canto', .5, .47, .25, .25, lambda u, v: np.ones(u.shape + (3,)) * np.array((.46, .42, .33)) * (.55 + .5 * ruido(u, v, 4, 75, 60))[..., None], .97)
    A.muestra('laton', .75, .47, .125, .125, liso((.45, .33, .14), 77, .4), .35, .85)
    A.muestra('vidrio', .875, .47, .125, .125, liso((.25, .27, .24), 79, .3), .12)
    T = Taller(A)

    def hoja(k, x, y, z, giro, ancho=.15, alto=.2, alza=.0):
        bm = bmesh.new()
        capa = bm.loops.layers.uv.new('UVMap')
        n = 6
        v = [[bm.verts.new(((i / n - .5) * ancho, (j / n - .5) * alto, alza * (i / n * j / n) ** 3 + .0006 * math.sin(i * 1.7 + j))) for i in range(n + 1)] for j in range(n + 1)]
        for j in range(n):
            for i in range(n):
                c = bm.faces.new((v[j][i], v[j][i + 1], v[j + 1][i + 1], v[j + 1][i]))
                for l, (a, b) in zip(c.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))):
                    l[capa].uv = (a / n, b / n)
        T.pieza(bm, f'hoja{k}', poner(x, y, z, 0, 0, giro))
    # El arrume de quejas, ya selladas: la respuesta estaba lista antes que la pregunta.
    for i in range(5):
        T.pieza(caja(.155 - .002 * (i % 2), .205, .0065), 'canto', poner(.24 + .003 * math.sin(i * 3), .1, .0034 + i * .0066, 0, 0, 7 + 2.5 * math.sin(i * 5)), suave=False)
    hoja(0, .24, .1, .0342, 9, alza=.012)
    hoja(1, .08, -.13, .0012, -14, alza=.008)
    hoja(2, .2, -.15, .0022, 21, alza=.02)
    hoja(3, .43, -.12, .0012, -5, alza=.006)
    # El sello, parado sobre su almohadilla: de tanto usarlo, el mango tiene la forma de la mano.
    T.pieza(caja(.105, .07, .014), 'lata', poner(.4, .03, .007, 0, 0, -12), bisel=.003, suave=False)
    T.pieza(caja(.09, .056, .004), 'tampon', poner(.4, .03, .0155, 0, 0, -12), suave=False)
    M = poner(.4, .03, .0172, 3, 0, -20)
    T.pieza(caja(.075, .03, .005), 'goma', M @ poner(0, 0, .0025), suave=False)
    T.pieza(caja(.078, .034, .014), 'madera', M @ poner(0, 0, .012), bisel=.002, suave=False)
    T.pieza(torno([(.009, .018), (.0075, .03), (.0095, .046), (.0135, .062), (.0125, .074), (.007, .081), (.001, .083)], 18), 'madera', M)
    # El chuzo de los recibos.
    T.pieza(torno([(.034, 0), (.034, .006), (.012, .01), (.001, .011)], 18), 'lata', poner(.53, .17, 0))
    T.pieza(tubo([(.53, .17, .008), (.53, .17, .13)], .0014, 6), 'laton')
    for i in range(6):
        T.pieza(caja(.075, .1, .0012), 'canto' if i < 5 else 'hoja1', poner(.53 + .006 * math.sin(i * 2.1), .17, .02 + i * .006, 4 * math.sin(i * 1.3), 3 * math.cos(i), 20 * math.sin(i * 1.9)), suave=False)
    # La lampara: apagada, con la pantalla agachada sobre el libro.
    T.pieza(torno([(.07, 0), (.07, .012), (.05, .02), (.014, .026), (.012, .03)], 24), 'verde', poner(-.5, .19, 0))
    T.pieza(tubo([(-.5, .19, .024), (-.5, .19, .2), (-.495, .188, .28), (-.47, .175, .335), (-.43, .155, .35), (-.4, .14, .335)], .0055, 8), 'laton')
    T.pieza(torno([(.012, .055), (.02, .05), (.026, .035), (.062, -.02), (.066, -.028), (.062, -.026), (.024, .03), (.001, .034)], 24), 'verde', poner(-.385, .132, .305, 24, -22))
    # Las carpetas, amarradas con cabuya.
    for i in range(3):
        T.pieza(caja(.235, .31, .016), 'carton', poner(-.02 + .008 * math.sin(i * 2), .13, .009 + i * .0195, 0, 0, 90 + 3 * math.sin(i * 4)), bisel=.002, suave=False)
        T.pieza(caja(.225, .3, .012), 'canto', poner(-.02 + .008 * math.sin(i * 2), .13, .009 + i * .0195, 0, 0, 90 + 3 * math.sin(i * 4) + .6), suave=False)
    z = .062
    T.pieza(tubo([(-.02 + .16 * math.cos(a) if abs(math.cos(a)) > .7 else -.02 + .16 * math.copysign(1, math.cos(a)) * abs(math.cos(a)), .13, max(.002, .03 + .031 * math.sin(a))) for a in np.linspace(0, TAU, 25)], .0014, 5), 'laton')
    # Un tinto que se seco en el pocillo.
    T.pieza(torno([(.022, 0), (.03, .006), (.034, .05), (.035, .056), (.032, .054), (.028, .012), (.001, .01)], 22), 'vidrio', poner(-.53, -.18, 0))
    T.pieza(torno([(.0275, .014), (.001, .0142)], 18), 'negro', poner(-.53, -.18, 0))
    T.unir('despacho')
    sombra(mallas(), .09, .32, planos=PISO)
    exportar(SALIDA, VISTA, (.1, -.75, .55), (.08, 0, .04), 40)


# --- El archivador: 0,47 x 1,32 x 0,62 m; cada cajon es un nodo que sale hacia -y ---------------------------------------------------
def archivador():
    A = Atlas('archivador', 1024)
    VERDE = (.115, .135, .12)
    A.muestra('lamina', 0, 0, .5, .5, esmaltado(VERDE, 81), .48, .25)
    A.muestra('frente', .5, 0, .5, .3, esmaltado(tuple(c * 1.12 for c in VERDE), 87), .45, .25)
    A.muestra('dentro', .5, .3, .25, .2, esmaltado(tuple(c * .5 for c in VERDE), 91), .8, .2)
    A.muestra('cromo', .75, .3, .25, .2, liso((.4, .4, .38), 93, .5, (.2, .1, .05), .5), .35, .85)
    for k, q in enumerate(('1.º Y 2.º', '3.º', '4.º', '5.º')):
        A.muestra(f'r{k}', .25 * k, .5, .25, .08, rotulo(q, 95 + k, .56 if k else .38, forma=3.1, tinta=(.07, .05, .1) if k < 3 else (.3, .03, .03)), .95)
    for k, c in enumerate(((.42, .31, .16), (.36, .28, .17), (.45, .36, .2), (.3, .22, .12))):
        A.muestra(f'c{k}', .25 * k, .6, .25, .2, liso(c, 101 + k * 3, .4, tuple(x * .6 for x in c), .6), .96)
    A.muestra('canto', 0, .8, .25, .2, lambda u, v: np.ones(u.shape + (3,)) * np.array((.46, .42, .33)) * (.5 + .55 * ruido(u, v, 60, 113, 4))[..., None], .97)
    A.muestra('hoja', .25, .8, .25, .2, papel(117, 12, sello=True), .95)
    T = Taller(A)
    W, D, H = .47, .59, 1.32
    # El mueble, hueco: dos costados, fondo, tapa, base y los travesanos entre cajones.
    for s in (-1, 1):
        T.pieza(caja(.012, D, H - .02), 'lamina', poner(s * (W / 2 - .006), .015, H / 2), bisel=.002, suave=False)
    T.pieza(caja(W, .01, H - .02), 'lamina', poner(0, .305, H / 2), suave=False)
    T.pieza(caja(W, D, .018), 'lamina', poner(0, .015, H - .009), bisel=.004, suave=False)
    T.pieza(caja(W - .02, D - .02, .06), 'lamina', poner(0, .02, .03), suave=False)
    alto = (H - .018 - .06) / 4
    for k in range(5):
        T.pieza(caja(W - .024, .03, .012), 'lamina', poner(0, -.262, .062 + k * alto - (.004 if k == 4 else 0)), suave=False)
    # Encima, una caja de carpetas a la que ya no le cabia nada.
    T.unir('archivador_mueble')
    LLENO = (9, 0, 7, 0)
    for k in range(4):
        z0 = .06 + (3 - k) * alto
        EJE = Matrix.Translation((0, 0, z0 + alto / 2))
        h = alto - .016
        T.pieza(caja(W - .03, .018, h), 'frente', EJE @ poner(0, -.286, 0), bisel=.004, suave=False)
        # La gaveta: dos costados, fondo y piso.
        for s in (-1, 1):
            T.pieza(caja(.005, .54, h * .62), 'dentro', EJE @ poner(s * (W / 2 - .026), -.005, -h * .16), suave=False)
        T.pieza(caja(W - .055, .54, .005), 'dentro', EJE @ poner(0, -.005, -h * .46), suave=False)
        T.pieza(caja(W - .055, .005, h * .62), 'dentro', EJE @ poner(0, .262, -h * .16), suave=False)
        # El tirador, el porta-rotulo y la chapa.
        T.pieza(tubo([(-.055, -.292, -.045), (-.055, -.313, -.048), (0, -.3155, -.049), (.055, -.313, -.048), (.055, -.292, -.045)], .0052, 7), 'cromo', EJE)
        T.pieza(caja(.108, .003, .04), 'cromo', EJE @ poner(0, -.2962, .058), suave=False)
        bm = bmesh.new()
        capa = bm.loops.layers.uv.new('UVMap')
        q = [bm.verts.new(p) for p in ((-.05, -.2982, .042), (.05, -.2982, .042), (.05, -.2982, .074), (-.05, -.2982, .074))]
        cara = bm.faces.new(q)
        for l, uv in zip(cara.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
            l[capa].uv = uv
        T.pieza(bm, f'r{k}', EJE, suave=False)
        # Las carpetas, de pie. En el del tercero no quedo ninguna.
        for i in range(LLENO[k]):
            y = -.23 + i * (.44 / LLENO[k]) + .008 * math.sin(i * 7 + k)
            hh = h * (.74 + .1 * math.sin(i * 3.1 + k))
            M = EJE @ poner(.004 * math.sin(i * 5), y, -h * .45 + hh / 2, 9 + 7 * math.sin(i * 2.3 + k))
            T.pieza(caja(W - .085, .003, hh), f'c{(i + k) % 4}', M, suave=False)
            T.pieza(caja(W - .1, .012 + .008 * ((i * 7 + k) % 3), hh * .93), 'canto', M @ poner(0, .012, -.004), suave=False)
            T.pieza(caja(.085, .0025, .022), f'c{(i + k + 1) % 4}', M @ poner(-.12 + .075 * (i % 4), 0, hh / 2 + .009), suave=False)
        if k == 2:
            T.pieza(caja(.15, .0015, .2), 'hoja', EJE @ poner(.06, -.244, .0, -8, 0, 0), suave=False)
        T.unir(f'cajon{k + 1}', EJE)
    sombra(mallas(), .16, .28, planos=PISO)
    # En la vista, dos abiertos: asi se revisa por dentro.
    exportar(SALIDA)
    if VISTA:
        for n, d in (('cajon1', .38), ('cajon2', .3)):
            bpy.data.objects[n].location.y -= d
        exportar(SALIDA + '.tmp.glb', VISTA, (-1.0, -1.7, 2.1), (0, -.12, .75), 42)
        os.remove(SALIDA + '.tmp.glb')


# --- El tablero de las llaves: 0,62 x 0,46 x 0,05 m, contra el muro ------------------------------------------------------------------
def tablero():
    A = Atlas('tablero_llaves', 1024)
    FILAS = (('301', '302', '303'), ('401', '402', '403'), ('SERV.', 'TERR.', 'CONT.'), ('', 'ASC.', ''))

    def tabla(u, v):
        c = madera((.4, .24, .14), (.56, .42, .27), semilla=121, cuanto=.5)(u, v)
        for j, fila in enumerate(FILAS):
            for i, q in enumerate(fila):
                if not q:
                    continue
                x, y = (i + .5) / 3, 1 - (j + .27) / 4.3
                a, h = .085, .032
                cinta_ = (np.abs(u - x) < a) & (np.abs(v - y) < h)
                c = mezcla(c, (.8, .74, .58), cinta_ * 1.)
                c = mezcla(c, (.05, .05, .06), texto(u, v, q, x - ancho_de(q, .04, 1.35) / 2, y - .02, .04, .22, 1.35) * .9)
                # Donde la llave colgo anos, la madera quedo clara.
                c = mezcla(c, (.6, .44, .28), np.exp(-(((u - x) * 1.35) ** 2 / .0006 + (v - y + .14) ** 2 / .004)) * .5)
        # La del ascensor, tachada.
        for s in (-1, 1):
            c = mezcla(c, (.3, .02, .02), ((np.abs((v - (1 - 3.27 / 4.3)) - s * (u - .5) * .3) < .006) & (np.abs(u - .5) < .1)) * 1.)
        return c
    A.muestra('tabla', 0, 0, .75, .5625, tabla, .6)
    A.muestra('marco', .75, 0, .25, .5, madera((.15, .08, .045), semilla=127), .5)
    A.muestra('hierro', 0, .6, .25, .25, liso((.36, .35, .33), 131, .6, (.16, .07, .03), .8), .55, .75)
    A.muestra('laton', .25, .6, .25, .25, liso((.66, .5, .22), 133, .5, (.12, .11, .07), .7), .42, .85)
    A.muestra('ficha', .5, .6, .25, .25, liso((.36, .3, .19), 135, .4), .9)
    T = Taller(A)
    W, H = .56, .4
    bm = bmesh.new()
    capa = bm.loops.layers.uv.new('UVMap')
    q = [bm.verts.new(p) for p in ((-W / 2, -.016, .03), (W / 2, -.016, .03), (W / 2, -.016, .03 + H), (-W / 2, -.016, .03 + H))]
    cara = bm.faces.new(q)
    for l, uv in zip(cara.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
        l[capa].uv = uv
    T.pieza(bm, 'tabla', suave=False)
    for s in (-1, 1):
        T.pieza(caja(.03, .03, H + .06), 'marco', poner(s * (W / 2 + .013), -.015, .03 + H / 2), bisel=.004, suave=False)
        T.pieza(caja(W, .03, .03), 'marco', poner(0, -.015, .03 + H / 2 + s * (H / 2 + .013)), bisel=.004, suave=False)

    def llave(x, z, largo, quien, giro):
        M = poner(x, -.034, z, 0, giro)
        T.pieza(tubo([(.009 * math.cos(a), 0, -.012 + .009 * math.sin(a)) for a in np.linspace(0, TAU, 15)], .0021, 5), quien, M)
        T.pieza(tubo([(0, 0, -.021), (0, 0, -.021 - largo)], .0023, 6), quien, M)
        for d, w in ((.004, .011), (.012, .008)):
            T.pieza(caja(w, .0022, .005), quien, M @ poner(w / 2, 0, -.021 - largo + d), suave=False)
        T.pieza(torno([(.013, -.0008), (.013, .0008)], 14), 'ficha', M @ poner(-.006, -.004, -.03, 90, 0, 6))
    for j, fila in enumerate(FILAS):
        for i, q in enumerate(fila):
            if not q:
                continue
            x, z = ((i + .5) / 3 - .5) * W, .03 + H * (1 - (j + .44) / 4.3)
            T.pieza(tubo([(x, -.014, z), (x, -.036, z), (x, -.041, z + .003), (x, -.042, z + .01)], .0017, 6), 'hierro')
            if q != 'ASC.':
                llave(x, z, .036 + .008 * ((i + j) % 2), 'laton' if (i + j) % 3 else 'hierro', 5 * math.sin(i * 4 + j * 3))
    T.unir('tablero')
    sombra(mallas(), .05, .35, planos=DETRAS)
    exportar(SALIDA, VISTA, (-.2, -.95, .35), (0, 0, .23), 50)


# --- El ropero del 203: 1 x 2 x 0,55 m; las puertas giran en sus bisagras ------------------------------------------------------------
def ropero(surcos=True):
    A = Atlas('ropero', 1024)
    A.muestra('madera', 0, 0, .5, .5, madera((.21, .11, .06), semilla=141, cuanto=.5), .5)
    A.muestra('puerta', .5, 0, .25, .5, madera((.24, .125, .07), semilla=147, cuanto=.65), .45)

    def fondo(u, v):
        c = madera((.3, .19, .115), semilla=151, cuanto=.25)(u, v)
        # Cuatro surcos y cuatro: la madera esta levantada hacia aca.
        for x0, y0, dx in ((.16, .74, .05), (.4, .6, -.04)) if surcos else ():
            for k in range(4):
                t = np.clip((y0 - v) / .3, 0, 1)
                x = x0 + k * .042 + dx * t + .006 * np.sin(v * 60 + k)
                g = (.0046 + .0042 * np.sin(np.pi * t)) * ((v < y0 - .008 * k) & (v > y0 - .3 + .025 * k))
                c = mezcla(c, (.72, .55, .36), np.clip(1.6 - np.abs(u - x) / (g + 1e-5), 0, 1) * (g > 0) * .9)
                c = mezcla(c, (.02, .012, .01), np.clip(1.3 - np.abs(u - x) / (g * .45 + 1e-5), 0, 1) * (g > 0))
        return c
    A.muestra('fondo', .75, 0, .25, .5, fondo, .85)

    def periodico(u, v):
        c = np.ones(u.shape + (3,)) * np.array((.4, .35, .24)) * (.75 + .4 * nubes(u, v, 157, 4))[..., None]
        col = (u * 5) % 1
        linea = ((v * 46) % 1 < .5) & (col > .07) & (col < .93)
        c = mezcla(c, (.09, .08, .07), linea * escalon(.35, .5, ruido(u, v, 110, 159, 46)) * .7)
        titular = ((v * 4) % 1 > .8)
        c = mezcla(c, (.4, .35, .24), titular * 1.)
        return mezcla(c, (.07, .06, .055), titular * escalon(.42, .5, ruido(u, v, 26, 161, 9)) * .85)
    A.muestra('periodico', 0, .5, .375, .25, periodico, .97)
    A.muestra('espejo', .375, .5, .25, .5, lambda u, v: mezcla(np.ones(u.shape + (3,)) * np.array((.13, .14, .14)), (.05, .045, .04), escalon(.5, .7, nubes(u, v, 163, 4, 5) + .3 * (1 - escalon(0, .12, np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v)))))), lambda u, v: .16 + .6 * escalon(.5, .7, nubes(u, v, 163, 4, 5)), .55)
    A.muestra('laton', .625, .5, .125, .125, liso((.42, .31, .13), 165, .5, (.1, .1, .07), .7), .4, .85)
    A.muestra('alambre', .75, .5, .125, .125, liso((.2, .19, .18), 167, .5, (.17, .08, .04), .7), .5, .7)
    A.muestra('abrigo', .625, .625, .375, .375, tela((.105, .07, .06), 169, (.2, .15, .1), .5), .98)
    A.muestra('caja', 0, .75, .375, .25, liso((.36, .27, .24), 171, .35, (.2, .14, .1), .6), .93)
    T = Taller(A)
    # La caja del mueble: costados, tapa con cornisa, piso, fondo, repisa y zocalo.
    for s in (-1, 1):
        T.pieza(caja(.022, .5, 1.9), 'madera', poner(s * .477, .02, .97), bisel=.003, suave=False)
        for y in (-.21, .24):
            T.pieza(caja(.05, .05, .06), 'madera', poner(s * .45, y, .03), bisel=.006, suave=False)
    T.pieza(caja(1.0, .55, .03), 'madera', poner(0, 0, 1.985), bisel=.008, suave=False)
    T.pieza(caja(.98, .53, .03), 'madera', poner(0, .005, 1.955), bisel=.006, suave=False)
    T.pieza(caja(.95, .5, .022), 'madera', poner(0, .02, .075), suave=False)
    T.pieza(caja(.95, .02, .05), 'madera', poner(0, -.225, .035), suave=False)
    bm = bmesh.new()
    capa = bm.loops.layers.uv.new('UVMap')
    q = [bm.verts.new(p) for p in ((-.466, .255, .08), (.466, .255, .08), (.466, .255, 1.94), (-.466, .255, 1.94))]
    cara = bm.faces.new(q)
    for l, uv in zip(cara.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
        l[capa].uv = uv
    T.pieza(bm, 'fondo', suave=False)
    T.pieza(caja(.95, .012, 1.88), 'madera', poner(0, .264, 1.01), suave=False)
    T.pieza(caja(.93, .44, .018), 'madera', poner(0, .03, 1.66), suave=False)
    # El periodico que forra el piso y la repisa.
    T.pieza(caja(.9, .42, .0015), 'periodico', poner(.005, .03, .0875, 0, 0, 1.2), suave=False)
    T.pieza(caja(.6, .4, .0015), 'periodico', poner(.15, .02, 1.6705, 0, 0, -3), suave=False)
    # El tubo y los ganchos: se llevo la ropa y dejo un abrigo que no era suyo.
    T.pieza(tubo([(-.466, .03, 1.58), (.466, .03, 1.58)], .011, 8), 'laton')

    def gancho(x, giro):
        M = poner(x, .03, 1.58, 0, 0, 90 + giro)
        T.pieza(tubo([(.012 * math.cos(a), 0, .002 + .012 * math.sin(a)) for a in np.linspace(3.6, -.9, 10)] + [(0, 0, -.03), (0, 0, -.05)], .0017, 5), 'alambre', M)
        T.pieza(tubo([(0, 0, -.05), (-.19, 0, -.13), (-.2, 0, -.14), (-.19, 0, -.147), (.19, 0, -.147), (.2, 0, -.14), (.19, 0, -.13), (0, 0, -.05)], .0017, 5), 'alambre', M)
        return M
    for x, g in ((-.36, 14), (-.3, -9), (-.05, 24), (.34, -6)):
        gancho(x, g)
    M = gancho(.16, 4) @ Matrix.Diagonal((.8, .9, 1, 1))
    s = []
    for j, (z, rx, ry) in enumerate(((-.05, .035, .03), (-.09, .11, .045), (-.135, .2, .06), (-.2, .215, .07), (-.45, .205, .075), (-.75, .215, .085), (-1.02, .235, .095), (-1.04, .23, .09))):
        s.append([(rx * math.cos(a), ry * math.sin(a) * (1 + .16 * math.sin(a * 5 + j * .4) * min(1, j / 3)), z + .006 * math.sin(a * 3 + j)) for a in np.linspace(0, TAU, 33)[:-1]])
    T.pieza(anillos(s), 'abrigo', M, repite=(2, 1))
    for lado in (-1, 1):
        T.pieza(tubo([(lado * .19, 0, -.15), (lado * .225, -.01, -.3), (lado * .23, -.03, -.5), (lado * .225, -.045, -.72)], [.05, .05, .045, .043], 12), 'abrigo', M)
    # Una caja de sombreros en la repisa y un par de zapatos que no.
    T.pieza(torno([(.13, 0), (.135, .11), (.138, .112), (.138, .135), (.13, .14), (.001, .141)], 28), 'caja', poner(-.26, .04, 1.67))
    T.unir('ropero_mueble')
    for nombre, lado in (('puertaI', -1), ('puertaD', 1)):
        EJE = Matrix.Translation((lado * .487, -.243, 1.02))
        w, h, c = .478, 1.86, -lado * .24
        T.pieza(caja(w, .02, h), 'puerta', EJE @ poner(c, -.008, 0), bisel=.003, suave=False)
        for z, hh in ((.47, .8), (-.47, .8)):
            for dx in (-1, 1):
                T.pieza(caja(.014, .008, hh), 'madera', EJE @ poner(c + dx * .17, -.0215, z), bisel=.002, suave=False)
            for dz in (-1, 1):
                T.pieza(caja(.35, .008, .014), 'madera', EJE @ poner(c, -.0215, z + dz * hh / 2), bisel=.002, suave=False)
        if lado > 0:
            T.pieza(caja(.33, .004, .77), 'espejo', EJE @ poner(c, -.0195, .47), suave=False)
        T.pieza(torno([(.006, 0), (.006, .012), (.013, .019), (.013, .025), (.001, .03)], 14), 'laton', EJE @ poner(c - lado * .2, -.018, -.02, 90))
        for z in (.75, -.75):
            T.pieza(tubo([(0, .001, z - .035), (0, .001, z + .035)], .006, 8), 'laton', EJE)
        T.unir(nombre, EJE)
    sombra(mallas(), .22, .26, planos=PISO)
    exportar(SALIDA)
    if VISTA:
        bpy.data.objects['puertaI'].rotation_euler.z = math.radians(-105)
        bpy.data.objects['puertaD'].rotation_euler.z = math.radians(70)
        exportar(SALIDA + '.tmp.glb', VISTA, (-.5, -3.1, 1.5), (0, 0, 1.0), 40)
        os.remove(SALIDA + '.tmp.glb')


# --- La jaula, abierta: 0,36 x 1,5 x 0,36 m en su pie ---------------------------------------------------------------------------------
def jaula():
    A = Atlas('jaula', 512)
    A.muestra('alambre', 0, 0, .5, .5, liso((.34, .31, .24), 181, .5, (.2, .1, .05), .7), .5, .6)
    A.muestra('madera', .5, 0, .5, .5, madera((.22, .12, .065), semilla=183), .5)
    A.muestra('lata', 0, .5, .5, .5, esmaltado((.2, .25, .22), 187), .5, .3)
    A.muestra('alpiste', .5, .5, .25, .25, liso((.4, .32, .16), 189, 1.2, celdas=14), .98)
    A.muestra('pluma', .75, .5, .25, .25, liso((.6, .5, .12), 191, .5), .95)
    A.muestra('trapo', .5, .75, .5, .25, tela((.33, .3, .26), 193), .98)
    T = Taller(A)
    Z = 1.0
    # El pie, de tres patas, y su gancho.
    T.pieza(tubo([(0, .14, .02), (0, .14, 1.3), (0, .13, 1.42), (0, .1, 1.485), (0, .05, 1.497), (0, .012, 1.485), (0, .002, 1.462), (0, .004, 1.45)], .0085, 8), 'madera')
    for a in (90, 205, 335):
        r = math.radians(a)
        T.pieza(tubo([(0, .14, .1), (.09 * math.cos(r), .14 + .09 * math.sin(r), .06), (.17 * math.cos(r), .14 + (.03 if a == 90 else .17) * math.sin(r), .009)], .009, 7), 'madera')
    # La bandeja y los aros.
    T.pieza(torno([(.001, Z), (.138, Z), (.142, Z + .004), (.142, Z + .035), (.139, Z + .035), (.138, Z + .008), (.001, Z + .007)], 28), 'lata')
    T.pieza(torno([(.12, Z + .0085), (.06, Z + .011), (.001, Z + .0095)], 20), 'alpiste')
    for z, r in ((Z + .17, .138), (Z + .3, .138)):
        T.pieza(tubo([(r * math.cos(a), r * math.sin(a), z) for a in np.linspace(0, TAU, 29)], .0016, 5), 'alambre')
    N = 26
    for i in range(N):
        a = TAU * (i + .5) / N
        puerta = abs(math.atan2(math.sin(a + math.pi / 2), math.cos(a + math.pi / 2))) < .42
        c, s_ = math.cos(a), math.sin(a)
        domo = [(.138 * math.cos(t) * c, .138 * math.cos(t) * s_, Z + .3 + .13 * math.sin(t)) for t in np.linspace(0, 1.48, 7)]
        if puerta:
            T.pieza(tubo([(.138 * c, .138 * s_, Z + .17), (.138 * c, .138 * s_, Z + .3)] + domo[1:], .0011, 4), 'alambre')
        else:
            T.pieza(tubo([(.139 * c, .139 * s_, Z + .03), (.138 * c, .138 * s_, Z + .3)] + domo[1:], .0011, 4), 'alambre')
    T.pieza(torno([(.014, Z + .428), (.014, Z + .436), (.003, Z + .44), (.003, Z + .452)], 12), 'alambre')
    # La puertica, abierta del todo.
    P = poner(-.057, -.128, Z + .035, 0, 0, -118)
    for x in np.linspace(0, .112, 6):
        T.pieza(tubo([(x, 0, 0), (x, 0, .13)], .0011, 4), 'alambre', P)
    for z in (0, .065, .13):
        T.pieza(tubo([(0, 0, z), (.112, 0, z)], .0015, 5), 'alambre', P)
    # El columpio y el comedero.
    T.pieza(tubo([(-.03, 0, Z + .42), (-.034, 0, Z + .2)], .0011, 4), 'alambre')
    T.pieza(tubo([(.03, 0, Z + .42), (.034, 0, Z + .2)], .0011, 4), 'alambre')
    T.pieza(tubo([(-.042, 0, Z + .2), (.042, 0, Z + .2)], .0045, 7), 'madera')
    T.pieza(caja(.05, .03, .03), 'lata', poner(.105, .03, Z + .07), bisel=.002, suave=False)
    for i in range(4):
        x, y = .03 + .03 * math.sin(i * 5), -.05 + .03 * math.cos(i * 3)
        T.pieza(cinta([(x - .012, y, Z + .012), (x, y + .003, Z + .0135), (x + .014, y + .004, Z + .012)], [(0, 0, 1)] * 3, [.002, .008, .001], .0004), 'pluma')
    # El trapo de taparla por la noche, resbalado de un lado.
    s = []
    for j, t in enumerate(np.linspace(.12, 1, 9)):
        r = .148 * math.sin(min(1.57, t * 1.9)) + .004
        z = Z + .444 - .13 * (1 - math.cos(min(1.57, t * 1.9))) - max(0, t - .7) * .55
        s.append([(r * math.cos(a) * (1 + .03 * math.sin(a * 9 + j)), r * math.sin(a) * (1 + .03 * math.sin(a * 9 + j)), z - .02 * math.sin(a * 4) * t) for a in np.linspace(.2, 2.5, 18)])
    bm = bmesh.new()
    capa = bm.loops.layers.uv.new('UVMap')
    f = [[bm.verts.new(p) for p in q] for q in s]
    for j in range(8):
        for i in range(17):
            c = bm.faces.new((f[j][i], f[j][i + 1], f[j + 1][i + 1], f[j + 1][i]))
            for l, (a, b) in zip(c.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))):
                l[capa].uv = (a / 17, b / 8)
    dorso = bm.copy()
    bmesh.ops.reverse_faces(dorso, faces=dorso.faces)
    o = T.pieza(bm, 'trapo')
    o.data.flip_normals() if o.data.polygons[40].normal.dot(o.data.polygons[40].center - Vector((0, 0, Z + .3))) < 0 else None
    d = T.pieza(dorso, 'trapo', Matrix.Translation((0, 0, Z + .3)) @ Matrix.Scale(.985, 4) @ Matrix.Translation((0, 0, -Z - .3)))
    d.data.flip_normals() if d.data.polygons[40].normal.dot(d.data.polygons[40].center - Vector((0, 0, Z + .3))) > 0 else None
    T.unir('jaula')
    sombra(mallas(), .09, .4, planos=PISO)
    exportar(SALIDA, VISTA, (-.7, -1.5, 1.6), (0, 0, .95), 38)


# --- Con lo que clavaba: 0,72 x 0,42 m, sobre la mesa --------------------------------------------------------------------------------
def herramientas():
    A = Atlas('herramientas', 1024)
    A.muestra('madera', 0, 0, .375, .375, madera((.34, .19, .09), semilla=201), .6)
    A.muestra('hierro', .375, 0, .375, .375, liso((.15, .145, .14), 203, .6, (.17, .08, .035), .8, 6), .45, .8)
    A.muestra('carton', .75, 0, .25, .25, liso((.36, .27, .15), 205, .4, (.22, .15, .08), .6), .95)
    A.muestra('cabuya', .75, .25, .25, .125, lambda u, v: np.ones(u.shape + (3,)) * np.array((.42, .32, .17)) * (.55 + .6 * np.abs(np.sin((u * 3 + v * 40) * math.pi)))[..., None], .98)
    A.muestra('tela', 0, .375, .5, .5, lambda u, v: mezcla(tela((.5, .46, .37), 207)(u, v), (.16, .19, .24), (np.sin(u * TAU * 11) > .5) * .7), .98)
    A.muestra('algodon', .5, .375, .25, .25, liso((.62, .59, .52), 209, .35, celdas=9), .99)
    A.muestra('cera', .75, .375, .25, .25, liso((.5, .36, .16), 211, .4), .5)
    A.muestra('hoja', .5, .625, .25, .375, papel(213, 9, sello=False), .95)
    T = Taller(A)
    # El martillo.
    M = poner(-.17, -.06, .018, 0, 90, 24)
    T.pieza(tubo([(0, 0, -.15), (0, 0, -.08), (0, 0, .02), (0, 0, .15)], [.0155, .0135, .011, .0125], 12), 'madera', M)
    T.pieza(tubo([(0, -.052, .15), (0, -.036, .15), (0, -.033, .15), (0, .02, .15)], [.0165, .0165, .012, .012], 14), 'hierro', M)
    for s in (-1, 1):
        T.pieza(tubo([(.004 * s, .018, .15), (.007 * s, .045, .152), (.01 * s, .066, .16), (.011 * s, .078, .172)], [.009, .008, .006, .002], 6), 'hierro', M)

    def clavo(x, y, a, inclina=0, z=.004):
        N = poner(x, y, z, 0, 90 - inclina, a)
        T.pieza(tubo([(0, 0, 0), (0, 0, .058), (0, 0, .064)], [.0021, .0021, .0003], 6), 'hierro', N)
        T.pieza(torno([(.0055, -.0012), (.0055, 0), (.002, .0006)], 9), 'hierro', N)
    # La caja de clavos de dos y media, volcada.
    C = poner(.12, .1, .032, 0, 0, -18)
    for x, y, w, d in ((0, -.043, .13, .002), (0, .043, .13, .002), (-.064, 0, .002, .086), (.064, 0, .002, .086)):
        T.pieza(caja(w, d, .064), 'carton', C @ poner(x, y, 0), suave=False)
    T.pieza(caja(.13, .086, .002), 'carton', C @ poner(0, 0, -.031), suave=False)
    for i in range(16):
        q = C @ Vector((-.045 + .006 * i, -.03 + .06 * ((i * 7) % 5) / 5, 0))
        clavo(q.x, q.y, R.uniform(0, 360), R.uniform(-10, 24), .034 + .012 * R.random())
    for i in range(13):
        clavo(.02 + .2 * R.random(), -.1 + .12 * R.random(), R.uniform(0, 360))
    # La cabuya y la aguja de colchonero.
    for k in range(4):
        r = .034 + .006 * (k % 2)
        T.pieza(tubo([(-.28 + r * math.cos(a), .12 + r * math.sin(a), .008 + k * .0125 + .003 * math.sin(a * 3 + k)) for a in np.linspace(0, TAU, 25)], .0085, 7), 'cabuya', repite=(1, 6))
    T.pieza(tubo([(-.245, .12, .02), (-.2, .14, .005), (-.12, .13, .003), (-.06, .16, .003), (.01, .165, .003)], .0022, 5), 'cabuya')
    T.pieza(tubo([(-.03 + .07 * math.cos(a), -.155 + .035 * math.sin(a), .004) for a in np.linspace(.3, 2.9, 12)], [.0006] + [.0016] * 9 + [.0021, .0021], 6), 'hierro')
    # Un retal de tela de colchon.
    bm = bmesh.new()
    capa = bm.loops.layers.uv.new('UVMap')
    n = 14
    f = [[bm.verts.new((.27 + (i / n - .5) * .19, -.1 + (j / n - .5) * .17, .003 + .011 * nubes(np.array([i / n]), np.array([j / n]), 219, 3)[0] * (1 + math.sin(i * .9 + j * .4)))) for i in range(n + 1)] for j in range(n + 1)]
    for j in range(n):
        for i in range(n):
            c = bm.faces.new((f[j][i], f[j][i + 1], f[j + 1][i + 1], f[j + 1][i]))
            for l, (a, b) in zip(c.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))):
                l[capa].uv = (a / n, b / n)
    T.pieza(bm, 'tela')
    # Los tapones: algodon y cera, hechos a mano. Cinco pares.
    for i in range(9):
        x, y = .27 + .024 * (i % 4) + .004 * math.sin(i * 3), .1 + .026 * (i // 4) + .005 * math.cos(i * 5)
        T.pieza(torno([(.004, 0), (.0062, .004), (.0055, .012), (.002, .0165), (.0005, .017)], 10), 'algodon' if i % 3 else 'cera', poner(x, y, .006, 90 + 12 * math.sin(i), 0, i * 47))
    T.pieza(torno([(.028, 0), (.029, .02), (.027, .02), (.026, .006), (.001, .006)], 18), 'hierro', poner(.33, .035, 0))
    T.pieza(torno([(.0255, .013), (.012, .0142), (.001, .0125)], 16), 'cera', poner(.33, .035, 0))
    T.unir('herramientas')
    sombra(mallas(), .06, .34, planos=PISO)
    exportar(SALIDA, VISTA, (0, -.72, .5), (.03, 0, .02), 42)


# --- Los que no alcanzo a clavar: 1,86 x 0,62 x 0,95 m, tres acostados y uno enrollado -------------------------------------------------
def rollo():
    A = Atlas('colchones_arrume', 1024)

    def ticking(base, raya, semilla, n):
        def f(u, v):
            c = np.ones(u.shape + (3,)) * np.array(base) * (.8 + .3 * nubes(u, v, semilla, 4))[..., None]
            c = mezcla(c, raya, (np.sin(u * TAU * n) > .55) * .75)
            c = mezcla(c, (.3, .2, .1), escalon(.54, .72, nubes(u, v, semilla + 3, 3, 5)) * .75)
            return mezcla(c, (.1, .075, .05), escalon(.68, .8, nubes(u, v, semilla + 7, 2, 5)) * .6)
        return f
    A.muestra('azul', 0, 0, .5, .5, ticking((.5, .47, .39), (.17, .21, .28), 221, 18), .98)
    A.muestra('roja', .5, 0, .5, .5, ticking((.5, .44, .35), (.3, .12, .1), 227, 14), .98)
    A.muestra('cafe', 0, .5, .5, .5, ticking((.46, .4, .29), (.2, .14, .09), 231, 22), .98)
    A.muestra('cabuya', .5, .5, .25, .125, lambda u, v: np.ones(u.shape + (3,)) * np.array((.42, .32, .17)) * (.55 + .6 * np.abs(np.sin((u * 3 + v * 40) * math.pi)))[..., None], .98)
    A.muestra('espuma', .5, .625, .5, .375, liso((.42, .34, .17), 235, .7, (.2, .14, .07), .6, 12), .99)
    T = Taller(A)

    def colchon(cual, L, W, H, M, n=24, m=12, semilla=0):
        """Redondeado, con botones y hundido donde pesa lo de encima."""
        s = []
        for i in range(n + 1):
            x = (i / n - .5) * L
            fin = min(1, min(i, n - i) / 1.6)
            fila = []
            for k in range(m * 2 + 4):
                if k <= m:
                    y, arriba = (k / m - .5) * W, 1
                elif k <= m + 2:
                    y, arriba = W / 2, 0
                elif k <= 2 * m + 2:
                    y, arriba = (.5 - (k - m - 2) / m) * W, -1
                else:
                    y, arriba = -W / 2, 0
                orilla = min(1, (W / 2 - abs(y)) / .06) if arriba else 0
                alto = H / 2 * (.55 + .45 * math.sqrt(max(0, 1 - (1 - orilla) ** 2))) * (.45 + .55 * math.sqrt(1 - (1 - fin) ** 2))
                boton = math.exp(-((((i / n * 5) % 1) - .5) ** 2 * .1 + (((k % (m + 2)) / m * 3) % 1 - .5) ** 2 * .06) / .003) if arriba > 0 else 0
                z = arriba * alto - boton * .028 + .008 * math.sin(x * 5 + y * 4 + semilla)
                yy = y + (0 if arriba else math.copysign(.02 * (1 if fin >= 1 else .3), y)) * 1
                fila.append((x, yy * (.94 + .06 * fin), z))
            s.append(fila)
        T.pieza(anillos(s), cual, M, repite=(2, 2))
    colchon('cafe', 1.84, .92, .15, poner(0, 0, .078), semilla=1)
    colchon('azul', 1.82, .9, .15, poner(.015, .01, .226, 0, 0, 1.6), semilla=2)
    colchon('roja', 1.78, .9, .14, poner(-.02, -.01, .368, .8, .4, -2.2), semilla=3)
    # El enrollado, amarrado en dos partes; por la punta se le sale la espuma.
    esp = [(.028 + .0165 * a) for a in np.linspace(0, TAU * 1.55 / 1.5, 40)]
    s = []
    for x in np.linspace(-.44, .44, 15):
        aprieta = 1 - .16 * math.exp(-(abs(x) - .24) ** 2 / .0012)
        s.append([(x, .165 * aprieta * math.cos(a) * (1 + .03 * math.sin(a * 6 + x * 9)), .165 * aprieta * math.sin(a) * (1 + .03 * math.sin(a * 6 + x * 9))) for a in np.linspace(0, TAU, 33)[:-1]])
    E = poner(-.2, .04, .585, 0, 0, 9)
    T.pieza(anillos(s, cerrar=False), 'azul', E, repite=(2, 1))
    for lado in (-1, 1):
        P = [(lado * .44, .158 * (1 - k / 60) * math.cos(k * .33), .158 * (1 - k / 60) * math.sin(k * .33)) for k in range(58)]
        T.pieza(cinta(P, [(0, p[1], p[2]) for p in P], .03, .006), 'cafe', E)
        T.pieza(torno([(.16, 0), (.12, .004), (.001, .002)], 26), 'espuma', E @ poner(lado * .43, 0, 0, 0, 90 * lado))
    for x in (-.24, .24):
        T.pieza(tubo([(x + .003 * math.sin(a * 2), .142 * math.cos(a), .142 * math.sin(a)) for a in np.linspace(0, TAU, 33)], .005, 6), 'cabuya', E, repite=(1, 8))
        T.pieza(tubo([(x, -.02, .142), (x + .02, -.06, .15), (x + .06, -.09, .125), (x + .07, -.12, .1)], .004, 5), 'cabuya', E)
    T.unir('colchones_arrume')
    sombra(mallas(), .2, .25, planos=PISO)
    exportar(SALIDA, VISTA, (-1.3, -2.1, 1.3), (0, 0, .32), 42)


# --- La cama del 203, sin tender: 1 x 0,95 x 2,01 m; la cabecera a +y (en el juego, -z) ------------------------------------------------
def cama():
    A = Atlas('cama_203', 1024)
    A.muestra('madera', 0, 0, .5, .5, madera((.2, .1, .055), semilla=241, cuanto=.45), .48)
    A.muestra('sabana', .5, 0, .5, .5, tela((.5, .47, .4), 243, cuanto=.45), .98)

    def cobija(u, v):
        c = tela((.2, .24, .19), 247, (.24, .19, .12), .5)(u, v)
        for k, col in ((.08, (.42, .37, .26)), (.14, (.33, .13, .1)), (.17, (.42, .37, .26)), (.86, (.42, .37, .26)), (.92, (.33, .13, .1))):
            c = mezcla(c, col, (np.abs(v - k) < .012) * .8)
        return c
    A.muestra('cobija', 0, .5, .5, .5, cobija, .99)
    A.muestra('colchon', .5, .5, .25, .5, lambda u, v: mezcla(tela((.46, .42, .34), 251, cuanto=.7)(u, v), (.2, .22, .26), (np.sin(u * TAU * 12) > .6) * .6), .98)
    A.muestra('almohada', .75, .5, .25, .25, tela((.52, .48, .39), 253, cuanto=.7), .98)
    T = Taller(A)
    for x in (-1, 1):
        T.pieza(caja(.028, 1.86, .13), 'madera', poner(x * .468, 0, .27), bisel=.004, suave=False)
        for y, h in ((.965, .88), (-.965, .56)):
            T.pieza(torno([(.018, 0), (.026, .02), (.028, .16), (.034, .18), (.034, h - .16), (.027, h - .14), (.03, h - .1), (.02, h - .075), (.032, h - .04), (.027, h - .008), (.001, h)], 14), 'madera', poner(x * .462, y, 0))
    for y, zs in ((.965, ((.4, .1), (.74, .16))), (-.965, ((.32, .1), (.46, .07)))):
        for z, h in zs:
            T.pieza(caja(.9, .026, h), 'madera', poner(0, y, z), bisel=.006, suave=False)
        n = 7
        for i in range(n):
            T.pieza(torno([(.009, zs[0][0]), (.013, (zs[0][0] + zs[1][0]) / 2), (.009, zs[1][0])], 8), 'madera', poner(-.36 + .12 * i, y, 0))
    r = lambda x, y, s: nubes(np.array([x]), np.array([y]), s, 3)[0]
    # El colchon, hundido de un solo lado.
    s = []
    for i in range(25):
        y = -.92 + 1.84 * i / 24
        fin = .6 + .4 * math.sqrt(1 - (1 - min(1, min(i, 24 - i) / 1.5)) ** 2)
        fila = []
        for k in range(28):
            a = TAU * k / 28
            cx, cz = math.copysign(abs(math.cos(a)) ** .35, math.cos(a)), math.copysign(abs(math.sin(a)) ** .5, math.sin(a))
            hunde = .035 * math.exp(-((cx * .44 - .14) ** 2 / .03 + (y - .1) ** 2 / .35)) if cz > 0 else 0
            fila.append((.445 * cx * (.97 + .03 * fin), y, .42 + .085 * cz * fin - hunde))
        s.append(fila)
    T.pieza(anillos(s), 'colchon', repite=(3, 2))

    def paño(quien, x0, x1, y0, y1, alto, n=26, m=30, semilla=5, sale=0, g=.03):
        bm = bmesh.new()
        capa = bm.loops.layers.uv.new('UVMap')
        f = []
        for j in range(m + 1):
            fila = []
            for i in range(n + 1):
                u, v = i / n, j / m
                x, y = x0 + (x1 - x0) * u, y0 + (y1 - y0) * v
                y += .05 * math.sin(u * 5 + semilla) * v
                z = alto + g * (r(u * .9, v * .9, semilla) - .45) * 2 + .012 * math.sin(u * 21 + v * 9 + semilla) * r(u, v, semilla + 3)
                hunde = .03 * math.exp(-((x - .14) ** 2 / .03 + (y - .1) ** 2 / .35))
                fuera = abs(x) - .43
                if fuera > 0:
                    z -= fuera * 1.0 + .02 * math.sin(y * 17 + semilla)
                    x = math.copysign(.43 + (.05 + sale) * math.sin(min(1, fuera / .05) * 1.57) + (.012 * math.sin(y * 23) if sale else 0), x)
                fila.append(bm.verts.new((x, y, max(.02, z - hunde))))
            f.append(fila)
        for j in range(m):
            for i in range(n):
                c = bm.faces.new((f[j][i], f[j][i + 1], f[j + 1][i + 1], f[j + 1][i]))
                for l, (a, b) in zip(c.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))):
                    l[capa].uv = (a / n, b / m)
        T.pieza(bm, quien)
    paño('sabana', -.56, .52, -.87, .62, .514, semilla=5, g=.018)
    # La cobija, echada hacia un lado: alguien se levanto de afan y no volvio.
    paño('cobija', -.72, .3, -.9, .1, .556, semilla=11, sale=.032, g=.026)
    s = []
    for i in range(13):
        t = i / 12
        fin = math.sqrt(max(0, 1 - (2 * t - 1) ** 2)) ** .5
        s.append([(-.31 + .6 * t, .72 + .17 * math.cos(a) * (.55 + .45 * fin) + .01 * math.sin(a * 3 + i), .565 + .06 * fin * math.sin(a) - .025 * math.exp(-((t - .6) ** 2) / .02) * (math.sin(a) > 0)) for a in np.linspace(0, TAU, 21)[:-1]])
    T.pieza(anillos(s), 'almohada', poner(.02, -.02, 0, 0, 0, 3))
    T.unir('cama_203')
    sombra(mallas(), .16, .3, planos=PISO)
    exportar(SALIDA, VISTA, (-1.5, -2.2, 1.6), (0, 0, .4), 40)


# --- La nevera: 0,7 x 1,7 x 0,68 m -------------------------------------------------------------------------------------------------
def nevera():
    A = Atlas('nevera_vieja', 1024)

    def esmalte(color, semilla, puerta=False):
        def f(u, v):
            c = np.ones(u.shape + (3,)) * np.array(color) * (.88 + .16 * nubes(u, v, semilla, 2))[..., None]
            c = mezcla(c, (.33, .27, .16), escalon(.5, .8, nubes(u, v, semilla + 3, 3, 4) + .25 * (1 - v)) * .5)
            orilla = np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v))
            t = escalon(.66, .78, nubes(u, v, semilla + 7, 8, 5) + .22 * (1 - escalon(0, .06, orilla)) + .12 * (1 - escalon(0, .25, v)))
            c = mezcla(c, np.array((.2, .085, .035)) * (.6 + .8 * nubes(u, v, semilla + 9, 14, 3))[..., None], t * .92)
            if puerta:
                # Lo que estuvo pegado con imanes: cuatro rectangulos mas claros. Uno quedo.
                for x, y, w, h in ((.3, .74, .08, .05), (.55, .7, .07, .07), (.4, .58, .1, .05), (.66, .82, .05, .035)):
                    c = mezcla(c, np.array(color) * 1.18, ((np.abs(u - x) < w) & (np.abs(v - y) < h)) * .55)
            return c
        return f
    A.muestra('costado', 0, 0, .5, .5, esmalte((.7, .67, .56), 261), .42)
    A.muestra('puerta', .5, 0, .5, .75, esmalte((.74, .71, .59), 267, True), .34)
    A.muestra('cromo', 0, .5, .25, .25, liso((.45, .45, .43), 271, .5, (.2, .1, .05), .6), .3, .9)
    A.muestra('caucho', .25, .5, .25, .25, liso((.05, .048, .042), 273, .5), .95)
    A.muestra('papel', 0, .75, .25, .25, papel(277, 7), .96)
    A.muestra('rejilla', .25, .75, .25, .25, lambda u, v: np.ones(u.shape + (3,)) * np.array((.1, .1, .09)) * (.3 + .9 * ((v * 9) % 1 > .45))[..., None], .7, .3)
    T = Taller(A)

    def redonda(w, h, r_, d, y, M, quien, n=6):
        """Una lamina con las esquinas de arriba redondas, y la cara algo abombada."""
        s = []
        borde = [(-w / 2, 0), (w / 2, 0)] + [(w / 2 - r_ + r_ * math.cos(a), h - r_ + r_ * math.sin(a)) for a in np.linspace(0, math.pi / 2, n)] + [(-w / 2 + r_ - r_ * math.sin(a), h - r_ + r_ * math.cos(a)) for a in np.linspace(0, math.pi / 2, n)]
        for prof, k in ((y, 1), (y - d + .012, 1), (y - d + .003, .985), (y - d - .004, .93), (y - d - .012, .6), (y - d - .014, .02)):
            s.append([(x * k, prof, h / 2 + (z - h / 2) * (k if k > .5 else k)) for x, z in borde])
        bm = anillos(s)
        bm.normal_update()
        capa = bm.loops.layers.uv.active
        for c in bm.faces:
            for l in c.loops:
                p = l.vert.co
                l[capa].uv = (p.x / w + .5, p.z / h) if abs(c.normal.y) > .3 or len(c.verts) > 4 else ((p.y - y) / d % 1, p.z / h)
        T.pieza(bm, quien, M)
    redonda(.7, 1.62, .07, .5, .3, poner(0, 0, .08), 'costado')
    T.pieza(caja(.64, .5, .08), 'caucho', poner(0, .02, .04), suave=False)
    T.pieza(caja(.6, .012, .06), 'rejilla', poner(0, -.236, .045), suave=False)
    T.pieza(caja(.67, .016, 1.5), 'caucho', poner(0, -.21, .9), suave=False)
    redonda(.69, 1.18, .02, .085, -.215, poner(0, 0, .11), 'puerta')
    redonda(.69, .38, .07, .085, -.215, poner(0, 0, 1.305), 'costado')
    for z, h in ((1.02, .24), (1.4, .16)):
        T.pieza(tubo([(-.27, -.3, z - h / 2), (-.27, -.345, z - h / 2 + .02), (-.27, -.35, z), (-.27, -.345, z + h / 2 - .02), (-.27, -.3, z + h / 2)], [.012, .011, .01, .011, .012], 8), 'cromo')
    T.pieza(caja(.16, .004, .022), 'cromo', poner(.16, -.316, 1.6), suave=False)
    bm = bmesh.new()
    capa = bm.loops.layers.uv.new('UVMap')
    q = [bm.verts.new(p) for p in ((-.12, -.3165, .92), (-.02, -.3165, .925), (-.022, -.3175, 1.06), (-.118, -.3165, 1.055))]
    cara = bm.faces.new(q)
    for l, uv in zip(cara.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
        l[capa].uv = uv
    T.pieza(bm, 'papel', suave=False)
    T.pieza(torno([(.012, 0), (.012, .004), (.001, .006)], 12), 'cromo', poner(-.07, -.317, 1.05, 90))
    T.unir('nevera')
    sombra(mallas(), .12, .35, planos=PISO)
    exportar(SALIDA, VISTA, (-1.3, -2.1, 1.5), (0, 0, .85), 40)


# --- Una caja de trasteo: 0,55 x 0,52 x 0,45 m, cerrada a medias -----------------------------------------------------------------------
def carton():
    A = Atlas('caja_carton', 512)

    def carton_(semilla, letrero=None):
        def f(u, v):
            onda = .94 + .06 * np.sin(u * TAU * 60)
            c = np.ones(u.shape + (3,)) * np.array((.33, .235, .13)) * (onda * (.8 + .3 * nubes(u, v, semilla, 3)))[..., None]
            c = mezcla(c, (.17, .11, .06), escalon(.55, .75, nubes(u, v, semilla + 3, 3, 5) + .3 * (1 - escalon(0, .3, v))) * .75)
            orilla = np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v))
            c = mezcla(c, (.45, .34, .2), (1 - escalon(0, .02, orilla)) * .6)
            if letrero:
                c = mezcla(c, (.05, .045, .05), texto(u, v, letrero, .5 - ancho_de(letrero, .2, 1.06) / 2, .42, .2, .16, 1.06, ladeo=.05) * .85)
            return c
        return f
    A.muestra('frente', 0, 0, .5, .5, carton_(281, 'P. 3'), .95)
    A.muestra('lado', .5, 0, .5, .5, carton_(287), .95)
    A.muestra('tapa', 0, .5, .5, .5, carton_(291), .95)
    A.muestra('cinta', .5, .5, .25, .25, lambda u, v: np.ones(u.shape + (3,)) * np.array((.36, .27, .12)) * (.8 + .5 * nubes(u, v, 293, 6))[..., None], .4)
    A.muestra('dentro', .75, .5, .25, .25, liso((.05, .035, .02), 297, .4), .98)
    T = Taller(A)
    W, D, H = .55, .45, .506
    s = []
    for z in np.linspace(0, H, 6):
        ab = .006 * math.sin(z / H * math.pi)
        fila = []
        for x, y in ((-1, -1), (-.33, -1), (.33, -1), (1, -1), (1, 0), (1, 1), (.33, 1), (-.33, 1), (-1, 1), (-1, 0)):
            q = (abs(x) < .9) + (abs(y) < .9)
            fila.append((x * (W / 2 - .006) + (math.copysign(ab, x) if abs(y) < .5 else 0), y * (D / 2 - .006) - (ab if y < 0 and q else 0), z))
        s.append(fila)
    bm = anillos(s)
    bm.normal_update()
    capa = bm.loops.layers.uv.active
    for c in bm.faces:
        for l in c.loops:
            p = l.vert.co
            l[capa].uv = (p.x / W + .5, p.z / H) if abs(c.normal.y) > .5 else (p.y / D + .5, p.z / H) if abs(c.normal.x) > .5 else (.5, .5)
    frente = bm.copy()
    bmesh.ops.delete(frente, geom=[f for f in frente.faces if f.normal.y > -.5], context='FACES')
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.y < -.5 or f.normal.z > .5], context='FACES')
    T.pieza(frente, 'frente', suave=False)
    T.pieza(bm, 'lado', suave=False)
    T.pieza(caja(W - .02, D - .02, .002), 'dentro', poner(0, 0, H - .03), suave=False)
    # Las cuatro solapas: una no cerro.
    for y, w, a in ((-D / 4, D / 2 - .004, 0), (D / 4, D / 2 - .004, 1.6)):
        T.pieza(caja(W - .012, w, .0035), 'tapa', poner(0, y, H + (.003 if a == 0 else .0045), 0, 0, 0) @ Matrix.Translation((0, w / 2 * (1 if y > 0 else -1), 0)) @ Matrix.Rotation(math.radians(-a if y > 0 else a), 4, 'X') @ Matrix.Translation((0, -w / 2 * (1 if y > 0 else -1), 0)), suave=False)
    T.pieza(caja(.055, D * .42, .0008), 'cinta', poner(.02, -D / 4 - .01, H + .0052, 0, 0, 2), suave=False)
    T.pieza(caja(.055, .0008, .11), 'cinta', poner(.022, -D / 2 + .0045, H - .055, 0, 2), suave=False)
    T.unir('caja_carton')
    sombra(mallas(), .12, .45, planos=PISO)
    exportar(SALIDA, VISTA, (-.8, -1.2, .95), (0, 0, .25), 42)


# --- Los legajos: llenan un estante de 0,9 x 1,8 x 0,3 m (entrepanos a 0,5, 0,95 y 1,4 m) -------------------------------------------------
def legajos():
    A = Atlas('legajos', 1024)
    COL = ((.05, .055, .07), (.2, .05, .045), (.06, .1, .075), (.32, .23, .12))

    def lomo(color, semilla, q):
        def f(u, v):
            c = np.ones(u.shape + (3,)) * np.array(color) * (.7 + .6 * nubes(u, v, semilla, 5))[..., None]
            c = mezcla(c, np.array(color) * 2.6 + .03, escalon(.6, .8, nubes(u, v, semilla + 3, 7, 4) + .25 * (1 - escalon(0, .1, np.minimum(u, 1 - u)))) * .5)
            et = (np.abs(u - .5) < .34) & (np.abs(v - .68) < .16)
            c = mezcla(c, np.array((.5, .45, .33)) * 1., et * (.75 + .25 * nubes(u, v, semilla + 5, 4)))
            c = mezcla(c, (.06, .055, .07), texto(u, v, q, .5 - ancho_de(q, .07, .24) / 2, .655, .07, .2, .24) * .9)
            c = mezcla(c, (.4, .38, .33), (np.abs(np.hypot((u - .5) * .24, v - .22) - .03) < .008) * .9)
            return c
        return f
    for k in range(8):
        A.muestra(f'l{k}', .125 * k, 0, .125, .5, lomo(COL[k % 4], 301 + k * 5, '30' + str(k % 3 + 1) if k % 2 else '40' + str(k % 3 + 1)), .8)
    A.muestra('canto', 0, .5, .25, .25, lambda u, v: np.ones(u.shape + (3,)) * np.array((.46, .42, .33)) * (.5 + .55 * ruido(u, v, 60, 343, 4))[..., None], .97)
    A.muestra('carton', .25, .5, .25, .25, liso((.33, .24, .13), 347, .4, (.18, .12, .07), .7), .95)
    A.muestra('hoja', .5, .5, .25, .25, papel(351, 14, sello=True), .95)
    A.muestra('cabuya', .75, .5, .25, .25, liso((.42, .32, .17), 353, .7), .98)
    T = Taller(A)

    def folder(x, z, k, h, g, cae=0):
        M = poner(x, 0, z) @ Matrix.Rotation(math.radians(cae), 4, 'Y')
        fondo = .2 + .02 * math.sin(k * 3 + x * 9)
        c = caja(g, fondo, h)
        T.pieza(c, 'carton' if k % 4 == 3 else f'l{k}', M @ poner(0, .01, h / 2), suave=False)
        bm = bmesh.new()
        capa = bm.loops.layers.uv.new('UVMap')
        y = .01 - fondo / 2 - .0012
        q = [bm.verts.new(p) for p in ((-g / 2, y, 0), (g / 2, y, 0), (g / 2, y, h), (-g / 2, y, h))]
        cara = bm.faces.new(q)
        for l, uv in zip(cara.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
            l[capa].uv = uv
        T.pieza(bm, f'l{k}', M, suave=False)
    for z, xs, fin in ((.517, -.4, .16), (.967, -.4, .33), (1.417, -.24, .3)):
        x, k = xs, int(z * 10)
        while x < fin:
            g = .052 + .022 * abs(math.sin(k * 2.7))
            folder(x + g / 2, z, k % 8, .29 + .03 * math.sin(k * 1.9), g)
            x += g + .003
            k += 1
        folder(x + .055, z + .004, k % 8, .3, .055, -13 if fin < .3 else -4)
    # Los que ya no cupieron de pie: amarrados, uno encima del otro.
    for z, x, n in ((.517, .335, 3), (1.417, -.345, 4), (.067, -.2, 5), (.067, .22, 3)):
        for i in range(n):
            M = poner(x + .008 * math.sin(i * 4), .0, z + .024 + i * .05, 0, 0, 90 + 5 * math.sin(i * 3 + x))
            T.pieza(caja(.2, .165, .044), 'canto', M, suave=False)
            T.pieza(caja(.205, .17, .003), 'carton', M @ poner(0, 0, .0235), suave=False)
            T.pieza(caja(.205, .17, .003), 'carton', M @ poner(0, 0, -.0235), suave=False)
            T.pieza(caja(.004, .1725, .0515), 'cabuya', M, suave=False)
    T.pieza(caja(.15, .2, .001), 'hoja', poner(.22, -.03, .2235, 0, 0, 12), suave=False)
    T.unir('legajos')
    sombra(mallas(), .1, .3)
    exportar(SALIDA, VISTA, (-.7, -2.1, 1.5), (0, 0, .9), 45)


if __name__ == '__main__':
    globals()[CUAL]()
