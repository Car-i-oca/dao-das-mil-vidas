import { EVENTOS, eventoPorId, type Evento } from '../data/eventos';
import type { Estado } from './estado';
import { chance, escolher } from './rng';
import { dataTexto } from './tempo';

/** Eventos que podem acontecer agora, na região atual. */
export function eventosPossiveis(s: Estado): Evento[] {
  return EVENTOS.filter((e) => e.regiao === s.regiao && !s.eventosVistos.includes(e.id) && (e.condicao?.(s) ?? true));
}

/**
 * Depois de cada ação: talvez abra um evento. A Cheia do Baixio é garantida
 * na primeira ação feita no Baixio; os outros têm 35% de chance por ação.
 */
export function sortearEvento(s: Estado): Evento | null {
  if (!s.vivo || s.eventoPendente) return null;
  const possiveis = eventosPossiveis(s);
  if (possiveis.length === 0) return null;
  const cheia = possiveis.find((e) => e.id === 'cheia-do-baixio');
  const ev = cheia ?? (chance(s.rng, 0.35) ? escolher(s.rng, possiveis) : null);
  if (ev) s.eventoPendente = ev.id;
  return ev;
}

export function eventoAberto(s: Estado): Evento | null {
  return s.eventoPendente ? eventoPorId(s.eventoPendente) ?? null : null;
}

export function resolverEvento(s: Estado, indice: number): string | null {
  const ev = eventoAberto(s);
  if (!ev) return null;
  const op = ev.opcoes[indice];
  if (!op || !(op.disponivel?.(s) ?? true)) return null;
  const texto = op.efeito(s);
  s.eventoPendente = null;
  s.eventosVistos.push(ev.id);
  if (s.saude <= 0) {
    s.vivo = false;
    s.causa = 'ferimentos';
  }
  s.diario.unshift(`${dataTexto(s)} — ${ev.titulo}: ${texto}`);
  if (s.diario.length > 40) s.diario.length = 40;
  return texto;
}
