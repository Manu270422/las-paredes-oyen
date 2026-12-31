# Convierte un modelo de Poly Haven (.blend con sus texturas) en un GLB ligero para el juego.
# Se ejecuta con Blender, sin ventana (lo explica herramientas/modelos/LEEME.md):
#   blender --background --factory-startup --python herramientas/modelos/exportarGLB.py -- \
#       <entrada.blend> <salida.glb> <lado-maximo-de-textura> [<triangulos-maximos> [<solo-esta-malla>]]
# Qué hace, sin tocar el original (abre una copia ya extraída y nunca guarda el .blend):
# - deja solo las mallas con material (quita cámaras, luces, esqueletos y las mallas-guía del rig, «wdg_*»),
#   conservando la posición de cada malla en el mundo y su nombre (las agujas del reloj se animan por nombre);
# - aplica los modificadores, y si la malla pasa del tope de triángulos la reduce (Decimate) hasta el tope;
# - si se da el nombre de una malla, deja solo esa (el balón viene inflado y desinflado en el mismo archivo);
# - quita las imágenes repetidas y reduce cada textura a un lado máximo (512 o 1024), conservando la proporción;
# - exporta GLB con materiales PBR (color, rugosidad, metal y normales del Principled BSDF) y texturas WebP;
# - escribe un resumen (medidas en metros, triángulos, texturas) junto al GLB: <salida>.json.
import bpy
import json
import os
import sys

argv = sys.argv[sys.argv.index('--') + 1:]
if len(argv) < 3:
    print('Uso: ... -- <entrada.blend> <salida.glb> <lado-maximo> [<triangulos-maximos> [<solo-esta-malla>]]')
    sys.exit(2)
entrada, salida, lado = argv[0], argv[1], int(argv[2])
tope_triangulos = int(argv[3]) if len(argv) > 3 else 0
solo = argv[4] if len(argv) > 4 else None

bpy.ops.wm.open_mainfile(filepath=entrada)
escena = bpy.context.scene

def es_guia(objeto):
    return objeto.name.startswith('wdg_') or (solo is not None and objeto.name != solo) or not any(m for m in objeto.data.materials)


for objeto in list(bpy.data.objects):
    if objeto.type == 'MESH' and not es_guia(objeto):
        mundo = objeto.matrix_world.copy()
        objeto.parent = None
        objeto.matrix_world = mundo
        for mod in list(objeto.modifiers):
            if mod.type == 'ARMATURE':
                objeto.modifiers.remove(mod)
for objeto in list(bpy.data.objects):
    if objeto.type != 'MESH' or es_guia(objeto):
        bpy.data.objects.remove(objeto, do_unlink=True)
mallas = [o for o in escena.objects if o.type == 'MESH']
if not mallas:
    print('ERROR: el archivo no tiene mallas')
    sys.exit(1)


def triangulos(objetos):
    grafo = bpy.context.evaluated_depsgraph_get()
    total = 0
    for o in objetos:
        malla = o.evaluated_get(grafo).to_mesh()
        malla.calc_loop_triangles()
        total += len(malla.loop_triangles)
        o.evaluated_get(grafo).to_mesh_clear()
    return total


antes = triangulos(mallas)
if tope_triangulos and antes > tope_triangulos:
    proporcion = tope_triangulos / antes
    for o in mallas:
        mod = o.modifiers.new('reducir', 'DECIMATE')
        mod.ratio = proporcion
despues = triangulos(mallas)

# Algunas mallas cargan la misma imagen dos veces («x.png» y «x.png.001»): se deja una sola.
for imagen in list(bpy.data.images):
    base, _, sufijo = imagen.name.rpartition('.')
    original = bpy.data.images.get(base)
    if sufijo.isdigit() and len(sufijo) == 3 and original and original.filepath == imagen.filepath:
        imagen.user_remap(original)
        bpy.data.images.remove(imagen)

texturas = []
for imagen in bpy.data.images:
    if imagen.source != 'FILE' or imagen.size[0] == 0 or (solo and imagen.users == 0):
        continue
    ancho, alto = imagen.size
    if max(ancho, alto) > lado:
        escala = lado / max(ancho, alto)
        imagen.scale(max(1, round(ancho * escala)), max(1, round(alto * escala)))
    texturas.append({'nombre': imagen.name, 'original': [ancho, alto], 'final': list(imagen.size)})

# Medidas del conjunto (en metros, con Z arriba como en Blender; en el GLB, Y queda arriba).
import mathutils  # noqa: E402

minimo = mathutils.Vector((1e9, 1e9, 1e9))
maximo = mathutils.Vector((-1e9, -1e9, -1e9))
for o in mallas:
    for esquina in o.bound_box:
        p = o.matrix_world @ mathutils.Vector(esquina)
        minimo = mathutils.Vector(map(min, minimo, p))
        maximo = mathutils.Vector(map(max, maximo, p))

bpy.ops.export_scene.gltf(
    filepath=salida,
    export_format='GLB',
    use_selection=False,
    export_apply=True,
    export_image_format='WEBP',
    export_image_quality=82,
    export_materials='EXPORT',
    export_cameras=False,
    export_lights=False,
    export_animations=False,
    export_yup=True,
)

resumen = {
    'entrada': os.path.basename(entrada),
    'bytes': os.path.getsize(salida),
    'mallas': len(mallas),
    'triangulos_original': antes,
    'triangulos': despues,
    'medidas_m': {'ancho_x': round(maximo.x - minimo.x, 3), 'fondo_y': round(maximo.y - minimo.y, 3), 'alto_z': round(maximo.z - minimo.z, 3)},
    'lado_maximo_textura': lado,
    'texturas': texturas,
    'blender': bpy.app.version_string,
}
with open(salida + '.json', 'w', encoding='utf-8', newline='\n') as f:
    json.dump(resumen, f, ensure_ascii=False, indent=2)
    f.write('\n')
print('RESUMEN ' + json.dumps(resumen, ensure_ascii=False))
