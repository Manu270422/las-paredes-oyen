# Las manos en primera persona, listas para jugar (M30): las de manos.py, mas livianas y con mas gestos.
#   blender --background --factory-startup --python herramientas/modelos/manos_juego.py -- <salida.glb> media|baja
# No reemplaza a manos.py: lo lee para usar su esqueleto, su volumen y sus objetos (el modelo de M29 queda como estaba). Lo que cambia:
# - menos triangulos, y a la vista solo dos mallas por mano: la piel (todas las manos comparten una textura) y «resto» (la manga y lo
#   que lleva, con el color en los vertices). La coordenada de textura del resto dice de que es: u = plastico o tela, v = la luz roja;
# - la grabadora se agarra con los cuatro dedos (el indice quedaba en el aire), y el pulgar la oprime;
# - una mano mas, la que alcanza: abierta, y con dos formas: «agarra» (un pomo, una manija) y «pinza» (una llave).
# Mallas: linterna_mano [pulgar], linterna_resto, grabadora_mano [oprime], grabadora_resto, golpe_mano [suelta], golpe_resto,
#         alcanza_mano [agarra, pinza], alcanza_resto, alcanza_llave
import os, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
_a = sys.argv[sys.argv.index('--') + 1:]
SALIDA, CALIDAD = _a[0], _a[1]
FUENTE = _a[2] if len(_a) > 2 else os.path.join(AQUI, 'manos.py')
sys.argv = [*sys.argv[:sys.argv.index('--')], '--', SALIDA, 'nada']
# Todo menos sus mallas (con «nada» no arma ninguna) y su archivo.
exec(compile(open(FUENTE, encoding='utf8').read().split('# --- Fuera')[0], 'manos.py', 'exec'))

N = {
    # mano: triangulos; losa: lado de su pedazo de textura; manga: (lados, un anillo de cada tantos); torno: lados; costilla: cada cuantos anillos.
    'media': dict(mano=3500, losa=512, manga=(20, 3), torno=20, fina=True),
    'baja': dict(mano=1650, losa=256, manga=(12, 6), torno=12, fina=False),
}[CALIDAD]
LADO = N['losa']
ORDEN = ['linterna', 'grabadora', 'golpe', 'alcanza']
ATLAS = {q: np.ones((LADO * 2, LADO * 2, 4), dtype=np.float32) for q in ('color', 'normal')}
PIEL_MAT = bpy.data.materials.new('piel')
RESTO_MAT = material('resto', .9)


def poner(nombre, verts, caras, normales, colores, mat, que=None):
    """Como el de manos.py, y con de que es cada vertice: que = (plastico, luz)."""
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(np.asarray(verts).tolist(), [], caras)
    ob = bpy.data.objects.new(nombre, me)
    escena.collection.objects.link(ob)
    at = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    at.data.foreach_set('color', np.column_stack([lineal(np.clip(colores, 0, 1)), np.ones(len(colores))]).ravel())
    capa = me.uv_layers.new(name='que')
    idx = np.array([l.vertex_index for l in me.loops])
    capa.data.foreach_set('uv', np.asarray(que, dtype=float)[idx].ravel())
    me.shade_smooth()
    me.normals_split_custom_set_from_vertices(np.asarray(normales).tolist())
    me.materials.append(mat)
    return ob


def puno_y_manga(eje, lleva):
    """La manga de manos.py con menos lados y menos anillos: el puno entero y la tela a saltos."""
    S, salto = N['manga']
    eje = uni(eje)
    lat = uni(np.cross(eje, V(0, 0, 1)))
    alto = np.cross(lat, eje)
    perfil = [(.050, .0228), (.0330, .0238), (.0296, .0256), (.0290, .0285), (.0312, .0306), (.040, .0311), (.052, .0311), (.064, .0312), (.069, .0328), (.073, .0376)]
    if not N['fina']:
        perfil = [perfil[i] for i in (0, 2, 3, 4, 7, 9)]
    perfil += [(.072 + i * .0105, .0368 + .010 * (i / 44) + .004 * math.exp(-i / 4)) for i in range(salto, 46, salto)]
    v, col = [], []
    for i, (t, r) in enumerate(perfil):
        for s in range(S):
            a = 2 * math.pi * s / S
            q = V(math.cos(a) * 3, math.sin(a) * 3, t * 34)
            f = 0
            if t > .071:
                f = (math.sin(t * 118 + 2.2 * math.sin(a + 1) + 1.3 * math.sin(2 * a)) * .5 + math.sin(t * 57 - 1.7 * math.cos(a)) * .5) * .0034 * min(1, (t - .070) / .02)
                f += float(ruido(q[None], 1.1)[0]) * .0022
            rr = r + f
            v.append(eje * t + (lat * math.cos(a) * 1.10 + alto * math.sin(a) * .93) * rr + V(0, 0, -.001))
            base = V(.150, .155, .150) if t > .069 else V(.105, .100, .095)
            # El borde que se mete, oscuro: de ahi sale la muneca.
            hondo = 1 + f * 95 if t > .071 else (.30 if t > .032 and i < 3 else .55 if i < 3 else (.86 + .22 * (s % 2)))
            col.append(base * max(.3, min(1.35, hondo)) * (1 + float(ruido(q[None] * 3, .7)[0]) * .10))
    caras = []
    for i in range(len(perfil) - 1):
        for s in range(S):
            a, b = i * S + s, i * S + (s + 1) % S
            caras.append((a, b, b + S, a + S))
    v, col = np.array(v), np.array(col)
    t = np.array(caras)
    nc = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 3]] - v[t[:, 0]])
    nv = np.zeros_like(v)
    for k in range(4):
        np.add.at(nv, t[:, k], nc)
    nv /= np.linalg.norm(nv, axis=1)[:, None]
    fuera = v - (v @ eje)[:, None] * eje
    if (nv[-S * 4:] * fuera[-S * 4:]).sum() < 0:
        nv = -nv
        caras = [c[::-1] for c in caras]
    return lleva(v), nv @ lleva.R.T, col, caras


def resto(nombre, mano, lleva, piezas=()):
    """La manga y lo que lleva, en una sola malla. piezas: (v, n, c, caras, luz)."""
    v, n, c, f = puno_y_manga(mano.brazo, lleva)
    todo, que = [(v, n, c, f)], [np.zeros((len(v), 2))]
    for pv, pn, pc, pf, luz in piezas:
        todo.append((pv, pn, pc, pf))
        que.append(np.tile([0 if luz else 1, luz], (len(pv), 1)))
    v, n, c, f = juntar(todo)
    ob = poner(nombre, v, f, n, c, RESTO_MAT, np.concatenate(que))
    print('RESTO', nombre, sum(len(q) - 2 for q in f), 'triangulos')
    return ob


def mano_juego(nombre, mano, lleva, formas=()):
    """La mano con su pedazo de la textura comun, y las formas que cambian: (nombre, Mano)."""
    ob = malla_de(mano, N['mano'])
    ims = texturas(ob, mano, nombre, lleva.R)
    me = ob.data
    i = ORDEN.index(nombre.split('_')[0])
    cx, cy = i % 2, i // 2
    for que, im in zip(('color', 'normal'), ims):
        ATLAS[que][cy * LADO:(cy + 1) * LADO, cx * LADO:(cx + 1) * LADO] = np.array(im.pixels[:], dtype=np.float32).reshape(LADO, LADO, 4)
        bpy.data.images.remove(im)
    for d in me.uv_layers.active.data:
        d.uv = ((d.uv[0] + cx) / 2, (d.uv[1] + cy) / 2)
    p = np.array([v.co for v in me.vertices])
    for _ in range(2):
        d = mano(p)
        p = np.where((p @ mano.brazo < .07)[:, None], p - mano.normal(p) * d[:, None], p)
    n = mano.normal(p) @ lleva.R.T
    for v, c in zip(me.vertices, lleva(p)):
        v.co = c
    if formas:
        ob.shape_key_add(name='base')
        w = mano.pesos(p)
        for forma, otra in formas:
            k = ob.shape_key_add(name=forma)
            for j, c in enumerate(lleva(mano.llevar(p, otra, w))):
                k.data[j].co = c
    ob.name = me.name = nombre
    me.shade_smooth()
    me.normals_split_custom_set_from_vertices(n.tolist())
    me.materials.clear()
    me.materials.append(PIEL_MAT)
    print('MANO', nombre, len(me.polygons), 'triangulos')
    return ob


# --- La linterna ----------------------------------------------------------------------------------------------------
mano_juego('linterna_mano', suelto, lin, [('pulgar', oprime)])
if N['fina']:
    pl = [(.105, .0001), (.105, .0150), (.1030, .0176), (.0965, .0186), (.0958, .0178), (.0945, .0185)]
    z = .0900
    while z > -.0560:
        pl += [(z, .0186), (z - .0070, .0186), (z - .0078, .0176), (z - .0112, .0176)]
        z -= .0124
    pl += [(-.0600, .0185), (-.0700, .0205), (-.0800, .0250), (-.0890, .0290), (-.1040, .0292), (-.1062, .0284), (-.1064, .0262), (-.1030, .0246), (-.0900, .0100), (-.0900, .0001)]
else:
    pl = [(.105, .0001), (.1045, .0160), (.0980, .0186)]
    z = .0900
    while z > -.0560:
        pl += [(z, .0186), (z - .0105, .0176)]
        z -= .0135
    pl += [(-.0620, .0188), (-.0780, .0240), (-.0890, .0290), (-.1055, .0290), (-.1062, .0262), (-.0920, .0110), (-.0900, .0001)]


def tono_liviano(i, z, r, a):
    # Con menos anillos, lo hondo de las costillas lo pone el color.
    if -.06 < z < .0935 and r < .0182:
        return NEGRO * .38
    if z < -.0895 and r < .0268:
        return V(.62, .60, .56)
    return (V(.26, .25, .235) if .0283 < r else NEGRO * 1.12) * (1 + .10 * math.sin(a * 7 + z * 90))


tv, tn, tc, tf = torno(pl[::-1], N['torno'], tono_liviano)
bot = caja(-.0062, .0062, .0172, .0198, -.0560, -.0260, V(.20, .195, .19))
cor = caja(-.0042, .0042, .0190, .0226, -.0500, -.0400, V(.46, .10, .07))
v, n, c, f = juntar([(tv, tn, tc, tf), bot, cor])
v[np.arange(len(v)) >= len(tv)] += desliza
v, n = v @ Rz.T, n @ Rz.T
resto('linterna_resto', suelto, lin, [(v, n, sombra_de(suelto, lin, v, n, c), f, 0)])

# --- La grabadora ---------------------------------------------------------------------------------------------------
# Un poco mas metida en la palma, y el indice paralelo a los otros: asi da la vuelta al canto como ellos (antes la yema quedaba en el aire).
cg = cg + ng * .005
dj = {}
for q in DEDOS:
    ab = {'indice': 3, 'medio': 1, 'anular': 2, 'menique': 4}[q]
    fx = cerrar(q, cajon, (60, 100, 60), ab, aprieta=.0010)
    print('FLEX grabadora', q, fx)
    dj[q] = falanges(q, fx, ab)
t1 = cg + ng * (AN / 2 + .0125) + eg * -.004 + V(0, 0, .002)
t1 = PULGAR_BASE + uni(t1 - PULGAR_BASE) * PULGAR[0][0]
t2 = cg + ng * (AN / 2 + .0112) + eg * .030 + V(0, 0, -.0110)
t2 = t1 + uni(t2 - t1) * PULGAR[0][1]
t3 = cg + ng * (AN / 2 - .0085) + eg * .046 + V(0, 0, -(GR / 2 + .0090))
t3 = t2 + uni(t3 - t2) * PULGAR[0][2]
gra = Lleva(cg, ng, eg)
q3 = t2 + uni(t3 - V(0, 0, .0045) + ng * -.0030 - t2) * PULGAR[0][2]
gj = con_una(Mano(dj, [PULGAR_BASE, t1, t2, t3], dg_brazo, cajon), ng * .35 + V(0, 0, -1))
go = con_una(Mano(dj, [PULGAR_BASE, t1, t2, q3], dg_brazo, cajon), ng * .35 + V(0, 0, -1))
mano_juego('grabadora_mano', gj, gra, [('oprime', go)])


def caja_simple(x0, x1, y0, y1, z0, z1, tono):
    """Seis caras, sin matar las aristas: para lo que mide milimetros."""
    v, n, c, caras = [], [], [], []
    lo, hi = V(x0, y0, z0), V(x1, y1, z1)
    med, ext = (lo + hi) / 2, (hi - lo) / 2
    for e in range(3):
        for s in (-1, 1):
            u, w = (e + 1) % 3, (e + 2) % 3
            idx = []
            for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                p = med.copy()
                p[e] += s * ext[e]
                p[u] += a * ext[u]
                p[w] += b * ext[w]
                nn = V(0, 0, 0)
                nn[e] = s
                idx.append(len(v))
                v.append(p); n.append(nn); c.append(tono)
            # La cara que da contra el cuerpo no se ve.
            if not (e == 2 and s < 0):
                caras.append(tuple(idx if s > 0 else idx[::-1]))
    return np.array(v), np.array(n), np.array(c), caras


chica = caja if N['fina'] else (lambda *a: caja_simple(*a[:7]))
partes = [
    caja(-AN / 2, AN / 2, -LA / 2, LA / 2, -GR / 2, GR / 2, CUERPO, .003),
    chica(-.0265, .0265, -.018, .024, F - .001, F + .0012, V(.10, .095, .09)),
    chica(-.0215, .0215, -.011, .016, F, F + .0018, V(.24, .20, .15), .0006),
    chica(-.0265, .0265, .032, .058, F - .001, F + .0008, V(.08, .078, .075)),
]
for i in range(7 if N['fina'] else 4):
    y = .0345 + i * (.0033 if N['fina'] else .0058)
    partes.append(caja_simple(-.0235, .0235, y, y + (.0013 if N['fina'] else .0022), F, F + .0016, V(.27, .26, .245)))
for i in range(5):
    x = -.0265 + i * .0110
    partes.append(chica(x, x + .0092, -.060, -.047, F - .002, F + .0042, V(.42, .09, .07) if i == 0 else V(.36, .345, .32), .0010))
for lado in (-1, 1):
    L = 14 if N['fina'] else 10
    tv, tn, tc, tf = torno([(0, .0052), (.0008, .0060), (.0008, .0001)][::-1], L, lambda i, z, r, a: V(.62, .58, .50) * (.55 if int(a * L / 2 / math.pi) % 5 == 0 else 1))
    partes.append((tv * V(1, 1, -1) + V(lado * .0115, .0025, F + .0026), tn * V(1, 1, -1), tc, [q[::-1] for q in tf]))
L = 12 if N['fina'] else 8
mj = [(0, .0068), (.020, .0068), (.0215, .0080), (.034, .0080), (.040, .0055), (.0425, .0001)]
tv, tn, tc, tf = torno(mj, L, lambda i, z, r, a: V(.44, .43, .41) if z < .021 else V(.20, .20, .20) * (1.25 if (int(a * L / 2 / math.pi) + i) % 2 else .7))
partes.append((tv @ giro.T + V(.017, LA / 2 - .002, 0), tn @ giro.T, tc, tf))
v, n, c, f = juntar(partes)
c = c * (1 + ruido(v * 1.0 + 1, .02) * .08)[:, None]
roja = caja_simple(.0285, .0325, .0450, .0490, F - .001, F + .0014, V(.5, .02, .01))
resto('grabadora_resto', gj, gra, [(v, n, sombra_de(gj, gra, v, n, c), f, 0), (*roja, 1)])

# --- Los nudillos ---------------------------------------------------------------------------------------------------
# Soltarlo es aflojarlo: abierto del todo, la piel que en el puno esta pegada se estiraba entre los dedos.
afloja = con_una(Mano(puno(56, 86, 48), pulgar_puno(.22), golpe_brazo), V(-.55, .25, -.80))
mano_juego('golpe_mano', cer, gol, [('suelta', afloja)])
resto('golpe_resto', cer, gol)

# --- La que alcanza -------------------------------------------------------------------------------------------------
def abierta(fx, abre=1.0):
    return {n: falanges(n, tuple(a + b for a, b in zip(fx, q)), s * abre) for n, q, s in (('indice', (-3, -4, 0), -3), ('medio', (0, 0, 0), -1), ('anular', (3, 4, 2), 1), ('menique', (6, 6, 3), 4))}


def pulgar_en_punta(fin, codo):
    """El pulgar hasta un punto: el nudillo hacia `codo` y la ultima falange llega a `fin`."""
    a = PULGAR_BASE + uni(codo) * PULGAR[0][0]
    resta = fin - a
    d = np.linalg.norm(resta)
    l1, l2 = PULGAR[0][1], PULGAR[0][2]
    d2 = min(d, (l1 + l2) * .985)
    x = (l1 * l1 - l2 * l2 + d2 * d2) / (2 * d2)
    h = math.sqrt(max(0, l1 * l1 - x * x))
    e = uni(resta)
    lado = uni(np.cross(e, V(0, 0, 1)))
    b = a + e * x + uni(uni(codo) - e * (uni(codo) @ e) + lado * .2) * h
    return [PULGAR_BASE, a, b, b + uni(fin - b) * l2]


al_brazo = uni(V(.10, -1, -.40))
una_a = V(-.70, .10, -.60)
base_a = con_una(Mano(abierta((16, 22, 12)), pulgar_en_punta(V(-.062, .088, -.030), V(-.62, .72, -.28)), al_brazo), una_a)
# Un pomo o una manija: los dedos se cierran sobre un cilindro de 3 cm, atravesado.
pom = V(0, .118, -.034)
manija = lambda p: np.linalg.norm((p - pom)[:, 1:], axis=1) - .0155
dc = {}
for q in DEDOS:
    fx = cerrar(q, manija, (58, 74, 44), 0, minimo=(30, 20, 10), aprieta=.0008)
    print('FLEX agarra', q, fx)
    dc[q] = falanges(q, fx, 0)
agarra_a = con_una(Mano(dc, pulgar_en_punta(pom + V(-.018, -.012, -.021), V(-.42, .74, -.52)), al_brazo), una_a)
# La pinza: la yema del indice y la del pulgar, juntas; los otros, recogidos.
dp = abierta((58, 78, 42), .4)
dp['indice'] = falanges('indice', (44, 48, 24), 2)
yema = dp['indice'][3]
hacia_i = uni(dp['indice'][3] - dp['indice'][2])
pinza_en = yema + uni(np.cross(V(1, 0, 0), hacia_i)) * .0
baja_i = uni(V(0, -hacia_i[2], hacia_i[1])) * -1
if baja_i[2] > 0 and baja_i[1] > 0:
    baja_i = -baja_i
toca_a = yema + baja_i * (DEDOS['indice'][2][3] + PULGAR[1][3] * .92 + .0012)
pinza_a = con_una(Mano(dp, pulgar_en_punta(toca_a, V(-.30, .84, -.46)), al_brazo), una_a)
# El origen, entre las yemas del indice y el medio: es lo que toca.
yemas = (base_a.dedos['indice'][3] + base_a.dedos['medio'][3]) / 2
giro_a = math.radians(24)
frente = uni(V(0, 1, -.16))
der = np.cross(frente, V(0, 0, 1))
arr = np.cross(der, frente)
alc = Lleva(yemas, der * math.cos(giro_a) - arr * math.sin(giro_a), arr * math.cos(giro_a) + der * math.sin(giro_a))
mano_juego('alcanza_mano', base_a, alc, [('agarra', agarra_a), ('pinza', pinza_a)])
resto('alcanza_resto', base_a, alc)
# La llave, entre las dos yemas: el ojo, la cana y dos dientes. Apunta hacia adelante.
medio_l = (yema + toca_a) / 2
ll = uni(uni(yema - dp['indice'][1]) + V(0, .9, 0))
pl_n = uni(yema - toca_a)
lat_l = uni(np.cross(ll, pl_n))
pl_n = np.cross(lat_l, ll)
B = np.stack([lat_l, pl_n, ll])
LATON = V(.46, .38, .20)
kv, kn, kc, kf = juntar([
    caja_simple(-.0085, .0085, -.0011, .0011, -.016, .004, LATON),
    caja_simple(-.0024, .0024, -.0013, .0013, .004, .038, LATON * 1.1),
    caja_simple(.0024, .0068, -.0010, .0010, .026, .029, LATON),
    caja_simple(.0024, .0082, -.0010, .0010, .032, .037, LATON),
])
# caja_simple no pinta su cara de atras (-z): aqui es la del ojo, que queda entre los dedos.
kv = alc(kv @ B + medio_l)
kn = kn @ B @ alc.R.T
poner('alcanza_llave', kv, kf, kn, kc, RESTO_MAT, np.tile([1.0, 0.0], (len(kv), 1)))
print('PINZA en', alc(medio_l[None])[0])

# --- Fuera ----------------------------------------------------------------------------------------------------------
fin = []
for que in ('color', 'normal'):
    im = bpy.data.images.new(f'manos_{que}', LADO * 2, LADO * 2)
    if que == 'normal':
        im.colorspace_settings.name = 'Non-Color'
    im.pixels = ATLAS[que].ravel().tolist()
    im.pack()
    fin.append(im)
nuevo = material('piel_atlas', .60, 0, fin)
for o in bpy.data.objects:
    if o.type == 'MESH' and o.name.endswith('_mano'):
        o.data.materials.clear()
        o.data.materials.append(nuevo)
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.export_scene.gltf(filepath=SALIDA, export_format='GLB', export_yup=False, export_image_format='WEBP', export_image_quality=90,
                          export_normals=True, export_tangents=False, export_morph=True, export_morph_normal=False,
                          export_animations=False, export_vertex_color='MATERIAL', export_extras=False)
total = {o.name: len(o.data.loop_triangles) if o.data.loop_triangles else sum(len(q.vertices) - 2 for q in o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'}
print('TOTAL', total)
print('LISTO', SALIDA, os.path.getsize(SALIDA))
