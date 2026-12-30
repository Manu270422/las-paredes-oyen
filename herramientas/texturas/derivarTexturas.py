# Derivo las texturas del 401 (M17, «Realismo ambiental») de los originales CC0 de ambientCG, sin tocarlos.
# Corre dentro de Blender (trae numpy y guarda WebP; ninguna dependencia nueva para el proyecto):
#   blender --background --factory-startup --python herramientas/texturas/derivarTexturas.py -- <fuentes> <salida>
# <fuentes>: carpeta con los PNG 4K extraídos de los zip (Color, NormalGL, Roughness, AmbientOcclusion), fuera del
# repositorio. <salida>: public/texturas/401. Procedencia, hashes y tamaños en herramientas/texturas/LEEME.md.
#
# Lo que hago (todo determinista: misma semilla, mismos archivos):
# - pisoBaldosa  <- Tiles110 (baldosa de granito, ca. 1.85 m): color con su oclusión suave, gastado (menos brillo).
# - paredPapel   <- PaintedPlaster013 (pintura descascarada sobre revoque y ladrillo): donde había pintura pongo un
#                   papel de colgadura viejo (franjas y florecitas desteñidas, rollos de 53 cm con sus uniones); donde
#                   se cayó la pintura queda el revoque y el ladrillo de verdad. El papel conserva las manchas de la
#                   pintura original (por eso no se ve plano) y un borde roto oscuro.
# - techo        <- PaintedPlaster007: la pintura amarilla pasa a blanco hueso viejo; lo descascarado queda.
# - paredBano    <- Tiles133D (azulejo blanco roto y sucio).
# - suciedad     <- atlas generado aquí (ruido periódico): bordes, humedad, goteras, grietas, hollín, sombra de
#                   contacto, chorreo y moho. Blanco = no cambia nada (se multiplica sobre lo que ya está dibujado).
import os
import sys

import bpy
import numpy as np

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
FUENTES, SALIDA = argv[0], argv[1]
os.makedirs(SALIDA, exist_ok=True)
# Cada parte tiene su propia semilla (así una parte sale igual aunque se derive sola o con las demás).
rng = np.random.default_rng(401)


def cargar(nombre):
    """Un PNG 4K como arreglo (alto, ancho, 4) en 0..1, fila 0 ARRIBA (Blender guarda de abajo arriba)."""
    ruta = os.path.join(FUENTES, nombre)
    img = bpy.data.images.load(ruta)
    img.colorspace_settings.is_data = True
    w, h = img.size
    a = np.empty(w * h * 4, np.float32)
    img.pixels.foreach_get(a)
    bpy.data.images.remove(img)
    return a.reshape(h, w, 4)[::-1].copy()


def reducir(a, tam):
    """Promedio exacto por bloques (un filtro de caja: sin el serrucho de un reescalado simple)."""
    h, w = a.shape[:2]
    f = h // tam
    return a.reshape(tam, f, tam, f, a.shape[2]).mean(axis=(1, 3))


def guardar(a, nombre, calidad):
    """Guardo RGB (fila 0 arriba) como WebP, sin transformaciones de color (los datos van tal cual)."""
    h, w = a.shape[:2]
    img = bpy.data.images.new(nombre, w, h, alpha=False, float_buffer=False, is_data=True)
    rgba = np.ones((h, w, 4), np.float32)
    rgba[..., :3] = np.clip(a[..., :3], 0, 1)
    img.pixels.foreach_set(rgba[::-1].ravel())
    ruta = os.path.join(SALIDA, nombre + '.webp')
    img.filepath_raw = ruta
    img.file_format = 'WEBP'
    escena = bpy.context.scene
    escena.render.image_settings.file_format = 'WEBP'
    escena.render.image_settings.quality = calidad
    escena.render.image_settings.color_mode = 'RGB'
    img.save(filepath=ruta, quality=calidad)
    bpy.data.images.remove(img)
    print('guardé', ruta, os.path.getsize(ruta))


def normalizar(n):
    """Un mapa de normales en 0..1 vuelto a largo 1 (después de promediar o de aplanar)."""
    v = n[..., :3] * 2 - 1
    v /= np.maximum(np.linalg.norm(v, axis=2, keepdims=True), 1e-6)
    return v * 0.5 + 0.5


def realzar(n, factor):
    """Más pendiente en un mapa de normales (0..1): al promediar 4K a 512 las juntas finas casi desaparecen."""
    v = n[..., :3] * 2 - 1
    v[..., :2] *= factor
    v /= np.maximum(np.linalg.norm(v, axis=2, keepdims=True), 1e-6)
    return v * 0.5 + 0.5


def luminancia(c):
    return c[..., 0] * 0.2126 + c[..., 1] * 0.7152 + c[..., 2] * 0.0722


def suavizar(m, r):
    """Desenfoque de caja periódico (la textura se repite: el borde sigue del otro lado), con sumas acumuladas."""
    s = m.astype(np.float64)
    for eje in (0, 1):
        n = s.shape[eje]
        ext = np.concatenate([np.take(s, range(n - r - 1, n), axis=eje), s, np.take(s, range(0, r), axis=eje)], axis=eje)
        acc = np.cumsum(ext, axis=eje)
        alto = np.take(acc, range(2 * r + 1, 2 * r + 1 + n), axis=eje)
        bajo = np.take(acc, range(0, n), axis=eje)
        s = (alto - bajo) / (2 * r + 1)
    return s.astype(np.float32)


def suave(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def ruido_periodico(alto, ancho, celdas_y, celdas_x, octavas=4, semilla=0):
    """Ruido de valor fractal que se repite exacto en las dos direcciones (para tiras que se repiten a lo largo)."""
    r = np.random.default_rng(semilla)
    total = np.zeros((alto, ancho), np.float32)
    amp, peso = 1.0, 0.0
    for o in range(octavas):
        gy, gx = celdas_y * 2**o, celdas_x * 2**o
        rejilla = r.random((gy, gx)).astype(np.float32)
        y = np.arange(alto) * gy / alto
        x = np.arange(ancho) * gx / ancho
        y0 = np.floor(y).astype(int)
        x0 = np.floor(x).astype(int)
        ty = (y - y0)[:, None]
        tx = (x - x0)[None, :]
        ty = ty * ty * (3 - 2 * ty)
        tx = tx * tx * (3 - 2 * tx)
        a = rejilla[y0 % gy][:, x0 % gx]
        b = rejilla[y0 % gy][:, (x0 + 1) % gx]
        c = rejilla[(y0 + 1) % gy][:, x0 % gx]
        d = rejilla[(y0 + 1) % gy][:, (x0 + 1) % gx]
        total += amp * ((a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty)
        peso += amp
        amp *= 0.5
    return total / peso


def mascara_pintura(c, sat_min, sat_max, v_min):
    """Dónde sigue la pintura (saturada y clara) y dónde se cayó (revoque gris, ladrillo oscuro)."""
    mx = c[..., :3].max(axis=2)
    mn = c[..., :3].min(axis=2)
    s = (mx - mn) / np.maximum(mx, 1e-4)
    return suave(sat_min, sat_max, s) * suave(v_min, v_min + 0.12, mx)


def exportar_material(nombre, color, normal, rugosidad, realce=(1, 1)):
    """color 1024 y 512; normal 512 y 256; rugosidad 256 (la rugosidad casi no tiene detalle fino).
    realce: cuánto más pendiente le devuelvo a la normal de 512 y a la de 256 (1 = como queda al reducir)."""
    guardar(reducir(color, 1024), f'{nombre}_color_1024', 84)
    guardar(reducir(color, 512), f'{nombre}_color_512', 84)
    guardar(realzar(normalizar(reducir(normal, 512)), realce[0]), f'{nombre}_normal_512', 90)
    guardar(realzar(normalizar(reducir(normal, 256)), realce[1]), f'{nombre}_normal_256', 90)
    r = reducir(rugosidad, 256)
    guardar(np.repeat(r[..., :1], 3, axis=2), f'{nombre}_rugosidad_256', 85)


# ---------------------------------------------------------------- piso: baldosa de granito (Tiles110)
def piso():
    c = cargar('Tiles110_4K-PNG_Color.png')
    ao = cargar('Tiles110_4K-PNG_AmbientOcclusion.png')[..., :1]
    n = cargar('Tiles110_4K-PNG_NormalGL.png')
    r = cargar('Tiles110_4K-PNG_Roughness.png')
    # Treinta años sin brillar: un poco más apagada y más gris, con la oclusión de las juntas marcada.
    lum = luminancia(c)[..., None]
    col = c[..., :3] * 0.82 + lum * 0.18
    col = col * (0.62 + 0.38 * ao) * 0.9
    rug = 0.42 + 0.55 * r[..., :1]
    # Las juntas de Tiles110 miden unos 11 píxeles a 4K: reducidas a 512 y 256 la normal queda casi plana. Les
    # devuelvo la pendiente para que la junta se lea con la linterna rasante.
    exportar_material('baldosa', col, n, np.repeat(rug, 3, axis=2), realce=(3.0, 4.0))


# ---------------------------------------------------------------- pared: papel de colgadura (PaintedPlaster013)
def papel_colgadura(tam):
    """El dibujo del papel, en (tam, tam): la textura cubre 2.12 m, cuatro rollos de 53 cm."""
    v, u = np.mgrid[0:tam, 0:tam].astype(np.float32) / tam
    metros_u = u * 2.12
    metros_v = v * 2.12
    crema = np.array([0.80, 0.75, 0.60], np.float32)
    franja = np.array([0.58, 0.56, 0.40], np.float32)
    flor = np.array([0.60, 0.44, 0.38], np.float32)
    col = np.broadcast_to(crema, (tam, tam, 3)).copy()
    # Franjas: cada 13.25 cm una franja de 3 cm con dos hilos a los lados.
    paso = 0.1325
    fu = np.mod(metros_u, paso)
    banda = (np.abs(fu - paso / 2) < 0.015).astype(np.float32)
    hilo = (np.abs(np.abs(fu - paso / 2) - 0.024) < 0.0025).astype(np.float32)
    col = col * (1 - banda[..., None] * 0.9) + franja * banda[..., None] * 0.9
    col = col * (1 - hilo[..., None] * 0.6) + franja * hilo[..., None] * 0.6
    # Florecitas de cuatro pétalos entre franjas, en filas alternadas cada 16 cm.
    fila = np.floor(metros_v / 0.16)
    du = np.mod(metros_u + (np.mod(fila, 2) * paso / 2), paso) - 0.0
    du = np.where(du > paso / 2, du - paso, du)
    dv = np.mod(metros_v, 0.16) - 0.08
    rad = np.sqrt(du * du + dv * dv)
    ang = np.arctan2(dv, du)
    petalos = (rad < 0.017 * (0.65 + 0.35 * np.abs(np.cos(2 * ang)))).astype(np.float32)
    centro = (rad < 0.004).astype(np.float32)
    col = col * (1 - petalos[..., None] * 0.85) + flor * petalos[..., None] * 0.85
    col = col * (1 - centro[..., None] * 0.5) + franja * centro[..., None] * 0.5
    # Desteñido por el sol: el dibujo pierde contraste hacia el crema.
    col = col * 0.6 + crema * 0.4
    # Las uniones de los rollos: una línea fina más oscura y un leve corrimiento de tono a cada lado.
    borde_rollo = np.mod(metros_u, 0.53)
    union = (np.minimum(borde_rollo, 0.53 - borde_rollo) < 0.0018).astype(np.float32)
    rollo = np.floor(metros_u / 0.53)
    tono = 1 + (np.mod(rollo * 7, 4) - 1.5) * 0.012
    col = col * tono[..., None]
    col = col * (1 - union[..., None] * 0.35)
    return col, union


def pared():
    c = cargar('PaintedPlaster013_4K-PNG_Color.png')
    n = cargar('PaintedPlaster013_4K-PNG_NormalGL.png')
    r = cargar('PaintedPlaster013_4K-PNG_Roughness.png')
    ao = cargar('PaintedPlaster013_4K-PNG_AmbientOcclusion.png')[..., 0]
    # Trabajo a 2048 (el dibujo del papel necesita esa nitidez antes de reducir).
    c2 = reducir(c, 2048)
    n2 = reducir(n, 2048)
    r2 = reducir(r, 2048)
    ao2 = reducir(ao[..., None], 2048)[..., 0]
    pintura = mascara_pintura(c2, 0.32, 0.5, 0.35)
    habia_pintura = pintura.copy()
    # Una sala habitada hasta hace poco: el papel se cayó solo donde el original tenía los huecos grandes (achico lo
    # descubierto y borro las pecas sueltas; del original queda un tercio de lo descascarado, más o menos).
    # El papel que se repite está entero: los desprendimientos van como marcas puestas a mano (celda
    # «descascaradoPapel» del atlas), donde hubo agua; repetidos cada 2.12 m se veían como un estampado.
    pintura = np.ones_like(pintura)
    papel, union = papel_colgadura(2048)
    # Las manchas de la pintura original, sobre el papel (relativas a su brillo medio).
    lum = luminancia(c2)
    media = (lum * habia_pintura).sum() / max(habia_pintura.sum(), 1)
    # Solo donde había pintura (donde había revoque, la mancha sería el contorno del revoque: queda el papel liso).
    variacion = 1 + (np.clip(lum / media, 0.72, 1.12) - 1) * suavizar(habia_pintura, 2)
    papel = papel * variacion[..., None]
    # Años de humo, sol y humedad: amarillea por parches grandes y se ensucia en manchas suaves.
    viejo = ruido_periodico(2048, 2048, 3, 3, 5, 11)
    sucio = suave(0.45, 0.75, ruido_periodico(2048, 2048, 5, 5, 5, 12))
    papel = papel * (1 - viejo[..., None] * np.array([0.04, 0.09, 0.2], np.float32))
    papel = papel * (1 - sucio[..., None] * np.array([0.12, 0.15, 0.2], np.float32))
    # Borde roto del papel: una franja oscura donde termina (lo de abajo se ve por el borde levantado).
    borde = np.clip((pintura - suavizar(pintura, 3)) * 4, 0, 1) * (1 - pintura * 0.5)
    expuesto = c2[..., :3] * (0.78 + 0.22 * ao2[..., None]) * 0.92
    col = papel * pintura[..., None] + expuesto * (1 - pintura[..., None])
    col = col * (1 - np.clip(borde, 0, 1)[..., None] * 0.45)
    # El papel es más liso que el revoque: aplano su relieve (no del todo: las burbujas y la pared de abajo se notan).
    plano = np.array([0.5, 0.5, 1.0], np.float32)
    nn = n2[..., :3] * (1 - 0.65 * pintura[..., None]) + plano * 0.65 * pintura[..., None]
    rug = r2[..., 0] * (1 - pintura) + (0.74 + 0.08 * (1 - variacion)) * pintura
    rug = rug + union * 0.1
    exportar_material('papel', col, nn, np.repeat(rug[..., None], 3, axis=2))


# ---------------------------------------------------------------- techo: pintura vieja (PaintedPlaster007)
def techo():
    c = cargar('PaintedPlaster007_4K-PNG_Color.png')
    n = cargar('PaintedPlaster007_4K-PNG_NormalGL.png')
    r = cargar('PaintedPlaster007_4K-PNG_Roughness.png')
    ao = cargar('PaintedPlaster007_4K-PNG_AmbientOcclusion.png')[..., :1]
    habia = mascara_pintura(c, 0.3, 0.5, 0.35)[..., None]
    lum = luminancia(c)[..., None]
    media = float((lum * habia).sum() / max(habia.sum(), 1))
    # Como el papel: la pintura que se repite está entera (lo descascarado va en marcas); de lo que había queda su
    # mancha, solo donde había pintura (donde no, el tono liso).
    variacion = 1 + (np.clip(lum / media, 0.7, 1.12) - 1) * habia
    pintura = np.ones_like(habia)
    hueso = np.array([0.80, 0.78, 0.71], np.float32) * variacion
    expuesto = c[..., :3] * 0.9
    col = (hueso * pintura + expuesto * (1 - pintura)) * (0.72 + 0.28 * ao)
    # El relieve de los huecos del original ya no tiene color que lo explique: lo aplano del todo ahí, y a la mitad
    # en el resto (la pintura vieja tapa un poco el yeso).
    plano = np.array([0.5, 0.5, 1.0], np.float32)
    aplanar = 0.45 + 0.55 * (1 - suavizar(habia[..., 0], 4))[..., None]
    nn = n[..., :3] * (1 - aplanar) + plano * aplanar
    exportar_material('techo', col, nn, np.repeat(r[..., :1], 3, axis=2))


# ---------------------------------------------------------------- baño: azulejo roto (Tiles133D)
def bano():
    c = cargar('Tiles133D_4K-PNG_Color.png')
    n = cargar('Tiles133D_4K-PNG_NormalGL.png')
    r = cargar('Tiles133D_4K-PNG_Roughness.png')
    ao = cargar('Tiles133D_4K-PNG_AmbientOcclusion.png')[..., :1]
    rng = np.random.default_rng(133)
    # El original está «destruido» (le faltan muchas baldosas): oscurecía tanto que la frase del baño no se leía.
    # Reparo casi todas: cada baldosa caída se reemplaza por una sana (color, relieve, rugosidad y oclusión), y
    # quedan cinco caídas. La rejilla es de 12 x 12.
    N = 12
    lado = c.shape[0]
    bordes = [round(k * lado / N) for k in range(N + 1)]
    lum = luminancia(c)
    estado = np.zeros((N, N), np.float32)
    for i in range(N):
        for j in range(N):
            y0, y1, x0, x1 = bordes[i], bordes[i + 1], bordes[j], bordes[j + 1]
            m = 30  # sin la junta
            estado[i, j] = (lum[y0 + m:y1 - m, x0 + m:x1 - m] < 0.5).mean()
    sanas = [(i, j) for i in range(N) for j in range(N) if estado[i, j] < 0.04]
    rotas = [(i, j) for i in range(N) for j in range(N) if estado[i, j] > 0.2]
    quedan = set(map(tuple, rng.permutation(np.array(rotas))[:5])) if rotas else set()
    print('baldosas rotas', len(rotas), 'sanas', len(sanas), 'quedan', len(quedan))
    for (i, j) in rotas:
        if (i, j) in quedan:
            continue
        si, sj = sanas[rng.integers(len(sanas))]
        y0, x0 = bordes[i], bordes[j]
        sy0, sx0 = bordes[si], bordes[sj]
        alto = min(bordes[i + 1] - y0, bordes[si + 1] - sy0)
        ancho = min(bordes[j + 1] - x0, bordes[sj + 1] - sx0)
        for mapa in (c, n, r, ao):
            mapa[y0:y0 + alto, x0:x0 + ancho] = mapa[sy0:sy0 + alto, sx0:sx0 + ancho]
    col = c[..., :3] * (0.7 + 0.3 * ao) * 0.92
    exportar_material('bano', col, n, np.repeat(r[..., :1], 3, axis=2))


def desprendimiento(nombre, encima, T, semilla):
    """Una celda de desprendimiento: el hueco más grande del original, como factor de multiplicación."""
    c = reducir(cargar(nombre), 2048)
    expuesto = 1 - mascara_pintura(c, 0.3, 0.5, 0.35)
    # La ventana de T x T (de 2048) con más hueco en su centro.
    peso = suavizar(expuesto, T // 4)
    y, x = np.unravel_index(np.argmax(peso), peso.shape)
    filas = (np.arange(T) + y - T // 2) % 2048
    cols = (np.arange(T) + x - T // 2) % 2048
    trozo = c[filas][:, cols, :3]
    hueco = expuesto[filas][:, cols]
    # Solo el hueco del centro: se apaga hacia los bordes de la celda con un contorno irregular.
    v, u = np.mgrid[0:T, 0:T].astype(np.float32) / T
    r = np.sqrt((u - 0.5) ** 2 + (v - 0.5) ** 2) * 2
    ruido = ruido_periodico(T, T, 6, 6, 4, semilla)
    ventana = suave(1.0, 0.7, r + (ruido - 0.5) * 0.35)
    hueco = np.clip(hueco * ventana, 0, 1)
    # Un piso de 0.38: el revoque de debajo es claro; más oscuro se leía como una mancha de tizne (M18).
    factor = np.clip(trozo * 1.25 / encima, 0.38, 1.0)
    # Borde roto: una línea más oscura donde termina lo que quedó pegado.
    borde = np.clip((suavizar(hueco, 3) - hueco) * 5, 0, 1) * 0.35
    f = 1 - hueco[..., None] * (1 - factor)
    return f * (1 - borde[..., None])


# ---------------------------------------------------------------- atlas de suciedad (4 x 3 celdas)
def atlas():
    global rng
    rng = np.random.default_rng(401)
    T = 512  # cada celda, antes de reducir
    alto, ancho = 3 * T, 4 * T
    a = np.ones((alto, ancho, 3), np.float32)
    v, u = np.mgrid[0:T, 0:T].astype(np.float32) / T  # v: 0 arriba
    abajo = 1 - v  # 0 en el borde de abajo de la celda

    def celda(i, j, c):
        a[i * T:(i + 1) * T, j * T:(j + 1) * T] = c

    def tinte(oscuro, color):
        """De blanco (0) a `color` (1): lo que se multiplica sobre la escena."""
        return 1 - oscuro[..., None] * (1 - np.array(color, np.float32))

    # 0) Borde: polvo y sombra en una unión (piso-muro, muro-techo, rincones). El borde de abajo (v = 1) toca la unión.
    rr = ruido_periodico(T, T, 4, 6, 5, 1)
    d = abajo
    polvo = (np.exp(-d * 5.5) * 0.75 + np.exp(-d * 22) * 0.25) * (0.7 + 0.6 * rr)
    celda(0, 0, tinte(np.clip(polvo, 0, 1) * 0.62, [0.30, 0.27, 0.22]))
    # 1) Humedad que sube del piso: mancha parda con su línea de marea irregular.
    rr = ruido_periodico(T, T, 3, 5, 5, 2)
    marea = 0.45 + (rr - 0.5) * 0.5
    dentro = suave(marea + 0.03, marea - 0.03, d)
    linea = np.exp(-((d - marea) / 0.02) ** 2)
    hum = dentro * (0.35 + 0.25 * rr) + linea * 0.35
    celda(0, 1, tinte(np.clip(hum, 0, 1), [0.55, 0.47, 0.33]))
    # 2) Manchas de gotera (dos distintas, M18): agua que se secó muchas veces. Varios charcos superpuestos de contorno
    # muy irregular (el ruido corre las coordenadas, no solo el radio), cada uno con su orilla fina y despareja. Antes
    # era un círculo con dos anillos iguales: se veía dibujado.
    du, dv = u - 0.5, v - 0.5
    margen = np.clip(1 - np.maximum(np.abs(du), np.abs(dv)) * 2, 0, 1)
    adentro = suave(0.0, 0.16, margen)

    def gotera(semilla, charcos):
        wx = ruido_periodico(T, T, 4, 4, 6, semilla) - 0.5
        wy = ruido_periodico(T, T, 4, 4, 6, semilla + 1) - 0.5
        fino = ruido_periodico(T, T, 14, 14, 4, semilla + 2)
        total = np.zeros((T, T), np.float32)
        for k, (cx, cy, r, fuerza) in enumerate(charcos):
            x = du - cx + wx * 0.42
            y = dv - cy + wy * 0.42
            rad = np.sqrt(x * x + y * y) / r + (fino - 0.5) * 0.16
            orilla = np.exp(-(np.clip(rad - 0.96, 0, None) / 0.03) ** 2) * suave(0.72, 0.97, rad)
            desparejo = np.clip(ruido_periodico(T, T, 3, 3, 3, semilla + 5 + k) * 2.4 - 0.7, 0, 1)
            cuerpo = suave(1.02, 0.7, rad) * (0.10 + 0.22 * fino)
            total = np.maximum(total, 0) + (cuerpo + orilla * 0.42 * desparejo) * fuerza * (1 - total * 0.5)
        return np.clip(total, 0, 1) * adentro

    pardo = [0.50, 0.38, 0.23]
    celda(0, 2, tinte(gotera(30, [(0.02, 0.0, 0.33, 0.9), (-0.08, 0.05, 0.2, 0.7), (0.1, -0.1, 0.13, 0.8)]), pardo))
    celda(2, 3, tinte(gotera(60, [(-0.05, 0.04, 0.27, 0.8), (0.12, -0.06, 0.2, 0.8), (-0.16, -0.12, 0.09, 0.9), (0.2, 0.17, 0.06, 0.8)]), pardo))

    # 3) Grietas (dos distintas, M18): un trazo del ancho de un pelo que se quiebra a tirones, con ramas más finas y
    # tramos donde casi se cierra. Antes era una línea negra del mismo grueso de punta a punta.
    def grietas(inicios):
        g = np.zeros((T, T), np.float32)

        def sello(x, y, r, fuerza):
            x0, x1 = int(x) - 4, int(x) + 5
            y0, y1 = int(y) - 4, int(y) + 5
            if x0 < 0 or y0 < 0 or x1 > T or y1 > T:
                return False
            yy, xx = np.mgrid[y0:y1, x0:x1]
            d2 = (xx - x) ** 2 + (yy - y) ** 2
            np.maximum(g[y0:y1, x0:x1], np.exp(-d2 / (2 * r * r)) * fuerza, out=g[y0:y1, x0:x1])
            return True

        def trazo(x, y, rumbo, largo, ancho, nivel):
            angulo = rumbo
            quiebre = 0
            fase = rng.uniform(0, 9)
            for i in range(largo):
                if quiebre <= 0:
                    # Tramos cortos casi rectos y un quiebre seco entre uno y otro, que vuelve hacia su rumbo.
                    angulo = rumbo + rng.normal(0, 0.55)
                    quiebre = rng.integers(5, 26)
                    rumbo += rng.normal(0, 0.06)
                quiebre -= 1
                x += np.cos(angulo)
                y += np.sin(angulo)
                resto = 1 - i / largo
                cierre = 0.55 + 0.45 * np.sin(i * 0.045 + fase) * np.sin(i * 0.013 + fase * 2)
                if not sello(x, y, ancho * (0.45 + 0.55 * resto), (0.35 + 0.65 * cierre) * min(1, resto * 3) * (1 - nivel * 0.18)):
                    return
                if nivel < 3 and rng.random() < 0.016:
                    trazo(x, y, angulo + rng.choice([-1, 1]) * rng.uniform(0.45, 1.25), int(largo * resto * rng.uniform(0.15, 0.5)) + 8, ancho * 0.72, nivel + 1)

        for x, y, rumbo, largo, ancho in inicios:
            trazo(x * T, y * T, rumbo, largo, ancho, 0)
        polvo = suavizar(np.clip(g, 0, 1), 4)
        return tinte(np.clip(g * 0.72 + polvo * 0.45, 0, 1) * suave(0.0, 0.05, margen), [0.22, 0.19, 0.16])

    celda(0, 3, grietas([(0.04, 0.42, 0.08, 440, 1.35), (0.6, 0.47, 1.0, 120, 0.9)]))
    celda(2, 2, grietas([(0.06, 0.6, -0.35, 330, 1.1), (0.36, 0.5, 0.35, 260, 0.95), (0.55, 0.36, -1.2, 110, 0.8)]))
    # 4) Hollín (sobre el bombillo): una nube gris, más densa en el centro, irregular.
    rr = ruido_periodico(T, T, 4, 4, 5, 4)
    rad = np.sqrt(du * du + dv * dv) * 2
    hol = np.clip(1 - rad, 0, 1) ** 1.6 * (0.6 + 0.6 * rr)
    celda(1, 0, tinte(np.clip(hol, 0, 1) * 0.7, [0.25, 0.23, 0.21]))
    # 5) Sombra de contacto: un rectángulo redondeado y difuso (se estira a la huella de cada mueble).
    qx = np.maximum(np.abs(du) * 2 - 0.3, 0)
    qy = np.maximum(np.abs(dv) * 2 - 0.3, 0)
    dist = np.sqrt(qx * qx + qy * qy) / 0.68
    sc = np.clip(1 - dist, 0, 1) ** 1.3
    celda(1, 1, tinte(sc * 0.6, [0.18, 0.17, 0.16]))
    # 6) Chorreo: agua que bajó por el muro desde el techo (arriba más ancho; v = 0 es el techo).
    rr = ruido_periodico(T, T, 2, 9, 4, 6)
    columnas = ruido_periodico(1, T, 1, 11, 3, 7)[0]
    largo = 0.35 + columnas * 0.65
    cae = suave(largo, largo - 0.25, v) * suave(0.0, 0.08, u) * suave(1.0, 0.92, u)
    hilos = np.clip((columnas - 0.45) * 3, 0, 1)
    ch = cae * (0.25 + 0.45 * hilos) * (0.7 + 0.5 * rr)
    celda(1, 2, tinte(np.clip(ch, 0, 1), [0.50, 0.42, 0.28]))
    # 7) Moho: colonias de puntos de varios tamaños, más juntas donde estuvo húmedo, sin borde redondo (M18).
    zona = ruido_periodico(T, T, 3, 3, 5, 8)
    cerca = np.clip(1.15 - np.sqrt(du * du + dv * dv) * 2.3 + (zona - 0.5) * 1.5, 0, 1) * adentro
    mo = np.zeros((T, T), np.float32)
    for k, (celdas, corte) in enumerate([(9, 0.62), (22, 0.6), (48, 0.6)]):
        puntos = np.clip((ruido_periodico(T, T, celdas, celdas, 2, 80 + k) - corte + cerca * 0.12) * 6, 0, 1)
        mo = np.maximum(mo, puntos * cerca * (0.8 - 0.12 * k))
    celda(1, 3, tinte(np.clip(mo + cerca * 0.14, 0, 1), [0.30, 0.33, 0.25]))
    # 8) y 9) Desprendimientos: papel arrancado que deja ver el revoque y el ladrillo, y pintura de techo caída. Recorto
    # del original el pedazo con el hueco más grande y guardo cuánto oscurece (lo de abajo dividido por lo de encima).
    celda(2, 0, desprendimiento('PaintedPlaster013_4K-PNG_Color.png', np.array([0.69, 0.63, 0.47], np.float32), T, 21))
    celda(2, 1, desprendimiento('PaintedPlaster007_4K-PNG_Color.png', np.array([0.78, 0.76, 0.69], np.float32), T, 22))
    # 2048x1536 -> 1024x768 (Media y Ultra) y 512x384 (Baja).
    guardar(a.reshape(alto // 2, 2, ancho // 2, 2, 3).mean(axis=(1, 3)), 'suciedad_1024', 88)
    guardar(a.reshape(alto // 4, 4, ancho // 4, 4, 3).mean(axis=(1, 3)), 'suciedad_512', 88)


solo = argv[2:] if len(argv) > 2 else ['piso', 'pared', 'techo', 'bano', 'atlas']
for parte in solo:
    globals()[parte]()
print('listo')
