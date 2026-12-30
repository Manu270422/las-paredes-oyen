# Modelo original del telefono de disco del 401, hecho por codigo (sin recursos de terceros).
#   blender --background --factory-startup --python herramientas/modelos/telefono.py -- <salida.glb> [<vista.png>]
# Un aparato de baquelita de los anos cuarenta y cincuenta: 21 x 22 x 15 cm. Tres nodos con nombre, porque el juego los
# mueve: telefono_cuerpo, telefono_disco (gira sobre su eje z local) y telefono_auricular (se levanta).
import bpy, bmesh, math, sys, random
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index('--') + 1:]
salida = argv[0]
random.seed(401)
bpy.ops.wm.read_factory_settings(use_empty=True)
escena = bpy.context.scene


def imagen(nombre, lado, color):
    """Una textura pintada pixel a pixel (r, g, b) segun (u, v)."""
    img = bpy.data.images.new(nombre, lado, lado)
    if nombre.endswith('orm'):
        img.colorspace_settings.name = 'Non-Color'
    px = [0.0] * (lado * lado * 4)
    for j in range(lado):
        for i in range(lado):
            c = color(i / lado, j / lado)
            k = (j * lado + i) * 4
            px[k:k + 4] = [c[0], c[1], c[2], 1.0]
    img.pixels = px
    img.pack()
    return img


def red(semilla, celdas):
    r = random.Random(semilla)
    g = [[r.random() for _ in range(celdas)] for _ in range(celdas)]

    def f(u, v):
        x, y = u * celdas, v * celdas
        i, j = int(x), int(y)
        a, b = x - i, y - j
        a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b)
        p = lambda q, w: g[w % celdas][q % celdas]
        return (p(i, j) * (1 - a) + p(i + 1, j) * a) * (1 - b) + (p(i, j + 1) * (1 - a) + p(i + 1, j + 1) * a) * b
    return f


R = [red(s, c) for s, c in ((1, 4), (2, 9), (3, 23), (4, 61))]
manchas = lambda u, v: R[0](u, v) * .45 + R[1](u, v) * .3 + R[2](u, v) * .25
rayas = [(random.random(), random.random(), random.uniform(0, math.pi), random.uniform(.02, .09)) for _ in range(40)]


def raya(u, v):
    m = 0
    for x, y, a, l in rayas:
        dx, dy = u - x, v - y
        dx, dy = dx - round(dx), dy - round(dy)
        t = dx * math.cos(a) + dy * math.sin(a)
        d = abs(-dx * math.sin(a) + dy * math.cos(a))
        if abs(t) < l and d < .0028:
            m = max(m, 1 - d / .0028)
    return m


def baquelita_color(u, v):
    polvo = max(0, manchas(u, v) - .47) * 1.5
    s = raya(u, v) * .05
    # Negro que con los anos se vuelve cafe.
    return (.017 + polvo * .2 + s, .0135 + polvo * .17 + s, .011 + polvo * .135 + s)


def baquelita_orm(u, v):
    polvo = max(0, manchas(u, v) - .45) * 2.2
    return (1, min(.95, .2 + polvo * .75 + R[3](u, v) * .07 + raya(u, v) * .35), 0)


def material(nombre, color, rugosidad, metal=0.0, img=None, orm=None):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    n = m.node_tree
    p = n.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Roughness'].default_value = rugosidad
    p.inputs['Metallic'].default_value = metal
    if img:
        t = n.nodes.new('ShaderNodeTexImage')
        t.image = img
        n.links.new(t.outputs['Color'], p.inputs['Base Color'])
    if orm:
        t = n.nodes.new('ShaderNodeTexImage')
        t.image = orm
        s = n.nodes.new('ShaderNodeSeparateColor')
        n.links.new(t.outputs['Color'], s.inputs['Color'])
        n.links.new(s.outputs['Green'], p.inputs['Roughness'])
        n.links.new(s.outputs['Blue'], p.inputs['Metallic'])
    return m


NEGRO = material('baquelita', (.02, .017, .014), .25, 0, imagen('baquelita_color', 256, baquelita_color), imagen('baquelita_orm', 256, baquelita_orm))
METAL = material('metal_viejo', (.42, .38, .31), .38, .85)
PORCELANA = material('esfera', (.55, .5, .38), .5)
TINTA = material('tinta', (.02, .018, .016), .7)
PAPEL = material('papel_viejo', (.62, .53, .36), .95)
TELA = material('cable_tela', (.055, .035, .022), .95)
COBRE = material('cobre', (.5, .2, .09), .4, .9)


def objeto(nombre, bm, mat, suave=True, bisel=0):
    malla = bpy.data.meshes.new(nombre)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(malla)
    bm.free()
    o = bpy.data.objects.new(nombre, malla)
    escena.collection.objects.link(o)
    malla.materials.append(mat)
    if bisel:
        b = o.modifiers.new('bisel', 'BEVEL')
        b.width = bisel
        b.segments = 2
        b.limit_method = 'ANGLE'
    for p in malla.polygons:
        p.use_smooth = suave
    return o


def anillos(secciones, cerrar=True, repite=1, alto=1):
    """Superficie por secciones: cada una es una lista de puntos (mismo numero). La textura le da `repite` vueltas."""
    bm = bmesh.new()
    capa = bm.loops.layers.uv.new('UVMap')
    filas = [[bm.verts.new(p) for p in s] for s in secciones]
    n = len(filas[0])
    for a, b in zip(filas, filas[1:]):
        for i in range(n):
            j, m = filas.index(a), len(filas) - 1
            cara = bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
            for lazo, (u, v) in zip(cara.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))):
                lazo[capa].uv = (u / n * repite, v / m * alto)
    if cerrar:
        for cara in (bm.faces.new(list(reversed(filas[0]))), bm.faces.new(filas[-1])):
            for lazo in cara.loops:
                lazo[capa].uv = (lazo.vert.co.x * 4, lazo.vert.co.y * 4)
    return bm


def letrero(texto, alto, matriz):
    """Letras como malla (la fuente que trae Blender): nitidas a cualquier distancia y sin textura."""
    t = bpy.data.curves.new('letrero', 'FONT')
    t.body, t.size, t.align_x, t.align_y, t.resolution_u = texto, alto, 'CENTER', 'CENTER', 2
    o = bpy.data.objects.new('letrero', t)
    escena.collection.objects.link(o)
    bpy.context.view_layer.update()
    m = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    m.transform(matriz)
    bpy.data.objects.remove(o)
    m.materials.clear()
    m.materials.append(TINTA)
    q = bpy.data.objects.new('letrero', m)
    escena.collection.objects.link(q)
    return q


def superelipse(a, b, y0, z, n=48, e=4.2):
    r = []
    for i in range(n):
        t = 2 * math.pi * i / n
        c, s = math.cos(t), math.sin(t)
        r.append((a * math.copysign(abs(c) ** (2 / e), c), y0 + b * math.copysign(abs(s) ** (2 / e), s), z))
    return r


def torno(perfil, n=32, matriz=None):
    """Perfil (radio, z) girado alrededor de z."""
    bm = anillos([[(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for i in range(n)] for r, z in perfil])
    if matriz:
        bm.transform(matriz)
    return bm


def tubo(puntos, radio, n=8, achatar=None):
    s = []
    for i, p in enumerate(puntos):
        p = Vector(p)
        d = (Vector(puntos[min(i + 1, len(puntos) - 1)]) - Vector(puntos[max(i - 1, 0)])).normalized()
        lado = d.cross(Vector((0, 1, 0) if abs(d.y) < .9 else (1, 0, 0))).normalized()
        arriba = lado.cross(d)
        rx, ry = achatar[i] if achatar else (radio, radio)
        s.append([p + lado * math.cos(2 * math.pi * k / n) * rx + arriba * math.sin(2 * math.pi * k / n) * ry for k in range(n)])
    return anillos(s)


# --- El cuerpo: pie ancho, cintura concava y una meseta arriba para la horquilla. El frente es -y (en el juego, +z).
pasos = [(0, .1035, .108, 0), (.004, .1045, .109, 0), (.011, .1045, .109, 0), (.0145, .1, .1045, .0005)]
for i in range(1, 11):
    t = i / 10
    k = t ** .72
    pasos.append((.0145 + .0845 * t, .1 - .044 * k, .1045 - .062 * k, .0005 + .027 * t))
pasos += [(.1025, .0535, .0395, .0275), (.104, .049, .0355, .0275)]
cuerpo = [objeto('cuerpo', anillos([superelipse(a, b, y0, z) for z, a, b, y0 in pasos], repite=3), NEGRO)]
# Cuatro patas de caucho.
for sx in (-1, 1):
    for sy in (-1, 1):
        cuerpo.append(objeto('pata', torno([(.008, -.004), (.009, .001)], 12, Matrix.Translation((sx * .08, sy * .083, 0))), TINTA))
# La horquilla: un puente y dos orejas a cada lado, donde descansa el mango.
cuerpo.append(objeto('puente', anillos([superelipse(.046, .017, .0275, z, 32) for z in (.102, .112, .1135)]), NEGRO))
for sx in (-1, 1):
    for sy in (-1, 1):
        base = Vector((sx * .037, .0275 + sy * .013, .108))
        pts = [base, base + Vector((sx * .003, sy * .009, .009)), base + Vector((sx * .004, sy * .0135, .02)), base + Vector((sx * .0045, sy * .0165, .031))]
        cuerpo.append(objeto('oreja', tubo(pts, 0, 10, [(.011, .008), (.0095, .006), (.008, .0048), (.005, .003)]), NEGRO))
    cuerpo.append(objeto('boton', torno([(.006, .11), (.006, .1175), (.0045, .119)], 14, Matrix.Translation((sx * .021, .0275, 0))), METAL))

# --- El disco: sobre el frente inclinado. Su eje sale hacia adelante y hacia arriba.
eje = Vector((0, -.71, .7)).normalized()
centro = Vector((0, -.0551, .0545)) + eje * .0065
giro = eje.to_track_quat('Z', 'Y').to_matrix().to_4x4()
# Que las cifras queden derechas: el «arriba» del disco es el del cuerpo.
arriba = giro.inverted() @ Vector((0, .7, .71))
giro = giro @ Matrix.Rotation(math.atan2(arriba.y, arriba.x) - math.pi / 2, 4, 'Z')
D = Matrix.Translation(centro) @ giro
cuerpo.append(objeto('bisel_disco', torno([(.0465, -.03), (.0465, .0035), (.045, .0055), (.0425, .0055), (.042, .003), (.0418, -.002)], 48, D), METAL))
cuerpo.append(objeto('esfera', torno([(.042, -.004), (.042, .0012)], 48, D), PORCELANA))
RADIO_HUECOS = .031
angulo = lambda i: math.radians(62 + 30 * i)  # el 1 arriba a la derecha y siguen al reves del reloj
cifras = '1234567890'
for i, c in enumerate(cifras):
    cuerpo.append(letrero(c, .0125, D @ Matrix.Translation((RADIO_HUECOS * math.cos(angulo(i)), RADIO_HUECOS * math.sin(angulo(i)), .0016))))
# El tope del dedo.
a = math.radians(2)
cuerpo.append(objeto('tope', tubo([D @ Vector((r * math.cos(a), r * math.sin(a), z)) for r, z in ((.0455, .0035), (.043, .0095), (.036, .0098), (.029, .0072))], .0021, 8), METAL))


def plato():
    """El disco que gira: un anillo con diez huecos de verdad."""
    bm = bmesh.new()

    def aro(x, y, r, n):
        v = [bm.verts.new((x + r * math.cos(2 * math.pi * k / n), y + r * math.sin(2 * math.pi * k / n), .0042)) for k in range(n)]
        return [bm.edges.new((v[k], v[(k + 1) % n])) for k in range(n)]
    bordes = aro(0, 0, .0405, 64) + aro(0, 0, .0185, 40)
    for i in range(10):
        bordes += aro(RADIO_HUECOS * math.cos(angulo(i)), RADIO_HUECOS * math.sin(angulo(i)), .0072, 18)
    bmesh.ops.triangle_fill(bm, use_beauty=True, use_dissolve=False, edges=bordes)
    arriba = bmesh.ops.extrude_face_region(bm, geom=list(bm.faces))['geom']
    bmesh.ops.translate(bm, vec=(0, 0, .002), verts=[g for g in arriba if isinstance(g, bmesh.types.BMVert)])
    capa = bm.loops.layers.uv.new('UVMap')
    for cara in bm.faces:
        for lazo in cara.loops:
            lazo[capa].uv = (lazo.vert.co.x * 8 + .5, lazo.vert.co.y * 8 + .5)
    return bm


disco = [objeto('plato', plato(), NEGRO, suave=False),
         objeto('centro_disco', torno([(.0195, .0042), (.0195, .0068), (.0185, .0074), (.0155, .0074)], 40), METAL),
         objeto('papel_disco', torno([(.0155, .0072), (.0155, .0076)], 32), PAPEL)]

# --- El auricular: mango arqueado y dos copas. Descansa atravesado en la horquilla.
mango = [(-.079 + .158 * i / 14, 0, .0185 + .0085 * math.sin(math.pi * i / 14)) for i in range(15)]
grosor = [(.0125 + .0025 * math.sin(math.pi * i / 14), .0095 + .0025 * math.sin(math.pi * i / 14)) for i in range(15)]
auricular = [objeto('mango', tubo(mango, 0, 16, grosor), NEGRO)]
for sx, copa in ((-1, .0305), (1, .0275)):
    incl = Matrix.Translation((sx * .087, 0, .016)) @ Matrix.Rotation(sx * math.radians(13), 4, 'Y')
    auricular.append(objeto('copa', torno([(.011, .0135), (.019, .011), (copa - .003, .002), (copa - .001, -.006), (copa - .001, -.0085), (copa, -.0095), (copa, -.0165), (copa - .003, -.0195), (copa - .010, -.0175), (.004, -.0165)], 32, incl), NEGRO))
    for k in range(7):
        r, t = (0, 0) if k == 0 else (.008, k * math.pi / 3)
        auricular.append(objeto('agujero', torno([(.0014, -.0172), (.0014, -.0169)], 8, incl @ Matrix.Translation((r * math.cos(t), r * math.sin(t), -.0009 if k else 0))), TINTA))

# --- El cordon de tela entre la base y el auricular (colgado: por un costado) y el de la pared, cortado.
colgado = [objeto('cordon', tubo([(-.099, .034, .125), (-.112, .05, .1), (-.126, .062, .055), (-.128, .066, .02), (-.118, .072, .006), (-.09, .088, .006), (-.055, .101, .009)], .0026, 8), TELA)]
cola = [(.05, .1, .008), (.06, .125, .004), (.088, .148, .0035), (.13, .14, .0035), (.158, .108, .0035), (.175, .062, .0035)]
cuerpo.append(objeto('cable_pared', tubo(cola, .0028, 8), TELA))
for d in ((.0, .006), (.004, .001), (-.003, -.003)):
    f = Vector(cola[-1])
    cuerpo.append(objeto('hilo', tubo([f, f + Vector((.004, -.008, .001)), f + Vector((.006 + d[0], -.017 + d[1], .003 + abs(d[0])))], .0007, 5), COBRE))
# El papel que ella dejo al lado: como hacer que suene.
P = Matrix.Translation((-.155, -.062, -.0036)) @ Matrix.Rotation(math.radians(14), 4, 'Z')
bm = bmesh.new()
bm.faces.new([bm.verts.new((x, y, z)) for x, y, z in ((-.034, -.024, 0), (.033, -.025, .0015), (.035, .023, 0), (-.033, .0245, .001))])
bm.transform(P)
cuerpo.append(objeto('papel', bm, PAPEL, suave=False))
cuerpo += [letrero('117', .024, P @ Matrix.Translation((0, .006, .0016)) @ Matrix.Rotation(.05, 4, 'Z')), letrero('y colgar', .0125, P @ Matrix.Translation((.002, -.0125, .0016)) @ Matrix.Rotation(-.03, 4, 'Z'))]


def unir(piezas, nombre, origen=None):
    for o in list(bpy.context.selected_objects):
        o.select_set(False)
    for o in piezas:
        o.select_set(True)
    bpy.context.view_layer.objects.active = piezas[0]
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    o.name = o.data.name = nombre
    bpy.ops.object.shade_auto_smooth(angle=math.radians(38)) if hasattr(bpy.ops.object, 'shade_auto_smooth') else None
    if origen:
        o.matrix_world = origen
    o.select_set(False)
    return o


unir(cuerpo, 'telefono_cuerpo')
unir(disco, 'telefono_disco', D)
unir(auricular, 'telefono_auricular', Matrix.Translation((0, .0275, .1235)))
unir(colgado, 'telefono_cordon')

bpy.ops.export_scene.gltf(filepath=salida, export_format='GLB', export_apply=True, export_image_format='WEBP', export_image_quality=82,
                          export_cameras=False, export_lights=False, export_animations=False, export_yup=True)
tri = sum(len(p.vertices) - 2 for o in escena.objects if o.type == 'MESH' for p in o.data.polygons)
cajas = [o.matrix_world @ Vector(c) for o in escena.objects if o.type == 'MESH' for c in o.bound_box]
print('TRIANGULOS', tri, 'CAJA', [(round(min(c[i] for c in cajas), 4), round(max(c[i] for c in cajas), 4)) for i in range(3)])

if len(argv) > 1:
    c = bpy.data.objects.new('camara', bpy.data.cameras.new('camara'))
    escena.collection.objects.link(c)
    escena.camera = c
    c.data.lens = 60
    piso = objeto('piso', anillos([superelipse(.6, .6, 0, z) for z in (-.02, -.0045)]), PAPEL)
    mundo = bpy.data.worlds.new('m')
    escena.world = mundo
    mundo.use_nodes = True
    mundo.node_tree.nodes['Background'].inputs[0].default_value = (.12, .13, .15, 1)
    for pos, e, t in (((-.5, -.6, .7), 14, .3), ((.6, -.2, .5), 5, .4)):
        l = bpy.data.lights.new('l', 'AREA')
        l.energy = e
        l.size = t
        o = bpy.data.objects.new('l', l)
        escena.collection.objects.link(o)
        o.location = pos
        o.rotation_euler = (-Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    escena.render.resolution_x, escena.render.resolution_y = 900, 640
    escena.render.engine = 'CYCLES'
    escena.cycles.samples = 12
    escena.cycles.device = 'CPU'
    for k, pos in enumerate(((-.3, -.45, .42),)):
        c.location = pos
        c.rotation_euler = (Vector((0, 0, .065)) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
        escena.render.filepath = argv[1].replace('.png', f'_{k}.png')
        bpy.ops.render.render(write_still=True)
