import { TECNICAS, TRILHAS, type TrilhaId } from '../data/tecnicas';
import { calcularSaudeMax, type Estado } from './estado';
import { aleatorio, chance, escolher } from './rng';
import { corromper, marcar } from './efeitos';

export interface Reino {
  nome: string;
  /** Meridianos abertos (ou corrompidos) exigidos para romper PARA este reino. */
  meridianos: number;
  /** Chance base do rompimento para este reino. */
  chance: number;
  frase: string;
}

export const REINOS: Reino[] = [
  { nome: 'Corpo Mortal', meridianos: 0, chance: 1, frase: 'Um corpo comum, que sangra e envelhece como qualquer outro.' },
  { nome: 'Meridianos Despertos', meridianos: 3, chance: 0.8, frase: 'O Qi corre por três canais. Bandidos de estrada já não assustam.' },
  { nome: 'Fluxo Contínuo', meridianos: 6, chance: 0.62, frase: 'O Qi circula sem parar. Discípulos comuns parecem lentos.' },
  { nome: 'Núcleo Formado', meridianos: 9, chance: 0.45, frase: 'Um núcleo de Qi abaixo do umbigo, quente como brasa. Anciãos de seita olham você nos olhos.' },
  { nome: 'Grande Circulação', meridianos: 12, chance: 0.25, frase: 'Os doze canais abertos, o corpo inteiro respira. Poucos em Daeryun chegam aqui.' },
  { nome: 'Retorno ao Vazio', meridianos: 12, chance: 0.1, frase: 'O Qi não está mais dentro de você: você está dentro dele. Só lendas chegam aqui.' },
];

/** "do Pulmão", "da Bexiga". */
export const deMeridiano = (i: number) => `${['Bexiga', 'Vesícula'].includes(MERIDIANOS[i]) ? 'da' : 'do'} ${MERIDIANOS[i]}`;

export const MERIDIANOS = [
  'Pulmão', 'Intestino Grosso', 'Estômago', 'Baço', 'Coração', 'Intestino Delgado',
  'Bexiga', 'Rim', 'Pericárdio', 'Triplo Aquecedor', 'Vesícula', 'Fígado',
];

export function trilhaDe(s: Estado): TrilhaId {
  const t = Object.values(TRILHAS).find((x) => x.seita && x.seita === s.seita);
  return t ? t.id : 'andarilho';
}

export const meridianosAbertos = (s: Estado) => s.meridianos.filter((m) => m > 0).length;
export const meridianosCorrompidos = (s: Estado) => s.meridianos.filter((m) => m === 2).length;

export function qiMax(s: Estado): number {
  return Math.round(20 + s.reino * 30 + s.atributos.fluxo * 3 + meridianosAbertos(s) * 4);
}

/** Idade a partir da qual a velhice começa a cobrar: cada reino dá 12 anos a mais. */
export const idadeVelhice = (s: Estado) => 55 + s.reino * 12;

export function custoMeridiano(s: Estado): number {
  // Os primeiros canais abrem fácil; os últimos custam muito, e cada reino pesa mais.
  const n = meridianosAbertos(s);
  return Math.round(8 + n * n * 1.4 + s.reino * 6);
}

export function chanceMeridiano(s: Estado): number {
  return Math.max(0.15, Math.min(0.95, 0.55 + s.atributos.fluxo * 0.03 + s.atributos.mente * 0.01 - s.corrupcao / 200));
}

export type ResultadoCultivo = { ok: boolean; texto: string };

/** Tenta abrir um meridiano fechado (gasta Qi; falha pode corromper o canal). */
export function abrirMeridiano(s: Estado, indice: number): ResultadoCultivo {
  if (s.meridianos[indice] !== 0) return { ok: false, texto: 'Esse meridiano já está aberto.' };
  const custo = custoMeridiano(s);
  if (s.qi < custo) return { ok: false, texto: `Precisa de ${custo} de Qi para forçar o meridiano ${deMeridiano(indice)}.` };
  s.qi -= custo;
  if (chance(s.rng, chanceMeridiano(s))) {
    s.meridianos[indice] = 1;
    return { ok: true, texto: `O meridiano ${deMeridiano(indice)} se abre com um estalo morno. O Qi passa a correr por ele.` };
  }
  s.saude = Math.max(1, s.saude - Math.ceil(s.saudeMax * 0.12));
  if (s.corrupcao >= 25 && chance(s.rng, 0.5)) {
    s.meridianos[indice] = 2;
    return { ok: true, texto: `O Qi selvagem nos seus canais invade o meridiano ${deMeridiano(indice)}: ele abre, mas podre. Conta como aberto e atrapalha os rompimentos.` };
  }
  return { ok: true, texto: `O meridiano ${deMeridiano(indice)} resiste. O Qi volta queimando e você cospe sangue.` };
}

/** Qi necessário para tentar o rompimento: o primeiro pede pouco, os seguintes pedem o corpo cheio. */
/** Anos mínimos no reino 4 antes de tentar o 5. */
export const ANOS_NA_CIRCULACAO = 5;

export const qiExigido = (s: Estado) => Math.floor(qiMax(s) * (s.reino === 0 ? 0.6 : 0.9));

export function podeRomper(s: Estado): string | null {
  if (s.reino >= REINOS.length - 1) return 'Não há reino acima deste que alguém conheça.';
  const alvo = REINOS[s.reino + 1];
  if (meridianosAbertos(s) < alvo.meridianos) return `Faltam meridianos: ${meridianosAbertos(s)} de ${alvo.meridianos}.`;
  if (s.reino + 1 === 4 && s.corrupcao >= 50) return 'A Grande Circulação não passa por canais podres: a corrupção precisa estar abaixo de 50.';
  if (s.reino + 1 === 5 && !s.marcas.some((m) => m === 'sabe-do-leito' || m === 'pista-tratado' || m === 'segredo-abade'))
    return 'Ninguém rompe para o Vazio sem entender o que aconteceu no Duelo do Rio. Falta um segredo do mundo.';
  if (s.reino + 1 === 5) {
    // Cada reino é uma fase da vida: a Grande Circulação precisa girar pelo corpo por anos antes do Vazio.
    const desde = s.quando['chegou-reino-4'];
    const falta = desde === undefined ? 0 : Math.ceil((ANOS_NA_CIRCULACAO * 48 - (s.semana - desde)) / 48);
    if (falta > 0) return `A Grande Circulação ainda não deu a volta no corpo. Faltam ${falta} ${falta === 1 ? 'ano' : 'anos'} nesse reino antes de tentar o Vazio.`;
  }
  const exigido = qiExigido(s);
  if (s.qi < exigido) return `O Qi precisa chegar a ${exigido} (${s.reino === 0 ? 'mais da metade' : 'quase cheio'}).`;
  return null;
}

export function chanceRompimento(s: Estado): number {
  const alvo = REINOS[Math.min(s.reino + 1, REINOS.length - 1)];
  let c = alvo.chance + Math.min(0.12, s.atributos.fluxo * 0.005) + Math.min(0.06, s.atributos.mente * 0.003) - s.corrupcao / 150 - meridianosCorrompidos(s) * 0.05;
  if (s.regiao === 'lamparina') c += 0.1;
  if (s.regiao === 'margens') c += 0.15;
  // A água parada do Lago ajuda a assentar o Qi até o Núcleo; dali para cima, o corpo pede mais do que calma.
  if (s.regiao === 'agulhas' && s.reino + 1 <= 3) c += 0.08;
  if (s.talentos.includes('meridianos-largos')) c += 0.05;
  return Math.max(0.03, Math.min(0.95, c));
}

/** O rompimento: o momento que muda a vida. */
export function romper(s: Estado): ResultadoCultivo {
  const motivo = podeRomper(s);
  if (motivo) return { ok: false, texto: motivo };
  const sucesso = aleatorio(s.rng) < chanceRompimento(s);
  s.qi = 0;
  if (s.regiao === 'margens') corromper(s, 10);
  if (sucesso) {
    s.reino += 1;
    marcar(s, `chegou-reino-${s.reino}`);
    for (const k of ['corpo', 'fluxo', 'mente'] as const) s.atributos[k] = Math.round((s.atributos[k] + 2) * 100) / 100;
    s.saudeMax = calcularSaudeMax(s);
    s.saude = s.saudeMax;
    s.cena = { tipo: 'rompimento', reino: s.reino, sucesso: true };
    atualizarTecnicas(s);
    return { ok: true, texto: `Rompimento! ${REINOS[s.reino].nome}. ${REINOS[s.reino].frase}` };
  }
  s.saude = Math.max(1, s.saude - Math.ceil(s.saudeMax * (0.25 + s.reino * 0.05)));
  corromper(s, 4 + s.reino);
  const fechados = s.meridianos.map((m, i) => (m === 1 ? i : -1)).filter((i) => i >= 0);
  if (fechados.length && chance(s.rng, 0.4)) s.meridianos[escolher(s.rng, fechados)] = 2;
  s.cena = { tipo: 'rompimento', reino: s.reino + 1, sucesso: false };
  if (s.reino + 1 >= 4 && chance(s.rng, 0.12 * (s.reino - 2))) {
    s.saude = 0;
    s.vivo = false;
    s.causa = 'rompimento';
    return { ok: true, texto: 'O Qi não desaba: ele explode. Por um instante você vê o reino inteiro de cima, e depois nada.' };
  }
  return { ok: true, texto: 'O Qi sobe, gira e desaba. O rompimento falha: você acorda no chão, com sangue na boca e o corpo mais fraco.' };
}

/** Ganha as técnicas da trilha até o reino atual; numa bifurcação, abre a escolha. */
export function atualizarTecnicas(s: Estado): void {
  const trilha = trilhaDe(s);
  for (const t of TECNICAS) {
    if (t.trilha !== trilha || t.reino > s.reino || s.tecnicas.includes(t.id)) continue;
    if (!t.grupo) {
      s.tecnicas.push(t.id);
      continue;
    }
    const doGrupo = TECNICAS.filter((x) => x.grupo === t.grupo);
    if (doGrupo.some((x) => s.tecnicas.includes(x.id))) continue;
    if (!s.escolhaTecnica) s.escolhaTecnica = doGrupo.map((x) => x.id);
  }
}

export function escolherTecnica(s: Estado, id: string): boolean {
  if (!s.escolhaTecnica?.includes(id)) return false;
  s.tecnicas.push(id);
  s.escolhaTecnica = null;
  atualizarTecnicas(s);
  return true;
}

/** Purificar (só no Mosteiro da Lamparina Fria): tira corrupção e cura um meridiano podre. */
export function purificar(s: Estado): ResultadoCultivo {
  if (s.regiao !== 'lamparina') return { ok: false, texto: 'Só os monges da Lamparina Fria sabem purificar.' };
  const preco = s.seita === 'lamparina-fria' ? 0 : 15;
  if (s.prata < preco) return { ok: false, texto: `Os monges pedem ${preco} de prata para o óleo das lamparinas.` };
  s.prata -= preco;
  s.corrupcao = Math.max(0, s.corrupcao - 15);
  const podre = s.meridianos.indexOf(2);
  if (podre >= 0) s.meridianos[podre] = 1;
  return { ok: true, texto: `Um mês de jejum e água gelada. A corrupção baixa${podre >= 0 ? ` e o meridiano ${deMeridiano(podre)} volta a ficar limpo` : ''}.` };
}
