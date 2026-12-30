# Voces y efectos: cómo se hicieron

Se usan una vez, fuera del juego. Sus librerías **no son dependencias del proyecto**: van en un entorno de Python aparte
(`numpy`, `scipy`, `soundfile`, `soxr`, `onnxruntime`, `kokoro-onnx`, `lameenc`) con `kokoro-v1.0.onnx` y `voices-v1.0.bin`.

| Archivo | Qué hace |
|---|---|
| `voces.py` | Genera las líneas de `docs/voces/guion.json`, un WAV limpio por línea. La mezcla de voces de cada personaje está en `P` |
| `tomas.json` | Cómo se dice cada línea: partes, pausas (s), ritmo (`v`) y volumen (`g`) |
| `exporta.py` | Pasa los WAV a MP3 mono de 96 kbps |
| `efectos.py` | Corta los efectos del banco y los empareja con los del juego |

```bash
python -I voces.py <carpeta de modelos> docs/voces/guion.json tomas.json <salida> [id ...]
python -I exporta.py <salida> public/voces/es docs/voces/guion.json
node herramientas/voces.mjs --guia
```

Los WAV y los bancos originales están en `recursos-originales/m23/`, que Git ignora. **Hay que respaldarla aparte.**
