// Aquí está la pregunta que se hace en cada fotograma todo lo que suena por gusto (la caja de música, el reloj, el coro):
// ¿empezó algo que va primero? Una medición, porque lo que suene queda en la cinta; una escena de la historia; o el
// teléfono (o el citófono, si llaman o contesté). Preguntarlo solo al empezar no basta: la medición también puede empezar después (CX-30, CX-35).
import type { ContextoJuego } from '../../nucleo/ContextoJuego';

export function otroVaPrimero(ctx: ContextoJuego): boolean {
  const { nivel } = ctx;
  return ctx.grabadora.midiendo !== null || nivel.enEscena(ctx.progreso) || nivel.telefonos.some((t) => !t.libre) || nivel.citofonos.some((c) => c.conAlguien);
}
