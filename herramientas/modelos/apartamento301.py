# Modelos originales del 301, la casa de una modista (dona Ines), hechos por codigo. Uno por ejecucion:
#   blender --background --factory-startup --python herramientas/modelos/apartamento301.py -- <cual> <salida.glb> [<vista.png>]
# <cual>: maquina (la de coser, de pedal), maniqui (con la camisa de colegio que no terminaba de alcanzar), reloj (de pared, con
# cuerda; cuatro nodos con nombre porque el juego los mueve), vitrina (los platos), puestos (la mesa servida para dos),
# altar (dos fotos, la veladora y la camandula), vestido (el que se probaba la mama, en su gancho) o maleta (hecha, sin
# estrenar el viaje). El frente mira a -y (en el juego, +z).
import os, random, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from piezas import *

argv = empezar()
CUAL, SALIDA, VISTA = argv[0], argv[1], argv[2] if len(argv) > 2 else None
random.seed(301)
R = random.Random(301)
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


def esmalte(u, v):
    """El negro de la maquina, con el dorado gastado donde pasaban las manos."""
    c = np.ones(u.shape + (3,)) * np.array((.014, .014, .017)) * (.8 + .6 * nubes(u, v, 71, 4))[..., None]
    oro = np.zeros_like(u)
    for y in (.12, .2, .8, .88):
        oro = np.maximum(oro, (np.abs(v - y) < .008) * 1.)
    onda = .5 + .085 * np.sin(u * TAU * 4)
    oro = np.maximum(oro, (np.abs(v - onda) < .02) * 1.)
    for k in range(8):
        x = (k + .5) / 8
        oro = np.maximum(oro, (np.abs(np.hypot((u - x) * 1.6, v - .5 - .1 * (-1) ** k) - .035) < .01) * 1.)
    gasto = escalon(.4, .62, nubes(u, v, 73, 5, 5))
    c = mezcla(c, (.4, .27, .08), oro * gasto * .9)
    return mezcla(c, (.09, .05, .03), escalon(.66, .8, nubes(u, v, 77, 7, 5)) * .7)


def metro(u, v):
    """La cinta metrica: amarilla, con sus rayitas."""
    c = np.ones(u.shape + (3,)) * np.array((.55, .4, .1)) * (.75 + .4 * nubes(u, v, 81, 5))[..., None]
    paso = (v * 40) % 1
    raya = (paso < .22) & (u < np.where((v * 40).astype(int) % 5 == 0, .75, .4))
    return mezcla(c, (.04, .03, .03), raya * .9)


def loza(borde, semilla, flor=None):
    """Un plato por su perfil: u da la vuelta; v va del centro al borde (la mitad) y vuelve por debajo."""
    def f(u, v):
        v = np.where(v < .5, v * 2, 0)
        c = np.ones(u.shape + (3,)) * np.array((.6, .57, .5)) * (.85 + .2 * nubes(u, v, semilla, 4))[..., None]
        for y, g in ((.97, .04), (.7, .014)):
            c = mezcla(c, borde, (np.abs(v - y) < g) * .9)
        if flor is not None:
            for k in range(9):
                for dx, dy, q in ((0, 0, .05), (.021, .05, .034), (-.021, .05, .034), (.018, -.05, .034), (-.018, -.05, .034)):
                    c = mezcla(c, flor, (np.hypot((u - (k + .5) / 9 - dx) * 2.4, v - .84 - dy) < q) * .85)
        return mezcla(c, (.32, .25, .16), escalon(.6, .85, nubes(u, v, semilla + 9, 4)) * .4)
    return f


def persona(c, u, v, x, pie, alto, ropa, piel=(.5, .4, .29), falda=False, pelo=(.09, .065, .05)):
    """Alguien en una foto vieja: ropa, cuello, cara sin rasgos (se movio, o la luz no alcanzo)."""
    a = .74
    cab = pie + alto * .885
    r = alto * .085
    dentro = lambda cx, cy, rx, ry, p=2: np.clip(1.6 - (np.abs((u - cx) / (rx * a)) ** p + np.abs((v - cy) / ry) ** p) * 1.5, 0, 1)
    c = mezcla(c, ropa, dentro(x, pie + alto * .56, alto * .17, alto * .25, 4))
    c = mezcla(c, ropa, dentro(x, pie + alto * .2, alto * (.19 if falda else .13), alto * .24, 5))
    c = mezcla(c, piel, dentro(x, pie + alto * .8, r * .5, r * .9))
    c = mezcla(c, pelo, dentro(x, cab + r * .25, r * 1.12, r * 1.25))
    c = mezcla(c, piel, dentro(x, cab - r * .12, r * .82, r * 1.05))
    c = mezcla(c, tuple(p * .55 for p in piel), dentro(x, cab, r * .62, r * .2) * .7)
    return mezcla(c, tuple(p * .6 for p in piel), dentro(x, cab - r * .55, r * .3, r * .12) * .5)


def sepia(c, u, v, semilla):
    gris = c @ np.array((.35, .5, .15))
    vin = 1 - .75 * escalon(.35, .72, np.hypot(u - .5, v - .5))
    g = gris * vin * (.85 + .3 * nubes(u, v, semilla, 5))
    c = np.stack([g * 1.12 + .035, g * .9 + .025, g * .62 + .012], -1)
    c = mezcla(c, (.42, .34, .21), escalon(.62, .72, nubes(u, v, semilla + 5, 3, 5)) * .6)
    borde = np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v))
    return mezcla(c, (.46, .39, .27), (borde < .035) * 1.)


def foto_diciembre(u, v):
    """El ultimo diciembre del edificio, en el pasillo. El nino esta en la orilla. La mano que tiene en el hombro no es de nadie."""
    c = np.ones(u.shape + (3,)) * np.array((.24, .22, .18)) * (.7 + .4 * nubes(u, v, 91, 3))[..., None]
    c = mezcla(c, (.13, .12, .1), (v < .2) * 1.)
    c = mezcla(c, (.09, .08, .07), ((u > .83) & (v > .16)) * 1.)  # la puerta del fondo, abierta
    for k in range(9):  # los bombillitos
        c = mezcla(c, (.85, .75, .5), (np.hypot((u - .05 - k * .1) * 1.35, v - .93 + .035 * math.sin(k * 1.7)) < .012) * 1.)
    gris = lambda g: (g, g * .95, g * .88)
    for x, p, a, r, f in ((.13, .13, .72, .3, False), (.285, .13, .66, .17, True), (.43, .13, .74, .1, False), (.575, .13, .64, .36, True)):
        c = persona(c, u, v, x, p, a, gris(r), falda=f)
    for x, p, a, r, f in ((.21, .02, .56, .42, True), (.5, .02, .54, .24, True)):
        c = persona(c, u, v, x, p, a, gris(r), falda=f, pelo=(.35, .33, .3))
    # El nino, solo, y el brazo: sale de la puerta oscura y no hay cuerpo que lo traiga.
    c = persona(c, u, v, .74, .04, .46, gris(.5))
    for t in np.linspace(0, 1, 46):
        x, y = .985 - .215 * t, .55 - .205 * t + .05 * math.sin(t * 3)
        c = mezcla(c, (.3, .27, .22), (np.hypot((u - x) * 1.35, v - y) < .016 - .005 * t) * 1.)
    for k in range(4):
        for t in np.linspace(0, 1, 12):
            c = mezcla(c, (.4, .35, .28), (np.hypot((u - .772 + .018 * k + .008 * t) * 1.35, v - .352 + .06 * t) < .0055) * 1.)
    return sepia(c, u, v, 93)


def foto_ella(u, v):
    """Ella, joven, con su maquina recien comprada."""
    c = np.ones(u.shape + (3,)) * np.array((.33, .3, .25)) * (.75 + .4 * nubes(u, v, 95, 2))[..., None]
    c = mezcla(c, (.12, .11, .1), (v < .16) * 1.)
    c = persona(c, u, v, .42, -.05, 1., (.2, .19, .17), falda=True)
    c = mezcla(c, (.05, .05, .05), ((np.abs(u - .72) < .2) & (np.abs(v - .37) < .025)) * 1.)
    c = mezcla(c, (.05, .05, .05), ((np.abs(u - .74) < .13) & (np.abs(v - .52) < .035)) * 1.)
    c = mezcla(c, (.05, .05, .05), ((np.abs(u - .84) < .03) & (v > .37) & (v < .54)) * 1.)
    for x in (.57, .87):
        c = mezcla(c, (.05, .05, .05), ((np.abs(u - x) < .015) & (v < .37) & (v > .06)) * 1.)
    return sepia(c, u, v, 97)


def esfera(u, v):
    r = np.hypot(u - .5, v - .5) * 2
    c = np.ones(u.shape + (3,)) * np.array((.56, .5, .36)) * (.85 + .25 * nubes(u, v, 101, 4))[..., None]
    c = mezcla(c, (.3, .2, .1), escalon(.5, 1.1, r + .5 * nubes(u, v, 103, 4)) * .75)
    a = (np.degrees(np.arctan2(v - .5, u - .5)) % 360)
    seg = np.minimum(a % 6, 6 - a % 6) < .8
    hora = np.minimum(a % 30, 30 - a % 30) < 1.6
    c = mezcla(c, (.03, .025, .02), ((seg & (r > .88) & (r < .93)) | (hora & (r > .85) & (r < .94))) * 1.)
    return mezcla(c, (.03, .025, .02), (np.abs(r - .94) < .006) * 1.)


# --- Las piezas ------------------------------------------------------------------------------------------------------------
def cuadrado(ancho, alto, muestra, T, M, y=0):
    """Una lamina de frente (mira a -y) con su imagen entera."""
    bm = bmesh.new()
    capa = bm.loops.layers.uv.new('UVMap')
    f = bm.faces.new([bm.verts.new((x * ancho / 2, y, z * alto / 2)) for x, z in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
    for l, uv in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
        l[capa].uv = uv
    bm.transform(M)
    # recalc_face_normals no sabe hacia donde mira una cara suelta: le doy fondo.
    o = T.pieza(bm, muestra, suave=False)
    n = o.data.polygons[0].normal
    if (M.to_3x3() @ Vector((0, -1, 0))).dot(n) < 0:
        o.data.flip_normals()
    return o


def plato(T, muestra, M, r=.12, n=32):
    T.pieza(torno([(.001, .004), (r * .55, .0035), (r * .62, .006), (r * .97, .019), (r, .0205), (r * .985, .0175), (r * .6, .0015), (r * .5, 0), (.001, 0)], n), muestra, M)


def taza(T, muestra, M, r=.036, h=.062, asa=True):
    T.pieza(torno([(.001, .004), (r * .6, .004), (r * .93, h * .4), (r * .96, h), (r, h), (r * .98, h * .4), (r * .68, .001), (.001, 0)], 22), muestra, M)
    if asa:
        T.pieza(tubo([(r * .95, 0, h * .8), (r * 1.5, 0, h * .82), (r * 1.65, 0, h * .5), (r * 1.35, 0, h * .24), (r * .88, 0, h * .2)], .0038, 7), muestra, M)


def aro(radio, grueso, n=40, k=8):
    """Un aro en el plano yz."""
    return tubo([(0, radio * math.cos(TAU * i / n), radio * math.sin(TAU * i / n)) for i in range(n + 1)], grueso, k)


def elipse(cx, cy, z, rx, ry, n, arruga=0, fase=0):
    s = []
    for i in range(n):
        a = TAU * i / n
        q = 1 + arruga * (math.sin(a * 5 + fase) + .6 * math.sin(a * 9 + fase * 2.3))
        s.append((cx + rx * q * math.cos(a), cy + ry * q * math.sin(a), z))
    return s


def manga(puntos, rx, ry, n=14, semilla=1, onda=.16):
    """Una manga vacia: un tubo aplastado y arrugado que sigue una lista de puntos."""
    r = random.Random(semilla)
    P = [Vector(p) for p in puntos]
    # La afino: entre punto y punto, tres mas, con una curva suave.
    Q = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
        for t in (0, .25, .5, .75):
            Q.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    Q.append(P[-1])
    s = []
    for i, p in enumerate(Q):
        d = (Q[min(i + 1, len(Q) - 1)] - Q[max(i - 1, 0)]).normalized()
        arriba = Vector((0, 0, 1)) if abs(d.z) < .75 else Vector((0, -1, 0))
        lado = d.cross(arriba).normalized()
        otro = lado.cross(d).normalized()
        g = 1 + onda * math.sin(i * 1.9 + semilla) + r.uniform(-.44, .44) * onda
        fase = r.uniform(0, 6)
        s.append([p + lado * (rx * g * (1 + .07 * math.sin(4 * a + fase))) * math.cos(a) + otro * (ry * (2 - g) * (1 + .14 * math.sin(5 * a + fase))) * math.sin(a) for a in (TAU * k / n for k in range(n))])
    return anillos(s, vueltas=1), Q


# --- La maquina de coser ----------------------------------------------------------------------------------------------------
def maquina():
    A = Atlas('maquina_coser', 1024)
    A.muestra('madera', 0, 0, .5, .5, madera(), .55)
    A.muestra('esmalte', .5, 0, .5, .5, esmalte, .3, .15)
    A.muestra('hierro', 0, .5, .25, .25, liso((.035, .036, .035), 11, .6, (.16, .075, .035), .85), .62, .45)
    A.muestra('acero', .25, .5, .25, .25, liso((.42, .41, .39), 13, .4, (.2, .11, .06), .6), .34, .9)
    A.muestra('tela', .5, .5, .5, .5, tela((.62, .6, .54), 17), .95)
    A.muestra('cuero', 0, .75, .25, .25, liso((.11, .06, .035), 19, .5), .8)
    A.muestra('hilo', .25, .75, .25, .25, lambda u, v: np.array((.36, .05, .05)) * (.6 + .5 * (np.sin(v * 260) > 0))[..., None], .9)
    T = Taller(A)
    # La mesa: la tapa, sus cajones y el hueco de donde sale la maquina.
    T.pieza(caja(.92, .45, .026), 'madera', poner(0, 0, .747), bisel=.004, suave=False)
    for s in (-1, 1):
        T.pieza(caja(.17, .36, .115), 'madera', poner(s * .355, -.01, .676), bisel=.002, suave=False)
        T.pieza(caja(.145, .012, .085), 'madera', poner(s * .355, -.195, .676), bisel=.003, suave=False)
        T.pieza(torno([(.004, 0), (.0045, .008), (.012, .014), (.011, .021), (.001, .024)], 14), 'acero', poner(s * .355, -.2, .676, 90))
    # El hierro colado: dos costados calados, los travesanos, el pedal y la rueda.
    for s in (-1, 1):
        x = s * .335
        for t in (-1, 1):
            T.pieza(tubo([(x, t * .2, .015), (x, t * .185, .05), (x, t * .1, .17), (x, t * .055, .33), (x, t * .09, .5), (x, t * .165, .6), (x, t * .17, .72)], [.017, .014, .0125, .0125, .0125, .0125, .015], 8), 'hierro')
            T.pieza(torno([(.026, 0), (.026, .006), (.014, .016), (.001, .02)], 14), 'hierro', poner(x, t * .2, 0))
            T.pieza(tubo([(x, t * .17, .7), (x, t * .09, .655), (x, 0, .665)], .008, 7), 'hierro')
            T.pieza(tubo([(x, t * .1, .17), (x, t * .03, .12), (x, 0, .16)], .008, 7), 'hierro')
            bm = tubo([(x, t * (.03 + .028 * math.sin(a)), .43 + .055 * a / 3 * math.cos(a * 1.1)) for a in np.linspace(0, 5.2, 16)], .007, 7)
            T.pieza(bm, 'hierro')
        T.pieza(aro(.062, .009), 'hierro', poner(x, 0, .275))
        T.pieza(tubo([(x, 0, .335), (x, 0, .665)], .008, 7), 'hierro')
        T.pieza(tubo([(x, -.13, .135), (x, .13, .135)], .009, 7), 'hierro')
    for y, z in ((.115, .16), (.1, .53)):
        T.pieza(tubo([(-.335, y, z), (.335, y, z)], .0095, 8), 'hierro')
    PED = poner(-.02, -.02, .115, -9)
    for y in (-.115, .115):
        T.pieza(caja(.35, .016, .012), 'hierro', PED @ poner(0, y, 0), bisel=.003, suave=False)
    for x in (-.167, .167):
        T.pieza(caja(.016, .23, .012), 'hierro', PED @ poner(x, 0, 0), bisel=.003, suave=False)
    for k in range(-5, 6):
        T.pieza(caja(.007, .222, .008), 'hierro', PED @ poner(k * .028, 0, .001, 0, 0, 24), suave=False)
    T.pieza(tubo([(-.335, -.02, .112), (.335, -.02, .112)], .007, 7), 'hierro')
    RUE = poner(.235, .02, .345)
    T.pieza(aro(.155, .0115, 48), 'hierro', RUE)
    T.pieza(aro(.143, .006, 48, 6), 'hierro', RUE)
    for k in range(5):
        a = TAU * k / 5 + .4
        T.pieza(tubo([(0, .02 * math.cos(a), .02 * math.sin(a)), (0, .08 * math.cos(a + .16), .08 * math.sin(a + .16)), (0, .148 * math.cos(a), .148 * math.sin(a))], .0062, 7), 'hierro', RUE)
    T.pieza(torno([(.024, -.02), (.026, 0), (.024, .02)], 16), 'hierro', RUE @ poner(0, 0, 0, 0, 90))
    T.pieza(tubo([(.235, .02, .345), (.335, .02, .345)], .008, 8), 'hierro')
    T.pieza(tubo([(.215, -.09, .13), (.215, -.05, .24), (.215, .045, .37)], .006, 7), 'hierro')
    # La correa sube por la mesa hasta el volante de la cabeza.
    for y0, y1 in ((-.135, -.045), (.175, .068)):
        T.pieza(tubo([(.235, y0, .35), (.228, (y0 + y1) / 2, .6), (.222, y1, .885)], .0042, 6), 'cuero')
    # La cabeza: la base, la columna, el brazo que se adelgaza y la caja de la aguja.
    T.pieza(caja(.385, .175, .017), 'esmalte', poner(0, .01, .7685), bisel=.004, suave=False)
    CX, Y = .125, .012
    def seccion(x, z, ry, rz, n=16, p=3.2):
        s = []
        for i in range(n):
            a = TAU * i / n
            c, d = math.cos(a), math.sin(a)
            q = (abs(c) ** p + abs(d) ** p) ** (-1 / p)
            s.append((x, Y + ry * q * c, z + rz * q * d))
        return s
    col = []
    for z, rx, ry in ((.774, .062, .052), (.8, .05, .044), (.86, .042, .038), (.92, .044, .037), (.965, .05, .036), (.99, .05, .034)):
        col.append([(CX + rx * math.copysign(abs(math.cos(a)) ** .6, math.cos(a)), Y + ry * math.copysign(abs(math.sin(a)) ** .6, math.sin(a)), z) for a in (TAU * i / 16 for i in range(16))])
    T.pieza(anillos(col), 'esmalte')
    T.pieza(anillos([seccion(x, z, ry, rz) for x, z, ry, rz in ((.182, .96, .024, .026), (.176, .96, .034, .037), (.12, .962, .036, .04), (.04, .972, .029, .029), (-.05, .975, .026, .025), (-.115, .97, .027, .03), (-.15, .962, .029, .043), (-.176, .957, .026, .04), (-.181, .957, .018, .03))]), 'esmalte')
    T.pieza(caja(.05, .052, .105), 'esmalte', poner(-.152, Y, .91), bisel=.008)
    T.pieza(caja(.0025, .046, .1), 'acero', poner(-.1785, Y, .915), bisel=.004, suave=False)
    T.pieza(tubo([(-.152, Y, .87), (-.152, Y, .828)], .0048, 8), 'acero')
    T.pieza(tubo([(-.152, Y, .83), (-.152, Y, .784)], .0014, 6), 'acero')
    T.pieza(tubo([(-.136, Y, .872), (-.136, Y, .806)], .0036, 8), 'acero')
    T.pieza(caja(.016, .034, .003), 'acero', poner(-.146, Y - .004, .7865), bisel=.001, suave=False)
    T.pieza(caja(.07, .09, .0025), 'acero', poner(-.148, Y, .7785), bisel=.001, suave=False)
    # El volante, el carrete y el hilo que todavia va hasta la aguja.
    T.pieza(torno([(.02, -.012), (.05, -.012), (.0585, -.008), (.0585, .006), (.05, .01), (.03, .006), (.014, .012), (.001, .013)], 30), 'esmalte', poner(.208, Y, .96, 0, 90))
    T.pieza(torno([(.014, 0), (.014, .003), (.0075, .005), (.0075, .034), (.014, .036), (.014, .039), (.001, .0392)], 16), 'madera', poner(.06, Y, 1.004))
    T.pieza(torno([(.0076, 0), (.0122, .002), (.0122, .027), (.0076, .029)], 16, 1), 'hilo', poner(.06, Y, 1.0095))
    T.pieza(tubo([(.05, Y - .009, 1.024), (-.06, Y - .012, 1.008), (-.13, Y - .02, 1.004), (-.15, Y - .036, .96), (-.151, Y - .034, .9), (-.152, Y - .006, .83)], .0007, 4), 'hilo')
    # La otra manga, a medio coser: pasa bajo la aguja, cae por el frente y sigue por el piso.
    bm, Q = manga([(-.2, .16, .79), (-.165, .07, .784), (-.15, -.02, .784), (-.15, -.12, .782), (-.15, -.2, .778), (-.152, -.243, .745), (-.15, -.252, .6), (-.156, -.25, .4), (-.15, -.256, .2), (-.155, -.27, .06), (-.14, -.33, .017), (-.08, -.42, .014), (.03, -.45, .015), (.12, -.41, .014)], .05, .0075, 12, 5, .07)
    T.pieza(bm, 'tela')
    p = Q[-1]
    T.pieza(manga([p, p + Vector((.03, .02, .002)), p + Vector((.06, .035, 0))], .056, .012, 12, 9, .04)[0], 'tela')
    T.unir('maquina_coser')
    sombra([o for o in bpy.context.scene.objects if o.type == 'MESH'], .18, .3, planos=((Vector((0, 0, 0)), Vector((0, 0, 1))),))
    exportar(SALIDA, VISTA, (-1.1, -1.75, 1.35), (0, -.05, .5), 45)


# --- El maniqui -------------------------------------------------------------------------------------------------------------
def maniqui():
    A = Atlas('maniqui', 1024)
    A.muestra('camisa', 0, 0, .5, .5, tela((.64, .62, .56), 21, (.44, .35, .2), .6), .95)
    A.muestra('lino', .5, 0, .25, .25, tela((.33, .27, .19), 25, (.16, .11, .07), .7), .97)
    A.muestra('madera', .5, .25, .25, .25, madera(semilla=27), .55)
    A.muestra('metro', .75, 0, .1, .5, metro, .8)
    A.muestra('boton', .85, 0, .15, .15, liso((.55, .52, .45), 29), .4)
    A.muestra('alfiler', .85, .15, .15, .15, liso((.5, .03, .03), 31, .1), .3)
    A.muestra('hilo', .85, .3, .15, .2, liso((.3, .04, .04), 33, .2), .9)
    T = Taller(A)
    # El pie: tres patas y el palo.
    for k in range(3):
        a = TAU * k / 3 + math.pi / 2
        c, s = math.cos(a), math.sin(a)
        T.pieza(tubo([(.012 * c, .012 * s, .2), (.06 * c, .06 * s, .165), (.13 * c, .13 * s, .075), (.185 * c, .185 * s, .018), (.205 * c, .205 * s, .012)], [.014, .0135, .012, .011, .013], 9), 'madera')
    T.pieza(torno([(.001, .14), (.016, .145), (.024, .165), (.022, .2), (.015, .225), (.0135, .3), (.0135, .62), (.001, .621)], 16), 'madera')
    # El torso, de la talla de un nino.
    talle = ((.6, .1, .075), (.62, .124, .09), (.68, .131, .096), (.76, .119, .088), (.86, .127, .092), (.93, .135, .088), (.975, .122, .074), (1.0, .078, .06), (1.018, .044, .046), (1.06, .04, .042), (1.068, .036, .038))
    T.pieza(anillos([elipse(0, 0, z, rx, ry, 28) for z, rx, ry in talle]), 'lino')
    T.pieza(torno([(.041, 1.066), (.043, 1.074), (.034, 1.084), (.012, 1.09), (.008, 1.1), (.013, 1.112), (.001, 1.12)], 20), 'madera')
    # La camisa del colegio, abotonada hasta arriba. Le quedo ancha.
    s = []
    for j, (z, rx, ry) in enumerate(((.515, .168, .128), (.56, .163, .124), (.62, .156, .118), (.7, .148, .112), (.78, .141, .106), (.86, .146, .108), (.92, .153, .104), (.96, .15, .094), (.985, .124, .08), (1.004, .082, .066), (1.02, .053, .055))):
        s.append(elipse(0, 0, z, rx, ry, 40, .034 * max(0, (.98 - z) / .46) + .006, j * .5))
    T.pieza(anillos(s, cerrar=False), 'camisa', repite=(2, 1))
    T.pieza(anillos([elipse(0, 0, 1.012, .054, .057, 30), elipse(0, -.004, 1.04, .05, .053, 30), elipse(0, -.004, 1.046, .054, .058, 30), elipse(0, -.004, 1.02, .068, .074, 30), elipse(0, -.004, 1.006, .073, .081, 30), elipse(0, -.004, 1.005, .069, .077, 30)], cerrar=False), 'camisa')
    frente = lambda z: -np.interp(z, (.515, .62, .7, .78, .86, .92, .96, .985, 1.004), (.13, .122, .115, .109, .111, .107, .098, .085, .072))
    zs = np.linspace(.515, 1.0, 14)
    T.pieza(cinta([(0, frente(z) - .003, z) for z in zs], [(0, -1, .12)] * 14, .03, .002), 'camisa')
    for z in np.linspace(.57, .985, 6):
        T.pieza(torno([(.0062, 0), (.0062, .0014), (.004, .0022), (.001, .0016)], 12), 'boton', poner(0, frente(z) - .0065, z, 90))
    T.pieza(caja(.062, .002, .066), 'camisa', poner(.066, -.0995, .885, 5, 0, 24), suave=False)
    # Las mangas. Las hizo a la medida que le dieron.
    izq, QI = manga([(.128, 0, .955), (.165, -.004, .925), (.188, -.01, .84), (.193, -.014, .66), (.19, -.018, .46), (.194, -.026, .27), (.2, -.045, .1), (.206, -.095, .03), (.205, -.19, .018), (.165, -.29, .016), (.09, -.345, .017), (.015, -.345, .016)], .047, .021, 14, 3)
    der, QD = manga([(-.128, 0, .955), (-.165, -.004, .925), (-.188, -.01, .84), (-.195, -.012, .66), (-.194, -.02, .46), (-.19, -.03, .27), (-.196, -.05, .1), (-.21, -.1, .03), (-.232, -.19, .017), (-.235, -.28, .016), (-.2, -.36, .017)], .047, .021, 14, 7)
    T.pieza(izq, 'camisa', repite=(1, 2))
    T.pieza(der, 'camisa', repite=(1, 2))
    for Q in (QI, QD):
        d = (Q[-1] - Q[-3]).normalized()
        T.pieza(manga([Q[-1] - d * .004, Q[-1] + d * .024, Q[-1] + d * .05], .05, .016, 14, 11)[0], 'camisa')
        T.pieza(torno([(.0062, 0), (.0062, .0014), (.004, .0022), (.001, .0016)], 12), 'boton', poner(*(Q[-1] + d * .03 + Vector((0, 0, .017)))))
    # Donde alargo la manga: una costura roja cada tanto, con sus alfileres.
    for Q in (QI, QD):
        for i in (11, 17, 23, 29):
            p, d = Q[i], (Q[i + 1] - Q[i - 1]).normalized()
            arriba = Vector((0, 0, 1)) if abs(d.z) < .75 else Vector((0, -1, 0))
            l = d.cross(arriba).normalized()
            o = l.cross(d).normalized()
            T.pieza(tubo([p + l * .0505 * math.cos(a) + o * .0245 * math.sin(a) for a in np.linspace(0, TAU, 19)], .0011, 4), 'hilo')
            for a in (4.1, 5.2):
                q = p + l * .05 * math.cos(a) - o * .024 * math.sin(a) * (1 if d.z > -.7 else -1)
                T.pieza(bola(.0032, 1), 'alfiler', poner(*q))
    # La cinta metrica, al cuello.
    for x, z1 in ((-1, .6), (1, .7)):
        P = [(x * .02, .07, 1.02), (x * .052, .03, 1.034), (x * .064, -.03, 1.022), (x * .062, -.078, .99), (x * .064, -.112, .93), (x * .066, -.122, .84), (x * .064, -.119, .75), (x * .067, -.126, z1)]
        T.pieza(cinta(P, [(0, 1, .5), (x, 0, .6), (x * .4, -.7, .7), (0, -1, .5), (0, -1, .15), (0, -1, 0), (0, -1, 0), (0, -1, 0)], .015, .0008), 'metro')
    T.unir('maniqui')
    sombra([o for o in bpy.context.scene.objects if o.type == 'MESH'], .16, .3, planos=((Vector((0, 0, 0)), Vector((0, 0, 1))),))
    exportar(SALIDA, VISTA, (-1.0, -1.9, 1.2), (0, -.05, .56), 42)


# --- El reloj de pared ------------------------------------------------------------------------------------------------------
def reloj():
    A = Atlas('reloj_pared', 512)
    A.muestra('madera', 0, 0, .5, .5, madera((.2, .1, .055), semilla=37, cuanto=.5), .5)
    A.muestra('esfera', .5, 0, .5, .5, esfera, .75)
    A.muestra('laton', 0, .5, .25, .25, liso((.5, .37, .16), 41, .4, (.13, .13, .08), .6), .36, .85)
    A.muestra('negro', .25, .5, .25, .25, liso((.018, .016, .014), 43, .3), .7)
    A.muestra('fondo', .5, .5, .5, .5, lambda u, v: madera((.09, .05, .03), semilla=47, cuanto=.2)(u, v) * .7, .8)
    T = Taller(A)
    # La caja: 0,32 m de ancho, 0,7 de alto y 0,13 de fondo; el centro de la esfera queda en (0, z=.47).
    F = -.13
    T.pieza(caja(.29, .012, .66), 'fondo', poner(0, -.006, .35), suave=False)
    for s in (-1, 1):
        T.pieza(caja(.022, .115, .62), 'madera', poner(s * .134, -.0575, .36), bisel=.003, suave=False)
        T.pieza(caja(.034, .016, .62), 'madera', poner(s * .131, F + .012, .36), bisel=.004, suave=False)
    for z, h in ((.045, .03), (.29, .022), (.68, .03)):
        T.pieza(caja(.3, .115 if z != .29 else .02, h), 'madera', poner(0, -.0575 if z != .29 else F + .014, z), bisel=.004, suave=False)
    # La corona y la peana, torneadas.
    for k, (w, z) in enumerate(((.32, .7), (.25, .718), (.15, .738))):
        T.pieza(caja(w, .13 - k * .012, .02), 'madera', poner(0, -.065, z), bisel=.007, suave=False)
    T.pieza(torno([(.001, .745), (.017, .748), (.012, .758), (.019, .772), (.012, .786), (.001, .794)], 16), 'madera', poner(0, -.065, 0))
    for k, (w, z) in enumerate(((.32, .028), (.24, .012))):
        T.pieza(caja(w, .13 - k * .02, .018), 'madera', poner(0, -.062, z + .009), bisel=.006, suave=False)
    # La esfera, con su aro, y los numeros romanos hechos de palitos.
    E = poner(0, F + .012, .47)
    n = 40
    bm = bmesh.new()
    capa = bm.loops.layers.uv.new('UVMap')
    f = bm.faces.new([bm.verts.new((.104 * math.cos(TAU * i / n), 0, .104 * math.sin(TAU * i / n))) for i in range(n)])
    for i, l in enumerate(f.loops):
        l[capa].uv = (.5 + .5 * math.cos(TAU * i / n), .5 + .5 * math.sin(TAU * i / n))
    bm.transform(E)
    o = T.pieza(bm, 'esfera', suave=False)
    if o.data.polygons[0].normal.y > 0:
        o.data.flip_normals()
    T.pieza(tubo([(.106 * math.cos(TAU * i / 48), 0, .106 * math.sin(TAU * i / 48)) for i in range(49)], .0062, 8), 'laton', E)
    trazo = {'I': (((0, -1), (0, 1)),), 'V': (((-.55, 1), (0, -1)), ((.55, 1), (0, -1))), 'X': (((-.6, 1), (.6, -1)), ((.6, 1), (-.6, -1)))}
    ancho = {'I': .9, 'V': 1.5, 'X': 1.6}
    for h, texto in enumerate(('XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI')):
        a = -TAU * h / 12
        M = E @ Matrix.Rotation(-a, 4, 'Y') @ Matrix.Translation((0, -.0012, .074))
        total = sum(ancho[q] for q in texto)
        x = -total / 2
        for q in texto:
            x += ancho[q] / 2
            for (x0, z0), (x1, z1) in trazo[q]:
                p0, p1 = Vector(((x + x0) * .0055, 0, z0 * .0085)), Vector(((x + x1) * .0055, 0, z1 * .0085))
                d = p1 - p0
                T.pieza(caja(.0024 if (q == 'I' or x0 < 0) else .0012, .0008, d.length), 'negro', M @ Matrix.Translation((p0 + p1) / 2) @ Matrix.Rotation(math.atan2(d.x, d.z), 4, 'Y'), suave=False)
            x += ancho[q] / 2
    # El ojo de la cuerda, con la llave puesta.
    T.pieza(torno([(.0062, 0), (.0062, .0025), (.0042, .003)], 14), 'laton', E @ poner(.032, -.001, -.03, 90))
    LL = E @ poner(.032, 0, -.03, 90)
    T.pieza(torno([(.003, 0), (.003, .017), (.0042, .018), (.0042, .022), (.001, .023)], 10), 'laton', LL)
    for s in (-1, 1):
        T.pieza(tubo([(s * .003, .0, .019), (s * .011, .006, .02), (s * .017, 0, .02), (s * .011, -.006, .02), (s * .003, 0, .019)], .0014, 6), 'laton', LL)
    T.unir('reloj_caja')

    def aguja(nombre, largo, ancho_, y):
        EJE = E @ Matrix.Translation((0, y, 0))
        bm = bmesh.new()
        capa = bm.loops.layers.uv.new('UVMap')
        P = ((-.0022, -.016), (.0022, -.016), (.0016, largo * .55), (ancho_, largo * .72), (.0006, largo), (-.0006, largo), (-ancho_, largo * .72), (-.0016, largo * .55))
        a = [bm.verts.new((x, -.0007, z)) for x, z in P]
        b = [bm.verts.new((x, .0007, z)) for x, z in P]
        bm.faces.new(a)
        bm.faces.new(list(reversed(b)))
        for i in range(len(P)):
            k = (i + 1) % len(P)
            bm.faces.new((a[k], a[i], b[i], b[k]))
        for c in bm.faces:
            for l in c.loops:
                l[capa].uv = (.5, .5)
        T.pieza(bm, 'negro', EJE, suave=False)
        T.pieza(torno([(.0055, 0), (.0045, .002), (.001, .0024)], 12), 'laton', EJE @ poner(0, 0, 0, 90))
        T.unir(nombre, EJE)
    aguja('reloj_horario', .056, .0052, -.004)
    aguja('reloj_minutero', .086, .0036, -.0065)
    # El pendulo cuelga detras de la esfera.
    PE = Matrix.Translation((0, -.055, .36))
    T.pieza(tubo([(0, 0, 0), (0, 0, -.235)], .0022, 7), 'laton', PE)
    T.pieza(torno([(.001, -.006), (.024, -.005), (.034, 0), (.024, .005), (.001, .006)], 28), 'laton', PE @ poner(0, 0, -.24, 90))
    T.unir('reloj_pendulo', PE)
    sombra([o for o in bpy.context.scene.objects if o.type == 'MESH'], .07, .3, planos=((Vector((0, 0, 0)), Vector((0, -1, 0))),))
    exportar(SALIDA, VISTA, (-.35, -1.0, .55), (0, -.05, .4), 48)


# --- La vitrina de los platos ------------------------------------------------------------------------------------------------
def vitrina():
    A = Atlas('vitrina', 1024)
    A.muestra('madera', 0, 0, .5, .5, madera((.23, .12, .065), semilla=51), .5)
    A.muestra('fondo', .5, 0, .5, .5, lambda u, v: madera((.12, .065, .04), semilla=55, cuanto=.3)(u, v) * .75, .8)
    A.muestra('azul', 0, .5, .5, .25, loza((.05, .09, .24), 57, (.05, .09, .24)), .22)
    A.muestra('rosa', .5, .5, .5, .25, loza((.34, .1, .1), 61, (.34, .1, .12)), .22)
    A.muestra('laton', 0, .75, .25, .25, liso((.46, .34, .15), 65, .4, (.12, .12, .08), .6), .4, .8)
    A.muestra('carpeta', .25, .75, .25, .25, tela((.52, .48, .38), 67), .97)
    T = Taller(A)
    AN, AL, FO = 1., 2., .55
    f = lambda y0, y1: (y0 + y1) / 2
    # El cuerpo de abajo: la tapa, los costados y dos puertas con tablero.
    T.pieza(caja(AN, FO, .035), 'madera', poner(0, 0, .8325), bisel=.008, suave=False)
    T.pieza(caja(AN - .04, FO - .05, .07), 'fondo', poner(0, .01, .035), suave=False)
    for s in (-1, 1):
        T.pieza(caja(.03, FO - .03, .75), 'madera', poner(s * (AN / 2 - .025), .01, .44), bisel=.003, suave=False)
        T.pieza(caja(.445, .024, .56), 'madera', poner(s * .232, -FO / 2 + .03, .36), bisel=.004, suave=False)
        T.pieza(caja(.31, .02, .42), 'madera', poner(s * .232, -FO / 2 + .022, .36), bisel=.012, suave=False)
        T.pieza(caja(.445, .024, .13), 'madera', poner(s * .232, -FO / 2 + .03, .735), bisel=.004, suave=False)
        for x, z in ((s * .06, .37), (s * .232, .735)):
            T.pieza(torno([(.004, 0), (.004, .01), (.012, .015), (.0125, .022), (.001, .026)], 14), 'laton', poner(x, -FO / 2 + .018, z, 90))
    T.pieza(caja(.012, .018, .72), 'fondo', poner(0, -FO / 2 + .034, .44), suave=False)
    T.pieza(caja(AN - .06, .01, .76), 'fondo', poner(0, -FO / 2 + .05, .44), suave=False)
    # Los entrepanos de arriba, con su baranda para que los platos no se vayan.
    F2 = .3
    y2 = FO / 2 - F2 / 2
    T.pieza(caja(AN - .06, .014, 1.12), 'fondo', poner(0, FO / 2 - .012, 1.4), suave=False)
    for s in (-1, 1):
        T.pieza(caja(.028, F2, 1.12), 'madera', poner(s * (AN / 2 - .035), y2, 1.4), bisel=.004, suave=False)
    alturas = (1.18, 1.52)
    for z in alturas:
        T.pieza(caja(AN - .09, F2 - .02, .022), 'madera', poner(0, y2, z), bisel=.003, suave=False)
    for z in (.85,) + tuple(a + .011 for a in alturas):
        T.pieza(tubo([(-.45, FO / 2 - .2, z + .035), (.45, FO / 2 - .2, z + .035)], .0055, 7), 'laton')
        for x in (-.44, 0, .44):
            T.pieza(tubo([(x, FO / 2 - .2, z), (x, FO / 2 - .2, z + .036)], .0045, 6), 'laton')
    T.pieza(caja(AN, F2 + .035, .035), 'madera', poner(0, y2 - .0175, 1.965 + .0175 - .035), bisel=.01, suave=False)
    T.pieza(caja(AN - .02, F2 + .015, .03), 'madera', poner(0, y2 - .0075, 1.985), bisel=.01, suave=False)
    for s in (-1, 1):  # el copete, recortado
        T.pieza(tubo([(s * .45, FO / 2 - F2 - .004, 1.9), (s * .3, FO / 2 - F2 - .004, 1.93), (s * .12, FO / 2 - F2 - .004, 1.895), (0, FO / 2 - F2 - .004, 1.925)], .011, 8), 'madera')
    # Los platos, de pie contra el fondo. Falta uno: el quinto azul.
    recostado = lambda x, z, giro=0: poner(x, FO / 2 - .075, z, 76, 0, 0) @ Matrix.Rotation(giro, 4, 'Z') @ Matrix.Translation((0, 0, -.01))
    for k in range(4):
        x = -.36 + .24 * k
        if k == 2:
            continue
        plato(T, 'azul', recostado(x, .85 + .1215, k), .118)
    for k in range(5):
        x = -.37 + .185 * k
        plato(T, 'rosa', recostado(x, 1.191 + .0895, k * .7), .086)
    # Las tazas y la sopera, arriba, sobre una carpeta tejida.
    T.pieza(caja(.36, .2, .002), 'carpeta', poner(-.02, y2, 1.533), suave=False)
    for x, g, m in ((-.37, 20, 'rosa'), (-.27, -40, 'rosa'), (.27, 200, 'rosa'), (.36, 80, 'azul')):
        plato(T, m, poner(x, y2 - .02, 1.531), .06, 24)
        taza(T, m, poner(x, y2 - .02, 1.537, 0, 0, g), .034, .056)
    T.pieza(torno([(.001, .0), (.05, 0), (.052, .012), (.03, .022), (.075, .045), (.098, .085), (.1, .112), (.106, .118), (.1, .122), (.08, .145), (.03, .166), (.012, .17), (.02, .182), (.012, .194), (.001, .196)], 32), 'azul', poner(-.02, y2, 1.534))
    for s in (-1, 1):
        T.pieza(tubo([(-.02 + s * .096, y2, 1.64), (-.02 + s * .128, y2, 1.645), (-.02 + s * .13, y2, 1.615), (-.02 + s * .094, y2, 1.605)], .0055, 7), 'azul')
    # Encima de la tapa, los pedazos del que falta, en su plato hondo.
    plato(T, 'rosa', poner(.3, -.12, .85), .1)
    for k in range(6):
        a = TAU * k / 6 + .3
        bm = bmesh.new()
        capa = bm.loops.layers.uv.new('UVMap')
        r1, r2 = R.uniform(.018, .03), R.uniform(.035, .055)
        P = [(0, 0), (r2, -.012), (r2 * .9, .018), (r1, .026)]
        a0 = [bm.verts.new((x, y, 0)) for x, y in P]
        b0 = [bm.verts.new((x, y, .004)) for x, y in P]
        for c, q in ((bm.faces.new(list(reversed(a0))), a0), (bm.faces.new(b0), b0)):
            for l in c.loops:
                l[capa].uv = (.3 + l.vert.co.y * 4 + k * .1, .7 + l.vert.co.x * 5)
        for i in range(4):
            c = bm.faces.new((a0[i], a0[(i + 1) % 4], b0[(i + 1) % 4], b0[i]))
            for l in c.loops:
                l[capa].uv = (.5, .3)
        T.pieza(bm, 'azul', poner(.3 + .018 * math.cos(a), -.12 + .018 * math.sin(a), .857 + .005 * (k % 3), R.uniform(-14, 14), R.uniform(-14, 14), math.degrees(a)), suave=False)
    T.unir('vitrina')
    sombra([o for o in bpy.context.scene.objects if o.type == 'MESH'], .16, .28, planos=((Vector((0, 0, 0)), Vector((0, 0, 1))), (Vector((0, FO / 2, 0)), Vector((0, -1, 0)))))
    exportar(SALIDA, VISTA, (-1.1, -2.5, 1.5), (0, 0, 1.0), 42)


# --- La mesa servida para dos -------------------------------------------------------------------------------------------------
def cubierto(T, cual, M):
    if cual == 'tenedor':
        T.pieza(cinta([(0, -.095, .003), (0, -.02, .0035), (0, .03, .006), (0, .05, .004)], [(0, 0, 1)] * 4, [.012, .006, .008, .02], .0011), 'acero', M)
        for k in range(4):
            T.pieza(tubo([(-.0075 + .005 * k, .048, .0045), (-.0075 + .005 * k, .075, .0055), (-.007 + .0047 * k, .092, .008)], .0012, 5), 'acero', M)
    elif cual == 'cuchillo':
        T.pieza(cinta([(0, -.1, .003), (0, 0, .003), (0, .01, .003), (.002, .08, .003), (.004, .1, .003)], [(0, 0, 1)] * 5, [.014, .012, .017, .016, .004], .0012), 'acero', M)
    else:
        T.pieza(cinta([(0, -.09, .003), (0, -.02, .0035), (0, .035, .006)], [(0, 0, 1)] * 3, [.012, .0055, .007], .0011), 'acero', M)
        T.pieza(torno([(.001, .002), (.012, .0035), (.0165, .007), (.017, .0078), (.011, .0055), (.001, .004)], 16), 'acero', M @ poner(0, .052, .001) @ Matrix.Diagonal((1, 1.35, 1, 1)))


def puestos():
    A = Atlas('puestos', 512)
    A.muestra('azul', 0, 0, .5, .25, loza((.05, .09, .24), 57, (.05, .09, .24)), .24)
    A.muestra('ninos', .5, 0, .5, .25, loza((.5, .2, .06), 69, (.12, .24, .1)), .3)
    A.muestra('individual', 0, .25, .5, .5, lambda u, v: tela((.3, .11, .1), 71, (.14, .07, .05), .6)(u, v) * (.75 + .25 * ((np.sin(u * 90) > 0) ^ (np.sin(v * 60) > 0)))[..., None], .97)
    A.muestra('acero', .5, .25, .25, .25, liso((.4, .39, .37), 73, .4, (.16, .1, .06), .6), .36, .85)
    A.muestra('comida', .75, .25, .25, .25, liso((.07, .055, .032), 75, 1.1, (.22, .23, .2), .8, 7), .95)
    A.muestra('peltre', .5, .5, .25, .25, liso((.5, .49, .45), 77, .25, (.05, .05, .06), .7, 5), .35, .1)
    T = Taller(A)
    # El de ella, a la izquierda: terminado. El otro es de nino: servido, y sin tocar.
    for (x, y, giro), m, r in (((-.36, .02, 6), 'azul', .118), ((.33, -.2, -5), 'ninos', .092)):
        B = poner(x, y, 0, 0, 0, giro)
        T.pieza(caja(.37 if r > .1 else .32, .27 if r > .1 else .235, .0022), 'individual', B @ poner(0, 0, .0011), suave=False)
        plato(T, m, B @ poner(0, 0, .0022), r)
        cubierto(T, 'tenedor', B @ poner(-r - .03, 0, .002, 0, 0, 2))
        if r > .1:
            cubierto(T, 'cuchillo', B @ poner(r + .028, 0, .002, 0, 0, -9))
        else:
            cubierto(T, 'cuchara', B @ poner(r + .026, 0, .002, 0, 0, -3))
    B = poner(.33, -.2, 0)
    for k in range(9):
        a, d = R.uniform(0, TAU), R.uniform(0, .042)
        T.pieza(bola(R.uniform(.013, .022), 2, (1, 1, .5)), 'comida', B @ poner(d * math.cos(a), d * math.sin(a), .0095))
    taza(T, 'peltre', poner(.095, -.13, 0, 0, 0, 140), .036, .068)
    taza(T, 'azul', poner(-.2, .19, 0, 0, 0, 30), .036, .062)
    T.unir('puestos')
    sombra([o for o in bpy.context.scene.objects if o.type == 'MESH'], .05, .3, planos=((Vector((0, 0, 0)), Vector((0, 0, 1))),))
    exportar(SALIDA, VISTA, (-.2, -1.1, .85), (0, -.03, 0), 50)


# --- El altar -----------------------------------------------------------------------------------------------------------------
def altar():
    A = Atlas('altar', 1024)
    A.muestra('diciembre', 0, 0, .6, .45, foto_diciembre, .6)
    A.muestra('ella', .6, 0, .33, .45, foto_ella, .6)
    A.muestra('madera', 0, .5, .25, .25, madera((.2, .11, .06), semilla=83), .5)
    A.muestra('laton', .25, .5, .25, .25, liso((.48, .36, .17), 85, .4, (.14, .13, .08), .6), .4, .8)
    A.muestra('carpeta', .5, .5, .5, .5, lambda u, v: tela((.55, .5, .4), 87)(u, v) * (.62 + .38 * (np.sin(np.hypot(u - .5, v - .5) * 120) > -.4))[..., None], .97)
    A.muestra('cera', 0, .75, .25, .25, liso((.6, .52, .36), 89, .25), .55)
    A.muestra('vidrio', .25, .75, .12, .25, liso((.3, .035, .03), 90, .5), .12)
    A.muestra('cuenta', .37, .75, .13, .25, liso((.075, .035, .025), 92, .6), .35)
    T = Taller(A)
    # La carpeta tejida, con sus ondas.
    n = 48
    bm = bmesh.new()
    capa = bm.loops.layers.uv.new('UVMap')
    centro = bm.verts.new((0, 0, .002))
    onda = [bm.verts.new(((.185 + .008 * math.sin(i * TAU / 6)) * math.cos(TAU * i / n), (.15 + .007 * math.sin(i * TAU / 6)) * math.sin(TAU * i / n), .0015)) for i in range(n)]
    for i in range(n):
        c = bm.faces.new((centro, onda[i], onda[(i + 1) % n]))
        for l in c.loops:
            l[capa].uv = (.5 + l.vert.co.x * 2.6, .5 + l.vert.co.y * 2.6)
    T.pieza(bm, 'carpeta', suave=False)

    def marco(ancho, alto, foto, M, muestra='madera', g=.018):
        INC = M @ Matrix.Rotation(math.radians(-11), 4, 'X') @ Matrix.Translation((0, 0, alto / 2 + g))
        for s in (-1, 1):
            T.pieza(caja(ancho + 2 * g, .014, g), muestra, INC @ poner(0, 0, s * (alto + g) / 2), bisel=.003, suave=False)
            T.pieza(caja(g, .014, alto), muestra, INC @ poner(s * (ancho + g) / 2, 0, 0), bisel=.003, suave=False)
        T.pieza(caja(ancho, .004, alto), muestra, INC @ poner(0, .004, 0), suave=False)
        cuadrado(ancho, alto, foto, T, INC, -.001)
        T.pieza(caja(.03, .003, alto * .8), muestra, M @ poner(0, .05, alto * .38, 22), suave=False)
    marco(.2, .15, 'diciembre', poner(.045, .035, .001, 0, 0, -9))
    marco(.085, .116, 'ella', poner(-.125, .02, .001, 0, 0, 18), 'laton', .009)
    # La veladora: el vaso rojo, la cera gastada y la mecha.
    V = poner(-.035, -.075, .002)
    T.pieza(torno([(.0305, .001), (.0315, .02), (.0325, .088), (.0305, .088), (.0295, .02), (.0285, .004)], 24), 'vidrio', V)
    T.pieza(torno([(.001, .001), (.0288, .001), (.0292, .047), (.022, .044), (.001, .0425)], 22), 'cera', V)
    T.pieza(tubo([(0, 0, .042), (.001, 0, .051), (.003, .001, .056)], .0011, 5), 'cuenta', V)
    # La camandula: cinco dieces, y la cruz colgando de la mesa.
    P = []
    m = 59
    for i in range(m):
        a = TAU * i / m
        P.append((.085 + .062 * math.cos(a) * (1 + .22 * math.sin(3 * a)), -.082 + .04 * math.sin(a) * (1 + .2 * math.cos(2 * a)), .0055))
    for i, p in enumerate(P):
        T.pieza(bola(.0042 if i % 11 else .0055, 1), 'cuenta', poner(*p))
    T.pieza(tubo(P + [P[0]], .0007, 4), 'laton')
    x, y, z = P[44]
    cola = [(x + .004 * k, y - .011 * k, .005) for k in range(1, 6)]
    for p in cola:
        T.pieza(bola(.0042, 1), 'cuenta', poner(*p))
    x, y, z = cola[-1]
    for w, h, dy in ((.006, .034, -.02), (.021, .006, -.014)):
        T.pieza(caja(w, h, .004), 'cuenta', poner(x + .004, y + dy, .003, 0, 0, 12), bisel=.0008, suave=False)
    T.unir('altar')
    sombra([o for o in bpy.context.scene.objects if o.type == 'MESH'], .06, .3, planos=((Vector((0, 0, 0)), Vector((0, 0, 1))),))
    exportar(SALIDA, VISTA, (-.12, -.62, .3), (0, -.02, .07), 48)


# --- El vestido, en su gancho ---------------------------------------------------------------------------------------------------
def flores(u, v):
    c = tela((.2, .24, .3), 111, (.24, .2, .14), .5)(u, v)
    g = np.random.default_rng(112)
    # (La tela se estira a lo largo del vestido: las flores van aplastadas para que queden redondas.)
    for x, y, q in zip(g.random(150), g.random(150), g.random(150)):
        for dx, dy in ((0, 0), (.012, .012), (-.012, .012), (.012, -.012), (-.012, -.012)):
            c = mezcla(c, (.5, .42, .36) if q > .4 else (.42, .16, .15), (np.hypot(u - x - dx, (v - y) * 3 - dy) < .0095) * .8)
    return c


def vestido():
    A = Atlas('vestido', 512)
    A.muestra('flores', 0, 0, 1, .75, flores, .95)
    A.muestra('encaje', 0, .75, .5, .25, tela((.55, .5, .4), 115), .95)
    A.muestra('alambre', .5, .75, .25, .25, liso((.2, .19, .17), 117, .4), .45, .7)
    A.muestra('alfiler', .75, .75, .25, .25, liso((.5, .03, .03), 119, .1), .3)
    T = Taller(A)
    Y = -.06
    # El cuerpo entallado y la falda, que cae en pliegues y se recoge contra el muro.
    s = []
    for z, rx, ry, a in ((.0, .3, .062, .17), (.15, .275, .058, .15), (.35, .235, .052, .12), (.55, .18, .046, .08), (.64, .142, .042, .03), (.7, .14, .043, .02), (.8, .165, .048, .02), (.88, .18, .046, .015), (.95, .185, .036, .01), (.985, .17, .024, .005), (1.0, .11, .02, .004)):
        n, fila = 64, []
        for i in range(n):
            t = TAU * i / n
            q = 1 + a * math.sin(t * 9 + z * .6) * (.6 + .4 * math.sin(t * 2 + 1))
            y = Y + ry * q * math.sin(t)
            fila.append((rx * (1 + .3 * a * math.sin(t * 9 + 2)) * math.cos(t) + .02 * math.sin(z * 4), min(y, -.004), z))
        s.append(fila)
    T.pieza(anillos(s, cerrar=False), 'flores', repite=(2, 1))
    # Las mangas cortas y el cuello.
    for q in (-1, 1):
        T.pieza(manga([(q * .165, Y, .955), (q * .21, Y, .92), (q * .238, Y, .85), (q * .247, Y, .79)], .062, .026, 14, 5 + q, .05)[0], 'flores')
    T.pieza(tubo([(.1 * math.cos(t), Y - .02 - .028 * math.sin(t), .985 - .055 * math.sin(t)) for t in np.linspace(0, math.pi, 15)], .008, 7), 'encaje')
    T.pieza(cinta([(-.143, Y - .02, .672), (-.07, Y - .043, .668), (0, Y - .046, .667), (.07, Y - .043, .668), (.143, Y - .02, .672)], [(-.6, -1, 0), (-.2, -1, 0), (0, -1, 0), (.2, -1, 0), (.6, -1, 0)], .028, .0015), 'encaje')
    # Prendido con alfileres: el ruedo a medio subir.
    for k in range(9):
        x = -.24 + .06 * k
        T.pieza(bola(.0035, 1), 'alfiler', poner(x, -.128 + .02 * (k % 2) + .15 * x * x, .05 + .006 * (k % 3)))
    # El gancho de alambre y su puntilla.
    T.pieza(tubo([(-.17, Y, .968), (0, Y, 1.03), (.17, Y, .968)], .0022, 6), 'alambre')
    T.pieza(tubo([(0, Y, 1.03), (0, Y, 1.075), (.012, Y + .003, 1.1), (.004, Y + .02, 1.118), (-.012, Y + .03, 1.105)], .0022, 6), 'alambre')
    T.pieza(tubo([(0, 0, 1.108), (0, Y - .004, 1.113)], .0024, 6), 'alambre')
    T.unir('vestido')
    sombra([o for o in bpy.context.scene.objects if o.type == 'MESH'], .1, .32, planos=((Vector((0, 0, 0)), Vector((0, -1, 0))),))
    exportar(SALIDA, VISTA, (-.5, -1.7, .8), (0, 0, .55), 45)


# --- La maleta ------------------------------------------------------------------------------------------------------------------
def maleta():
    A = Atlas('maleta', 512)
    A.muestra('carton', 0, 0, .5, .5, lambda u, v: liso((.21, .12, .065), 121, .5, (.36, .27, .17), .7)(u, v) * (.85 + .15 * np.sin(u * 160) * np.sin(v * 160))[..., None], .75)
    A.muestra('cuero', .5, 0, .25, .25, liso((.1, .055, .035), 123, .5), .6)
    A.muestra('laton', .75, 0, .25, .25, liso((.42, .32, .15), 125, .4, (.12, .12, .08), .7), .4, .8)
    A.muestra('ropa', .5, .25, .5, .25, tela((.42, .39, .33), 127), .96)

    def papel(u, v):
        c = np.ones(u.shape + (3,)) * np.array((.52, .46, .33)) * (.8 + .3 * nubes(u, v, 129, 4))[..., None]
        for x0, x1, y0, y1 in ((.18, .5, .72, .8), (.18, .26, .46, .72), (.18, .46, .5, .57), (.4, .48, .24, .52), (.18, .46, .2, .27)):  # un 5
            c = mezcla(c, (.09, .08, .14), ((u > x0) & (u < x1) & (v > y0) & (v < y1)) * .9)
        return mezcla(c, (.09, .08, .14), (np.abs(np.hypot((u - .66), v - .7) - .07) < .022) * .9)
    A.muestra('etiqueta', 0, .5, .25, .25, papel, .85)
    T = Taller(A)
    AN, FO, AL = .62, .4, .19
    for z, h in ((AL * .3, AL * .56), (AL * .82, AL * .34)):
        T.pieza(caja(AN, FO, h), 'carton', poner(0, 0, z + .004), bisel=.014, suave=True)
    T.pieza(caja(AN - .02, FO - .02, .012), 'cuero', poner(0, 0, AL * .63))
    for x in (-1, 1):
        for y in (-1, 1):
            T.pieza(caja(.055, .055, AL + .006), 'cuero', poner(x * (AN / 2 - .026), y * (FO / 2 - .026), AL / 2 + .003), bisel=.012)
    for x in (-.19, .19):
        T.pieza(caja(.03, FO + .008, AL + .01), 'cuero', poner(x, 0, AL / 2 + .004), bisel=.003, suave=False)
        T.pieza(caja(.04, .006, .028), 'laton', poner(x, -FO / 2 - .005, AL * .55), bisel=.002, suave=False)
    T.pieza(tubo([(-.07, -FO / 2 - .003, AL * .72), (-.062, -FO / 2 - .022, AL * .74), (0, -FO / 2 - .028, AL * .75), (.062, -FO / 2 - .022, AL * .74), (.07, -FO / 2 - .003, AL * .72)], .0085, 8), 'cuero')
    # Un pedazo de blusa que quedo por fuera, y la etiqueta con el piso.
    T.pieza(cinta([(.05, -FO / 2 + .01, AL * .63), (.052, -FO / 2 - .008, AL * .62), (.055, -FO / 2 - .014, AL * .45), (.06, -FO / 2 - .012, AL * .24)], [(0, -.4, 1), (0, -1, .4), (0, -1, 0), (0, -1, 0)], [.1, .1, .11, .125], .003), 'ropa')
    M = poner(-.1, -FO / 2 - .03, AL * .4, 4, 9, -6)
    T.pieza(caja(.062, .0015, .046), 'carton', M, suave=False)
    cuadrado(.06, .044, 'etiqueta', T, M, -.0012)
    T.pieza(tubo([(-.066, -FO / 2 - .024, AL * .72), (-.09, -FO / 2 - .03, AL * .6), (-.1, -FO / 2 - .031, AL * .5)], .0009, 5), 'cuero')
    T.unir('maleta')
    sombra([o for o in bpy.context.scene.objects if o.type == 'MESH'], .1, .3, planos=((Vector((0, 0, 0)), Vector((0, 0, 1))),))
    exportar(SALIDA, VISTA, (-.7, -1.2, .7), (0, 0, .09), 48)


{'vestido': vestido, 'maleta': maleta, 'maquina': maquina, 'maniqui': maniqui, 'reloj': reloj, 'vitrina': vitrina, 'puestos': puestos, 'altar': altar}[CUAL]()
