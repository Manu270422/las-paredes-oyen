# Lo que comparten los modelos propios del cuarto de Andres (colchon302.py, juguetes302.py, cajaMusica.py): ruido, un
# atlas con todas las telas y maderas en UNA textura (una sola llamada de dibujo por modelo), superficies por secciones,
# la sombra de contacto guardada en los vertices y la exportacion. Todo se pinta por codigo: sin recursos de terceros.
import bpy, bmesh, math, os, sys
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree


def empezar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return sys.argv[sys.argv.index('--') + 1:]


def ruido(u, v, celdas, semilla, celdas_v=None):
    """Ruido suave de 0 a 1 que se repite en los bordes (u, v: arreglos de 0 a 1)."""
    cv = celdas_v or celdas
    g = np.random.default_rng(semilla).random((cv, celdas))
    x, y = (u % 1) * celdas, (v % 1) * cv
    i, j = x.astype(int), y.astype(int)
    a, b = x - i, y - j
    a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b)
    i0, i1, j0, j1 = i % celdas, (i + 1) % celdas, j % cv, (j + 1) % cv
    return (g[j0, i0] * (1 - a) + g[j0, i1] * a) * (1 - b) + (g[j1, i0] * (1 - a) + g[j1, i1] * a) * b


def nubes(u, v, semilla, celdas=3, octavas=4):
    s, peso, total = 0, 1, 0
    for k in range(octavas):
        s = s + ruido(u, v, celdas * 2 ** k, semilla + k) * peso
        total += peso
        peso *= .55
    return s / total


def mezcla(a, b, t):
    t = np.clip(t, 0, 1)[..., None]
    return np.asarray(a) * (1 - t) + np.asarray(b) * t


def escalon(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


class Atlas:
    """Una textura con muchas muestras: cada una ocupa un rectangulo (x, y, ancho, alto, de 0 a 1; y hacia arriba)."""

    def __init__(self, nombre, lado):
        self.nombre, self.lado, self.lugares = nombre, lado, {}
        self.color = np.zeros((lado, lado, 3))
        self.rugosidad = np.full((lado, lado), .9)
        self.metal = np.zeros((lado, lado))

    def muestra(self, id, x, y, ancho, alto, color, rugosidad=.92, metal=0):
        L = self.lado
        x0, y0, w, h = round(x * L), round(y * L), round(ancho * L), round(alto * L)
        u, v = np.meshgrid((np.arange(w) + .5) / w, (np.arange(h) + .5) / h)
        corte = np.s_[y0:y0 + h, x0:x0 + w]
        self.color[corte] = np.clip(color(u, v), 0, 1)
        self.rugosidad[corte] = rugosidad(u, v) if callable(rugosidad) else rugosidad
        self.metal[corte] = metal(u, v) if callable(metal) else metal
        self.lugares[id] = (x, y, ancho, alto)

    def uv(self, id, u, v):
        x, y, w, h = self.lugares[id]
        m = 2.5 / self.lado
        return x + m + min(1, max(0, u)) * (w - 2 * m), y + m + min(1, max(0, v)) * (h - 2 * m)

    def material(self):
        L = self.lado

        def imagen(sufijo, canales, datos):
            img = bpy.data.images.new(self.nombre + sufijo, L, L)
            img.colorspace_settings.name = canales
            px = np.ones((L, L, 4), dtype=np.float32)
            px[..., :3] = datos
            img.pixels.foreach_set(px.ravel())
            img.pack()
            return img
        m = bpy.data.materials.new(self.nombre)
        m.use_nodes = True
        n = m.node_tree
        p = n.nodes['Principled BSDF']
        t = n.nodes.new('ShaderNodeTexImage')
        t.image = imagen('_color', 'sRGB', self.color)
        n.links.new(t.outputs['Color'], p.inputs['Base Color'])
        o = n.nodes.new('ShaderNodeTexImage')
        o.image = imagen('_orm', 'Non-Color', np.stack([np.ones((L, L)), self.rugosidad, self.metal], -1))
        s = n.nodes.new('ShaderNodeSeparateColor')
        n.links.new(o.outputs['Color'], s.inputs['Color'])
        n.links.new(s.outputs['Green'], p.inputs['Roughness'])
        n.links.new(s.outputs['Blue'], p.inputs['Metallic'])
        return m


class Taller:
    """Junta las piezas en un solo objeto con un solo material."""

    def __init__(self, atlas):
        self.atlas, self.material, self.piezas = atlas, atlas.material(), []

    def pieza(self, bm, muestra, matriz=None, suave=True, bisel=0, repite=(1, 1)):
        """`bm` trae su UV de 0 a 1 (o se proyecta por caja) y la llevo a su muestra del atlas."""
        if matriz:
            bm.transform(matriz)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        # En piezas muy planas Blender a veces acierta al reves (M29): si esta cerrada, el volumen lo dice.
        if all(e.is_manifold for e in bm.edges) and bm.calc_volume(signed=True) < 0:
            bmesh.ops.reverse_faces(bm, faces=bm.faces)
        capa = bm.loops.layers.uv.get('UVMap') or por_caja(bm)
        doblar = lambda t: 1 - abs(t % 2 - 1)  # al repetir voy y vuelvo: no hay costura
        for cara in bm.faces:
            for lazo in cara.loops:
                u, v = lazo[capa].uv
                lazo[capa].uv = self.atlas.uv(muestra, doblar(u * repite[0]) if repite[0] != 1 else u, doblar(v * repite[1]) if repite[1] != 1 else v)
        malla = bpy.data.meshes.new('pieza')
        bm.to_mesh(malla)
        bm.free()
        o = bpy.data.objects.new('pieza', malla)
        bpy.context.scene.collection.objects.link(o)
        malla.materials.append(self.material)
        if bisel:
            b = o.modifiers.new('bisel', 'BEVEL')
            b.width, b.segments, b.limit_method = bisel, 2, 'ANGLE'
        for p in malla.polygons:
            p.use_smooth = suave
        self.piezas.append(o)
        return o

    def unir(self, nombre, origen=None):
        for o in list(bpy.context.selected_objects):
            o.select_set(False)
        for o in self.piezas:
            o.select_set(True)
        bpy.context.view_layer.objects.active = self.piezas[0]
        bpy.ops.object.convert(target='MESH')
        if len(self.piezas) > 1:
            bpy.ops.object.join()
        o = bpy.context.view_layer.objects.active
        o.name = o.data.name = nombre
        if origen:
            o.data.transform(origen.inverted())
            o.matrix_world = origen
        o.select_set(False)
        self.piezas = []
        return o


def por_caja(bm):
    """UV por la cara hacia la que mira cada una, dentro de la caja de la pieza."""
    capa = bm.loops.layers.uv.new('UVMap')
    c = [v.co for v in bm.verts]
    lo = Vector([min(p[i] for p in c) for i in range(3)])
    tam = max(max(p[i] for p in c) - lo[i] for i in range(3)) or 1
    for cara in bm.faces:
        n = [abs(x) for x in cara.normal]
        a, b = ((1, 2), (0, 2), (0, 1))[n.index(max(n))]
        for lazo in cara.loops:
            p = lazo.vert.co - lo
            lazo[capa].uv = (p[a] / tam, p[b] / tam)
    return capa


def anillos(secciones, cerrar=True, vueltas=1):
    """Superficie por secciones con el mismo numero de puntos: u da la vuelta, v va a lo largo."""
    bm = bmesh.new()
    capa = bm.loops.layers.uv.new('UVMap')
    filas = [[bm.verts.new(p) for p in s] for s in secciones]
    n, m = len(filas[0]), len(filas) - 1
    for j in range(m):
        for i in range(n):
            k = (i + 1) % n
            cara = bm.faces.new((filas[j][i], filas[j][k], filas[j + 1][k], filas[j + 1][i]))
            for lazo, (u, v) in zip(cara.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))):
                lazo[capa].uv = (u / n * vueltas, v / m)
    if cerrar:
        for fila in (list(reversed(filas[0])), filas[-1]):
            cara = bm.faces.new(fila)
            for i, lazo in enumerate(cara.loops):
                lazo[capa].uv = (.5 + .5 * math.cos(2 * math.pi * i / n), .5 + .5 * math.sin(2 * math.pi * i / n))
    return bm


def torno(perfil, n=24, vueltas=1):
    return anillos([[(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for i in range(n)] for r, z in perfil], vueltas=vueltas)


def tubo(puntos, radio, n=6, cerrado=False):
    """Un cordon por una lista de puntos; `radio` puede ser una lista."""
    P = [Vector(p) for p in puntos]
    s = []
    lado = None
    for i, p in enumerate(P):
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
        if lado is None:
            lado = d.cross(Vector((0, 0, 1)) if abs(d.z) < .9 else Vector((1, 0, 0))).normalized()
        lado = (lado - d * lado.dot(d)).normalized()
        otro = d.cross(lado)
        r = radio[i] if isinstance(radio, (list, tuple)) else radio
        s.append([p + (lado * math.cos(2 * math.pi * k / n) + otro * math.sin(2 * math.pi * k / n)) * r for k in range(n)])
    return anillos(s, cerrar=not cerrado)


def cinta(puntos, normales, ancho, grueso=.0015):
    """Una tira de tela: cada punto con hacia donde mira su cara."""
    P, N = [Vector(p) for p in puntos], [Vector(q).normalized() for q in normales]
    s = []
    for i, p in enumerate(P):
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
        w = d.cross(N[i]).normalized() * ((ancho[i] if isinstance(ancho, (list, tuple)) else ancho) / 2)
        g = N[i] * grueso
        s.append([p - w, p - w * .4 + g * 1.5, p + w * .4 + g * 1.5, p + w, p])
    return anillos(s)


def caja(ancho, fondo, alto):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bm.transform(Matrix.Diagonal((ancho, fondo, alto, 1)))
    return bm


def bola(radio, sub=2, escala=(1, 1, 1)):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=radio)
    bm.transform(Matrix.Diagonal((*escala, 1)))
    return bm


def poner(x, y, z, rx=0, ry=0, rz=0):
    r = math.radians
    return Matrix.Translation((x, y, z)) @ Matrix.Rotation(r(rz), 4, 'Z') @ Matrix.Rotation(r(ry), 4, 'Y') @ Matrix.Rotation(r(rx), 4, 'X')


def sombra(objetos, alcance, minimo=.35, planos=()):
    """La sombra de contacto (cuanto cielo ve cada vertice), guardada en sus colores. `planos`: (punto, normal) que tapan."""
    g = bpy.context.evaluated_depsgraph_get()
    verts, caras = [], []
    for o in objetos:
        base = len(verts)
        verts += [o.matrix_world @ v.co for v in o.data.vertices]
        caras += [[base + i for i in p.vertices] for p in o.data.polygons]
    arbol = BVHTree.FromPolygons(verts, caras)
    r = np.random.default_rng(7)
    dirs = []
    for i in range(40):
        z = 1 - (i + .5) / 40
        a = i * 2.39996 + r.random() * .2
        q = math.sqrt(1 - z * z)
        dirs.append(Vector((q * math.cos(a), q * math.sin(a), z)))
    for o in objetos:
        malla = o.data
        capa = malla.color_attributes.new('sombra', 'FLOAT_COLOR', 'POINT')
        malla.color_attributes.active_color = capa
        for k, v in enumerate(malla.vertices):
            p = o.matrix_world @ v.co
            n = (o.matrix_world.to_3x3() @ v.normal).normalized()
            t = n.cross(Vector((0, 0, 1)) if abs(n.z) < .9 else Vector((1, 0, 0))).normalized()
            b = n.cross(t)
            tapa = 0
            for d in dirs:
                w = t * d.x + b * d.y + n * d.z
                q = arbol.ray_cast(p + n * .0008, w, alcance)
                cerca = 1 - q[3] / alcance if q[0] else 0
                for punto, normal in planos:
                    baja = w.dot(normal)
                    if baja < -1e-4:
                        dist = (Vector(punto) - p).dot(normal) / baja
                        if 0 <= dist < alcance:
                            cerca = max(cerca, 1 - dist / alcance)
                tapa += cerca
            c = max(minimo, 1 - 1.25 * tapa / len(dirs))
            capa.data[k].color = (c, c, c, 1)


def exportar(salida, vista=None, desde=(-.35, -.75, .45), mira=(0, 0, .1), lente=45):
    bpy.ops.export_scene.gltf(filepath=salida, export_format='GLB', export_apply=True, export_image_format='WEBP', export_image_quality=82,
                              export_vertex_color='ACTIVE', export_cameras=False, export_lights=False, export_animations=False, export_yup=True)
    mallas = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    tri = sum(len(p.vertices) - 2 for o in mallas for p in o.data.polygons)
    c = [o.matrix_world @ Vector(e) for o in mallas for e in o.bound_box]
    print('MODELO', os.path.basename(salida), os.path.getsize(salida), 'bytes', tri, 'triangulos; caja', [(round(min(q[i] for q in c), 4), round(max(q[i] for q in c), 4)) for i in range(3)])
    if not vista:
        return
    e = bpy.context.scene
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c'))
    e.collection.objects.link(cam)
    e.camera = cam
    cam.data.lens, cam.data.clip_start = lente, .005
    cam.location = desde
    cam.rotation_euler = (Vector(mira) - Vector(desde)).to_track_quat('-Z', 'Y').to_euler()
    for tam, sitio in ((6, (0, 0, -.0005)),):
        bpy.ops.mesh.primitive_plane_add(size=tam, location=sitio)
        pm = bpy.data.materials.new('p')
        pm.use_nodes = True
        pm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.13, .12, .11, 1)
        bpy.context.object.data.materials.append(pm)
    e.world = bpy.data.worlds.new('w')
    e.world.use_nodes = True
    e.world.node_tree.nodes['Background'].inputs[0].default_value = (.05, .055, .065, 1)
    d = (Vector(desde) - Vector(mira)).length
    for q, en in (((-1, -1.2, 1.6), 22), ((1.3, -.5, 1), 7)):
        l = bpy.data.lights.new('l', 'AREA')
        l.energy, l.size = en * d * d, d * .35
        o = bpy.data.objects.new('l', l)
        e.collection.objects.link(o)
        o.location = Vector(mira) + Vector(q) * d
        o.rotation_euler = (Vector(mira) - o.location).to_track_quat('-Z', 'Y').to_euler()
    e.render.resolution_x, e.render.resolution_y = 780, 520
    e.render.engine, e.cycles.samples, e.cycles.device, e.cycles.use_denoising = 'CYCLES', 10, 'CPU', True
    e.render.filepath = vista
    bpy.ops.render.render(write_still=True)
