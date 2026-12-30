# Lo que le faltaba al vestibulo y a la porteria (M29): poco, y que diga que hace meses nadie pasa por aqui. Modelos originales, por
# codigo. Uno por ejecucion:
#   blender --background --factory-startup --python herramientas/modelos/vestibulo.py -- <cual> <salida.glb> [<vista.png>]
# <cual>: matera (un almendro que se seco en su matera), entrada (el tapete de la puerta, con el correo y las hojas que entraron por
# debajo), caido (el yeso que se solto del techo), balde (debajo de la gotera, lleno) o perchero (con un impermeable y un paraguas).
# El frente mira a -y (en el juego, +z). Usa las pinturas de piso2.py. Nada de lo escrito se puede leer: no cuenta nada nuevo.
import os, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from piso2 import *
import piso2

HOJA = lambda s: liso((.3, .19, .075), s, .65, (.13, .075, .035), .85)


def hojita(T, muestra, x, y, z, giro, largo=.085, alza=.012, r=None):
    """Una hoja de almendro, seca: ancha, con la punta levantada."""
    q = r or random.Random(int(x * 1000) ^ int(y * 1000))
    M = poner(x, y, z, 0, 0, giro)
    p = [(-largo * .5, 0, .001), (-largo * .2, 0, .004 + alza * .5), (largo * .15, 0, .003), (largo * .5, .004, alza + q.random() * alza)]
    T.pieza(cinta([M @ Vector(k) for k in p], [M.to_3x3() @ Vector((0, .25 * q.random(), 1))] * 4, [.004, largo * .5, largo * .55, .004], .0007), muestra)


def matera():
    """0,4 m de barro; el arbolito, 1,5 m."""
    A = Atlas('matera', 512)
    A.muestra('barro', 0, 0, .5, .5, liso((.31, .135, .075), 701, .45, (.42, .37, .3), .7), .93)
    A.muestra('tierra', .5, 0, .25, .25, liso((.075, .06, .045), 703, .9), .99)
    A.muestra('palo', .5, .25, .25, .5, madera((.17, .135, .1), (.3, .26, .2), 705, .6), .97)
    A.muestra('hoja', 0, .5, .25, .25, HOJA(707), .96)
    A.muestra('hoja2', .25, .5, .25, .25, liso((.2, .12, .055), 709, .7, (.09, .05, .03), .8), .97)
    T = Taller(A)
    T.pieza(torno([(.001, 0), (.125, 0), (.132, .012), (.175, .31), (.198, .315), (.2, .365), (.186, .37), (.176, .335), (.17, .32), (.001, .325)], 28, 2), 'barro')
    T.pieza(torno([(.171, .324), (.09, .336), (.001, .331)], 20), 'tierra')
    r = random.Random(29)
    # El tronco, torcido hacia donde habia luz; y las ramas, peladas.
    eje = [(0, 0, .32), (.012, .01, .52), (-.01, .018, .74), (.02, .0, .95), (.06, -.012, 1.15)]
    T.pieza(tubo(eje, [.0165, .014, .012, .0095, .007], 8), 'palo')
    puntas = []
    for i in range(11):
        k = 1 + i * 3 / 11
        j = min(3, int(k))
        b = Vector(eje[j]).lerp(Vector(eje[j + 1]) if j < 4 else Vector(eje[4]), k - j)
        a = i * 2.39996 + r.random() * .5
        l = .2 + r.random() * .16 - i * .006
        c = Vector((math.cos(a), math.sin(a), .55 + .5 * r.random()))
        m = b + c * l * .5 + Vector((0, 0, .02))
        f = b + c * l
        T.pieza(tubo([b, m, f], [.0065, .004, .0018], 5), 'palo')
        puntas.append((m, f, a))
        for s in (-1, 1):
            g = m + Vector((math.cos(a + s * .9), math.sin(a + s * .9), .5)) * (.07 + .07 * r.random())
            T.pieza(tubo([m, g], [.003, .0012], 4), 'palo')
            puntas.append((m, g, a + s))
    # Las pocas hojas que no se han caido cuelgan, enrolladas.
    for i, (m, f, a) in enumerate(puntas):
        if i % 3:
            continue
        d = Vector((math.cos(a) * .3, math.sin(a) * .3, -1)).normalized()
        T.pieza(cinta([f, f + d * .03, f + d * .065, f + d * .1], [(math.cos(a), math.sin(a), .3)] * 4, [.003, .03, .034, .004], .001), 'hoja' if i % 2 else 'hoja2')
    for i in range(20):
        a, q = i * 2.4, .23 + .14 * r.random()
        hojita(T, 'hoja' if i % 3 else 'hoja2', q * math.cos(a), q * math.sin(a), .001, r.random() * 360, .07 + .03 * r.random(), .014, r)
    for i in range(6):
        a, q = i * 1.7, .04 + .09 * r.random()
        hojita(T, 'hoja2', q * math.cos(a), q * math.sin(a), .334, r.random() * 360, .065, .012, r)
    T.unir('matera')
    sombra(mallas(), .2, .28, planos=PISO)
    exportar(SALIDA, VISTA, (-1.3, -2.2, 1.5), (0, 0, .7), 45)


def entrada():
    """El tapete de fique, 1,1 x 0,6 m, y lo que se colo por debajo de la puerta. La puerta queda hacia +y."""
    A = Atlas('entrada', 1024)

    def fique(u, v):
        hilo = .72 + .28 * np.abs(np.sin(u * 150 * math.pi)) * np.abs(np.sin(v * 62 * math.pi))
        borde = np.minimum(np.minimum(u, 1 - u) * 1.8, np.minimum(v, 1 - v))
        gasto = np.exp(-(((u - .36) / .13) ** 2 + ((v - .5) / .3) ** 2)) + np.exp(-(((u - .64) / .13) ** 2 + ((v - .5) / .3) ** 2))
        c = mezcla(np.ones(u.shape + (3,)) * np.array((.255, .185, .1)), np.array((.12, .1, .075)), np.clip(gasto * .8 + nubes(u, v, 711, 4) * .5 - .1, 0, 1))
        c = np.where((borde < .05)[..., None], np.array((.09, .05, .035)), c)
        return c * hilo[..., None] * (.75 + .5 * ruido(u, v, 90, 713))[..., None]
    A.muestra('tapete', 0, 0, .75, .5, fique, .99)
    A.muestra('sobre', 0, .5, .25, .25, papel(715, 1, color=(.5, .46, .37)), .95)
    A.muestra('ventanilla', .25, .5, .25, .25, papel(717, 5, sello=True, color=(.47, .46, .42)), .92)
    A.muestra('volante', .5, .5, .25, .25, papel(719, 9, color=(.42, .3, .17)), .95)
    A.muestra('hoja', .75, 0, .25, .25, HOJA(721), .96)
    A.muestra('hoja2', .75, .25, .25, .25, liso((.2, .12, .055), 723, .7, (.09, .05, .03), .8), .97)
    A.muestra('polvo', .75, .5, .25, .25, liso((.16, .14, .11), 725, .8), .99)
    T = Taller(A)
    # El tapete, con una esquina que ya no se acuesta.
    bm = bmesh.new()
    capa = bm.loops.layers.uv.new('UVMap')
    N, M = 14, 8
    def z(i, j):
        u, v = i / N, j / M
        esquina = max(0, (u - .8) / .2) * max(0, (.3 - v) / .3)
        return .0085 + .0018 * math.sin(u * 17 + v * 5) + esquina * .034
    g = [[bm.verts.new(((i / N - .5) * 1.1, (j / M - .5) * .6 - .06, z(i, j))) for i in range(N + 1)] for j in range(M + 1)]
    for j in range(M):
        for i in range(N):
            c = bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]))
            for l, (a, b) in zip(c.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))):
                l[capa].uv = (a / N, b / M)
    # El canto, y por debajo.
    filo = [g[0][i] for i in range(N + 1)] + [g[j][N] for j in range(1, M + 1)] + [g[M][i] for i in range(N - 1, -1, -1)] + [g[j][0] for j in range(M - 1, 0, -1)]
    abajo = [bm.verts.new((v.co.x, v.co.y, 0)) for v in filo]
    for i in range(len(filo)):
        k = (i + 1) % len(filo)
        c = bm.faces.new((abajo[i], abajo[k], filo[k], filo[i]))
        for l in c.loops:
            l[capa].uv = (.01, .02)
    for l in bm.faces.new(abajo[::-1]).loops:
        l[capa].uv = (.01, .02)
    T.pieza(bm, 'tapete')
    r = random.Random(31)
    # El correo, en abanico desde la rendija.
    for i, (x, y, giro, que, w, d) in enumerate((
        (-.33, .33, 12, 'sobre', .22, .11), (-.2, .24, -24, 'ventanilla', .22, .11), (.06, .34, 5, 'volante', .14, .2), (.17, .27, 38, 'sobre', .2, .1),
        (.36, .35, -14, 'ventanilla', .22, .11), (.42, .2, 66, 'volante', .14, .2), (-.52, .22, 47, 'volante', .14, .2), (.02, .2, -52, 'sobre', .16, .1))):
        sobre = .0125 if abs(y + .06) < .3 and abs(x) < .55 else .001
        T.pieza(caja(w, d, .0022), que, poner(x, y, sobre + .0015 + i * .0004, 1.5 * r.random(), 1.2 * r.random(), giro), suave=False)
    for i in range(34):
        x, y = r.uniform(-.72, .72), .42 - abs(r.gauss(0, .3))
        if y < -.44:
            continue
        sobre = .012 if -.36 < y < .24 and abs(x) < .55 else .001
        hojita(T, 'hoja' if i % 3 else 'hoja2', x, y, sobre, r.random() * 360, .06 + .035 * r.random(), .013, r)
    T.unir('entrada')
    sombra(mallas(), .05, .4, planos=PISO)
    exportar(SALIDA, VISTA, (-.5, -1.5, 1.3), (0, .05, 0), 45)


def caido():
    """El pañete del techo, en pedazos: 1,3 m de lado a lado, y ninguno llega a cinco centimetros de alto."""
    A = Atlas('caido', 512)
    A.muestra('pintura', 0, 0, .5, .5, liso((.74, .69, .56), 731, .35, (.52, .43, .3), .5), .95)
    A.muestra('yeso', .5, 0, .5, .5, liso((.82, .8, .74), 733, .4, (.62, .57, .49), .5), .98)
    A.muestra('cana', 0, .5, .25, .25, madera((.28, .2, .11), (.4, .32, .2), 735, .5), .97)
    T = Taller(A)
    r = random.Random(37)

    def lasca(x, y, radio, grueso, inclina, giro, boca_abajo):
        n = r.randint(5, 8)
        a = sorted(r.random() * TAU for _ in range(n))
        if max((a[(i + 1) % n] - a[i]) % TAU for i in range(n)) > 2.4:
            a = [i * TAU / n + r.random() * .5 for i in range(n)]
        # Un solo radio por esquina: con dos, el contorno se cruzaba y la lasca salia al reves (negra bajo la linterna).
        borde = [(k * math.cos(q), k * math.sin(q)) for q in a for k in [radio * (.7 + .5 * r.random())]]
        bm = bmesh.new()
        capa = bm.loops.layers.uv.new('UVMap')
        u0, v0 = r.random() * .5, r.random() * .5
        ar = [bm.verts.new((p[0], p[1], grueso)) for p in borde]
        ab = [bm.verts.new((p[0] * .9, p[1] * .9, 0)) for p in borde]
        cara = bm.faces.new(ar)
        for i in range(n):
            bm.faces.new((ab[i], ab[(i + 1) % n], ar[(i + 1) % n], ar[i]))
        # Cerrada por debajo: abierta, Blender no sabe cual es el lado de afuera.
        bm.faces.new(ab[::-1])
        bm.normal_update()
        for f in bm.faces:
            for l in f.loops:
                l[capa].uv = (u0 + (l.vert.co.x / radio + 1) * .2, v0 + (l.vert.co.y / radio + 1) * .2 + l.vert.co.z * 4)
        alto = radio * abs(math.sin(math.radians(inclina))) * .9
        T.pieza(bm, 'yeso' if boca_abajo else 'pintura', poner(x, y, alto + .0005, inclina, 0, giro), suave=False)
    for i in range(16):
        a, q = i * 2.4, .1 + .42 * (i / 16) ** .7
        lasca(q * math.cos(a), q * math.sin(a), .05 + .055 * r.random() * (1.2 - i / 20), .009 + .006 * r.random(), r.choice((0, 0, 4, 9, -7)), r.random() * 360, i % 3 == 0)
    for i in range(46):
        a, q = r.random() * TAU, .62 * math.sqrt(r.random())
        lasca(q * math.cos(a), q * math.sin(a), .008 + .015 * r.random(), .004 + .005 * r.random(), 0, r.random() * 360, i % 2 == 0)
    for i in range(5):
        a = i * 1.9
        x, y = .22 * math.cos(a), .2 * math.sin(a)
        T.pieza(tubo([(x - .1 * math.cos(a * 3), y - .1 * math.sin(a * 3), .012), (x + .1 * math.cos(a * 3), y + .1 * math.sin(a * 3), .02)], .004, 5), 'cana')
    T.unir('caido')
    # Casi sin sombra propia: son lascas de un centimetro, y a oscuras se confundian con manchas.
    sombra(mallas(), .02, .8, planos=PISO)
    exportar(SALIDA, VISTA, (-.7, -1.5, 1.2), (0, 0, 0), 45)


def balde():
    """Debajo de la gotera, lleno: 0,31 m. Y el trapo que alguien puso para que no salpicara."""
    A = Atlas('balde', 512)
    A.muestra('zinc', 0, 0, .5, .5, liso((.3, .31, .3), 741, .6, (.2, .11, .06), .8), .48, .65)
    A.muestra('agua', .5, 0, .25, .25, liso((.035, .032, .024), 743, .5), .05)
    A.muestra('trapo', 0, .5, .5, .5, tela((.27, .24, .19), 745, (.13, .1, .06), .9), .98)
    A.muestra('hoja', .5, .5, .25, .25, HOJA(747), .9)
    T = Taller(A)
    T.pieza(torno([(.001, .014), (.1, .012), (.102, 0), (.108, 0), (.111, .012), (.146, .27), (.154, .273), (.156, .283), (.15, .29), (.142, .283), (.108, .03), (.001, .026)], 30, 2), 'zinc')
    for z in (.09, .2):
        q = .111 + (.146 - .111) * (z - .012) / .258
        T.pieza(torno([(q, z - .004), (q + .0035, z), (q, z + .004)], 30, 2), 'zinc')
    T.pieza(torno([(.139, .262), (.07, .2625), (.001, .263)], 28), 'agua')
    # El asa, caida a un lado; las orejas.
    T.pieza(tubo([(.152 * math.cos(a), -.152 * math.sin(a) * .93 - .012, .272 - .085 * math.sin(a)) for a in np.linspace(0, math.pi, 16)], .0032, 6), 'zinc')
    for s in (-1, 1):
        T.pieza(caja(.012, .034, .04), 'zinc', poner(s * .152, 0, .262), bisel=.003, suave=False)
    r = random.Random(43)
    hojita(T, 'hoja', .03, .04, .2635, 40, .07, .006, r)
    hojita(T, 'hoja', -.05, -.02, .2635, 160, .06, .006, r)
    # El trapo, mojado, alrededor de la base.
    for k in range(3):
        a0 = k * 2.1 + .4
        pts = [((.15 + .028 * math.sin(i * 1.3 + k)) * math.cos(a0 + i * .22), (.15 + .028 * math.sin(i * 1.3 + k)) * math.sin(a0 + i * .22), .006 + .006 * abs(math.sin(i * 1.1 + k))) for i in range(8)]
        T.pieza(cinta(pts, [(0, 0, 1)] * 8, [.05, .08, .09, .08, .095, .085, .07, .04], .006), 'trapo')
    T.unir('balde')
    sombra(mallas(), .12, .3, planos=PISO)
    exportar(SALIDA, VISTA, (-.5, -1.0, .75), (0, 0, .12), 45)


def perchero():
    """1,72 m: de palo torneado, con un impermeable viejo y un paraguas. Va en un rincon."""
    A = Atlas('perchero', 1024)
    A.muestra('madera', 0, 0, .25, .5, madera((.15, .075, .04), semilla=751, cuanto=.55), .55)
    A.muestra('hule', .25, 0, .5, .5, liso((.115, .125, .085), 753, .35, (.05, .05, .035), .75), .5)
    A.muestra('forro', .75, 0, .25, .25, tela((.17, .14, .1), 755, cuanto=.6), .97)
    A.muestra('paraguas', .75, .25, .25, .25, tela((.03, .03, .036), 757, (.08, .075, .07), .4), .8)
    A.muestra('metal', 0, .5, .125, .125, liso((.3, .28, .25), 759, .5), .4, .8)
    T = Taller(A)
    T.pieza(torno([(.001, .06), (.02, .06), (.024, .1), (.018, .14), (.021, .6), (.0165, .7), (.021, .8), (.0185, 1.4), (.024, 1.5), (.017, 1.56), (.024, 1.62), (.03, 1.67), (.02, 1.705), (.001, 1.72)], 14), 'madera')
    for k in range(4):
        a = k * TAU / 4 + TAU / 8
        c, s = math.cos(a), math.sin(a)
        T.pieza(tubo([(c * .015, s * .015, .2), (c * .09, s * .09, .15), (c * .17, s * .17, .06), (c * .225, s * .225, .012)], [.012, .014, .013, .012], 8), 'madera')
        T.pieza(tubo([(c * .015, s * .015, 1.5), (c * .07, s * .07, 1.5), (c * .115, s * .115, 1.55), (c * .125, s * .125, 1.6)], [.009, .009, .008, .0095], 8), 'madera')
    # El impermeable, colgado de la presilla: cae en pliegues, vacio.
    N, M = 34, 22
    filas = []
    for j in range(M):
        t = j / (M - 1)
        z = 1.545 - t * .98
        ancho = .055 + .155 * min(1, t / .16) ** .8 + .035 * t
        fondo = .03 + .065 * min(1, t / .2) + .03 * t
        fila = []
        for i in range(N):
            a = TAU * i / N
            pliegue = 1 + min(1, t * 2.2) * (.10 * math.sin(a * 7 + t * 2.2) + .05 * math.sin(a * 13 - t * 3))
            fila.append((ancho * math.cos(a) * pliegue + .012 * math.sin(t * 6), -.105 + fondo * math.sin(a) * pliegue - .012 * t, z + .012 * math.sin(a * 3) * t))
        filas.append(fila)
    T.pieza(anillos(filas, cerrar=False, vueltas=2), 'hule')
    # Las mangas, vacias.
    for s in (-1, 1):
        base = [(s * .15, -.105, 1.44), (s * .212, -.12, 1.3), (s * .222, -.135, 1.1), (s * .2, -.15, .93)]
        T.pieza(tubo(base, [.05, .052, .047, .05], 12), 'hule')
        T.pieza(tubo([(s * .2, -.15, .935), (s * .199, -.151, .925)], [.045, .044], 12), 'forro')
    # El cuello y la capucha caida a la espalda.
    T.pieza(tubo([(-.075, -.125, 1.5), (-.04, -.165, 1.485), (0, -.175, 1.47), (.04, -.165, 1.485), (.075, -.125, 1.5)], [.02, .024, .022, .024, .02], 8), 'hule')
    for k in range(5):
        T.pieza(torno([(.001, 0), (.0085, 0), (.0085, .003), (.001, .004)], 10), 'metal', poner(.012, -.105 - .098 - .012 * (k + 1) * .19 - .004, 1.36 - k * .16, 90))
    # El paraguas, de su gancho.
    T.pieza(tubo([(.155, .1, 1.47), (.152, .13, 1.535), (.13, .125, 1.56), (.112, .11, 1.53)], .0085, 8), 'madera')
    T.pieza(tubo([(.155, .1, 1.47), (.157, .098, .72)], .004, 6), 'metal')
    T.pieza(anillos([[(.156 + q * (1 + .22 * math.cos(6 * a)) * math.cos(a), .099 + q * (1 + .22 * math.cos(6 * a)) * math.sin(a), z) for a in np.linspace(0, TAU, 24, endpoint=False)] for q, z in ((.008, 1.38), (.02, 1.33), (.031, 1.15), (.026, .95), (.012, .8), (.005, .755))]), 'paraguas')
    T.unir('perchero')
    sombra(mallas(), .16, .3, planos=PISO)
    exportar(SALIDA, VISTA, (-1.1, -2.7, 1.5), (0, 0, .85), 45)


globals()[CUAL]()
