import { ALCUNHAS, DE_REGIAO, LIMIAR, LUTAS_PARA_FAMA, alcunhaPorId, type Alcunha, type Eixo } from '../data/conduta';
import { CONDUTA_DAS_MARCAS } from '../data/conduta-marcas';
import { ORDEM_REGIOES, REGIOES, type RegiaoId } from '../data/regioes';
import type { Estado } from './estado';
import { dataTexto } from './tempo';

/** Os três eixos medidos pelo que o jogador fez (marcas), pela seita e pela corrupção. */
export function perfilConduta(s: Estado): Record<Eixo, number> {
  const p: Record<Eixo, number> = { palavra: 0, piedade: 0, caminho: 0 };
  for (const m of s.marcas) {
    const peso = CONDUTA_DAS_MARCAS[m];
    if (!peso) continue;
    for (const [k, v] of Object.entries(peso) as [Eixo, number][]) p[k] += v;
  }
  if (s.seita === 'lua-afogada') p.caminho -= 2;
  if (s.seita === 'lamparina-fria' || s.seita === 'lamina-serena') p.caminho += 1;
  if (s.corrupcao >= 60) p.caminho -= 2;
  else if (s.corrupcao >= 35) p.caminho -= 1;
  return p;
}

/** A alcunha que o mundo daria agora (null enquanto ninguém fala de você). */
export function alcunhaMerecida(s: Estado): Alcunha | null {
  const p = perfilConduta(s);
  const eixos = (Object.keys(p) as Eixo[]).sort((a, b) => Math.abs(p[b]) - Math.abs(p[a]) || ['palavra', 'piedade', 'caminho'].indexOf(a) - ['palavra', 'piedade', 'caminho'].indexOf(b));
  const forte = eixos[0];
  const v = p[forte];
  if (Math.abs(v) >= LIMIAR[0]) {
    const nivel = Math.abs(v) >= LIMIAR[1] ? 2 : 1;
    const sinal = v > 0 ? 1 : -1;
    return ALCUNHAS.find((a) => a.eixo === forte && a.sinal === sinal && a.nivel === nivel) ?? null;
  }
  if (s.vitorias >= LUTAS_PARA_FAMA) return alcunhaPorId('cem-combates') ?? null;
  return null;
}

/** Onde o nome corre: a região com mais reputação (empate: a atual). */
export function regiaoDaFama(s: Estado): RegiaoId {
  let melhor: RegiaoId = s.regiao;
  for (const r of ORDEM_REGIOES) if ((s.reputacao[r] ?? 0) > (s.reputacao[melhor] ?? 0)) melhor = r;
  return melhor;
}

export function alcunhaAtual(s: Estado): Alcunha | undefined {
  return alcunhaPorId(s.alcunha);
}

/** "Mão Aberta do Baixio", ou null. */
export function nomeDaAlcunha(s: Estado): string | null {
  const a = alcunhaAtual(s);
  return a ? `${a.titulo} ${DE_REGIAO[regiaoDaFama(s)]}` : null;
}

/** Tem uma alcunha deste eixo e sentido (qualquer nível, ou só o nível 2). */
export function temAlcunha(s: Estado, eixo: Eixo | 'luta', sinal: 1 | -1 = 1, nivel: 1 | 2 = 1): boolean {
  const a = alcunhaAtual(s);
  return !!a && a.eixo === eixo && a.sinal === sinal && a.nivel >= nivel;
}

/**
 * Um nome que já corre não some por um passo em falso: ele fica enquanto o eixo dele
 * não cair 2 pontos abaixo do limiar e nenhum outro eixo passar à frente por 2 pontos.
 * Subir de nível no mesmo eixo troca na hora.
 */
function segueValendo(s: Estado, antes: Alcunha, nova: Alcunha | null): boolean {
  if (antes.eixo === 'luta') return !nova; // Cem Combates só cede a um nome de conduta
  if (nova && nova.eixo === antes.eixo && nova.sinal === antes.sinal && nova.nivel > antes.nivel) return false;
  const p = perfilConduta(s);
  const meu = p[antes.eixo] * antes.sinal;
  if (meu < LIMIAR[antes.nivel - 1] - 2) return false;
  if (nova && nova.eixo !== 'luta' && Math.abs(p[nova.eixo]) >= meu + 2) return false;
  return true;
}

/**
 * Recalcula a alcunha. Quando muda, anota no diário e devolve a frase nova
 * (a interface mostra um aviso). O nome só muda quando o eixo passa do limiar.
 */
export function atualizarAlcunha(s: Estado, silencioso = false): string | null {
  const nova = alcunhaMerecida(s);
  const id = nova?.id ?? null;
  if (id === (s.alcunha ?? null)) return null;
  const antes = alcunhaAtual(s);
  if (antes && segueValendo(s, antes, nova)) return null;
  s.alcunha = id;
  if (silencioso) return null;
  if (!nova) {
    const frase = `O nome "${antes?.titulo}" deixou de correr. Ninguém mais chama você assim.`;
    s.diario.unshift(`${dataTexto(s)} — ${frase}`);
    return frase;
  }
  const onde = REGIOES[regiaoDaFama(s)].em;
  const frase = antes
    ? `Já não dizem "${antes.titulo}". Agora, ${onde}, chamam você de ${nova.titulo}. ${nova.porque}`
    : `${onde[0].toUpperCase()}${onde.slice(1)}, começaram a chamar você de ${nova.titulo}. ${nova.porque}`;
  s.diario.unshift(`${dataTexto(s)} — ${frase}`);
  if (s.diario.length > 40) s.diario.length = 40;
  return frase;
}
