# Un solo videojuego por capítulos: evaluación técnica breve

> **Evaluación, no plan aprobado. Nada de esto está construido.** La pidió el creador en M26 (D-053): todos los escenarios forman
> parte de Las Paredes Oyen. Aquí digo qué ya sirve, qué falta y en qué orden lo haría.

## En una frase

El motor ya está cerca: cada piso es un paquete de datos y el motor no conoce a ninguno por su nombre. **Falta una sola pieza, el
capítulo**, y se puede agregar sin refactorización masiva, cuando San Gabriel empiece.

## Qué ya sirve tal como está

| Pieza | Por qué |
|---|---|
| **Pisos como paquetes** ([A1](A1-pisos-como-paquetes.md)) | Mapa, documentos, objetivos, guion, inglés y reglas en su carpeta. `catalogo.ts` es el único que los nombra |
| **Renderizado, audio, controles, accesibilidad, interacción, criatura** | No saben en qué edificio están |
| **Guardado con versión y migraciones** | Va en la v8. Agregar un campo es un paso más, como los siete anteriores |
| **Modelos y voces** | Cada GLB se carga al armar el piso que lo usa y se libera al salir. Las voces se bajan de a una |
| **Sin conexión en Android** | Todo viaja dentro de la aplicación |

## Qué supone hoy un solo edificio

| Dónde | Qué pasa | Qué haría |
|---|---|---|
| `catalogo.ts` | Importa todos los pisos: el código y los textos de los cinco capítulos cargarían siempre | Un `import()` por capítulo |
| `Juego.ts` | Al arrancar pinta los dibujos de **todos** los pisos | Solo los del capítulo abierto |
| Partida guardada | Dice el piso, no el capítulo | v9: agrega `capitulo: 'almendros'` a toda partida anterior |
| Perfil | «Finales» es un solo número | Capítulos terminados, por id. Quien ya tiene un final conserva Los Almendros terminado |
| Menú | «Edificio Almendros» está escrito en el código | Lo dice el capítulo |
| Sonidos | Se fabrican todos al arrancar | Los comunes al arrancar; los propios, al abrir su capítulo |
| Criatura | Una sola, con su cuerpo y sus reglas | Cada capítulo elige la suya. **Es lo más caro**, y no es de carga sino de diseño |

## La pieza que falta

```ts
interface Capitulo {
  id: 'almendros' | 'san-gabriel';      // estable para siempre: va en la partida
  nombre: string;
  cargar(): Promise<PaqueteCapitulo>;   // sus pisos, textos y sonidos propios
  seAbreCon: string | null;             // el capítulo que hay que terminar antes
}
```

- **Identificadores:** el piso pasa a ser `san-gabriel/piso3`. Los de Los Almendros **no cambian** (`piso4` sigue siendo `piso4`):
  así ninguna partida vieja se rompe.
- **Progresión:** lo que cruza de un capítulo a otro es una lista corta y explícita (por ejemplo, si oyó la cinta de San Gabriel),
  no todas las banderas de la partida.
- **Una partida por capítulo**, para que empezar la clínica no borre la de Los Almendros. «Continuar» abre la última.
- **Elegir capítulo** solo aparece en el menú cuando hay más de uno desbloqueado. Hasta entonces el menú es el de hoy.
- **Transición:** soltar el nivel, soltar lo propio del capítulo y armar el otro, con la pantalla de carga que ya existe. Entre
  capítulos no hace falta el truco de la escalera.

## Tamaño y memoria

- **Hoy:** la carpeta que se publica pesa unos 19 MB. De ellos, 9,8 MB son modelos, 3,3 MB voces y 1,5 MB código. El código de los
  cuatro pisos es cerca del 15 % del total del juego.
- **Descarga:** Google Play admite 500 MB comprimidos en el módulo base ([ayuda oficial](https://support.google.com/googleplay/android-developer/answer/9859372),
  consultada el 2026-12-26). Si cada capítulo pesa entre 20 y 40 MB, los cinco caben de sobra. **Recomiendo no usar descargas por
  partes:** todo adentro es más simple y funciona sin conexión.
- **Memoria:** es el límite real, no la descarga. Un capítulo abierto a la vez debe pesar lo mismo que hoy. Falta medirlo en el
  Realme (CX-16 sigue abierto).
- **Web:** ahí sí importa cargar por capítulo. El `import()` lo resuelve sin nada más.

## En qué orden, cuando toque

1. Mover Los Almendros a un `Capitulo` y cargarlo con `import()`, **sin que el jugador note nada**. Partida v9 con su migración.
2. Medir memoria al salir y volver a entrar varias veces: tiene que volver al mismo punto.
3. Un segundo capítulo de prueba con un pasillo gris, solo en desarrollo. Sirve también para el prototipo del compás.
4. Menú y transición. Al final, porque dependen de la historia.

Los pasos 1 y 2 son el riesgo; conviene hacerlos **antes** de modelar la clínica. `Juego.ts` está en su límite de 700 líneas: el
gestor va en su propio archivo.

## Lo que no recomiendo

- Un motor de complementos o un editor: son cinco capítulos, no cincuenta.
- Aplicaciones o proyectos separados: duplicarían guardados, ajustes y correcciones. Además, ya está decidido.
- Empezar antes de que unas cuantas personas terminen Los Almendros.

## Lo que dejó M27

El coro es lo primero que cruza de un piso a otro. Sirvió para saber qué hace falta de verdad. **[PROPUESTA] salvo la primera fila.**

| Pieza | Estado |
|---|---|
| **Estado que cruza de piso** | **Hecho.** `Progreso.pasoAlgunaVez` lee lo que la partida ya guardaba de cada piso. No cambió el formato: sigue en la v8 |
| **Identificadores estables** | Regla desde M27: lo que cruza lleva prefijo propio (`coro:`) y no se repite. Entre capítulos: `almendros/coro:rosalba` |
| **Estado que cruza de capítulo** | Falta. Una lista corta y explícita en el perfil, no en la partida: terminar un capítulo no debe depender de conservar su partida |
| **Migración v8 → v9** | No hizo falta. Cuando llegue `capitulo`: escribir la v9 con otra clave, releerla, y solo entonces retirar la v8. Si algo falla, queda la de siempre |
| **Voces** | Hoy se precargan todas las del idioma (Codex R9). Con un capítulo está bien; con dos, un manifiesto por capítulo y una caché que se suelta al salir |
| **Cargas tardías** | Un modelo o una voz que llega cuando ya se cambió de capítulo se descarta. Con los pisos ya funciona así; las voces todavía no lo necesitan |
| **Memoria** | Medir al entrar y salir diez veces: tiene que volver al mismo punto. Falta hacerlo en un teléfono (CX-16) |
| **Sin conexión** | En Android, todo dentro de la aplicación. En la web, avisar antes de empezar un capítulo que no se ha descargado |

**Recomendación:** no hacer nada más de esto hasta empezar San Gabriel.
