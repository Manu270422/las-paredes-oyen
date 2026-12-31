# Manos en primera persona: PROTOTIPO (M29), modelos originales hechos por codigo, sin recursos de terceros.
#   blender --background --factory-startup --python herramientas/modelos/manos.py -- <salida.glb> [linterna|grabadora|golpe]
# Cada mano es un volumen (campo de distancias) armado sobre un esqueleto con medidas de una mano adulta y YA en su postura:
# los dedos se cierran solos hasta tocar lo que agarran (cerrar()). Asi no hay pesos que deformen la piel ni dedos que
# atraviesen el objeto. La malla sale del volumen; el color y las normales (nudillos, tendones, pliegues, unas) se pintan
# evaluando el mismo volumen en cada pixel de la textura.
# Marco de la mano (derecha): origen en la muneca, +Y hacia los dedos, +Z el dorso, el pulgar hacia -X. Metros.
# Sale en el marco de la camara (x derecha, y arriba, -z adelante), con el origen en lo que agarra:
#   linterna_mano (morph «pulgar»: oprime el boton), linterna_manga, linterna_cuerpo
#   grabadora_mano, grabadora_manga, grabadora_cuerpo, grabadora_luz
#   golpe_mano (morph «suelta»: los dedos abiertos), golpe_manga; el origen es el nudillo que toca
# La mano izquierda es la derecha en espejo: lo hace el juego.
import bpy, math, sys
import numpy as np
import openvdb
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
salida = argv[0]
# Para mirar una sola mientras se ajusta: linterna, grabadora o golpe.
solo = argv[1] if len(argv) > 1 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
escena = bpy.context.scene
V = lambda *a: np.array(a, dtype=np.float64)
uni = lambda v: v / np.linalg.norm(v)
LADO = 512
PASO = 0.0011
rng = np.random.default_rng(29)
RUIDO = rng.random((32, 32, 32)).astype(np.float32)


def ruido(p, celda):
    q = p / celda
    i = np.floor(q).astype(int)
    f = q - i
    f = f * f * (3 - 2 * f)
    s = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                w = np.abs(1 - a - f[:, 0]) * np.abs(1 - b - f[:, 1]) * np.abs(1 - c - f[:, 2])
                s = s + w * RUIDO[(i[:, 0] + a) % 32, (i[:, 1] + b) % 32, (i[:, 2] + c) % 32]
    return s * 2 - 1


def rampa(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def funde(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k / 4


def cono(p, a, b, ra, rb):
    ab = b - a
    h = np.clip((p - a) @ ab / (ab @ ab), 0, 1)
    return np.linalg.norm(p - a - h[:, None] * ab, axis=1) - (ra + (rb - ra) * h)


# --- El esqueleto --------------------------------------------------------------------------------------------------
# nudillo, falanges, radios (del nudillo a la punta), abertura (grados, + hacia el menique)
DEDOS = {
    'indice': (V(-.0300, .0900, .0010), (.0440, .0265, .0205), (.0098, .0088, .0079, .0064), -3),
    'medio': (V(-.0092, .0960, .0030), (.0490, .0300, .0215), (.0100, .0090, .0080, .0066), 0),
    'anular': (V(.0115, .0905, .0010), (.0450, .0285, .0210), (.0095, .0085, .0076, .0062), 2),
    'menique': (V(.0300, .0800, -.0030), (.0350, .0205, .0185), (.0083, .0074, .0066, .0054), 6),
}
PULGAR_BASE = V(-.0230, .0230, -.0110)
PULGAR = ((.0460, .0340, .0270), (.0135, .0116, .0104, .0082))


def falanges(nombre, flex, abre=0):
    """Los cuatro puntos de un dedo: el flexionado gira hacia la palma (-Z)."""
    base, largos, _, giro = DEDOS[nombre]
    g = math.radians(giro + abre)
    lado = V(math.sin(g), math.cos(g), 0)
    pts, t = [base], 0
    for l, a in zip(largos, flex):
        t += math.radians(a)
        pts.append(pts[-1] + l * (lado * math.cos(t) + V(0, 0, -1) * math.sin(t)))
    return pts


def cerrar(nombre, objeto, tope, abre=0, minimo=(0, 0, 0), aprieta=.0012):
    """Cierro el dedo articulacion por articulacion hasta que esa falange toca el objeto."""
    radios = DEDOS[nombre][2]
    flex = list(minimo)
    for j in range(3):
        while flex[j] < tope[j]:
            prueba = flex.copy()
            prueba[j] += 1
            pts = falanges(nombre, prueba, abre)
            toca = False
            for k in range(j, 3):
                s = np.linspace(.12, 1, 9)[:, None]
                q = pts[k] * (1 - s) + pts[k + 1] * s
                r = radios[k] + (radios[k + 1] - radios[k]) * s[:, 0]
                if np.min(objeto(q) - r) < -aprieta:
                    toca = True
                    break
            if toca:
                break
            flex = prueba
    return flex


class Mano:
    """El volumen de una mano en una postura. dedos: {nombre: [p0..p3]}; pulgar: [p0..p3]; brazo: hacia donde sale el antebrazo."""

    def __init__(self, dedos, pulgar, brazo, objeto=None):
        self.dedos, self.pulgar, self.brazo, self.objeto = dedos, pulgar, uni(brazo), objeto
        self.huesos = []
        for n, pts in dedos.items():
            rad = DEDOS[n][2]
            for k in range(3):
                self.huesos.append((n, k, pts[k], pts[k + 1], rad[k], rad[k + 1]))
        for k in range(3):
            self.huesos.append(('pulgar', k, pulgar[k], pulgar[k + 1], PULGAR[1][k], PULGAR[1][k + 1]))

    def dorso(self, n, k):
        """Hacia donde mira el dorso de esa falange."""
        pts = self.pulgar if n == 'pulgar' else self.dedos[n]
        eje = uni(pts[k + 1] - pts[k])
        ref = self.unia if n == 'pulgar' else V(0, 0, 1)
        if n != 'pulgar':
            # Perpendicular al eje, en el plano en que se dobla.
            lat = uni(np.cross(V(0, 1, 0), V(0, 0, 1)))
            return uni(np.cross(lat, eje))
        return uni(ref - eje * (ref @ eje))

    def palma(self, p):
        d = None
        for n, x0 in (('indice', -.0145), ('medio', -.0045), ('anular', .0060), ('menique', .0150)):
            c = cono(p, V(x0, .002, 0), self.dedos[n][0] + V(0, -.004, -.0015), .0150, .0118 if n != 'menique' else .0104)
            d = c if d is None else funde(d, c, .010)
        # Las dos almohadillas de la palma: la del pulgar y la del menique.
        d = funde(d, cono(p, V(-.012, .012, -.010), self.pulgar[1] * .72 + PULGAR_BASE * .28, .0150, .0125), .012)
        d = funde(d, cono(p, V(.016, .014, -.007), V(.024, .056, -.006), .0135, .0110), .012)
        # Muneca y antebrazo, mas anchos que altos.
        b = self.brazo
        lat = uni(np.cross(b, V(0, 0, 1)))
        q = p - (p @ lat)[:, None] * lat * .28
        d = funde(d, cono(q, V(0, .004, -.001), b * .10 + V(0, 0, -.001), .0198, .0245), .016)
        return d

    def dedo(self, p, n):
        d = None
        for m, k, a, b, ra, rb in self.huesos:
            if m != n:
                continue
            c = cono(p, a, b, ra, rb)
            # La yema: un poco de carne del lado de la palma.
            if k == 2:
                c = funde(c, np.linalg.norm(p - (a * .42 + b * .58) + self.dorso(n, k) * .0012, axis=1) - rb * 1.06, .004)
            d = c if d is None else funde(d, c, .0030)
        # El nudillo de en medio, del lado del dorso.
        pts = self.pulgar if n == 'pulgar' else self.dedos[n]
        r = PULGAR[1][1 + (n == 'pulgar')] if n == 'pulgar' else DEDOS[n][2][1]
        j = 2 if n == 'pulgar' else 1
        d = funde(d, np.linalg.norm(p - pts[j] - self.dorso(n, 1) * .0014, axis=1) - r * .98, .004)
        return d

    def __call__(self, p, detalle=False):
        palma = self.palma(p)
        total = palma
        for n in (*self.dedos, 'pulgar'):
            uno = funde(palma, self.dedo(p, n), .0085 if n != 'pulgar' else .0120)
            total = funde(total, uno, .0010)
        # Nudillos grandes y tendones: en el dorso, apenas.
        for n, pts in self.dedos.items():
            total = funde(total, np.linalg.norm(p - pts[0] - V(0, .001, .0036), axis=1) - DEDOS[n][2][0] * .80, .0065)
            total = funde(total, cono(p, V(pts[0][0] * .45, .022, .0108), pts[0] + V(0, -.012, .0078), .0022, .0030), .0050)
        if detalle:
            total = total - self.relieve(p)
        return total

    def relieve(self, p):
        """Lo que no cabe en la malla: arrugas de las articulaciones, pliegues, poros. En metros."""
        h = ruido(p, .0011) * .000028 + ruido(p + 7, .0042) * .00007
        for n in (*self.dedos, 'pulgar'):
            pts = self.pulgar if n == 'pulgar' else self.dedos[n]
            for j in (1, 2):
                eje = uni(pts[j + 1] - pts[j - 1])
                q = p - pts[j]
                lejos = np.linalg.norm(q, axis=1)
                t = q @ eje
                cerca = np.exp(-(lejos / (.0125 if j == 1 else .0105)) ** 4)
                arriba = rampa((q @ self.dorso(n, j)) / np.maximum(lejos, 1e-5), -.1, .6)
                ancho = .0052 if j == 1 else .0036
                onda = np.sin(t / .00078 + ruido(p, .003) * 1.6)
                h = h - cerca * arriba * np.exp(-(t / ancho) ** 2) * (.00013 + .00013 * onda)
                # Del lado de la palma, dos pliegues marcados.
                h = h - cerca * (1 - arriba) * (np.exp(-((t - .0008) / .0006) ** 2) + .6 * np.exp(-((t + .0014) / .0005) ** 2)) * .00035
        return h

    def normal(self, p, detalle=False, e=.0004):
        g = np.stack([self(p + d, detalle) - self(p - d, detalle) for d in np.eye(3) * e], axis=1)
        return g / np.maximum(np.linalg.norm(g, axis=1), 1e-9)[:, None]

    def pesos(self, p):
        """A que hueso sigue cada vertice (para las formas que cambian): del dedo mas cercano, repartido en sus coyunturas."""
        nombres = [*self.dedos, 'pulgar']
        d = np.stack([self.dedo(p, n) for n in nombres])
        cual = d.argmin(axis=0)
        w = np.zeros((len(p), len(self.huesos) + 1))
        for i, n in enumerate(nombres):
            suyos = [(q, h) for q, h in enumerate(self.huesos) if h[0] == n]
            pts = self.pulgar if n == 'pulgar' else self.dedos[n]
            sel = cual == i
            resto = np.ones(sel.sum())
            # Desde la punta hacia la base.
            for q, h in reversed(suyos):
                k = h[1]
                eje = uni(pts[k + 1] - pts[k])
                if k > 0:
                    eje = uni(eje + uni(pts[k] - pts[k - 1]))
                m = .0055 if k else .011
                s = rampa((p[sel] - pts[k]) @ eje, -m, m)
                w[sel, q] = resto * s
                resto = resto * (1 - s)
            w[sel, -1] = resto
        return w

    def llevar(self, p, otra, w):
        """Los mismos vertices, con los huesos de la otra postura."""
        fuera = p * w[:, -1:]
        for i, (h, g) in enumerate(zip(self.huesos, otra.huesos)):
            def marco(m, h):
                eje = uni(h[3] - h[2])
                d = m.dorso(h[0], h[1])
                return np.stack([eje, d, np.cross(eje, d)], axis=1)
            R = marco(otra, g) @ marco(self, h).T
            fuera = fuera + w[:, i:i + 1] * ((p - h[2]) @ R.T + g[2])
        return fuera


# --- De volumen a malla y a texturas --------------------------------------------------------------------------------
def malla_de(mano, triangulos):
    todos = np.array([q for h in mano.huesos for q in (h[2], h[3])] + [mano.brazo * .085, V(0, 0, 0)])
    lo, hi = todos.min(0) - .034, todos.max(0) + .034
    n = np.ceil((hi - lo) / PASO).astype(int)
    ejes = [lo[i] + np.arange(n[i]) * PASO for i in range(3)]
    # Primero a grandes rasgos; el paso fino, solo cerca de la piel.
    B = 4
    n = (n // B + 1) * B
    ejes = [lo[i] + np.arange(n[i]) * PASO for i in range(3)]
    bloque = np.stack(np.meshgrid(*[e[::B] + PASO * (B - 1) / 2 for e in ejes], indexing='ij'), axis=-1).reshape(-1, 3)
    gruesa = mano(bloque)
    vol = np.repeat(np.repeat(np.repeat(gruesa.reshape(n // B), B, 0), B, 1), B, 2).astype(np.float32)
    cerca = np.argwhere(np.abs(gruesa.reshape(n // B)) < PASO * B * 1.15)
    dentro = np.stack(np.meshgrid(*[np.arange(B)] * 3, indexing='ij'), axis=-1).reshape(-1, 3)
    idx = (cerca[:, None] * B + dentro[None]).reshape(-1, 3)
    for k in range(0, len(idx), 60000):
        i = idx[k:k + 60000]
        p = lo + i * PASO
        # El antebrazo termina dentro de la manga.
        vol[i[:, 0], i[:, 1], i[:, 2]] = np.maximum(mano(p), p @ mano.brazo - .075)
    lejos = np.stack(np.meshgrid(*ejes, indexing='ij'), axis=-1) @ mano.brazo - .075
    vol = np.maximum(vol, lejos).astype(np.float32)
    g = openvdb.FloatGrid(1.0)
    g.copyFromArray(vol)
    pts, tris, quads = g.convertToPolygons(0.0, 0.0)
    pts = pts * PASO + lo
    caras = [tuple(map(int, q)) for q in quads] + [tuple(map(int, t)) for t in tris]
    me = bpy.data.meshes.new('mano')
    me.from_pydata(pts.tolist(), [], caras)
    ob = bpy.data.objects.new('mano', me)
    escena.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    m = ob.modifiers.new('triangular', 'TRIANGULATE')
    bpy.ops.object.modifier_apply(modifier=m.name)
    m = ob.modifiers.new('reducir', 'DECIMATE')
    m.ratio = triangulos / len(ob.data.polygons)
    bpy.ops.object.modifier_apply(modifier=m.name)
    # Que las caras miren hacia afuera.
    me = ob.data
    p = np.array([v.co for v in me.vertices])
    t = np.array([list(f.vertices) for f in me.polygons])
    nc = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]])
    if (nc * mano.normal(p[t].mean(axis=1))).sum(axis=1).mean() < 0:
        me.flip_normals()
    bpy.ops.object.mode_set(mode='EDIT')
    # Cada falange se desenrolla aparte: proyectadas juntas, el pulgar caia encima de la palma en la textura.
    bpy.ops.mesh.select_mode(type='FACE')
    c = p[t].mean(axis=1)
    pieza = mano.pesos(c).argmax(axis=1)
    pieza[mano.palma(c) < .0006] = len(mano.huesos)
    for q in np.unique(pieza):
        bpy.ops.object.mode_set(mode='OBJECT')
        me.polygons.foreach_set('select', pieza == q)
        bpy.ops.object.mode_set(mode='EDIT')
        bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.01)
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.average_islands_scale()
    bpy.ops.uv.pack_islands(rotate=True, margin=.008)
    bpy.ops.object.mode_set(mode='OBJECT')
    ob.select_set(False)
    return ob


PIEL = V(.62, .425, .315)
SANGRE = V(.66, .33, .255)
SOMBRA = V(.30, .165, .115)


def pintar(mano, p, n):
    """El color de la piel en cada punto (sRGB)."""
    c = np.repeat(PIEL[None], len(p), axis=0) * (1 + ruido(p, .013) * .05 + ruido(p, .0045) * .045)[:, None]
    dorsal = rampa(n[:, 2], -.5, .5)
    # La palma y las yemas, mas claras y rosadas.
    c = c * (1 + .10 * (1 - dorsal))[:, None]
    rojo = np.zeros(len(p))
    una = np.zeros(len(p))
    borde = np.zeros(len(p))
    for nom in (*mano.dedos, 'pulgar'):
        pts = mano.pulgar if nom == 'pulgar' else mano.dedos[nom]
        for j, r in ((0, .012), (1, .0095), (2, .0075), (3, .0095)):
            rojo = np.maximum(rojo, np.exp(-(np.linalg.norm(p - pts[j], axis=1) / (r * 1.25)) ** 4) * (.55 if j else .4))
        # La una: una plaquita en el dorso de la ultima falange.
        eje = uni(pts[3] - pts[2])
        d = mano.dorso(nom, 2)
        lat = np.cross(eje, d)
        q = p - pts[3]
        radio = (PULGAR[1][3] if nom == 'pulgar' else DEDOS[nom][2][3])
        t, u, w = q @ eje, q @ lat, q @ d
        largo = radio * 1.02
        dentro = np.maximum(np.abs(u) / (radio * .82), np.abs(t + radio * .18) / largo)
        redonda = (np.abs(u / (radio * .82)) ** 3 + np.abs((t + radio * .18) / largo) ** 3) ** (1 / 3)
        si = (w > radio * .30) & (np.linalg.norm(q, axis=1) < radio * 2.1)
        una = np.maximum(una, np.where(si, 1 - rampa(redonda, .90, .99), 0))
        borde = np.maximum(borde, np.where(si, np.exp(-((redonda - 1.02) / .07) ** 2), 0))
        punta = np.where(si & (t > radio * .62), 1 - rampa(redonda, .90, .99), 0)
        c = c * (1 - punta[:, None] * .0)
    c = c * (1 - rojo[:, None] * .55) + SANGRE * rojo[:, None] * .55
    # Donde la carne se junta (y donde toca lo que agarra), oscuro.
    luz = np.ones(len(p))
    for h, f in ((.0025, .35), (.006, .40), (.013, .30)):
        q = p + n * h
        d = mano(q)
        if mano.objeto is not None:
            d = np.minimum(d, mano.objeto(q))
        luz = luz * (1 - f * (1 - np.clip(d / h, 0, 1)))
    hueco = -mano.relieve(p) / .00026
    c = c * (1 - np.clip(hueco, 0, 1) * .22)[:, None]
    c = c * (1 - una[:, None]) + V(.70, .52, .43) * una[:, None]
    c = c * (1 - borde * .24)[:, None]
    c = c * luz[:, None] + SOMBRA * (1 - luz[:, None]) * .35
    # Uso: un poco de mugre de trabajar.
    mugre = rampa(ruido(p + 3, .017) + ruido(p, .005) * .5, .35, 1.1) * .16
    return np.clip(c * (1 - mugre)[:, None], 0, 1), una


def texturas(ob, mano, nombre, marco):
    me = ob.data
    uv = me.uv_layers.active.data
    co = np.array([v.co for v in me.vertices])
    pos = np.zeros((LADO, LADO, 3))
    hay = np.zeros((LADO, LADO), dtype=bool)
    for f in me.polygons:
        t = np.array([uv[i].uv for i in f.loop_indices]) * LADO - .5
        x = co[list(f.vertices)]
        a, b = np.floor(t.min(0)).astype(int), np.ceil(t.max(0)).astype(int) + 1
        a, b = np.maximum(a, 0), np.minimum(b, LADO)
        gx, gy = np.meshgrid(np.arange(a[0], b[0]), np.arange(a[1], b[1]))
        det = (t[1, 0] - t[0, 0]) * (t[2, 1] - t[0, 1]) - (t[2, 0] - t[0, 0]) * (t[1, 1] - t[0, 1])
        if abs(det) < 1e-9 or gx.size == 0:
            continue
        w1 = ((gx - t[0, 0]) * (t[2, 1] - t[0, 1]) - (t[2, 0] - t[0, 0]) * (gy - t[0, 1])) / det
        w2 = ((t[1, 0] - t[0, 0]) * (gy - t[0, 1]) - (gx - t[0, 0]) * (t[1, 1] - t[0, 1])) / det
        w0 = 1 - w1 - w2
        s = (w0 > -.25) & (w1 > -.25) & (w2 > -.25)
        dentro = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        s = s & (dentro | ~hay[gy, gx])
        pos[gy[s], gx[s]] = w0[s, None] * x[0] + w1[s, None] * x[1] + w2[s, None] * x[2]
        hay[gy[s], gx[s]] = True
    p = pos[hay]
    # A la superficie de verdad.
    for _ in range(3):
        p = p - mano.normal(p) * mano(p)[:, None]
    lisa = mano.normal(p)
    color, una = pintar(mano, p, lisa)
    fina = mano.normal(p, True, .00022)
    fina = fina * (1 - una[:, None] * .8) + lisa * una[:, None] * .8
    fina = fina / np.linalg.norm(fina, axis=1)[:, None] @ marco.T
    fuera = []
    for que, dato in (('color', color), ('normal', fina * .5 + .5)):
        img = np.zeros((LADO, LADO, 4), dtype=np.float32)
        img[..., 3] = 1
        img[hay, :3] = dato
        lleno = hay.copy()
        for _ in range(6):
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                rol, q = np.roll(img, (dy, dx), (0, 1)), np.roll(lleno, (dy, dx), (0, 1))
                nuevo = q & ~lleno
                img[nuevo] = rol[nuevo]
                lleno = lleno | nuevo
        if que == 'color':
            img[~lleno, :3] = PIEL
        else:
            img[~lleno, :3] = .5
        im = bpy.data.images.new(f'{nombre}_{que}', LADO, LADO)
        if que == 'normal':
            im.colorspace_settings.name = 'Non-Color'
        im.pixels = img.ravel().tolist()
        im.pack()
        fuera.append(im)
    return fuera


def material(nombre, aspereza, metal=0.0, imagenes=None, emite=None):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = aspereza
    b.inputs['Metallic'].default_value = metal
    if imagenes:
        t = nt.nodes.new('ShaderNodeTexImage')
        t.image = imagenes[0]
        nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
        # La normal es del objeto, no de la tangente: el juego la lee asi (ObjectSpaceNormalMap).
        t2 = nt.nodes.new('ShaderNodeTexImage')
        t2.image = imagenes[1]
        nm = nt.nodes.new('ShaderNodeNormalMap')
        nt.links.new(t2.outputs['Color'], nm.inputs['Color'])
        nt.links.new(nm.outputs['Normal'], b.inputs['Normal'])
    else:
        a = nt.nodes.new('ShaderNodeVertexColor')
        a.layer_name = 'Color'
        nt.links.new(a.outputs['Color'], b.inputs['Base Color'])
    if emite:
        b.inputs['Emission Color'].default_value = (*emite, 1)
        b.inputs['Emission Strength'].default_value = 1
    return m


def lineal(c):
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


def poner(nombre, verts, caras, normales, colores, mat):
    if solo and not nombre.startswith(solo):
        return None
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(np.asarray(verts).tolist(), [], caras)
    ob = bpy.data.objects.new(nombre, me)
    escena.collection.objects.link(ob)
    if colores is not None:
        at = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
        at.data.foreach_set('color', np.column_stack([lineal(np.clip(colores, 0, 1)), np.ones(len(colores))]).ravel())
    me.shade_smooth()
    if normales is not None:
        me.normals_split_custom_set_from_vertices(np.asarray(normales).tolist())
    me.materials.append(mat)
    return ob


TELA = material('tela', .93)
PLASTICO = material('plastico', .42, .35)
ROJO = material('rojo', .4, 0, None, (1, .07, .02))


def manga(nombre, eje, lleva, objeto=None):
    """El puno de la chaqueta y la manga hasta salir de la vista. eje: el antebrazo, desde la muneca."""
    eje = uni(eje)
    lat = uni(np.cross(eje, V(0, 0, 1)))
    alto = np.cross(lat, eje)
    S = 28
    # (distancia por el antebrazo, radio): el borde se mete, el puno de tejido, y la tela con sus arrugas.
    perfil = [(.050, .0235), (.036, .0245), (.0305, .0262), (.0290, .0285), (.0300, .0302), (.034, .0312), (.040, .0308), (.046, .0312), (.052, .0308), (.058, .0312), (.064, .0310), (.068, .0325), (.072, .0375)]
    perfil += [(.072 + i * .0105, .0368 + .010 * (i / 44) + .004 * math.exp(-i / 4)) for i in range(1, 45)]
    v, col = [], []
    for i, (t, r) in enumerate(perfil):
        for s in range(S):
            a = 2 * math.pi * s / S
            q = V(math.cos(a) * 3, math.sin(a) * 3, t * 34)
            f = 0
            if t > .071:
                f = (math.sin(t * 118 + 2.2 * math.sin(a + 1) + 1.3 * math.sin(2 * a)) * .5 + math.sin(t * 57 - 1.7 * math.cos(a)) * .5) * .0030 * min(1, (t - .070) / .02)
                f += float(ruido(q[None], 1.1)[0]) * .0022
            elif t >= .030 and i > 3:
                f = math.cos(a * S / 2) * .00045
            rr = r + f
            v.append(eje * t + (lat * math.cos(a) * 1.10 + alto * math.sin(a) * .93) * rr + V(0, 0, -.001))
            base = V(.150, .155, .150) if t > .069 else V(.105, .100, .095)
            hondo = 1 + f * 95 if t > .071 else (.80 + .20 * math.cos(a * S / 2)) * (.35 if i < 3 else 1)
            col.append(base * max(.35, min(1.35, hondo)) * (1 + float(ruido(q[None] * 3, .7)[0]) * .10))
    caras = []
    for i in range(len(perfil) - 1):
        for s in range(S):
            a, b = i * S + s, i * S + (s + 1) % S
            caras.append((a, b, b + S, a + S))
    v = np.array(v)
    t = np.array(caras)
    nc = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 3]] - v[t[:, 0]])
    nv = np.zeros_like(v)
    for k in range(4):
        np.add.at(nv, t[:, k], nc)
    nv /= np.linalg.norm(nv, axis=1)[:, None]
    # Hacia afuera (en la tela, lejos del borde que se mete).
    fuera = v - (v @ eje)[:, None] * eje
    if (nv[S * 20:] * fuera[S * 20:]).sum() < 0:
        nv = -nv
        caras = [c[::-1] for c in caras]
    return poner(nombre, lleva(v), caras, nv @ lleva.R.T, np.array(col), TELA)


class Lleva:
    """Del marco de la mano al de la camara. filas: a donde van derecha, arriba y atras."""

    def __init__(self, origen, derecha, arriba):
        self.o = origen
        self.R = np.stack([uni(derecha), uni(arriba), uni(np.cross(uni(derecha), uni(arriba)))])

    def __call__(self, p):
        return (p - self.o) @ self.R.T


def mano_lista(nombre, mano, lleva, otra=None, forma=None, triangulos=6400):
    if solo and not nombre.startswith(solo):
        return None
    ob = malla_de(mano, triangulos)
    ims = texturas(ob, mano, nombre, lleva.R)
    me = ob.data
    p = np.array([v.co for v in me.vertices])
    for _ in range(2):
        d = mano(p)
        p = np.where((p @ mano.brazo < .07)[:, None], p - mano.normal(p) * d[:, None], p)
    n = mano.normal(p) @ lleva.R.T
    q = lleva(p)
    for v, c in zip(me.vertices, q):
        v.co = c
    if otra is not None:
        ob.shape_key_add(name='base')
        k = ob.shape_key_add(name=forma)
        q2 = lleva(mano.llevar(p, otra, mano.pesos(p)))
        for i, c in enumerate(q2):
            k.data[i].co = c
    ob.name = me.name = nombre
    me.shade_smooth()
    me.normals_split_custom_set_from_vertices(n.tolist())
    me.materials.clear()
    me.materials.append(material(nombre, .60, 0, ims))
    manga(nombre.replace('mano', 'manga'), mano.brazo, lleva)
    print('MANO', nombre, len(me.polygons), 'triangulos')
    return ob


# --- La linterna ----------------------------------------------------------------------------------------------------
# Una de pilas grandes, de las de siempre: cuerpo de 3,7 cm, cabeza de 5,8, y el boton corredizo.
R_LIN = .0185
FI = math.radians(54)
eje = V(-math.sin(FI), math.cos(FI), 0)
n1 = V(-math.cos(FI), -math.sin(FI), 0)
centro = V(.003, .073, -.0125 - R_LIN)


def cilindro(p):
    q = p - centro
    t = q @ eje
    return np.linalg.norm(q - t[:, None] * eje, axis=1) - R_LIN


dedos = {}
for n in DEDOS:
    f = cerrar(n, cilindro, (92, 108, 72), {'indice': -4, 'medio': 0, 'anular': 1, 'menique': 0}[n])
    print('FLEX linterna', n, f)
    dedos[n] = falanges(n, f, {'indice': -4, 'medio': 0, 'anular': 1, 'menique': 0}[n])


def pulgar_en(beta, alto, cruza=0.0):
    """El pulgar, acostado sobre el cilindro hacia adelante. alto: cuanto se despega; cruza: cuanto se atraviesa la punta."""
    r = PULGAR[1]
    def en(s, b, rad):
        d = n1 * math.cos(b) + V(0, 0, -1) * math.sin(b)
        return centro + eje * s + d * (R_LIN + rad)
    s = -.05
    while np.linalg.norm(en(s, beta - .25, r[1] + .003) - PULGAR_BASE) > PULGAR[0][0] or s < -.02:
        s += .0005
        if s > .08:
            break
    a = en(s, beta - .25, r[1] + .003)
    a = PULGAR_BASE + uni(a - PULGAR_BASE) * PULGAR[0][0]
    b = en(s + .033, beta + cruza * .5, r[2] + alto * .6)
    b = a + uni(b - a) * PULGAR[0][1]
    c = en(s + .062, beta + cruza, r[3] + alto)
    c = b + uni(c - b) * PULGAR[0][2]
    return [PULGAR_BASE, a, b, c]


def con_una(m, hacia):
    m.unia = uni(hacia)
    return m


beta = .62
arriba_pulgar = n1 * math.cos(beta) + V(0, 0, -1) * math.sin(beta)
# La muneca: un poco hacia el menique y hacia atras, para que el codo quede abajo y a la derecha.
des = math.radians(30)
brazo = uni(-(V(math.sin(-des), math.cos(-des), 0)) + V(0, 0, .42))
suelto = con_una(Mano(dedos, pulgar_en(beta, .0030, .10), brazo, cilindro), arriba_pulgar)
oprime = con_una(Mano(dedos, pulgar_en(beta, -.0010, .30), brazo, cilindro), arriba_pulgar)
delta = math.radians(24)
# n1 va a la derecha y un poco arriba; adelante es el eje.
dor = np.cross(eje, n1)
derecha = n1 * math.cos(delta) + dor * math.sin(delta)
arriba = n1 * math.sin(delta) - dor * math.cos(delta)
lin = Lleva(centro, derecha, arriba)
mano_lista('linterna_mano', suelto, lin, oprime, 'pulgar')


def torno(perfil, S, tono):
    v, n, c, caras = [], [], [], []
    for i, (z, r) in enumerate(perfil):
        za, ra = perfil[max(0, i - 1)]
        zb, rb = perfil[min(len(perfil) - 1, i + 1)]
        nz, nr = -(rb - ra), (zb - za)
        l = math.hypot(nz, nr) or 1
        for s in range(S):
            a = 2 * math.pi * s / S
            v.append((math.cos(a) * r, math.sin(a) * r, z))
            n.append((math.cos(a) * nr / l, math.sin(a) * nr / l, nz / l))
            c.append(tono(i, z, r, a))
    for i in range(len(perfil) - 1):
        for s in range(S):
            a, b = i * S + s, i * S + (s + 1) % S
            caras.append((a, b, b + S, a + S))
    return np.array(v), np.array(n), np.array(c), caras


def caja(x0, x1, y0, y1, z0, z1, tono, bisel=.0012):
    """Una caja con las aristas matadas: 24 vertices por cara doble, normales por cara."""
    v, n, c, caras = [], [], [], []
    lo, hi = V(x0, y0, z0), V(x1, y1, z1)
    med, ext = (lo + hi) / 2, (hi - lo) / 2
    bisel = min(bisel, ext.min() * .6)
    esq = {}
    for e in range(3):
        for s in (-1, 1):
            u, w = (e + 1) % 3, (e + 2) % 3
            idx = []
            for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                p = med.copy()
                p[e] += s * ext[e]
                p[u] += a * (ext[u] - bisel)
                p[w] += b * (ext[w] - bisel)
                nn = V(0, 0, 0)
                nn[e] = s
                idx.append(len(v))
                sg = [0, 0, 0]
                sg[e], sg[u], sg[w] = s, a, b
                esq[(e, *sg)] = len(v)
                v.append(p); n.append(nn); c.append(tono)
            caras.append(tuple(idx if s > 0 else idx[::-1]))
    for e in range(3):
        u, w = (e + 1) % 3, (e + 2) % 3
        for a in (-1, 1):
            for b in (-1, 1):
                def k(car, x):
                    sg = [0, 0, 0]
                    sg[e], sg[u], sg[w] = x, a, b
                    return esq[(car, *sg)]
                q = (k(u, -1), k(u, 1), k(w, 1), k(w, -1))
                caras.append(q if a * b > 0 else q[::-1])
    for a in (-1, 1):
        for b in (-1, 1):
            for d in (-1, 1):
                q = (esq[(0, a, b, d)], esq[(1, a, b, d)], esq[(2, a, b, d)])
                caras.append(q if a * b * d > 0 else q[::-1])
    return np.array(v), np.array(n), np.array(c), caras


def juntar(partes):
    v, n, c, f, k = [], [], [], [], 0
    for a, b, d, e in partes:
        v.append(a); n.append(b); c.append(np.asarray(d, dtype=float)); f += [tuple(i + k for i in q) for q in e]
        k += len(a)
    return np.concatenate(v), np.concatenate(n), np.concatenate(c), f


def sombra_de(mano, lleva, v, n, c):
    """Donde la mano la tapa, mas oscuro."""
    p = v @ lleva.R + lleva.o
    m = n @ lleva.R
    luz = np.ones(len(p))
    for h, f in ((.004, .5), (.012, .4), (.024, .25)):
        luz *= 1 - f * (1 - np.clip(mano(p + m * h) / h, 0, 1))
    return c * luz[:, None]


NEGRO = V(.115, .115, .120)
perfil = [(.105, .0001), (.105, .0150), (.1035, .0172), (.1000, .0186), (.0965, .0186), (.0960, .0178), (.0950, .0178), (.0945, .0185)]
# El cuerpo, con sus anillos.
z = .0900
while z > -.0560:
    perfil += [(z, .0185), (z - .0016, .0185), (z - .0021, .0177), (z - .0032, .0177), (z - .0037, .0185)]
    z -= .0062
perfil += [(-.0600, .0185), (-.0640, .0196), (-.0700, .0205), (-.0800, .0250), (-.0880, .0282), (-.0900, .0292), (-.1040, .0292), (-.1060, .0286), (-.1065, .0262), (-.1040, .0250), (-.0980, .0225), (-.0900, .0100), (-.0900, .0001)]


def tono_lin(i, z, r, a):
    g = 1 + .10 * math.sin(a * 7 + z * 90) * math.sin(z * 310 + a)
    if r < .0181 and -.06 < z < .094:
        return NEGRO * .45
    if z < -.0995 and r < .0268:
        return V(.62, .60, .56)
    if .0174 < r < .0190 and (z > .0945 or -.0605 < z):
        return NEGRO * g * 1.0
    # Los filos, gastados hasta el metal.
    return (V(.30, .29, .27) if .0285 < r and (z < -.1035 or z > -.0905) else NEGRO * 1.12) * g


# El torno va de atras hacia adelante con el radio hacia afuera: las normales salen al reves.
tv, tn, tc, tf = torno(perfil[::-1], 30, lambda i, z, r, a: tono_lin(i, z, r, a))
bot = caja(-.0062, .0062, .0172, .0198, -.0560, -.0260, V(.20, .195, .19))
cor = caja(-.0042, .0042, .0190, .0226, -.0500, -.0400, V(.46, .10, .07))
v, n, c, f = juntar([(tv, tn, tc, tf), bot, cor])
# El boton queda arriba, girado hacia donde cae el pulgar.
punta = lin(np.array([suelto.pulgar[3]]))[0]
ang = math.atan2(punta[1], punta[0]) - math.pi / 2
print('PUNTA del pulgar', punta, 'gira', math.degrees(ang))
Rz = np.array([[math.cos(ang), -math.sin(ang), 0], [math.sin(ang), math.cos(ang), 0], [0, 0, 1]])
desliza = V(0, 0, punta[2] + .045)
esb = np.arange(len(v)) >= len(tv)
v[esb] += desliza
v, n = v @ Rz.T, n @ Rz.T
c = sombra_de(suelto, lin, v, n, c)
poner('linterna_cuerpo', v, f, n, c, PLASTICO)


# --- La grabadora ---------------------------------------------------------------------------------------------------
# La misma de siempre (la que dejo en el piso): caja oscura, microfono en la punta y la luz roja. 12,8 x 6,8 x 2,6 cm.
AN, LA, GR = .068, .128, .026
FG = math.radians(60)
eg = V(-math.sin(FG), math.cos(FG), 0)
ng = V(-math.cos(FG), -math.sin(FG), 0)
cg = V(-.002, .076, -.0132 - GR / 2) + eg * .010


def cajon(p):
    q = p - cg
    e = np.stack([np.abs(q @ ng) - AN / 2, np.abs(q @ eg) - LA / 2, np.abs(q[:, 2]) - GR / 2], axis=1) + .004
    return np.linalg.norm(np.maximum(e, 0), axis=1) + np.minimum(e.max(axis=1), 0) - .004


dg = {}
for n in DEDOS:
    ab = {'indice': -7, 'medio': -1, 'anular': 2, 'menique': 4}[n]
    f = cerrar(n, cajon, (60, 100, 60), ab, aprieta=.0010)
    print('FLEX grabadora', n, f)
    dg[n] = falanges(n, f, ab)
# El pulgar por el otro canto, con la yema sobre la cara.
t1 = cg + ng * (AN / 2 + .0125) + eg * -.004 + V(0, 0, .002)
t1 = PULGAR_BASE + uni(t1 - PULGAR_BASE) * PULGAR[0][0]
t2 = cg + ng * (AN / 2 + .0112) + eg * .030 + V(0, 0, -.0110)
t2 = t1 + uni(t2 - t1) * PULGAR[0][1]
t3 = cg + ng * (AN / 2 - .0085) + eg * .046 + V(0, 0, -(GR / 2 + .0090))
t3 = t2 + uni(t3 - t2) * PULGAR[0][2]
dg_brazo = uni(-V(math.sin(-.30), math.cos(-.30), 0) + V(0, 0, .30))
gm = con_una(Mano(dg, [PULGAR_BASE, t1, t2, t3], dg_brazo, cajon), ng * .35 + V(0, 0, -1))
# Derecha: el canto del pulgar; arriba: lo largo; hacia quien mira: la cara.
gra = Lleva(cg, ng, eg)
mano_lista('grabadora_mano', gm, gra)
CUERPO = V(.135, .125, .115)
partes = [caja(-AN / 2, AN / 2, -LA / 2, LA / 2, -GR / 2, GR / 2, CUERPO, .003)]
F = GR / 2
partes += [
    caja(-.0265, .0265, -.018, .024, F - .001, F + .0012, V(.10, .095, .09)),
    caja(-.0215, .0215, -.011, .016, F, F + .0018, V(.24, .20, .15), .0006),
    caja(-.0265, .0265, .032, .058, F - .001, F + .0008, V(.08, .078, .075)),
]
for i in range(7):
    partes.append(caja(-.0235, .0235, .0345 + i * .0033, .0358 + i * .0033, F, F + .0016, V(.27, .26, .245), .0003))
for i in range(5):
    x = -.0265 + i * .0110
    partes.append(caja(x, x + .0092, -.060, -.047, F - .002, F + .0042, V(.42, .09, .07) if i == 0 else V(.36, .345, .32), .0010))
for lado in (-1, 1):
    tv, tn, tc, tf = torno([(0, .0001), (0, .0052), (.0008, .0060), (.0008, .0001)][::-1], 14, lambda i, z, r, a: V(.62, .58, .50) * (.55 if int(a * 14 / 2 / math.pi) % 5 == 0 else 1))
    partes.append((tv * V(1, 1, -1) + V(lado * .0115, .0025, F + .0026), tn * V(1, 1, -1), tc, [q[::-1] for q in tf]))
# El microfono, en la punta de arriba.
mic = [(0, .0001), (0, .0068), (.020, .0068), (.0215, .0080), (.034, .0080), (.040, .0055), (.0425, .0001)]
tv, tn, tc, tf = torno(mic, 16, lambda i, z, r, a: V(.44, .43, .41) if z < .021 else V(.20, .20, .20) * (1.25 if (int(a * 16 / 2 / math.pi) + i) % 2 else .7))
giro = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], dtype=float)
partes.append((tv @ giro.T + V(.017, LA / 2 - .002, 0), tn @ giro.T, tc, tf))
v, n, c, f = juntar(partes)
c = c * (1 + ruido(v * 1.0 + 1, .02) * .08)[:, None]
poner('grabadora_cuerpo', v, f, n, sombra_de(gm, gra, v, n, c), PLASTICO)
v, n, c, f = caja(.0290, .0320, .0455, .0485, F - .001, F + .0014, V(.5, .02, .01), .0005)
poner('grabadora_luz', v, f, n, c, ROJO)


# --- Los nudillos ---------------------------------------------------------------------------------------------------
def puno(ab, medio, tercera):
    return {n: falanges(n, (ab + q, medio + r, tercera), s) for n, q, r, s in (('indice', 4, 0, 1), ('medio', -6, 2, 0), ('anular', 2, 0, -1), ('menique', 8, -2, -4))}


def pulgar_puno(abre):
    a = PULGAR_BASE + uni(V(-.40, .82, -.44 + abre * .25)) * PULGAR[0][0]
    b = a + uni(V(.12 - abre * .35, .82, -.52 + abre * .25)) * PULGAR[0][1]
    c = b + uni(V(.62 - abre * .75, .56 + abre * .3, -.42 + abre * .2)) * PULGAR[0][2]
    return [PULGAR_BASE, a, b, c]


golpe_brazo = uni(V(.12, -1, -.62))
cer = con_una(Mano(puno(64, 100, 58), pulgar_puno(0), golpe_brazo), V(-.55, .25, -.80))
abi = con_una(Mano(puno(34, 62, 34), pulgar_puno(1), golpe_brazo), V(-.55, .25, -.80))
pip = cer.dedos['medio'][1]
hacia = uni(V(0, 1, -.10))
toca = pip + hacia * (DEDOS['medio'][2][1] + .0008)
# Adelante, los nudillos; el dorso, arriba y volcado hacia afuera.
giro_g = math.radians(28)
der = np.cross(hacia, V(0, 0, 1))
arr = np.cross(der, hacia)
gol = Lleva(toca, der * math.cos(giro_g) - arr * math.sin(giro_g), arr * math.cos(giro_g) + der * math.sin(giro_g))
mano_lista('golpe_mano', cer, gol, abi, 'suelta')

# --- Fuera ----------------------------------------------------------------------------------------------------------
bpy.ops.export_scene.gltf(filepath=salida, export_format='GLB', export_yup=False, export_image_format='WEBP', export_image_quality=88,
                          export_normals=True, export_tangents=False, export_morph=True, export_morph_normal=False,
                          export_animations=False, export_vertex_color='MATERIAL', export_extras=False)
import os
print('LISTO', salida, os.path.getsize(salida))
