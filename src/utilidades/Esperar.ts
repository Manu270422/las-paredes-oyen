// Aquí tengo una pausa asíncrona. La uso durante la carga para soltar el hilo
// principal un momento entre tareas pesadas y así la barra de progreso se actualiza.

export function cederHilo(ms = 0): Promise<void> {
  return new Promise((resolver) => window.setTimeout(resolver, ms));
}

/** La misma promesa, pero si no termina en `ms` se rechaza: nada en la carga puede esperar para siempre. */
export function conLimite<T>(promesa: Promise<T>, ms: number): Promise<T> {
  return new Promise((listo, fallo) => {
    const reloj = window.setTimeout(() => fallo(new Error(`No contestó en ${ms} ms.`)), ms);
    promesa.then(listo, fallo).finally(() => window.clearTimeout(reloj));
  });
}
