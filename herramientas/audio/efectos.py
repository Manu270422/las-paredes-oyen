# Prepara los efectos del banco que entran al juego: corta los golpes sueltos, los empareja con los sintetizados y los
# guarda en OGG Vorbis (sin el silencio que un MP3 agrega al principio: aqui la sincronia importa).
#   efectos.py <carpeta con los WAV originales> <public/audio>
# Los originales solo se leen. Necesita: numpy, scipy, soundfile, soxr.
import sys, os, glob, json
import numpy as np, soundfile as sf, soxr
from scipy.signal import butter, sosfiltfilt
sys.stdout.reconfigure(encoding='utf8')
O, D = sys.argv[1], sys.argv[2]
SR = 44100
ruta = {os.path.basename(p)[4:-4]: p for p in glob.glob(O + '/**/SFX_*.wav', recursive=True)}
# id del juego: (archivo, cortes en segundos, nivel de los 50 ms mas fuertes en dB (el de la version sintetizada))
SUMAR = {
    'rasguno': ('WALL_002_unas_raspando', [(.60, 1.50), (1.66, 3.05), (4.60, 5.85)], -16),
    'friccion_muro': ('WALL_003_algo_arrastrandose', [(1.2, 2.8), (4.2, 5.8)], -12),
    'chasquido': ('ENTITY_002_articulaciones', [(.28, .74), (1.05, 1.62), (3.36, 3.84), (4.04, 4.70)], -21),
    'crujido_madera': ('HIDE_002_mesa_crujiendo', [(1.08, 2.66)], -20),
    'puerta_lenta': ('DOOR_001_abriendose_lento', [(2.58, 5.18)], -20),
    'tuberia': ('AMB_001_tuberias', [(.98, 3.40), (4.02, 5.60)], -13),
}
REEMPLAZAR = {
    'tela': ('HIDE_001_tela', [(.46, 1.56), (1.86, 3.10)], -16),
    'auricular': ('PHONE_002_levantar_auricular', [(.17, 1.02)], -18),
}


def fuerte(x):
    n = SR // 20
    return max(np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, max(1, len(x) - n), n // 2))


def corta(x, a, b, db):
    y = x[int(a * SR):int(b * SR)].copy()
    y = sosfiltfilt(butter(2, 45, 'hp', fs=SR, output='sos'), y)
    e, s = int(.002 * SR), int(min(.12, (b - a) * .2) * SR)
    y[:e] *= np.linspace(0, 1, e)
    y[-s:] *= np.cos(np.linspace(0, np.pi / 2, s)) ** 2
    y *= 10 ** (db / 20) / fuerte(y)
    return y * min(1, .82 / np.abs(y).max())


def campana():
    """El timbre: la rafaga del banco (el cuerpo, 1,1 kHz) y encima los parciales y el golpe del martillo que le faltan
    para sonar a dos campanas de bronce y para que se sepa de donde viene (sin agudos no hay direccion)."""
    x, _ = sf.read(ruta['PHONE_001_timbre'], dtype='float32')
    n = int(2.75 * SR)
    t = np.arange(n) / SR
    cuerpo = np.zeros(n)
    a = x[int(.30 * SR):int(2.13 * SR)]
    cuerpo[:len(a)] = a / np.abs(a).max()
    cuerpo[len(a) - 2000:len(a)] *= np.linspace(1, 0, 2000)
    r = np.random.default_rng(401)
    y = np.zeros(n)
    golpes = np.arange(0, 1.82, 1 / 38)
    for k, g in enumerate(golpes):
        i = int((g + r.normal(0, .0009)) * SR)
        if i < 0: i = 0
        f0 = (1068, 1324)[k % 2]
        q = t[:n - i]
        for m, amp, tau in ((1, .5, .30), (2.76, .34, .16), (5.40, .20, .07), (8.93, .10, .03)):
            y[i:] += amp * r.uniform(.8, 1.1) * np.exp(-q / tau) * np.sin(2 * np.pi * f0 * m * q)
        c = int(.0025 * SR)
        y[i:i + c] += r.normal(0, .5, c) * np.linspace(1, 0, c)
    y /= np.abs(y).max()
    z = y * .75 + cuerpo * .4
    z[-4000:] *= np.linspace(1, 0, 4000)
    return z / np.abs(z).max() * .82


man, total = {'sonidos': {}}, 0
os.makedirs(D, exist_ok=True)


def guarda(nombre, y):
    global total
    p = f'{D}/{nombre}.ogg'
    with sf.SoundFile(p, 'w', SR, 1, format='OGG', subtype='VORBIS', compression_level=.55) as f:
        f.write(y.astype('float32'))
    total += os.path.getsize(p)
    print(f'{nombre:20s} {len(y) / SR:.2f} s  pico {20 * np.log10(np.abs(y).max()):.1f} dB  {os.path.getsize(p) / 1024:.0f} KB')
    return nombre + '.ogg'


for tabla, mezcla in ((SUMAR, 'sumar'), (REEMPLAZAR, 'reemplazar')):
    for i, (archivo, cortes, db) in tabla.items():
        x, f = sf.read(ruta[archivo], dtype='float32')
        x = x if f == SR else soxr.resample(x, f, SR)
        man['sonidos'][i] = {'archivos': [guarda(f'{i}_{k + 1}', corta(x, a, b, db)) for k, (a, b) in enumerate(cortes)], 'mezcla': mezcla}
man['sonidos']['timbre_telefono'] = {'archivos': [guarda('timbre_telefono_1', campana())], 'mezcla': 'reemplazar'}
json.dump(man, open(f'{D}/manifiesto.json', 'w', encoding='utf8', newline='\n'), indent=2)
open(f'{D}/manifiesto.json', 'a', newline='\n').write('\n')
print('total', round(total / 1024), 'KB')
