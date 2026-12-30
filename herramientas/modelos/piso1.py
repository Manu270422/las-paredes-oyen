# Modelos originales del Piso 1 (la porteria de don Aurelio, su cuarto, el vestibulo y los contadores), hechos por codigo. Uno por
# ejecucion:
#   blender --background --factory-startup --python herramientas/modelos/piso1.py -- <cual> <salida.glb> [<vista.png>]
# <cual>: buzones (los casilleros numerados), consola (la mesa angosta del vestibulo), directorio (quien vivia donde), mostrador (el
# escritorio, con tres cajones), cosas (lo que hay encima), pared (el calendario y las fotos), llavero (con su puerta), taquilla (el
# uniforme y las herramientas), contadores (nueve, y la caja del breaker), valvula, aseo, retrato (la senora) o ropero101.
# El frente mira a -y (en el juego, +z). Usa las pinturas y las letras de piso2.py. Lo que se abre es un nodo con nombre.
import os, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from piso2 import *
import piso2


def plano(T, muestra, puntos, matriz=None):
    """Un cuadro con su dibujo entero: abajo-izquierda, abajo-derecha, arriba-derecha, arriba-izquierda."""
    bm = bmesh.new()
    capa = bm.loops.layers.uv.new('UVMap')
    cara = bm.faces.new([bm.verts.new(p) for p in puntos])
    for l, uv in zip(cara.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
        l[capa].uv = uv
    return T.pieza(bm, muestra, matriz, suave=False)


def frente(T, muestra, x, y, z, w, h, matriz=None):
    """Un cuadro que mira a -y, centrado en (x, z)."""
    return plano(T, muestra, ((x - w / 2, y, z - h / 2), (x + w / 2, y, z - h / 2), (x + w / 2, y, z + h / 2), (x - w / 2, y, z + h / 2)), matriz)


def disco(T, muestra, radio, matriz, n=26):
    """Un circulo plano con su dibujo derecho (el torno lo daria enrollado)."""
    bm = bmesh.new()
    capa = bm.loops.layers.uv.new('UVMap')
    a = [k * TAU / n for k in range(n)]
    cara = bm.faces.new([bm.verts.new((radio * math.cos(q), 0, radio * math.sin(q))) for q in a])
    for l, q in zip(cara.loops, a):
        l[capa].uv = (.5 + .5 * math.cos(q), .5 + .5 * math.sin(q))
    return T.pieza(bm, muestra, matriz, suave=False)


def acostado(T, muestra, x, y, z, w, d, giro=0, matriz=None):
    M = (matriz or Matrix()) @ poner(x, y, z, 0, 0, giro)
    return plano(T, muestra, ((-w / 2, -d / 2, 0), (w / 2, -d / 2, 0), (w / 2, d / 2, 0), (-w / 2, d / 2, 0)), M)


def vista_abierta(giros, desde, mira, lente=42):
    """El archivo va cerrado; en la vista, abierto: asi se revisa por dentro."""
    exportar(SALIDA)
    if VISTA:
        for n, (que, cuanto) in giros.items():
            o = bpy.data.objects[n]
            if que == 'gira':
                o.rotation_euler.z = math.radians(cuanto)
            else:
                o.location.y -= cuanto
        exportar(SALIDA + '.tmp.glb', VISTA, desde, mira, lente)
        os.remove(SALIDA + '.tmp.glb')


def foto(semilla, figuras, fondo=(.33, .29, .22)):
    """Una foto vieja: siluetas de medio cuerpo. `figuras`: (x, cuanto mide, claro)."""
    def f(u, v):
        c = np.ones(u.shape + (3,)) * np.array(fondo) * (.7 + .5 * nubes(u, v, semilla, 3))[..., None]
        for x, h, claro in figuras:
            cabeza = np.hypot((u - x) / .085, (v - h) / .11)
            cuello = (np.abs(u - x) < .035) & (v < h) & (v > h - .18)
            torso = np.clip(1.25 - np.hypot((u - x) / .2, np.clip(v - (h - .5), 0, 9) / .34), 0, 1) * (v < h - .1)
            c = mezcla(c, np.array((.1, .085, .07)) * (1 + claro), np.clip(torso * 5, 0, 1))
            c = mezcla(c, np.array((.42, .33, .24)) * (.8 + claro * .3), np.maximum(cuello, np.clip((1.05 - cabeza) * 9, 0, 1)))
            c = mezcla(c, (.05, .04, .035), np.clip((1.12 - np.hypot((u - x) / .09, (v - h - .045) / .085)) * 8, 0, 1) * (v > h + .03))
            for s in (-1, 1):
                c = mezcla(c, (.06, .05, .045), np.clip(1.4 - np.hypot((u - x - s * .03) / .012, (v - h - .008) / .009), 0, 1))
        borde = np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v))
        c = mezcla(c, (.62, .57, .44), (borde < .045) * 1.)
        return mezcla(c, (.4, .3, .16), escalon(.6, .85, nubes(u, v, semilla + 9, 3, 4)) * .55)
    return f


def renglones(cuantas, semilla, llenas, forma=1.4):
    """Una hoja de registro: rayas, columnas, y a la derecha casillas que quedaron vacias (`llenas`: por fila, 1 o 0)."""
    r = np.random.default_rng(semilla)
    largo = r.uniform(.6, .95, cuantas)

    def f(u, v):
        c = np.ones(u.shape + (3,)) * np.array((.6, .56, .44)) * (.86 + .2 * nubes(u, v, semilla, 3))[..., None]
        t = (1 - v) * (cuantas + 2) - 1.2
        fila = np.clip(t.astype(int), 0, cuantas - 1)
        c = mezcla(c, (.25, .33, .42), ((t % 1 < .07) & (t > 0) & (t < cuantas + .1)) * .7)
        for x in (.16, .7, .85):
            c = mezcla(c, (.5, .16, .14), (np.abs(u - x) < .003) * .7)
        trazo = escalon(.42, .52, ruido(u, v, 70, semilla + 1, cuantas * 3)) * ((t % 1 > .3) & (t % 1 < .8) & (t > 0) & (t < cuantas))
        c = mezcla(c, (.08, .08, .16), trazo * ((u > .19) & (u < .19 + largo[fila] * .48)) * .8)
        c = mezcla(c, (.08, .08, .16), trazo * ((u > .03) & (u < .14)) * .8)
        c = mezcla(c, (.08, .08, .16), trazo * ((u > .72) & (u < .83)) * .8)
        c = mezcla(c, (.08, .08, .16), trazo * ((u > .87) & (u < .97)) * np.array(llenas)[fila] * .8)
        return mezcla(c, (.32, .23, .12), escalon(.66, .82, nubes(u, v, semilla + 5, 3, 4)) * .5)
    return f


HIERRO = (.3, .295, .28)


# --- Los buzones: 0,9 x 1,8 x 0,3 m. Las casillas numeradas; tres se abren, y abajo las dos puertas de los paquetes ------------------------
def buzones():
    A = Atlas('buzones', 1024)
    A.muestra('madera', 0, 0, .375, .375, madera((.2, .1, .05), semilla=301, cuanto=.45), .5)
    A.muestra('puerta', .375, 0, .375, .375, madera((.23, .12, .06), semilla=305, cuanto=.6), .48)
    A.muestra('oscuro', .75, 0, .25, .125, madera((.07, .04, .025), semilla=309, cuanto=.2), .9)
    A.muestra('laton', .75, .125, .125, .125, liso((.46, .34, .14), 311, .5, (.12, .13, .08), .7), .4, .85)
    A.muestra('sobre', .75, .25, .25, .125, papel(313, 4, color=(.56, .5, .38)), .95)
    A.muestra('sobre2', .875, .125, .125, .125, papel(317, 5, color=(.42, .45, .44)), .95)
    A.muestra('periodico', .5, .75, .25, .25, papel(319, 34, color=(.42, .37, .26)), .97)
    A.muestra('caja', .75, .75, .25, .25, liso((.36, .25, .14), 323, .4, (.2, .13, .07), .6), .95)
    NUM = [f'{p}0{k}' for p in (5, 4, 3, 2) for k in (1, 2, 3)] + ['101', 'ADMON.', 'SERV.']
    for i, q in enumerate(NUM):
        A.muestra(f'n{i}', .125 * (i % 8), .375 + .0625 * (i // 8), .125, .0625, rotulo(q, 331 + i, .5 if i < 13 else .34, (.5, .39, .17), forma=2.4), .45, .7)
    T = Taller(A)
    W, D = .9, .29
    # La armazon, hueca: costados, tapa con cornisa, zocalo, fondo, y el entrepano entre las casillas y los paquetes.
    for s in (-1, 1):
        T.pieza(caja(.022, D, 1.74), 'madera', poner(s * (W / 2 - .011), 0, .89), bisel=.003, suave=False)
    T.pieza(caja(W, .012, 1.72), 'oscuro', poner(0, .139, .9), suave=False)
    T.pieza(caja(W, .3, .03), 'madera', poner(0, 0, 1.785), bisel=.007, suave=False)
    T.pieza(caja(W - .03, D, .02), 'madera', poner(0, 0, 1.757), suave=False)
    T.pieza(caja(W - .02, D - .02, .07), 'madera', poner(0, .005, .035), suave=False)
    for z in (.08, .68):
        T.pieza(caja(W - .04, D - .02, .022), 'madera', poner(0, .003, z), suave=False)
    x0, w = -.43, .86 / 3
    z0, h = .7, 1.045 / 5
    for i in range(1, 3):
        T.pieza(caja(.016, D - .03, 1.05), 'madera', poner(x0 + i * w, .004, 1.222), suave=False)
    for j in range(1, 5):
        T.pieza(caja(.86, D - .03, .014), 'madera', poner(0, .004, z0 + j * h), suave=False)
    T.pieza(caja(.018, D - .03, .58), 'madera', poner(0, .004, .38), suave=False)

    def puertecita(k, eje, abierta=False):
        """La puerta de una casilla, desde su bisagra izquierda."""
        a, b = w - .02, h - .018
        T.pieza(caja(a, .012, b), 'puerta', eje @ poner(a / 2, -.006, 0), bisel=.002, suave=False)
        frente(T, f'n{k}', a / 2, -.0125, .035, .1, .042, eje)
        T.pieza(caja(.15, .004, .014), 'laton', eje @ poner(a / 2, -.013, -.028), suave=False)
        T.pieza(caja(.135, .0048, .005), 'oscuro', eje @ poner(a / 2, -.0135, -.028), suave=False)
        T.pieza(torno([(.006, 0), (.006, .004), (.001, .005)], 10), 'laton', eje @ poner(a - .02, -.012, -.05, 90))
    SE_ABREN = {'503': 2, '303': 8, '101': 12}
    sitio = lambda k: (x0 + (k % 3) * w + .01, z0 + (4 - k // 3) * h + h / 2)
    for k, q in enumerate(NUM):
        x, z = sitio(k)
        if q in SE_ABREN or q == '402':
            continue
        puertecita(k, poner(x, -.133, z))
        if k in (0, 5, 7, 10):
            T.pieza(caja(.12, .03, .002), 'sobre', poner(x + .13, -.148, z - .026, 12, 0, 3 * math.sin(k)), suave=False)
    # La del 402: no cierra de tantas cartas.
    x, z = sitio(4)
    puertecita(4, poner(x, -.133, z, 0, 0, -16))
    for i in range(11):
        T.pieza(caja(.2, .17, .0022), 'sobre' if i % 3 else 'sobre2', poner(x + .125 + .012 * math.sin(i * 4), -.07 - .012 * (i % 4), z - .082 + i * .0128, 4 * math.sin(i * 2), 2 * math.sin(i * 3), 9 * math.sin(i * 5)), suave=False)
    # Las que cayeron al piso ya no caben ahi: estan sobre la cornisa.
    for i in range(4):
        T.pieza(caja(.2, .11, .002), 'sobre' if i % 2 else 'sobre2', poner(.2 + .03 * math.sin(i * 5), -.01, 1.8015 + i * .0022, 0, 0, 20 * math.sin(i * 3)), suave=False)
    # Lo que hay adentro de las que se abren.
    x, z = sitio(2)
    T.pieza(caja(.19, .12, .0018), 'sobre', poner(x + .13, .0, z - .094, 0, 0, 14), suave=False)
    x, z = sitio(8)
    T.pieza(torno([(.001, 0), (.026, 0), (.028, .11), (.026, .22), (.001, .22)], 14), 'periodico', poner(x + .03, .03, z - .069, 0, 90, 0))
    x, z = sitio(12)
    for i in range(3):
        T.pieza(caja(.15, .1, .0018), 'sobre2' if i % 2 else 'sobre', poner(x + .13, -.01, z - .094 + i * .002, 0, 0, -8 + 12 * i), suave=False)
    for i in range(6):
        T.pieza(caja(.21, .19, .026), 'periodico', poner(-.24 + .01 * math.sin(i * 3), .02, .105 + i * .0265, 0, 0, 4 * math.sin(i * 5)), suave=False)
    T.pieza(caja(.26, .2, .17), 'caja', poner(.2, .02, .178, 0, 0, 6), bisel=.004, suave=False)
    T.pieza(caja(.1, .07, .001), 'sobre', poner(.2, .0, .2636, 0, 0, 12), suave=False)
    T.unir('buzones_mueble')
    for q, k in SE_ABREN.items():
        x, z = sitio(k)
        EJE = poner(x, -.133, z)
        puertecita(k, EJE)
        T.unir('b' + q, EJE)
    for nombre, lado in (('abajoI', -1), ('abajoD', 1)):
        EJE = Matrix.Translation((lado * .426, -.133, .38))
        c = -lado * .211
        T.pieza(caja(.416, .016, .57), 'puerta', EJE @ poner(c, -.004, 0), bisel=.003, suave=False)
        T.pieza(caja(.32, .006, .46), 'madera', EJE @ poner(c, -.014, 0), bisel=.003, suave=False)
        T.pieza(torno([(.005, 0), (.005, .01), (.012, .016), (.012, .021), (.001, .025)], 12), 'laton', EJE @ poner(c - lado * .18, -.012, .02, 90))
        T.unir(nombre, EJE)
    sombra(mallas(), .16, .28, planos=PISO)
    vista_abierta({'b503': ('gira', -95), 'b303': ('gira', -80), 'abajoD': ('gira', 100)}, (-1.0, -2.3, 1.6), (0, 0, .9))


# --- La consola del vestibulo: 0,9 x 1,16 x 0,3 m con la mata seca -------------------------------------------------------------------------
def consola():
    A = Atlas('consola', 1024)
    A.muestra('madera', 0, 0, .5, .5, madera((.19, .095, .05), semilla=341, cuanto=.55), .5)
    A.muestra('guia', .5, 0, .25, .25, liso((.52, .42, .12), 343, .4, (.25, .2, .1), .7), .9)
    A.muestra('canto', .75, 0, .25, .25, lambda u, v: np.ones(u.shape + (3,)) * np.array((.46, .42, .33)) * (.55 + .5 * ruido(u, v, 4, 345, 60))[..., None], .97)
    A.muestra('barro', .5, .25, .25, .25, liso((.33, .15, .085), 347, .4, (.4, .34, .27), .6), .9)
    A.muestra('rama', .75, .25, .25, .25, liso((.2, .15, .09), 349, .5), .95)
    A.muestra('hoja', 0, .5, .25, .25, liso((.27, .19, .085), 351, .6, (.12, .08, .04), .8), .95)
    A.muestra('carpeta', .25, .5, .25, .25, tela((.5, .47, .4), 353, cuanto=.6), .97)
    A.muestra('vidrio', .5, .5, .125, .125, liso((.2, .16, .08), 355, .4), .2)
    T = Taller(A)
    T.pieza(caja(.9, .3, .026), 'madera', poner(0, 0, .807), bisel=.006, suave=False)
    T.pieza(caja(.82, .24, .09), 'madera', poner(0, 0, .75), bisel=.003, suave=False)
    T.pieza(caja(.8, .22, .02), 'madera', poner(0, 0, .16), bisel=.004, suave=False)
    for x in (-1, 1):
        for y in (-1, 1):
            T.pieza(torno([(.018, 0), (.021, .02), (.014, .05), (.017, .14), (.022, .2), (.016, .32), (.02, .5), (.015, .62), (.022, .68), (.022, .73)], 10), 'madera', poner(x * .385, y * .1, 0))
    T.pieza(caja(.34, .26, .0022), 'carpeta', poner(.2, 0, .8212, 0, 0, 3), suave=False)
    T.pieza(torno([(.052, 0), (.06, .004), (.082, .13), (.09, .135), (.09, .155), (.08, .155), (.072, .13), (.001, .125)], 26), 'barro', poner(.2, 0, .822))
    r = random.Random(41)
    for i in range(11):
        a, alto, abre = i * 2.4 + r.random(), .1 + r.random() * .11, .04 + r.random() * .085
        pts = [(.2 + .03 * math.cos(a), .03 * math.sin(a), .94), (.2 + (.03 + abre * .4) * math.cos(a), (.03 + abre * .4) * math.sin(a), .95 + alto * .7), (.2 + (.03 + abre) * math.cos(a), max(-.13, min(.13, (.03 + abre) * math.sin(a))), .95 + alto)]
        pts.append((pts[2][0] + .02 * math.cos(a), max(-.14, min(.14, pts[2][1] + .02 * math.sin(a))), pts[2][2] - .035))
        T.pieza(tubo(pts, [.004, .003, .002, .0012], 5), 'rama')
        T.pieza(cinta(pts[1:], [(0, 0, 1)] * 3, [.004, .024, .003], .001), 'hoja')
    for i in range(5):
        T.pieza(cinta([(.02 + i * .05, -.1 + .03 * math.sin(i * 4), .8245), (.045 + i * .05, -.085 + .03 * math.sin(i * 4), .829), (.07 + i * .05, -.09, .825)], [(0, 0, 1)] * 3, [.002, .017, .002], .0008), 'hoja')
    # Dos guias telefonicas y un cenicero limpio.
    for i, g in enumerate((4, -7)):
        T.pieza(caja(.2, .235, .036), 'canto', poner(-.25, .0, .8395 + i * .041, 0, 0, g), suave=False)
        T.pieza(caja(.206, .24, .0028), 'guia', poner(-.25, .0, .859 + i * .041, 0, 0, g), suave=False)
    T.pieza(torno([(.04, 0), (.052, .004), (.055, .026), (.05, .026), (.04, .009), (.001, .008)], 20), 'vidrio', poner(-.03, .06, .8205))
    T.unir('consola')
    sombra(mallas(), .16, .3, planos=PISO)
    exportar(SALIDA, VISTA, (-.8, -1.7, 1.5), (0, 0, .65), 42)


# --- El directorio: 0,62 x 0,84 x 0,03 m, contra el muro. Las letras se fueron cayendo -----------------------------------------------------
def directorio():
    A = Atlas('directorio', 1024)
    LINEAS = (('ALMENDROS', .5, 0), ('', 0, 0), ('5º', .1, 1), ('4º  403  GUSTAVO', .1, 1), ('    402', .1, 1), ('    401  ROSALBA', .1, 1), ('3º  303', .1, 1), ('    302     D  S', .1, 1), ('    301  INES C.', .1, 1),
              ('2º  201  ADMON.', .1, 1), ('1º  101  AURELIO', .1, 1), ('', 0, 0), ('LAS VISITAS', .5, 0), ('SE ANUNCIAN', .5, 0))

    def pano(u, v):
        c = np.ones(u.shape + (3,)) * np.array((.022, .03, .027)) * (.7 + .7 * nubes(u, v, 361, 5))[..., None]
        c = c * (.82 + .18 * (np.sin(v * 260) > -.2))[..., None]
        for i, (q, x, izq) in enumerate(LINEAS):
            if not q:
                continue
            a = .034 if izq else .044
            X = x if izq else .5 - ancho_de(q, a, .73) / 2
            c = mezcla(c, (.74, .7, .6), texto(u, v, q, X, .93 - i * .0635, a, .2, .73) * .95)
        return mezcla(c, (.16, .14, .11), escalon(.6, .85, nubes(u, v, 365, 4, 5)) * .4)
    A.muestra('pano', 0, 0, .73, 1, pano, .97)
    A.muestra('aluminio', .75, 0, .25, .5, liso((.42, .41, .38), 367, .4, (.2, .17, .13), .6), .45, .8)
    A.muestra('letra', .75, .5, .125, .125, liso((.7, .67, .58), 369, .3), .7)
    T = Taller(A)
    W, H = .58, .8
    frente(T, 'pano', 0, -.012, .02 + H / 2, W, H)
    for s in (-1, 1):
        T.pieza(caja(.022, .028, H + .04), 'aluminio', poner(s * (W / 2 + .009), -.014, .02 + H / 2), bisel=.003, suave=False)
        T.pieza(caja(W, .028, .022), 'aluminio', poner(0, -.014, .02 + H / 2 + s * (H / 2 + .009)), bisel=.003, suave=False)
    # Las que se cayeron, en el fondo del marco.
    r = random.Random(9)
    for i in range(13):
        T.pieza(caja(.013, .003, .0035), 'letra', poner(-.24 + i * .037 + r.random() * .015, -.0165, .024 + .002 * (i % 2), 0, r.random() * 70 - 35, 0), suave=False)
    T.unir('directorio')
    sombra(mallas(), .04, .4, planos=DETRAS)
    exportar(SALIDA, VISTA, (-.25, -1.7, .5), (0, 0, .42), 50)


# --- El escritorio de don Aurelio: 1,2 x 0,76 x 0,6 m; tres cajones que salen hacia -y -----------------------------------------------------
def mostrador():
    A = Atlas('mostrador', 1024)
    A.muestra('madera', 0, 0, .375, .375, madera((.27, .15, .075), semilla=381, cuanto=.55), .5)
    A.muestra('frente', .375, 0, .375, .375, madera((.3, .165, .085), semilla=385, cuanto=.7), .5)
    A.muestra('dentro', .75, 0, .25, .25, madera((.33, .23, .14), semilla=387, cuanto=.3), .9)
    A.muestra('laton', .75, .25, .125, .125, liso((.42, .31, .13), 389, .5, (.1, .1, .07), .7), .4, .85)
    A.muestra('negro', .875, .25, .125, .125, liso((.03, .03, .033), 391, .4), .4)

    def cubierta(u, v):
        c = madera((.27, .15, .075), semilla=393, cuanto=.5)(u, v)
        # Un vidrio con lo que fue guardando debajo: fotos, un recibo, una estampa y la lista de los timbres.
        dentro = (np.abs(u - .47) < .4) & (np.abs(v - .5) < .39)
        fondo = np.ones(u.shape + (3,)) * np.array((.06, .075, .062)) * (.85 + .4 * nubes(u, v, 395, 4))[..., None]
        for x, y, a, b, g, pinta in ((.2, .62, .09, .17, .06, foto(397, ((.35, .62, .1), (.66, .56, .5)))), (.36, .34, .075, .16, -.1, foto(401, ((.5, .6, .2),))), (.55, .66, .07, .2, .03, papel(403, 9)), (.72, .4, .1, .26, -.03, papel(407, 7, color=(.58, .55, .46)))):
            U, V = ((u - x) * math.cos(g) + (v - y) * .5 * math.sin(g)) / a, ((v - y) * math.cos(g) - (u - x) * 2 * math.sin(g)) / b
            m = (np.abs(U) < 1) & (np.abs(V) < 1)
            fondo = np.where(m[..., None], pinta(np.clip(U * .5 + .5, 0, .999), np.clip(V * .5 + .5, 0, .999)) * .8, fondo)
        c = np.where(dentro[..., None], fondo, c)
        borde = (np.abs(np.maximum(np.abs(u - .47) / .4, np.abs(v - .5) / .39) - 1) < .006)
        return mezcla(c, (.3, .36, .33), borde * .7)
    A.muestra('cubierta', 0, .375, 1, .4375, cubierta, lambda u, v: np.where((np.abs(u - .47) < .4) & (np.abs(v - .5) < .39), .16 + .3 * nubes(u, v, 409, 6), .55))
    A.muestra('panal', 0, .8125, .25, .1875, tela((.4, .42, .4), 411, cuanto=.4), .97)
    A.muestra('caja', .25, .8125, .25, .1875, rotulo('PASTILLAS', 413, .3, (.5, .47, .4), (.3, .05, .05), 1.6), .9)
    A.muestra('foto', .5, .8125, .1875, .1875, foto(417, ((.32, .64, .2), (.68, .58, .6))), .5)
    A.muestra('sobre', .6875, .8125, .1875, .1875, papel(419, 5), .95)
    A.muestra('pila', .875, .8125, .125, .1875, liso((.32, .22, .05), 421, .4), .4, .5)
    T = Taller(A)
    T.pieza(caja(1.2, .6, .03), 'madera', poner(0, 0, .743), bisel=.005, suave=False)
    acostado(T, 'cubierta', 0, 0, .7588, 1.19, .59)
    T.pieza(caja(.03, .54, .728), 'madera', poner(-.575, 0, .364), bisel=.004, suave=False)
    T.pieza(caja(.76, .018, .4), 'madera', poner(-.19, .24, .52), suave=False)
    # El costado de los cajones, hueco.
    for x in (.2, .575):
        T.pieza(caja(.022, .54, .67), 'madera', poner(x, 0, .393), bisel=.003, suave=False)
    T.pieza(caja(.38, .016, .67), 'madera', poner(.387, .262, .393), suave=False)
    for z in (.07, .345):
        T.pieza(caja(.37, .5, .016), 'madera', poner(.387, .005, z), suave=False)
    T.pieza(caja(.36, .48, .055), 'negro', poner(.387, .01, .03), suave=False)
    for x in (-.55, .18):
        T.pieza(caja(.012, .46, .1), 'madera', poner(x, 0, .675), suave=False)
    T.unir('mostrador_mueble')

    def gaveta(nombre, x, z, w, h, hondo, cosas):
        EJE = Matrix.Translation((x, -.27, z))
        T.pieza(caja(w, .02, h), 'frente', EJE @ poner(0, -.004, 0), bisel=.004, suave=False)
        for s in (-1, 1):
            T.pieza(caja(.008, hondo, h * .7), 'dentro', EJE @ poner(s * (w / 2 - .022), hondo / 2, -h * .08), suave=False)
        T.pieza(caja(w - .044, .008, h * .7), 'dentro', EJE @ poner(0, hondo, -h * .08), suave=False)
        T.pieza(caja(w - .044, hondo, .006), 'dentro', EJE @ poner(0, hondo / 2, -h * .43), suave=False)
        for dx in ((-.2, .2) if w > .5 else (0,)):
            T.pieza(tubo([(dx - .036, -.012, 0), (dx - .034, -.03, -.003), (dx, -.034, -.006), (dx + .034, -.03, -.003), (dx + .036, -.012, 0)], .0042, 7), 'laton', EJE)
        cosas(EJE @ poner(0, 0, -h * .43 + .0035))
        T.unir(nombre, EJE)

    def centro(M):
        # Los lapiceros, un rosario y las gafas de repuesto.
        for i in range(4):
            T.pieza(torno([(.001, 0), (.0042, .008), (.0042, .13), (.001, .131)], 8), 'negro' if i % 2 else 'laton', M @ poner(-.2 + i * .02, .1 + .02 * i, .0045, 0, 90, 20 * math.sin(i * 3) + 8))
        T.pieza(tubo([(.1 + .055 * math.cos(a), .16 + .04 * math.sin(a) + .008 * math.sin(3 * a), .004) for a in np.linspace(0, TAU, 25)], .0034, 5), 'negro', M)
        T.pieza(caja(.004, .032, .004), 'laton', M @ poner(.1, .096, .003), suave=False)
        T.pieza(caja(.018, .004, .004), 'laton', M @ poner(.1, .1, .003), suave=False)
        acostado(T, 'sobre', -.02, .17, .001, .12, .16, 12, M)

    def arriba(M):
        # Las pastillas para dormir, llenas; pilas gastadas.
        T.pieza(caja(.11, .05, .03), 'caja', M @ poner(-.06, .12, .015, 0, 0, 14), suave=False)
        T.pieza(caja(.11, .05, .03), 'caja', M @ poner(-.055, .19, .015, 0, 0, -6), suave=False)
        for i in range(3):
            T.pieza(torno([(.0135, 0), (.0135, .05), (.004, .051), (.004, .054), (.001, .054)], 12), 'pila', M @ poner(.05 + i * .031, .12 + .01 * i, .0138, 90, 0, 14 * math.sin(i * 4)))

    def abajo(M):
        # La camisa del uniforme, doblada, y encima la foto de los dos.
        for i in range(3):
            T.pieza(caja(.26, .3, .03), 'panal', M @ poner(0, .19, .016 + i * .031, 0, 0, 2 * math.sin(i * 4)), bisel=.012)
        T.pieza(caja(.13, .17, .008), 'madera', M @ poner(.0, .16, .102, 0, 0, 8), bisel=.002, suave=False)
        acostado(T, 'foto', .0, .16, .1065, .108, .146, 8, M)
    gaveta('cajonC', -.185, .68, .7, .1, .4, centro)
    gaveta('cajon1', .387, .53, .34, .33, .42, arriba)
    gaveta('cajon2', .387, .207, .34, .25, .42, abajo)
    sombra(mallas(), .16, .3, planos=PISO)
    vista_abierta({'cajonC': ('sale', .28), 'cajon1': ('sale', .3), 'cajon2': ('sale', .34)}, (-.75, -1.7, 1.75), (.05, -.1, .5), 38)


# --- Lo que hay encima: 1,1 x 0,24 x 0,5 m ------------------------------------------------------------------------------------------------
def cosas():
    A = Atlas('cosas_porteria', 1024)
    A.muestra('hoja1', 0, 0, .5, .375, renglones(13, 431, [1] * 13), .95)
    A.muestra('hoja2', .5, 0, .5, .375, renglones(13, 437, [1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 0, 0]), .95)
    A.muestra('pasta', 0, .375, .25, .25, liso((.13, .035, .03), 441, .4, (.05, .03, .02), .6), .7)
    A.muestra('canto', .25, .375, .25, .125, lambda u, v: np.ones(u.shape + (3,)) * np.array((.46, .42, .33)) * (.55 + .5 * ruido(u, v, 4, 443, 60))[..., None], .97)
    A.muestra('cromo', .5, .375, .125, .125, liso((.45, .45, .43), 445, .5, (.2, .14, .08), .5), .3, .85)
    A.muestra('negro', .625, .375, .125, .125, liso((.025, .025, .028), 447, .4), .4)
    A.muestra('verde', .75, .375, .25, .125, esmaltado((.055, .12, .085), 449), .4, .2)
    A.muestra('loza', .25, .5, .125, .125, liso((.5, .47, .4), 451, .3, (.24, .16, .08), .5), .3)
    A.muestra('ficha', .375, .5, .125, .125, liso((.5, .37, .14), 453, .4), .45, .7)

    def esfera(u, v):
        c = np.ones(u.shape + (3,)) * np.array((.68, .64, .5)) * (.85 + .2 * nubes(u, v, 455, 3))[..., None]
        d, a = np.hypot(u - .5, v - .5), np.arctan2(u - .5, v - .5) % TAU
        c = mezcla(c, (.05, .05, .05), ((np.abs((a / TAU * 12 + .5) % 1 - .5) < .05) & (d > .36) & (d < .45)) * 1.)
        # Las dos y catorce. En la minuta, las ultimas tres noches son esa hora.
        for ang, largo, g in ((TAU * (2 + 14 / 60) / 12, .22, .022), (TAU * 14 / 60, .35, .014)):
            t = (u - .5) * math.sin(ang) + (v - .5) * math.cos(ang)
            s = np.abs((u - .5) * math.cos(ang) - (v - .5) * math.sin(ang))
            c = mezcla(c, (.03, .03, .03), ((t > -.05) & (t < largo) & (s < g)) * 1.)
        return c
    A.muestra('esfera', .75, .5, .25, .25, esfera, .5)
    T = Taller(A)
    # El registro de visitas, abierto: a la derecha hay salidas sin firmar. (Centro: x = -.26; en el juego se lee ahi.)
    R0 = poner(-.265, -.06, 0, 0, 0, 3)
    T.pieza(caja(.47, .3, .005), 'pasta', R0 @ poner(0, 0, .0025), bisel=.001, suave=False)
    for s in (-1, 1):
        secc = []
        n = 9
        for i in range(n):
            t = i / (n - 1)
            x = s * (.004 + .222 * t)
            z = .0055 + .017 * math.sin(math.pi * min(1, t * 1.25 + .12)) * (1 - .35 * t) + .004
            secc.append((x, z))
        bm = bmesh.new()
        capa = bm.loops.layers.uv.new('UVMap')
        filas = [[bm.verts.new((x, y, z)) for y in (-.142, .142)] for x, z in secc]
        for i in range(n - 1):
            cara = bm.faces.new((filas[i][0], filas[i + 1][0], filas[i + 1][1], filas[i][1]))
            for l, (a, b) in zip(cara.loops, ((i, 0), (i + 1, 0), (i + 1, 1), (i, 1))):
                u = a / (n - 1)
                l[capa].uv = (u if s > 0 else 1 - u, b)
        T.pieza(bm, 'hoja2' if s > 0 else 'hoja1', R0)
        T.pieza(caja(.218, .28, .006), 'canto', R0 @ poner(s * .115, 0, .0078), suave=False)
    T.pieza(caja(.012, .3, .0012), 'pasta', R0 @ poner(.02, -.01, .0225, 0, 6, 0), suave=False)
    # El reloj despertador, parado a las 2:14.
    M = poner(.48, .14, 0, 0, 0, -16)
    T.pieza(torno([(.001, -.022), (.05, -.022), (.054, -.018), (.054, .02), (.05, .024), (.047, .02), (.001, .019)], 28), 'verde', M @ poner(0, 0, .068, 90))
    frente(T, 'esfera', 0, -.0195, .068, .092, .092, M)
    for s in (-1, 1):
        T.pieza(torno([(.02, 0), (.019, .008), (.012, .015), (.001, .018)], 16), 'cromo', M @ poner(s * .028, 0, .12, 0, s * 28, 0))
        T.pieza(tubo([(s * .03, 0, .028), (s * .042, 0, 0)], .004, 6), 'cromo', M)
    T.pieza(tubo([(-.02, 0, .14), (-.012, 0, .158), (.012, 0, .158), (.02, 0, .14)], .0024, 6), 'cromo', M)
    # El termo y el pocillo del ultimo tinto.
    T.pieza(torno([(.044, 0), (.046, .006), (.046, .16), (.04, .17), (.034, .176), (.034, .185)], 24), 'verde', poner(.32, .2, 0))
    T.pieza(torno([(.036, .18), (.036, .222), (.032, .23), (.001, .231)], 20), 'cromo', poner(.32, .2, 0))
    T.pieza(torno([(.024, 0), (.034, .006), (.037, .052), (.035, .054), (.031, .05), (.029, .012), (.001, .01)], 22), 'loza', poner(.2, .13, 0))
    T.pieza(tubo([(.236, .13, .042), (.253, .13, .037), (.254, .13, .022), (.234, .13, .014)], .0036, 6), 'loza')
    T.pieza(torno([(.029, .016), (.001, .0162)], 16), 'negro', poner(.2, .13, 0))
    # Las gafas, dobladas sobre nada.
    G = poner(.33, -.12, .012, 0, 0, 24)
    for s in (-1, 1):
        T.pieza(tubo([(s * .034 + .027 * math.cos(a), .0, .012 + .021 * math.sin(a)) for a in np.linspace(0, TAU, 19)], .0018, 5), 'negro', G @ poner(0, 0, -.003))
        T.pieza(tubo([(s * .061, 0, .018), (s * .058, .06, .003), (s * .03, .1, -.008)], .0016, 5), 'negro', G)
    T.pieza(tubo([(-.008, 0, .016), (0, 0, .02), (.008, 0, .016)], .0016, 5), 'negro', G)
    # La campanilla del mostrador.
    T.pieza(torno([(.04, 0), (.04, .006), (.034, .009), (.036, .012), (.03, .03), (.016, .041), (.004, .044), (.004, .05), (.001, .051)], 26), 'ficha', poner(-.5, .19, 0))
    T.unir('cosas')
    sombra(mallas(), .09, .34, planos=PISO)
    exportar(SALIDA, VISTA, (-.15, -.85, .65), (0, 0, .03), 38)


# --- El rincon de la pared: 1 x 0,78 m. El calendario se acabo y siguio contando en la pared -----------------------------------------------
def pared():
    A = Atlas('pared_porteria', 1024)

    def calendario(u, v):
        c = np.ones(u.shape + (3,)) * np.array((.6, .55, .43)) * (.85 + .22 * nubes(u, v, 461, 3))[..., None]
        # Arriba, un paisaje de almanaque; abajo, los dias.
        cerro = .72 + .07 * np.sin(u * 7) + .03 * np.sin(u * 19)
        arriba = v > .56
        c = np.where((arriba & (v > cerro) & (v < .97) & (np.abs(u - .5) < .46))[..., None], np.array((.3, .4, .42)) * (.8 + .4 * nubes(u, v, 463, 3))[..., None], c)
        c = np.where((arriba & (v <= cerro) & (v > .6) & (np.abs(u - .5) < .46))[..., None], np.array((.13, .19, .1)) * (.6 + .8 * nubes(u, v, 465, 6))[..., None], c)
        c = mezcla(c, (.35, .05, .04), texto(u, v, 'MARZO', .5 - ancho_de('MARZO', .06, .68) / 2, .485, .06, .2, .68))
        X, Y = (u - .07) / .86 * 7, (.45 - v) / .42 * 5
        i, j = np.floor(X).astype(int), np.floor(Y).astype(int)
        dia = j * 7 + i + 1
        dentro = (X >= 0) & (X < 7) & (Y >= 0) & (Y < 5) & (dia <= 31)
        fx, fy = X % 1, Y % 1
        c = mezcla(c, (.4, .36, .3), (dentro & ((fx < .03) | (fy < .03))) * .8)
        for d in range(1, 32):
            q = str(d)
            x, y = .07 + ((d - 1) % 7 + .3) * .86 / 7, .45 - ((d - 1) // 7 + .72) * .42 / 5
            c = mezcla(c, (.07, .07, .08), texto(u, v, q, x, y, .03, .22, .68) * .85)
        # Cada dia, tachado con el mismo lapicero.
        tacha = np.minimum(np.abs(fx - fy), np.abs(fx + fy - 1))
        return mezcla(c, (.08, .09, .3), (dentro & (tacha < .055) & (fx > .1) & (fx < .9) & (fy > .1) & (fy < .9)) * (.6 + .3 * nubes(u, v, 467, 8)))
    A.muestra('calendario', 0, 0, .375, .55, calendario, .9)
    A.muestra('foto1', .375, 0, .25, .25, foto(471, ((.33, .62, .15), (.67, .57, .55))), .45)
    A.muestra('foto2', .625, 0, .25, .25, foto(475, ((.2, .5, .2), (.4, .55, .1), (.6, .52, .3), (.8, .57, .2)), (.36, .35, .27)), .45)
    A.muestra('recorte', .375, .25, .25, .25, papel(479, 16, color=(.44, .38, .25)), .95)
    A.muestra('marco', .625, .25, .25, .25, madera((.13, .07, .04), semilla=481, cuanto=.4), .5)
    A.muestra('palma', .875, 0, .125, .25, liso((.42, .35, .16), 483, .6, (.25, .18, .08), .6), .9)
    A.muestra('grafito', .875, .25, .125, .125, liso((.055, .052, .05), 485, .4), .8)
    A.muestra('laton', .875, .375, .125, .125, liso((.42, .31, .13), 487, .5), .4, .85)
    T = Taller(A)
    # El calendario, clavado.
    M = poner(-.27, 0, .2, 0, 0, 0)
    n = 6
    bm = bmesh.new()
    capa = bm.loops.layers.uv.new('UVMap')
    v = [[bm.verts.new(((i / n - .5) * .34, -.004 - .012 * (1 - j / n) ** 2 - .004 * math.sin(i * 1.1) * (1 - j / n), j / n * .5)) for i in range(n + 1)] for j in range(n + 1)]
    for j in range(n):
        for i in range(n):
            cara = bm.faces.new((v[j][i], v[j][i + 1], v[j + 1][i + 1], v[j + 1][i]))
            for l, (a, b) in zip(cara.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))):
                l[capa].uv = (a / n, b / n)
    T.pieza(bm, 'calendario', M)
    T.pieza(torno([(.005, 0), (.005, .002), (.001, .004)], 10), 'laton', M @ poner(0, -.004, .488, 90))
    # Las rayas: de a cinco, desde el borde de la hoja hacia abajo y hacia el lado. No caben mas.
    r = random.Random(31)
    for g in range(21):
        fila, col = g // 7, g % 7
        x, z = -.44 + col * .062, .155 - fila * .058
        for k in range(4):
            T.pieza(caja(.0024, .0006, .036), 'grafito', poner(x + k * .0095 + r.random() * .002, -.0005, z + r.random() * .004, 0, r.random() * 8 - 4, 0), suave=False)
        if g < 20:
            T.pieza(caja(.0024, .0006, .05), 'grafito', poner(x + .015, -.0007, z, 0, 58, 0), suave=False)

    def marco(x, z, w, h, que, giro):
        M = poner(x, 0, z, 0, giro, 0)
        for s in (-1, 1):
            T.pieza(caja(.016, .018, h + .032), 'marco', M @ poner(s * (w / 2 + .008), -.009, 0), bisel=.003, suave=False)
            T.pieza(caja(w, .018, .016), 'marco', M @ poner(0, -.009, s * (h / 2 + .008)), bisel=.003, suave=False)
        frente(T, que, 0, -.007, 0, w, h, M)
    marco(.1, .56, .19, .24, 'foto1', -1.5)
    marco(.36, .47, .24, .18, 'foto2', 2)
    frente(T, 'recorte', .15, -.0015, .3, .16, .2, poner(0, 0, 0, 0, 1.5, 0))
    # La palma del Domingo de Ramos, en cruz.
    T.pieza(cinta([(.37, -.004, .13), (.372, -.01, .24), (.37, -.004, .345)], [(0, -1, 0)] * 3, [.004, .02, .004], .002), 'palma')
    T.pieza(cinta([(.3, -.007, .262), (.37, -.013, .268), (.44, -.007, .262)], [(0, -1, 0)] * 3, [.004, .017, .004], .002), 'palma')
    T.unir('pared')
    sombra(mallas(), .05, .4, planos=DETRAS)
    exportar(SALIDA, VISTA, (-.2, -1.5, .45), (-.02, 0, .37), 48)


# --- El llavero: 0,46 x 0,56 x 0,11 m, contra el muro, con su puerta -----------------------------------------------------------------------
def llavero():
    A = Atlas('llavero', 1024)
    VERDE = (.13, .16, .13)
    A.muestra('lamina', 0, 0, .375, .375, esmaltado(VERDE, 501), .45, .25)
    A.muestra('puerta', .375, 0, .375, .375, esmaltado(tuple(q * 1.15 for q in VERDE), 503), .45, .25)
    A.muestra('laton', .75, 0, .125, .125, liso((.62, .47, .2), 505, .5, (.12, .11, .07), .7), .42, .85)
    A.muestra('hierro', .875, 0, .125, .125, liso(HIERRO, 507, .6, (.16, .07, .03), .8), .5, .75)
    A.muestra('ficha', .75, .125, .125, .125, liso((.4, .07, .05), 509, .4), .7)

    def fondo(u, v):
        c = np.ones(u.shape + (3,)) * np.array((.42, .39, .3)) * (.8 + .3 * nubes(u, v, 511, 4))[..., None]
        for j, p in enumerate('54321'):
            for i in range(4):
                x, y = (i + .5) / 4, 1 - (j + .22) / 5.1
                q = p + '0' + str(i + 1) if i < 3 else ('TERR.', 'SERV.', 'CONT.', 'ASC.', 'PPAL.')[j]
                c = mezcla(c, (.07, .06, .06), texto(u, v, q, x - ancho_de(q, .028, .82) / 2, y - .014, .028, .2, .82) * .9)
                c = mezcla(c, (.25, .21, .14), np.exp(-(((u - x) * .82) ** 2 / .0004 + (v - y + .1) ** 2 / .003)) * .45)
        return c
    A.muestra('fondo', 0, .375, .41, .5, fondo, .9)

    def lista(u, v):
        c = np.ones(u.shape + (3,)) * np.array((.58, .54, .42)) * (.85 + .2 * nubes(u, v, 515, 3))[..., None]
        for i, q in enumerate(('NO CONTESTAR', '', '302   2.14', '402   3.10', '302   2.14', '101   2.14', '', '101 SOY YO')):
            c = mezcla(c, (.08, .08, .2), texto(u, v, q, .1, .86 - i * .1, .05, .16, .8, ladeo=.02 * math.sin(i * 3)) * .85)
        return mezcla(c, (.3, .2, .1), escalon(.6, .8, nubes(u, v, 519, 3, 4)) * .5)
    A.muestra('lista', .5, .375, .3, .375, lista, .95)
    T = Taller(A)
    W, H, D = .46, .56, .1
    for s in (-1, 1):
        T.pieza(caja(.01, D, H), 'lamina', poner(s * (W / 2 - .005), -D / 2, H / 2), bisel=.002, suave=False)
        T.pieza(caja(W, D, .01), 'lamina', poner(0, -D / 2, H / 2 + s * (H / 2 - .005)), bisel=.002, suave=False)
    frente(T, 'fondo', 0, -.004, H / 2, W - .02, H - .02)

    def llave(x, z, quien, giro):
        M = poner(x, -.03, z, 0, giro)
        T.pieza(tubo([(.01 * math.cos(a), 0, -.012 + .01 * math.sin(a)) for a in np.linspace(0, TAU, 13)], .0021, 5), quien, M)
        T.pieza(tubo([(0, 0, -.022), (0, 0, -.062)], .0023, 6), quien, M)
        for d, w in ((.004, .011), (.012, .008)):
            T.pieza(caja(w, .0022, .005), quien, M @ poner(w / 2, 0, -.062 + d), suave=False)
        T.pieza(torno([(.014, -.0008), (.014, .0008)], 12), 'ficha', M @ poner(-.007, -.004, -.032, 90))
    # Todos los ganchos; llaves, casi ninguna: las devolvieron arriba. La de la puerta principal no esta (la tiene el en el cinturon).
    for j in range(5):
        for i in range(4):
            x, z = ((i + .5) / 4 - .5) * (W - .02), .01 + (H - .02) * (1 - (j + .42) / 5.1)
            T.pieza(tubo([(x, -.004, z), (x, -.03, z), (x, -.036, z + .003), (x, -.037, z + .009)], .0017, 5), 'hierro')
            if (j, i) in ((0, 1), (3, 0), (4, 1), (2, 3), (1, 2)):
                llave(x, z, 'laton' if i % 2 else 'hierro', 6 * math.sin(i * 4 + j))
    T.unir('llavero_caja')
    EJE = Matrix.Translation((-W / 2, -D, H / 2))
    T.pieza(caja(W, .008, H), 'puerta', EJE @ poner(W / 2, -.004, 0), bisel=.002, suave=False)
    T.pieza(caja(W - .06, .004, H - .06), 'puerta', EJE @ poner(W / 2, -.0095, 0), bisel=.001, suave=False)
    T.pieza(torno([(.012, 0), (.012, .004), (.004, .006), (.004, .02), (.001, .021)], 14), 'hierro', EJE @ poner(W - .03, -.008, 0, 90))
    # Por dentro, la lista que nadie le mando pegar.
    plano(T, 'lista', ((W - .06, .0012, -.17), (.07, .0012, -.17), (.07, .0012, .2), (W - .06, .0012, .2)), EJE)
    T.unir('puerta', EJE)
    sombra(mallas(), .07, .34, planos=DETRAS)
    vista_abierta({'puerta': ('gira', -118)}, (.1, -1.25, .5), (-.08, 0, .28), 42)


# --- La taquilla: 0,9 x 1,8 x 0,3 m. A un lado el uniforme; al otro, con lo que arreglaba el edificio ---------------------------------------
def taquilla():
    A = Atlas('taquilla', 1024)
    GRIS = (.17, .2, .2)
    A.muestra('lamina', 0, 0, .375, .375, esmaltado(GRIS, 521), .45, .25)
    A.muestra('puerta', .375, 0, .375, .5, esmaltado(tuple(q * 1.15 for q in GRIS), 523), .42, .25)
    A.muestra('dentro', .75, 0, .25, .25, esmaltado(tuple(q * .5 for q in GRIS), 525), .8, .2)
    A.muestra('pano', 0, .375, .375, .375, tela((.035, .045, .075), 527, (.1, .1, .1), .4), .97)
    A.muestra('dorado', .75, .25, .125, .125, liso((.55, .41, .17), 529, .4), .35, .85)
    A.muestra('hierro', .875, .25, .125, .125, liso(HIERRO, 531, .6, (.18, .08, .04), .9), .5, .75)
    A.muestra('rojo', .75, .375, .125, .125, esmaltado((.28, .035, .025), 533), .45, .3)
    A.muestra('mango', .875, .375, .125, .125, madera((.36, .23, .12), semilla=535), .6)
    A.muestra('cuero', .375, .5, .125, .25, liso((.055, .035, .025), 537, .5), .5)
    A.muestra('carton', .5, .5, .25, .25, rotulo('BOMBILLOS', 539, .22, (.4, .31, .18), (.1, .06, .04), 1.3), .95)
    A.muestra('placa', .75, .5, .25, .125, rotulo('PORTERIA', 541, .5, (.5, .38, .16), (.05, .04, .03), 3.6), .4, .8)
    A.muestra('trapo', .75, .625, .25, .125, tela((.33, .29, .22), 543), .98)
    T = Taller(A)
    W, D, H = .9, .28, 1.8
    for s in (-1, 1):
        T.pieza(caja(.01, D, H - .02), 'lamina', poner(s * (W / 2 - .005), .01, H / 2), bisel=.002, suave=False)
    T.pieza(caja(.012, D - .02, H - .1), 'dentro', poner(0, .015, H / 2), suave=False)
    T.pieza(caja(W, .008, H - .02), 'dentro', poner(0, .146, H / 2), suave=False)
    T.pieza(caja(W, .3, .02), 'lamina', poner(0, 0, H - .01), bisel=.003, suave=False)
    T.pieza(caja(W - .02, D, .08), 'lamina', poner(0, .01, .04), suave=False)
    T.pieza(caja(W - .03, D - .03, .008), 'dentro', poner(0, .01, 1.5), suave=False)
    # A la izquierda: el saco del uniforme en su gancho, la gorra en la repisa y los zapatos embolados.
    T.pieza(tubo([(-.44, .02, 1.45), (-.01, .02, 1.45)], .008, 8), 'hierro')
    M = poner(-.225, .02, 1.45)
    T.pieza(tubo([(.01 * math.cos(a), 0, .002 + .012 * math.sin(a)) for a in np.linspace(3.6, -.9, 8)] + [(0, 0, -.04)], .002, 5), 'hierro', M)
    s = []
    for j, (z, rx, ry) in enumerate(((-.035, .03, .03), (-.07, .1, .045), (-.11, .165, .06), (-.17, .18, .07), (-.4, .17, .072), (-.6, .165, .074), (-.8, .18, .082), (-.815, .176, .078))):
        s.append([(rx * math.cos(a), ry * math.sin(a) * (1 + .1 * math.sin(a * 4 + j * .3) * min(1, j / 3)), z + .004 * math.sin(a * 3 + j)) for a in np.linspace(0, TAU, 33)[:-1]])
    T.pieza(anillos(s), 'pano', M, repite=(2, 1))
    for lado in (-1, 1):
        T.pieza(tubo([(lado * .155, 0, -.12), (lado * .19, -.012, -.25), (lado * .195, -.03, -.45), (lado * .188, -.04, -.66)], [.045, .046, .04, .037], 12), 'pano', M)
        T.pieza(tubo([(lado * .188 + .038 * math.cos(a), -.04 + .038 * math.sin(a), -.62) for a in np.linspace(0, TAU, 13)], .003, 5), 'dorado', M)
        T.pieza(cinta([(lado * .015, -.05, -.07), (lado * .07, -.079, -.2), (lado * .02, -.085, -.34)], [(0, -1, .1)] * 3, [.03, .055, .012], .004), 'pano', M)
        T.pieza(caja(.075, .02, .012), 'dorado', M @ poner(lado * .13, -.02, -.078, 0, lado * 24, 0), bisel=.003, suave=False)
    for i in range(4):
        T.pieza(torno([(.009, 0), (.009, .003), (.001, .006)], 10), 'dorado', M @ poner(0, -.079 - .002 * i, -.36 - i * .11, 90))
    frente(T, 'placa', -.085, -.0785, -.28, .07, .019, M)
    T.pieza(torno([(.1, 0), (.104, .012), (.1, .045), (.112, .075), (.105, .088), (.001, .093)], 28), 'pano', poner(-.22, .02, 1.508))
    T.pieza(torno([(.1045, .008), (.1045, .02)], 28), 'dorado', poner(-.22, .02, 1.508))
    bm = bola(.075, 2, (1.1, .75, .16))
    T.pieza(bm, 'cuero', poner(-.22, -.075, 1.517, -10))
    for x in (-.3, -.16):
        T.pieza(bola(.05, 2, (.85, 2.1, .7)), 'cuero', poner(x, -.01, .118, 0, 0, 4))
        T.pieza(torno([(.034, 0), (.036, .05), (.038, .062), (.03, .06)], 14), 'cuero', poner(x, .045, .11))
    # A la derecha: tres repisas.
    for z in (.46, .84, 1.17):
        T.pieza(caja(.42, D - .04, .008), 'dentro', poner(.226, .012, z), suave=False)
    # La llave de tubo, colgada: con la que golpeaba la bajante.
    K = poner(.35, -.045, .474, 0, 0, 90)
    T.pieza(tubo([(0, 0, .0), (.0, 0, .3)], [.011, .013], 8), 'rojo', poner(.12, .02, .85, 0, 8))
    T.pieza(caja(.034, .02, .06), 'hierro', poner(.165, .02, 1.12, 0, 8), bisel=.005, suave=False)
    T.pieza(caja(.052, .021, .018), 'hierro', poner(.171, .02, 1.156, 0, 8), bisel=.003, suave=False)
    # Bombillos, el aceite, la linterna, la estopa, los alicates y el rollo de alambre.
    T.pieza(caja(.2, .16, .13), 'carton', poner(.3, .03, .91, 0, 0, 5), suave=False)
    T.pieza(torno([(.04, 0), (.042, .006), (.042, .1), (.03, .115), (.008, .125), (.005, .19), (.003, .2)], 20), 'rojo', poner(.12, .03, 1.174))
    T.pieza(torno([(.001, 0), (.02, 0), (.02, .13), (.032, .16), (.034, .19), (.001, .192)], 18), 'hierro', poner(.24, -.03, 1.196, 0, 90, 12))
    T.pieza(bola(.065, 2, (1.4, 1, .6)), 'trapo', poner(.12, .02, .5))
    T.pieza(tubo([(.3 + (.055 + .005 * math.sin(a * 2.7)) * math.cos(a), .02 + .055 * math.sin(a), .47 + .0035 * (a / 2)) for a in np.linspace(0, TAU * 5, 70)], .0032, 5), 'hierro')
    # Abajo, la caja de herramientas.
    T.pieza(caja(.34, .17, .12), 'rojo', poner(.225, .01, .142), bisel=.006, suave=False)
    T.pieza(caja(.342, .172, .008), 'hierro', poner(.225, .01, .206), suave=False)
    T.pieza(tubo([(.12, .01, .2), (.13, .01, .245), (.32, .01, .245), (.33, .01, .2)], .007, 8), 'hierro')
    T.pieza(caja(.2, .16, .1), 'carton', poner(.27, .02, 1.562, 0, 0, -9), suave=False)
    T.unir('taquilla_mueble')
    for nombre, lado in (('puertaI', -1), ('puertaD', 1)):
        EJE = Matrix.Translation((lado * .444, -.13, .94))
        w, c = .438, -lado * .219
        T.pieza(caja(w, .012, 1.68), 'puerta', EJE @ poner(c, -.006, 0), bisel=.003, suave=False)
        for k in range(6):
            for z in (.6, -.72):
                T.pieza(caja(.2, .006, .008), 'dentro', EJE @ poner(c, -.0125, z + k * .026), suave=False)
        T.pieza(caja(.022, .018, .09), 'hierro', EJE @ poner(c - lado * .18, -.02, .02), bisel=.003, suave=False)
        if lado < 0:
            frente(T, 'placa', c, -.0126, .5, .15, .042, EJE)
        T.unir(nombre, EJE)
    sombra(mallas(), .18, .28, planos=PISO)
    vista_abierta({'puertaI': ('gira', -108), 'puertaD': ('gira', 100)}, (-.25, -2.7, 1.5), (0, 0, .92), 42)


# --- Los contadores: 0,9 x 1,8 x 0,3 m. Nueve medidores; abajo, la caja del breaker con su palanca -------------------------------------------
def contadores():
    A = Atlas('contadores', 1024)
    A.muestra('tabla', 0, 0, .5, .5, madera((.2, .13, .08), semilla=551, cuanto=.5), .85)
    A.muestra('lamina', .5, 0, .25, .25, esmaltado((.2, .2, .185), 553), .5, .3)
    A.muestra('tapa', .75, 0, .25, .25, esmaltado((.24, .24, .22), 555), .5, .3)
    A.muestra('negro', .5, .25, .125, .125, liso((.022, .022, .024), 557, .4), .5)
    A.muestra('cobre', .625, .25, .125, .125, liso((.45, .2, .09), 559, .5, (.1, .2, .16), .6), .45, .8)
    A.muestra('peligro', .75, .25, .25, .125, rotulo('PELIGRO', 561, .5, (.55, .42, .06), (.05, .04, .03), 2.6), .7)
    A.muestra('rojo', .5, .375, .125, .125, liso((.32, .03, .025), 563, .4), .5)
    A.muestra('tubo', .625, .375, .125, .125, liso((.24, .24, .23), 565, .5, (.2, .1, .05), .8), .5, .7)
    CUALES = ('401', '402', '403', '301', '302', '303', '201', '202', '203')

    def cara(i, q):
        def f(u, v):
            c = np.ones(u.shape + (3,)) * np.array((.6, .57, .46)) * (.8 + .25 * nubes(u, v, 571 + i, 3))[..., None]
            d = np.hypot(u - .5, v - .5)
            c = mezcla(c, (.05, .05, .055), ((np.abs(u - .5) < .3) & (np.abs(v - .66) < .085)) * 1.)
            # El del 402 gasto mas que los otros ocho juntos.
            n = '99998' if q == '402' else ('00' + str(120 + i * 37))[:5]
            c = mezcla(c, (.85, .83, .74), texto(u, v, n, .5 - ancho_de(n, .1, 1) / 2, .61, .1, .2, 1))
            c = mezcla(c, (.3, .3, .3), ((np.abs(v - .42) < .02) & (np.abs(u - .5) < .27)) * 1.)
            c = mezcla(c, (.4, .04, .03), ((np.abs(v - .42) < .02) & (np.abs(u - .5 - (.04 if q == '402' else .1 * math.sin(i))) < .025)) * 1.)
            c = mezcla(c, (.07, .07, .07), texto(u, v, q, .5 - ancho_de(q, .11, 1) / 2, .2, .11, .2, 1) * .9)
            return mezcla(c, (.2, .18, .13), escalon(.4, .5, d) * .6)
        return f
    for i, q in enumerate(CUALES):
        A.muestra(f'm{i}', .1875 * (i % 5), .5 + .1875 * (i // 5), .1875, .1875, cara(i, q), .25)
    A.muestra('lista', .75, .6875, .25, .3125, papel(591, 9, color=(.5, .46, .36)), .95)
    T = Taller(A)
    # El tablero de madera contra el muro, en su marco, hasta el piso.
    T.pieza(caja(.9, .03, 1.78), 'tabla', poner(0, .135, .9), suave=False)
    for s in (-1, 1):
        T.pieza(caja(.04, .05, 1.8), 'tabla', poner(s * .43, .125, .9), bisel=.004, suave=False)
        T.pieza(caja(.9, .05, .04), 'tabla', poner(0, .125, .9 + s * .88), bisel=.004, suave=False)
    for i in range(9):
        x, z = -.28 + (i % 3) * .28, 1.6 - (i // 3) * .3
        T.pieza(caja(.16, .06, .2), 'negro', poner(x, .09, z - .02), bisel=.008, suave=False)
        T.pieza(torno([(.084, 0), (.084, .03), (.08, .034)], 26), 'lamina', poner(x, .062, z + .01, 90))
        disco(T, f'm{i}', .078, poner(x, .0275, z + .01))
        T.pieza(tubo([(x - .05, .08, z - .11), (x - .05, .08, z - .17)], .008, 6), 'tubo')
        T.pieza(tubo([(x + .05, .08, z - .11), (x + .05, .08, z - .17)], .008, 6), 'tubo')
    for j in range(3):
        T.pieza(caja(.8, .045, .03), 'lamina', poner(0, .1, 1.415 - j * .3), bisel=.003, suave=False)
    # Los tubos que bajan a la caja del breaker, y dos cables que alguien solto.
    for x in (-.3, .3):
        T.pieza(tubo([(x, .09, .8), (x, .09, .68), (x * .5, .09, .66)], .012, 8), 'tubo')
    T.pieza(tubo([(-.36, .1, .78), (-.39, .02, .6), (-.36, -.03, .42), (-.33, -.05, .36)], .004, 5), 'cobre')
    T.pieza(tubo([(.37, .1, .78), (.4, .04, .5), (.385, -.02, .3)], .004, 5), 'negro')
    frente(T, 'lista', .33, .118, .42, .13, .19)
    # La caja: hueca.
    x, z, w, h = 0, .48, .4, .4
    for s in (-1, 1):
        T.pieza(caja(.01, .15, h), 'lamina', poner(s * (w / 2 - .005), .045, z), suave=False)
        T.pieza(caja(w, .15, .01), 'lamina', poner(0, .045, z + s * (h / 2 - .005)), suave=False)
    T.pieza(caja(w, .006, h), 'negro', poner(0, .115, z), suave=False)
    T.pieza(caja(.14, .03, .24), 'lamina', poner(0, .098, z), bisel=.004, suave=False)
    for s in (-1, 1):
        T.pieza(caja(.02, .03, .05), 'cobre', poner(s * .035, .078, z + .085), suave=False)
        T.pieza(caja(.02, .03, .05), 'cobre', poner(s * .035, .078, z - .085), suave=False)
        for k in range(3):
            T.pieza(caja(.05, .04, .06), 'negro', poner(s * .14, .09, z - .1 + k * .1), bisel=.004, suave=False)
    T.unir('contadores_mueble')
    EJE = Matrix.Translation((-w / 2, -.03, z))
    T.pieza(caja(w, .01, h), 'tapa', EJE @ poner(w / 2, -.005, 0), bisel=.003, suave=False)
    frente(T, 'peligro', w / 2, -.0104, .06, .2, .075, EJE)
    T.pieza(caja(.02, .014, .06), 'negro', EJE @ poner(w - .03, -.014, 0), bisel=.003, suave=False)
    T.unir('tapa', EJE)
    # La palanca: abajo (cortada). Gira sobre x.
    EJE = Matrix.Translation((0, .07, z))
    for s in (-1, 1):
        T.pieza(caja(.012, .014, .1), 'cobre', EJE @ poner(s * .035, -.012, -.05), suave=False)
    T.pieza(caja(.1, .018, .02), 'negro', EJE @ poner(0, -.016, -.1), bisel=.004, suave=False)
    T.pieza(tubo([(0, -.016, -.1), (0, -.05, -.112)], [.011, .013], 10), 'rojo', EJE)
    T.unir('palanca', EJE)
    sombra(mallas(), .14, .3)
    exportar(SALIDA)
    if VISTA:
        bpy.data.objects['tapa'].rotation_euler.z = math.radians(-112)
        exportar(SALIDA + '.tmp.glb', VISTA, (-.45, -2.4, 1.4), (0, 0, .9), 42)
        os.remove(SALIDA + '.tmp.glb')


# --- La llave de paso, en su tubo: 0,3 x 0,3 x 0,24 m. La rueda gira sobre su eje (y) --------------------------------------------------------
def valvula():
    A = Atlas('valvula', 512)
    A.muestra('hierro', 0, 0, .5, .5, liso((.17, .165, .155), 601, .6, (.24, .11, .05), .95), .65, .6)
    A.muestra('rojo', .5, 0, .5, .5, liso((.3, .045, .03), 603, .5, (.2, .1, .05), .85), .55, .3)
    A.muestra('laton', 0, .5, .25, .25, liso((.42, .31, .13), 605, .5, (.1, .15, .1), .7), .4, .85)
    T = Taller(A)
    T.pieza(torno([(.062, 0), (.09, .002), (.09, .022), (.07, .026), (.078, .06), (.088, .12), (.078, .18), (.07, .214), (.09, .218), (.09, .238), (.062, .24)], 22), 'hierro')
    for k in range(6):
        a = k * TAU / 6
        for z in (-.004, .212):
            T.pieza(torno([(.009, 0), (.009, .032), (.001, .033)], 6), 'hierro', poner(.078 * math.cos(a), .078 * math.sin(a), z))
    T.pieza(torno([(.05, 0), (.046, .04), (.03, .055), (.024, .08), (.011, .084), (.011, .105)], 18), 'hierro', poner(0, -.06, .12, 90))
    T.unir('valvula_cuerpo')
    EJE = Matrix.Translation((0, -.165, .12))
    T.pieza(tubo([(.12 * math.cos(a), 0, .12 * math.sin(a)) for a in np.linspace(0, TAU, 33)], .0105, 8), 'rojo', EJE)
    for k in range(4):
        a = k * TAU / 4 + .4
        T.pieza(tubo([(.015 * math.cos(a), .004, .015 * math.sin(a)), (.115 * math.cos(a), 0, .115 * math.sin(a))], [.009, .007], 6), 'rojo', EJE)
    T.pieza(torno([(.022, -.012), (.022, .01), (.012, .014), (.001, .016)], 14), 'laton', EJE @ poner(0, 0, 0, 90))
    T.unir('rueda', EJE)
    sombra(mallas(), .08, .32)
    exportar(SALIDA, VISTA, (-.45, -.65, .4), (0, -.03, .12), 45)


# --- El aseo: el balde, el trapero y la escoba contra el rincon, 0,55 x 1,45 x 0,42 m ---------------------------------------------------------
def aseo():
    A = Atlas('aseo', 512)
    A.muestra('zinc', 0, 0, .5, .5, liso((.33, .34, .33), 611, .6, (.2, .12, .07), .7), .45, .7)
    A.muestra('palo', .5, 0, .25, .5, madera((.4, .27, .15), semilla=613, cuanto=.5), .8)
    A.muestra('mecha', .75, 0, .25, .5, tela((.32, .29, .23), 615, (.18, .14, .09), .9), .98)
    A.muestra('cerda', 0, .5, .25, .25, liso((.3, .2, .08), 617, .8), .95)
    A.muestra('agua', .25, .5, .25, .25, liso((.03, .03, .026), 619, .5), .08)
    T = Taller(A)
    T.pieza(torno([(.095, 0), (.1, .006), (.135, .24), (.142, .243), (.142, .252), (.13, .25), (.098, .02), (.001, .018)], 26), 'zinc', poner(-.12, -.06, 0))
    T.pieza(torno([(.121, .17), (.001, .1702)], 24), 'agua', poner(-.12, -.06, 0))
    T.pieza(tubo([(-.12 + .137 * math.cos(a), -.06 - .02 - .06 * math.sin(a), .245 - .05 * math.sin(a)) for a in np.linspace(0, math.pi, 12)], .003, 6), 'zinc')
    T.pieza(tubo([(-.1, -.05, .05), (.02, .17, 1.38)], .0115, 8), 'palo')
    r = random.Random(5)
    for i in range(26):
        a = i * 2.4
        q = .02 + .05 * r.random()
        T.pieza(tubo([(-.098, -.047, .2), (-.098 + q * math.cos(a) * .7, -.047 + q * math.sin(a) * .7, .13), (-.1 + q * 1.4 * math.cos(a), -.05 + q * 1.4 * math.sin(a), .04 + .02 * r.random())], .006, 4), 'mecha')
    T.pieza(tubo([(.18, .0, .24), (.22, .18, 1.43)], .0115, 8), 'palo')
    T.pieza(caja(.27, .05, .05), 'palo', poner(.176, -.012, .235, -8), bisel=.008, suave=False)
    for i in range(34):
        x = .176 - .125 + i * .0076
        T.pieza(tubo([(x, -.014, .215), (x + .012 * math.sin(i * 5), -.03 + .012 * math.cos(i * 3), .02 + .02 * r.random())], .0062, 4), 'cerda')
    T.unir('aseo')
    sombra(mallas(), .12, .3, planos=PISO)
    exportar(SALIDA, VISTA, (-.9, -1.9, 1.1), (0, 0, .6), 45)


# --- El retrato de la senora: 0,4 x 0,62 x 0,13 m, contra el muro, con su repisa --------------------------------------------------------------
def retrato():
    A = Atlas('retrato', 512)
    A.muestra('foto', 0, 0, .5, .625, foto(621, ((.5, .6, .9),), (.4, .34, .25)), .4)
    A.muestra('marco', .5, 0, .25, .5, madera((.12, .06, .035), semilla=623, cuanto=.4), .45)
    A.muestra('cinta', .75, 0, .25, .25, tela((.02, .02, .024), 625, (.05, .05, .05), .2), .8)
    A.muestra('cera', .75, .25, .125, .125, liso((.55, .48, .33), 627, .3), .6)
    A.muestra('flor', .875, .25, .125, .125, liso((.33, .12, .08), 629, .6, (.18, .1, .05), .7), .95)
    A.muestra('tallo', .75, .375, .125, .125, liso((.17, .15, .07), 631, .5), .95)
    A.muestra('vidrio', .875, .375, .125, .125, liso((.2, .22, .2), 633, .4), .12)
    T = Taller(A)
    w, h, z = .26, .34, .42
    for s in (-1, 1):
        T.pieza(caja(.026, .024, h + .052), 'marco', poner(s * (w / 2 + .013), -.012, z), bisel=.006, suave=False)
        T.pieza(caja(w, .024, .026), 'marco', poner(0, -.012, z + s * (h / 2 + .013)), bisel=.006, suave=False)
    frente(T, 'foto', 0, -.008, z, w, h)
    # El mono negro, en la esquina.
    T.pieza(cinta([(-.16, -.026, .53), (-.1, -.03, .595), (-.05, -.026, .625)], [(0, -1, .1)] * 3, .03, .0015), 'cinta')
    # La repisa: una vela consumida y dos claveles secos.
    T.pieza(caja(.36, .12, .018), 'marco', poner(0, -.06, .15), bisel=.004, suave=False)
    for s in (-1, 1):
        T.pieza(caja(.016, .08, .09), 'marco', poner(s * .13, -.04, .098), bisel=.004, suave=False)
    T.pieza(torno([(.026, 0), (.028, .004), (.024, .02), (.02, .032), (.012, .036), (.001, .03)], 18), 'cera', poner(-.11, -.06, .1595))
    T.pieza(torno([(.018, 0), (.022, .004), (.02, .07), (.016, .1), (.02, .11), (.017, .11), (.014, .1), (.001, .01)], 16), 'vidrio', poner(.1, -.055, .1595))
    for s, a in ((-1, .3), (1, 1.4)):
        q = (.1 + s * .035, -.075 - .01 * s, .345 - .03 * (s + 1))
        T.pieza(tubo([(.1, -.055, .18), (.1 + s * .012, -.06, .29), q], .002, 5), 'tallo')
        for k in range(3):
            T.pieza(torno([(.004, 0), (.016 - .004 * k, .012), (.018 - .004 * k, .02), (.006, .016)], 10), 'flor', poner(q[0], q[1], q[2] - .004 + k * .004, 14 * s, 20 * s, k * 40))
    T.unir('retrato')
    sombra(mallas(), .06, .36, planos=DETRAS)
    exportar(SALIDA, VISTA, (-.3, -1.15, .5), (0, 0, .36), 50)


def ropero101():
    piso2.ropero(surcos=False)


globals()[CUAL]()
