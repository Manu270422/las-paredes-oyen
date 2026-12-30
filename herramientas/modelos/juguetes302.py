# Modelo original de los juguetes de Andres (302), hechos por codigo: a todos les quitaron el ruido.
#   blender --background --factory-startup --python herramientas/modelos/juguetes302.py -- <salida.glb> [<vista.png>]
# Una fila contra la pared, de 1 m de ancho y 30 cm de fondo; el frente mira a -y (en el juego, +z):
# - un oso amordazado, abierto por la barriga y vuelto a coser (le sacaron el pito);
# - un tambor de hojalata con el cuero rajado y relleno de trapos, y sus palillos con la punta envuelta;
# - un xilofono con las teclas amarradas con lana; un trompo sin herron; tres cubos de letras.
import os, random, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from piezas import *

argv = empezar()
random.seed(302)
A = Atlas('juguetes', 1024)
Q = .25


def liso(color, s, sucio=.35, grano=0):
    """Pintura vieja: el color, comido a manchas y con mugre."""
    def f(u, v):
        c = np.ones(u.shape + (3,)) * np.array(color) * (.8 + .4 * nubes(u, v, s, 4))[..., None]
        c = mezcla(c, (.1, .08, .06), escalon(.5, .85, nubes(u, v, s + 9, 5)) * sucio)
        if grano:
            c = c * (1 - grano * ruido(u, v, 120, s + 5))[..., None]
        return c
    return f


def pintada(color, s, debajo=(.36, .25, .15)):
    """Madera pintada: por donde mas se cogio, se ve la madera."""
    def f(u, v):
        madera = np.array(debajo) * (.75 + .5 * ruido(u, v, 5, s + 2, 70))[..., None]
        pelada = escalon(.58, .66, nubes(u, v, s, 6, 5) + .12 * (np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v)) < .04))
        return mezcla(liso(color, s + 20, .3)(u, v), madera, pelada)
    return f


def peluche(color, s):
    def f(u, v):
        mechon = ruido(u, v, 90, s, 60) * .5 + ruido(u, v, 200, s + 1, 160) * .5
        c = np.array(color) * (.45 + .8 * mechon)[..., None] * (.75 + .5 * nubes(u, v, s + 3, 3))[..., None]
        return mezcla(c, np.array(color) * .35, escalon(.55, .8, nubes(u, v, s + 7, 5)) * .7)
    return f


def trapo(u, v):
    c = np.ones(u.shape + (3,)) * np.array((.47, .43, .36)) * (.72 + .5 * nubes(u, v, 31, 4))[..., None]
    c = c * (1 - .16 * np.sin(u * 2 * np.pi * 70) ** 2 - .16 * np.sin(v * 2 * np.pi * 70) ** 2)[..., None]
    return mezcla(c, (.24, .17, .11), escalon(.52, .8, nubes(u, v, 37, 3)) * .6)


def hojalata(u, v):
    """El costado del tambor: dientes rojos sobre crema y una franja azul, con oxido en los golpes."""
    c = np.ones(u.shape + (3,)) * np.array((.56, .5, .37))
    x = (u * 11) % 1
    diente = np.abs(x - .5) * 2 < (v - .1) / .62
    c[diente & (v > .1) & (v < .72)] = (.40, .10, .075)
    c[(v > .74) & (v < .9)] = (.13, .2, .3)
    c[(np.abs(v - .73) < .012) | (np.abs(v - .91) < .012) | (np.abs(v - .1) < .012)] = (.56, .44, .2)
    c = c * (.72 + .5 * nubes(u, v, 51, 4))[..., None]
    oxido = escalon(.56, .72, nubes(u * 1.0, v, 57, 6, 5) + .1 * (v < .08))
    return mezcla(c, np.array((.22, .115, .06)) * (.6 + .8 * ruido(u, v, 60, 3))[..., None], oxido)


def cuero(u, v):
    d = np.hypot(u - .5, v - .5) * 2
    c = np.ones(u.shape + (3,)) * np.array((.58, .5, .37)) * (.8 + .35 * nubes(u, v, 63, 4))[..., None]
    c = mezcla(c, (.3, .2, .11), escalon(.55, .95, d) * .55 + escalon(.5, .75, nubes(u, v, 66, 5)) * .4)
    # Donde pegaban los palillos.
    return mezcla(c, (.2, .15, .1), np.exp(-((d / .33) ** 2)) * .45)


def madera(u, v):
    veta = ruido(u + .04 * nubes(u, v, 77, 3), v, 46, 75, 5)
    c = np.array((.37, .25, .15)) * (.55 + .75 * veta)[..., None]
    return mezcla(c, (.11, .075, .05), escalon(.55, .85, nubes(u, v, 79, 4)) * .5)


def lana(u, v):
    return np.array((.34, .075, .065)) * (.45 + .8 * np.abs(np.sin((u * 3 + v * 60) * np.pi)) * (.6 + .6 * ruido(u, v, 40, 81)))[..., None]


for k, (id, f, r) in enumerate((
    ('oso', peluche((.36, .235, .14), 1), .97), ('oso_claro', peluche((.52, .42, .3), 2), .97), ('trapo', trapo, .95), ('hojalata', hojalata, .55),
    ('cuero', cuero, .7), ('madera', madera, .8), ('lana', lana, .95), ('rojo', pintada((.43, .1, .08), 4), .6),
    ('azul', pintada((.12, .21, .34), 5), .6), ('amarillo', pintada((.55, .4, .13), 6), .6), ('verde', pintada((.15, .29, .17), 7), .6), ('negro', liso((.025, .022, .02), 8, .2), .35),
    ('crema', liso((.58, .53, .42), 9), .8), ('motas', lambda u, v: np.ones(u.shape + (3,)) * np.array((.62, .59, .52)) * (.7 + .5 * nubes(u, v, 88, 8, 5))[..., None], 1), ('metal', liso((.4, .37, .32), 10, .5), .45), ('cana', madera, .85),
)):
    A.muestra(id, (k % 4) * Q, (k // 4) * Q, Q, Q, f, r, .8 if id == 'metal' else 0)
T = Taller(A)


# --- El oso: un cuerpo de peluche de una sola pieza (union de bolas), sentado y ladeado contra la pared.
def peluche_solido(bolas, malla, tope, matriz, muestra):
    bm = bmesh.new()
    for (x, y, z), (rx, ry, rz), giro in bolas:
        b = bola(1, 3, (rx, ry, rz))
        b.transform(poner(x, y, z, *giro))
        me = bpy.data.meshes.new('b')
        b.to_mesh(me)
        b.free()
        bm.from_mesh(me)
    me = bpy.data.meshes.new('oso')
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('oso', me)
    bpy.context.scene.collection.objects.link(o)
    r = o.modifiers.new('r', 'REMESH')
    r.mode, r.voxel_size = 'VOXEL', malla
    s = o.modifiers.new('s', 'SMOOTH')
    s.factor, s.iterations = .5, 7
    d = o.modifiers.new('d', 'DECIMATE')
    g = bpy.context.evaluated_depsgraph_get()
    d.ratio = 1
    n = len(o.evaluated_get(g).data.polygons) * 2
    d.ratio = min(1, tope / n)
    g = bpy.context.evaluated_depsgraph_get()
    bm = bmesh.new()
    bm.from_mesh(o.evaluated_get(g).to_mesh())
    bpy.data.objects.remove(o)
    for v in bm.verts:
        p = v.co * 60
        v.co += v.normal * (.0018 * (math.sin(p.x * 3.1 + p.z) * math.sin(p.y * 2.7 + p.x) + .6 * math.sin(p.z * 7 + p.y * 3)))
    capa = bm.loops.layers.uv.new('UVMap')
    for c in bm.faces:
        for l in c.loops:
            p = l.vert.co
            l[capa].uv = ((p.x * 2.6 + p.y * 1.7) % 1 * .0 + .5 + p.x * 1.9 + p.y * .9, .05 + p.z * 3.2)
    bm.transform(matriz)
    return bm


OSO = poner(-.375, .055, 0, 0, 0, 14) @ poner(0, 0, 0, -9, 4, 0)
CABEZA = OSO @ poner(0, -.004, .172, 14, -15, -9)
cuerpo = peluche_solido([
    ((0, 0, .088), (.068, .058, .088), (0, 0, 0)), ((0, -.008, .06), (.073, .064, .058), (0, 0, 0)),
    ((-.083, -.026, .098), (.026, .026, .063), (24, 34, 0)), ((.083, -.03, .094), (.026, .026, .063), (30, -30, 0)),
    ((-.058, -.088, .034), (.031, .074, .033), (0, 0, -22)), ((.062, -.086, .034), (.031, .074, .033), (4, 0, 27)),
], .0056, 2300, OSO, 'oso')
arbol = BVHTree.FromBMesh(cuerpo)
T.pieza(cuerpo, 'oso')
cabeza = peluche_solido([((0, 0, .045), (.061, .055, .054), (0, 0, 0)), ((-.046, .004, .092), (.023, .012, .023), (0, -18, 0)), ((.046, .004, .092), (.023, .012, .023), (0, 18, 0))], .0052, 1300, CABEZA, 'oso')
arbol_cabeza = BVHTree.FromBMesh(cabeza)
T.pieza(cabeza, 'oso')
T.pieza(bola(.027, 2, (1.12, .9, .82)), 'oso_claro', CABEZA @ poner(0, -.045, .031))
for sx, g in ((-1, -22), (1, 27)):
    # Las plantas de los pies.
    T.pieza(bola(.026, 2, (1, .22, 1.05)), 'oso_claro', OSO @ poner(sx * .06 + (-.027 if sx < 0 else .033), -.086 - .068, .036, 0, 0, g))
# Un ojo es un boton; del otro queda el hilo.
T.pieza(torno([(.0078, -.002), (.0085, .0005), (.0078, .0028), (.0055, .0022), (.0045, .0014)], 12), 'negro', CABEZA @ poner(-.022, -.053, .056, 78, 0, -14))
T.pieza(tubo([(.023, -.0535, .056), (.0245, -.058, .054), (.024, -.06, .046), (.027, -.0595, .037)], .0009, 5), 'negro', CABEZA)
T.pieza(bola(.0088, 1, (1.2, .7, .8)), 'negro', CABEZA @ poner(0, -.0685, .041))


def sobre(arbol, M, x, z, fuera=.0012):
    """El punto de la piel del oso visto de frente en (x, z), en el espacio de M."""
    o = M @ Vector((x, -.3, z))
    d = (M.to_3x3() @ Vector((0, 1, 0))).normalized()
    p, n, _, _ = arbol.ray_cast(o, d)
    return (p + n * fuera, n) if p else (M @ Vector((x, -.06, z)), -d)


# La barriga: cosida otra vez, con puntadas grandes y torcidas. Se sale el relleno.
costura = [sobre(arbol, OSO, .004 + .006 * math.sin(i * 1.1), .045 + i * .0098)[0] for i in range(11)]
T.pieza(tubo(costura, .0014, 5), 'negro')
for i in range(10):
    z, x = .048 + i * .0094, .004 + .006 * math.sin(i * 1.07)
    a, b, m = sobre(arbol, OSO, x - random.uniform(.009, .014), z - random.uniform(-.002, .005)), sobre(arbol, OSO, x + random.uniform(.009, .014), z + random.uniform(-.002, .005)), sobre(arbol, OSO, x, z, .0032)
    T.pieza(tubo([a[0] - a[1] * .002, a[0], m[0], b[0], b[0] - b[1] * .002], .0011, 5), 'negro')
for i, (x, z, r) in enumerate(((.006, .058, .0095), (.0, .067, .007), (.011, .083, .008), (.003, .127, .0075), (.009, .05, .006))):
    p, n = sobre(arbol, OSO, x, z, .001)
    b = bola(r, 2, (1.1, .75, .9))
    for v in b.verts:
        v.co *= 1 + random.uniform(-.22, .22)
    T.pieza(b, 'motas', Matrix.Translation(p))
# La mordaza: un trapo apretado sobre el hocico y anudado atras, con una punta que cuelga.
vuelta, normales, anchos = [], [], []
for i in range(27):
    a = -math.pi / 2 + (i / 26 - .5) * 2 * math.pi * .985
    d = Vector((math.cos(a), math.sin(a), 0))
    frente = max(0, -d.y) ** 6
    r = 1 / math.sqrt((d.x / .0635) ** 2 + (d.y / (.057 + .019 * frente)) ** 2)
    vuelta.append(Vector((d.x * r, d.y * r + .001, .03 + .012 * max(0, d.y) + .002 * math.sin(i * 1.9))))
    normales.append(d)
    anchos.append(.031 - .009 * frente + .003 * math.sin(i * 2.3))
T.pieza(cinta(vuelta, normales, anchos, .0026), 'trapo', CABEZA, repite=(1, 5))
T.pieza(bola(.013, 2, (1.2, .8, .9)), 'trapo', CABEZA @ poner(0, .062, .043))
T.pieza(cinta([(.006, .064, .043), (.03, .072, .035), (.05, .066, .012), (.058, .055, -.014)], [(0, 1, .2), (.3, 1, .4), (.8, .5, .3), (1, .3, .1)], [.012, .02, .025, .021], .002), 'trapo', CABEZA)

# --- El tambor: hojalata, dos aros, el cuero rajado y los trapos que le metieron. Un cordon en zigzag.
R, H = .1, .118
TAMBOR = poner(-.12, .035, 0, 0, 0, 25)
n = 44
T.pieza(anillos([[(R * math.cos(2 * math.pi * i / n) * (1 - .035 * math.exp(-(((i - 31) / 3) ** 2)) * math.sin(math.pi * z / H)), R * math.sin(2 * math.pi * i / n) * (1 - .035 * math.exp(-(((i - 31) / 3) ** 2)) * math.sin(math.pi * z / H)), z) for i in range(n)] for z in (.004, H * .3, H * .6, H - .006)], cerrar=False), 'hojalata', TAMBOR)
for z in (.007, H - .007):
    T.pieza(anillos([[((R + .0035 + .0045 * math.cos(k)) * math.cos(2 * math.pi * i / n), (R + .0035 + .0045 * math.cos(k)) * math.sin(2 * math.pi * i / n), z + .0075 * math.sin(k)) for i in range(n)] for k in np.linspace(0, 2 * math.pi, 7)], cerrar=False), 'rojo', TAMBOR, repite=(6, 1))
for i in range(16):
    a, b = 2 * math.pi * i / 16, 2 * math.pi * (i + .5) / 16
    r = R + .0045
    for (p, zp), (q, zq) in (((a, H - .012), (b, .012)), ((b, .012), (a + 2 * math.pi / 16, H - .012))):
        T.pieza(tubo([(r * math.cos(p), r * math.sin(p), zp), (r * math.cos((p + q) / 2), r * math.sin((p + q) / 2), (zp + zq) / 2), (r * math.cos(q), r * math.sin(q), zq)], .0016, 4), 'cana', TAMBOR)


def parche():
    """El cuero: un disco con una raja de lado a lado, y los bordes levantados."""
    bm = bmesh.new()
    capa = bm.loops.layers.uv.new('UVMap')
    N, M = 40, 9
    for signo in (-1, 1):
        filas = []
        for j in range(M + 1):
            fila = []
            for i in range(N // 2 + 1):
                a = math.pi * i / (N // 2)
                x = math.cos(a) * R * .99
                # De la raja (y ~ 0, dentada) al aro.
                borde = signo * (.004 + .013 * math.sin(a) ** 2 + .0022 * math.sin(i * 2.3 + signo))
                y = borde + (signo * math.sin(a) * R * .99 - borde) * (j / M)
                sube = .013 * (1 - j / M) ** 3 * math.sin(a) ** 2 * (1 + .4 * math.sin(i * 1.7 + signo * 2))
                fila.append(bm.verts.new((x, y, H - .001 + sube)))
            filas.append(fila)
        for j in range(M):
            for i in range(N // 2):
                v = (filas[j][i], filas[j][i + 1], filas[j + 1][i + 1], filas[j + 1][i])
                if len({x.co.to_tuple(6) for x in v}) < 4:
                    continue
                c = bm.faces.new(v)
                for l in c.loops:
                    l[capa].uv = (l.vert.co.x / R / 2 + .5, l.vert.co.y / R / 2 + .5)
    return bm


T.pieza(parche(), 'cuero', TAMBOR @ poner(0, 0, 0, 0, 0, -12))


def arrugado(rx, ry, rz, s, sub=4):
    """Un trapo hecho bola."""
    b = bola(1, sub)
    for v in b.verts:
        p = v.co.copy()
        k = 0
        for q, w in ((3.1, .13), (6.3, .08), (11, .045)):
            k += w * abs(math.sin(p.x * q + s) * math.cos(p.y * q * 1.2 + s * 2) + math.sin(p.z * q + s * 3 + p.x * 2)) - w * .7
        v.co = Vector((p.x * rx, p.y * ry, p.z * rz)) * (1 + k)
    return b


T.pieza(arrugado(.062, .026, .024, 1.3), 'trapo', TAMBOR @ poner(-.008, .002, H - .002, 0, 0, -12))
T.pieza(arrugado(.03, .024, .019, 4.1, 3), 'trapo', TAMBOR @ poner(.032, .004, H + .017, 20, 10, 30))
T.pieza(cinta([(-.03, .0, H + .012), (-.055, -.028, H + .016), (-.085, -.062, H + .007), (-.098, -.082, H - .02), (-.1, -.09, H - .06)], [(0, 0, 1), (0, 0, 1), (-.4, -.4, .8), (-.8, -.7, .2), (-.75, -.7, 0)], [.03, .034, .036, .034, .027], .002), 'trapo', TAMBOR, repite=(1, 3))
# Los palillos, con la punta envuelta en trapo y amarrada.
for (x, y, giro, z) in ((-.13, -.128, -14, .0125), (-.165, -.112, 9, .0135)):
    P = poner(x, y, z, 0, 90, giro)
    T.pieza(torno([(.0035, -.1), (.0055, -.096), (.005, 0), (.0042, .07)], 8), 'madera', P)
    T.pieza(arrugado(.0125, .0125, .019, x * 90, 2), 'trapo', P @ poner(0, 0, .078))
    T.pieza(tubo([(.0072 * math.cos(k), .0072 * math.sin(k), .058 + k * .0004) for k in np.linspace(0, 14, 26)], .0011, 4), 'lana', P)

# --- El xilofono: ocho teclas en dos rieles, con la lana dando vueltas por encima de todas.
XIL = poner(.155, -.035, 0, 0, 0, -13)
for s in (-1, 1):
    T.pieza(caja(.3, .014, .024), 'madera', XIL @ poner(0, s * .038, .012, 0, 0, s * -4.5), bisel=.0015, suave=False)
colores = ('rojo', 'amarillo', 'verde', 'azul') * 2
teclas = []
for i in range(8):
    x = -.127 + i * .0365
    largo = .142 - i * .0078
    torcida = 9 if i == 5 else random.uniform(-1.6, 1.6)
    M = XIL @ poner(x, 0, .0285 + (.003 if i == 5 else 0), 0, 0, torcida)
    T.pieza(caja(.027, largo, .007), colores[i], M, bisel=.0012, suave=False)
    for s in (-1, 1):
        T.pieza(torno([(.0035, 0), (.0033, .0016), (.0018, .0026)], 8), 'metal', M @ poner(0, s * (.038 - x * s * 0 - .0045 * i * .5), .0035))
    teclas.append((x, largo))
zig = []
for i, (x, largo) in enumerate(teclas):
    s = 1 if i % 2 else -1
    zig += [(x - .013, s * -.034, .0338), (x, s * .004, .0345 + random.uniform(0, .001)), (x + .012, s * .036, .0338), (x + .018, s * .043, .018)]
T.pieza(tubo(zig, .0019, 5), 'lana', XIL, repite=(1, 7))
zig2 = [(-.15 + .043 * i, (.021 if i % 2 else -.026) + random.uniform(-.004, .004), .0352) for i in range(8)]
T.pieza(tubo([(-.152, -.03, .004)] + zig2 + [(.156, .02, .006)], .0019, 5), 'lana', XIL, repite=(1, 7))
for k in range(3):
    T.pieza(tubo([(-.146 + k * .003, .044 * math.cos(t), .017 + .02 * math.sin(t)) for t in np.linspace(-.6, math.pi + .6, 14)], .0019, 5), 'lana', XIL)
T.pieza(tubo([(.15, .02, .006), (.168, .0, .002), (.185, -.03, .002), (.176, -.055, .002), (.152, -.066, .002), (.15, -.082, .002)], .0019, 5), 'lana', XIL, repite=(1, 4))

# --- El trompo, sin herron, y los cubos de letras.
T.pieza(torno([(.0035, -.031), (.0055, -.0305), (.0062, -.027), (.013, -.019), (.0265, -.002), (.0295, .009), (.0275, .0175), (.017, .023), (.0075, .0245), (.0075, .031), (.005, .0325)], 26), 'verde', poner(.045, -.125, .0262, 62, 0, 35))
T.pieza(torno([(.0296, .0065), (.0302, .009), (.0288, .0125)], 26), 'crema', poner(.045, -.125, .0262, 62, 0, 35))
T.pieza(torno([(.0028, -.0316), (.0028, -.029)], 10), 'negro', poner(.045, -.125, .0262, 62, 0, 35))


def letra(texto, alto, muestra, matriz):
    t = bpy.data.curves.new('l', 'FONT')
    t.body, t.size, t.align_x, t.align_y, t.resolution_u, t.extrude = texto, alto, 'CENTER', 'CENTER', 1, .0004
    o = bpy.data.objects.new('l', t)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.update()
    m = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    bm = bmesh.new()
    bm.from_mesh(m)
    T.pieza(bm, muestra, matriz, suave=False)


L = .046
for texto, color, x, y, z, giro in (('O', 'rojo', .33, .005, 0, 6), ('Y', 'azul', .383, -.002, 0, -7), ('E', 'verde', .438, .004, 0, 3), ('A', 'amarillo', .362, .012, L, 38)):
    M = poner(x, y, z + L / 2, 0, 0, giro)
    T.pieza(caja(L, L, L), 'crema', M, bisel=.003, suave=False)
    for r in ((90, 0, 0), (90, 0, 90), (90, 0, -90), (0, 0, 0)):
        otra = texto if r == (90, 0, 0) else random.choice('MSRNTP')
        cara = Matrix.Rotation(math.radians(r[2]), 4, 'Z') @ Matrix.Rotation(math.radians(r[0]), 4, 'X')
        letra(otra, .042, color, M @ cara @ Matrix.Translation((0, -.0005, L / 2 + .0002)))

o = T.unir('juguetes')
sombra([o], .11, .22, planos=((Vector((0, 0, -.0005)), Vector((0, 0, 1))), (Vector((0, .15, 0)), Vector((0, -1, 0)))))
exportar(argv[0], argv[1] if len(argv) > 1 else None, (.08, -1.25, .62), (-.02, 0, .09), 50)
