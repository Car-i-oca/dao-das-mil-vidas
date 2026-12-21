import { REGIOES, type RegiaoId } from '../data/regioes';
import type { Atributo } from '../data/personagem';
import { calcularSaudeMax, modsDe, IDADE_INICIAL, type Estado } from './estado';
import { atualizarAlcunha } from './conduta';
import { doseCorrupcao } from './efeitos';
import { aleatorio, chance, inteiro } from './rng';
import { seitaDe, SEITAS } from '../data/seitas';
import { abrirMeridiano, atualizarTecnicas, idadeVelhice, purificar, qiMax, romper } from './cultivo';
import { iniciarCombate, sortearInimigo } from './combate';
import { simularAno } from './mundo';

export const SEMANAS_ANO = 48;
const ESTACOES = ['Primavera', 'Verão', 'Outono', 'Inverno'] as const;

export function idade(s: Estado): number {
  return IDADE_INICIAL + Math.floor(s.semana / SEMANAS_ANO);
}

export function ano(s: Estado): number {
  return s.anoInicial + Math.floor(s.semana / SEMANAS_ANO);
}

export function estacao(s: Estado): string {
  return ESTACOES[Math.floor((s.semana % SEMANAS_ANO) / 12)];
}

/** "na Primavera do Ano 312", "no Verão do Ano 313". */
export function dataComPreposicao(s: Estado): string {
  const e = estacao(s);
  return `${e === 'Verão' || e === 'Outono' || e === 'Inverno' ? 'no' : 'na'} ${dataTexto(s)}`;
}

export function dataTexto(s: Estado): string {
  return `${estacao(s)} do Ano ${ano(s)}`;
}

function anotar(s: Estado, texto: string): void {
  s.diario.unshift(`${dataTexto(s)} — ${texto}`);
  if (s.diario.length > 40) s.diario.length = 40;
}

/** Passa o tempo; o envelhecimento cobra saúde depois dos 50. */
export function passar(s: Estado, semanas: number): void {
  const antes = idade(s);
  s.semana += semanas;
  for (let a = antes + 1; a <= idade(s); a++) {
    if (s.vivo) simularAno(s, s.anoInicial + a - 15);
    if (a > idadeVelhice(s) - 5) {
      s.desgaste += Math.ceil((a - idadeVelhice(s) + 5) / 2);
      s.saudeMax = calcularSaudeMax(s);
      s.saude = Math.min(s.saude, s.saudeMax);
    }
    // Sem cultivo, o corpo mortal tem prazo: a chance de a velhice levar cresce todo ano depois dos 55.
    if (a > idadeVelhice(s) && s.vivo && chance(s.rng, Math.min(0.6, ((a - idadeVelhice(s)) / 30) ** 2))) {
      s.saude = 0;
      s.causa = 'velhice';
    }
  }
  if (s.corrupcao >= 100 && s.saude > 0) {
    s.saude = 0;
    s.causa = 'febre';
  }
  verificarMorte(s);
  if (s.vivo) atualizarAlcunha(s);
}

export const CAUSA: Record<NonNullable<Estado['causa']>, string> = {
  velhice: 'de velhice',
  combate: 'em combate',
  final: 'no fim da própria história',
  rompimento: 'tentando um rompimento que o corpo não aguentou',
  febre: 'levado pela febre de Qi',
  ferimentos: 'de ferimentos',
};

function verificarMorte(s: Estado): void {
  if (s.saude <= 0 || s.saudeMax <= 0) {
    s.saude = 0;
    s.vivo = false;
    if (!s.causa) s.causa = 'ferimentos';
    anotar(s, `${s.nome} morreu aos ${idade(s)} anos, ${CAUSA[s.causa]}.`);
  }
}

export type Resultado = { ok: true; texto: string } | { ok: false; texto: string };

const TREINO: Record<Exclude<Atributo, 'presenca'>, { mod: 'treinoCorpo' | 'treinoFluxo' | 'treinoMente'; frase: string }> = {
  corpo: { mod: 'treinoCorpo', frase: 'Carregou pedras, correu nos diques e caiu de cansaço toda noite.' },
  fluxo: { mod: 'treinoFluxo', frase: 'Sentou de pernas cruzadas até sentir o Qi assentar abaixo do umbigo.' },
  mente: { mod: 'treinoMente', frase: 'Copiou manuais velhos à luz de vela e decorou cada postura.' },
};

/** Treina um atributo por um mês. O ganho acumula em frações; a parte inteira sobe o atributo. */
export function treinar(s: Estado, alvo: Exclude<Atributo, 'presenca'>): Resultado {
  if (!s.vivo) return { ok: false, texto: 'Não há mais vida para treinar.' };
  const m = modsDe(s);
  const t = TREINO[alvo];
  // Rendimento decrescente: sem cultivo (F2), cada ponto custa mais que o anterior.
  const teto = 12 / (12 + Math.max(0, s.atributos[alvo] - 3));
  const freio = 1 - Math.min(0.5, s.corrupcao / 200);
  const seita = seitaDe(s.seita);
  const bonusSeita = seita && seita.atributo === alvo && seita.regiao === s.regiao ? 1.4 : 1;
  const ganho = (0.6 + aleatorio(s.rng) * 0.4) * m[t.mod] * freio * teto * bonusSeita;
  const antes = Math.floor(s.atributos[alvo]);
  s.atributos[alvo] = Math.round((s.atributos[alvo] + ganho) * 100) / 100;
  if (alvo === 'corpo') {
    s.saudeMax = calcularSaudeMax(s);
  }
  s.saude = Math.max(1, s.saude - 1);
  if (alvo === 'fluxo') s.qi = Math.min(qiMax(s), s.qi + (3 + s.atributos.fluxo * 0.35) * m.treinoFluxo * bonusSeita);
  passar(s, 4);
  const subiu = Math.floor(s.atributos[alvo]) > antes;
  const texto = t.frase + (subiu ? ` Sente a diferença: ${alvo === 'corpo' ? 'Corpo' : alvo === 'fluxo' ? 'Fluxo' : 'Mente'} sobe.` : '');
  anotar(s, texto);
  return { ok: true, texto };
}

export function trabalhar(s: Estado): Resultado {
  if (!s.vivo) return { ok: false, texto: 'Não há mais vida para trabalhar.' };
  const r = REGIOES[s.regiao];
  const bonusFama = 1 + Math.min(0.5, (s.reputacao[s.regiao] ?? 0) * 0.02);
  const prata = Math.max(1, Math.round(r.salario * 4 * modsDe(s).salario * bonusFama * (0.8 + aleatorio(s.rng) * 0.4)));
  s.prata += prata;
  passar(s, 4);
  const texto = `Um mês de trabalho ${r.em}: +${prata} de prata.`;
  anotar(s, texto);
  return { ok: true, texto };
}

export function descansar(s: Estado): Resultado {
  if (!s.vivo) return { ok: false, texto: 'Já descansa para sempre.' };
  const cura = Math.ceil(s.saudeMax * 0.35);
  s.saude = Math.min(s.saudeMax, s.saude + cura);
  if (s.prata >= 2) s.prata -= 2;
  passar(s, 2);
  const texto = 'Duas semanas de sono, sopa quente e nada mais.';
  anotar(s, texto);
  return { ok: true, texto };
}

const PERIGO: Record<RegiaoId, string> = {
  baixio: 'Uma cobra-d’água mordeu sua perna no arrozal.',
  yeonseong: 'Batedores de carteira não gostaram de ser seguidos até o beco.',
  ohak: 'Um degrau solto da escadaria cedeu debaixo do seu pé.',
  lamparina: 'O vento do planalto derrubou você numa ravina de gelo.',
  bambuzal: 'Um bambu oco soltou esporos roxos na sua cara.',
  estepe: 'Um cavalo selvagem disparou e passou por cima de você.',
  margens: 'Uma besta de olhos acesos subiu da Fenda e cravou as garras em você.',
  cais: 'Uma saca de sal despencou do guindaste no seu ombro.',
  seoha: 'Um telhado podre cedeu e você caiu no porão de uma casa vazia.',
  cheolsan: 'Uma escora da galeria estalou e o teto desceu em cima de você.',
  agulhas: 'Você escorregou no musgo do pavilhão e afundou na água gelada do lago.',
};

/** Explorar: chance de achado proporcional ao talento; perigo proporcional à região e ao preparo. */
export function explorar(s: Estado): Resultado {
  if (!s.vivo) return { ok: false, texto: 'Não há mais vida para explorar.' };
  const r = REGIOES[s.regiao];
  const m = modsDe(s);
  const partes: string[] = [];
  const preparo = s.atributos.corpo + s.atributos.fluxo;
  if (chance(s.rng, Math.min(0.9, 0.35 * m.achado))) {
    const prata = inteiro(s.rng, 2, 6) * (1 + r.perigo);
    s.prata += prata;
    partes.push(`Achou ${prata} de prata escondida.`);
  }
  let luta = false;
  passar(s, 4);
  if (s.vivo && chance(s.rng, Math.min(0.75, (0.15 + 0.18 * r.perigo) * m.perigo))) {
    const sorteio = sortearInimigo(s);
    if (sorteio && sorteio.reino <= s.reino - 1) {
      const prata = inteiro(s.rng, sorteio.modelo.prata[0], sorteio.modelo.prata[1]);
      s.prata += prata;
      partes.push(`${sorteio.modelo.nome} cruza seu caminho e cai com um golpe só. Ameaças desse nível não são mais ameaças.${prata ? ` (+${prata} de prata)` : ''}`);
    } else if (sorteio) {
      iniciarCombate(s, sorteio.modelo.id, sorteio.reino);
      luta = true;
      partes.push(sorteio.modelo.abertura);
    } else {
      const dano = Math.max(1, Math.round((r.perigo * 6 - preparo * 0.5) * m.perigo));
      s.saude -= dano;
      partes.push(`${PERIGO[s.regiao]} (−${dano} de saúde)`);
    }
  }
  const margens = s.regiao === 'margens';
  if ((margens && chance(s.rng, 0.3)) || (s.regiao === 'seoha' && chance(s.rng, 0.15))) {
    const c = doseCorrupcao(s, margens ? 6 : 3);
    s.corrupcao += c;
    partes.push(margens ? `Respirou o Qi selvagem que sobe da Fenda (+${c} de corrupção).` : `A poeira das casas fechadas ainda guarda o Qi velho da Febre (+${c} de corrupção).`);
    if (s.corrupcao >= 100 && s.vivo) {
      s.saude = 0;
      s.causa = 'febre';
      s.combate = null;
      verificarMorte(s);
    }
  }
  if (partes.length === 0) partes.push('Andou o mês inteiro e voltou só com os pés doendo.');
  if (luta) partes.push('Prepare-se para lutar.');
  const texto = partes.join(' ');
  anotar(s, texto);
  return { ok: true, texto };
}

export function semanasViagem(s: Estado, destino: RegiaoId): number | null {
  const base = REGIOES[s.regiao].rotas[destino];
  if (base === undefined) return null;
  const m = modsDe(s);
  const barco = s.regiao === 'cais' || destino === 'cais';
  const cavalo = s.marcas.includes('cavalo') && !barco ? 0.75 : 1;
  const semanas = base * m.viagem * cavalo * (barco && m.medoAgua ? 2 : 1);
  return Math.max(1, Math.round(semanas));
}

export function viajar(s: Estado, destino: RegiaoId): Resultado {
  if (!s.vivo) return { ok: false, texto: 'A última viagem já foi feita.' };
  const semanas = semanasViagem(s, destino);
  if (semanas === null) return { ok: false, texto: 'Não há caminho direto até lá.' };
  const barco = s.regiao === 'cais' || destino === 'cais';
  passar(s, semanas);
  if (!s.vivo) return { ok: true, texto: 'Morreu no caminho.' };
  s.regiao = destino;
  s.mundo.visitas[destino] = ano(s);
  const texto = `Chegou ${REGIOES[destino].para} depois de ${semanas} semana${semanas > 1 ? 's' : ''} de ${barco ? 'barco' : 'estrada'}.`;
  anotar(s, texto);
  return { ok: true, texto };
}

const FRASE_LACOS: Record<RegiaoId, string> = {
  baixio: 'Ajudou a erguer palafitas e dividiu peixe seco com os vizinhos.',
  yeonseong: 'Pagou chá para quem sabia das coisas e ouviu mais do que falou.',
  ohak: 'Carregou água para os discípulos da escadaria até decorarem seu rosto.',
  lamparina: 'Varreu o pátio gelado ao lado dos monges, em silêncio.',
  bambuzal: 'Sentou nas rodas de reza da Lua Afogada sem dizer em quem acredita.',
  estepe: 'Domou um potro bravo diante dos cavaleiros e ganhou um lugar perto do fogo.',
  margens: 'Dividiu a fogueira com caçadores que não perguntam nomes.',
  cais: 'Carregou sacas com os remadores e aprendeu as canções deles.',
  seoha: 'Dividiu água limpa com os Velados e não pediu para ver o rosto de ninguém.',
  cheolsan: 'Desceu um turno inteiro com os mineiros e subiu com a mesma fuligem na cara.',
  agulhas: 'Ferveu ataduras e moeu ervas para as agulheiras até elas lembrarem seu nome.',
};

/** Criar laços na região atual: duas semanas, reputação cresce com Presença e talento. */
export function criarLacos(s: Estado): Resultado {
  if (!s.vivo) return { ok: false, texto: 'Ninguém mais pode conhecer você.' };
  const m = modsDe(s);
  const atual = s.reputacao[s.regiao] ?? 0;
  const ganho = (1 + s.atributos.presenca * 0.25 + aleatorio(s.rng)) * m.lacos * (30 / (30 + atual));
  s.reputacao[s.regiao] = Math.min(50, Math.round((atual + ganho) * 10) / 10);
  passar(s, 2);
  const texto = `${FRASE_LACOS[s.regiao]} Reputação aqui: ${Math.floor(s.reputacao[s.regiao]!)}.`;
  anotar(s, texto);
  return { ok: true, texto };
}

/** Pedir entrada na seita da região atual. Leva um mês, aceito ou não. */
export function pedirEntrada(s: Estado): Resultado {
  if (!s.vivo) return { ok: false, texto: 'Tarde demais para pedir qualquer coisa.' };
  const seita = SEITAS.find((x) => x.regiao === s.regiao);
  if (!seita) return { ok: false, texto: 'Não há seita aqui.' };
  if (s.mundo.seitas[seita.id]?.destruida) return { ok: false, texto: `${seita.nome}: não sobrou ninguém para aceitar discípulos.` };
  if (s.seita) return { ok: false, texto: `Você já faz parte ${seitaDe(s.seita)!.na.replace('n', 'd')} ${seitaDe(s.seita)!.nome}.` };
  const recusa = seita.recusa(s);
  passar(s, 4);
  if (recusa) {
    anotar(s, `Recusado ${seita.na} ${seita.nome}: ${recusa}`);
    return { ok: true, texto: recusa };
  }
  s.seita = seita.id;
  s.marcas.push(`membro-${seita.id}`);
  atualizarTecnicas(s);
  const texto = `Entrada ${seita.na} ${seita.nome}. ${seita.boasVindas}`;
  anotar(s, texto);
  return { ok: true, texto };
}

/** Abrir um meridiano: duas semanas de meditação forçada. */
export function acaoAbrirMeridiano(s: Estado, indice: number): Resultado {
  if (!s.vivo) return { ok: false, texto: 'Sem vida, sem meridianos.' };
  const r = abrirMeridiano(s, indice);
  if (!r.ok) return r;
  passar(s, 2);
  anotar(s, r.texto);
  return r;
}

/** Tentar o rompimento: duas semanas de reclusão. */
export function acaoRomper(s: Estado): Resultado {
  if (!s.vivo) return { ok: false, texto: 'Não há mais o que romper.' };
  const r = romper(s);
  if (!r.ok) return r;
  passar(s, 2);
  anotar(s, r.texto);
  return r;
}

export function acaoPurificar(s: Estado): Resultado {
  if (!s.vivo) return { ok: false, texto: 'Tarde demais para purificar.' };
  const r = purificar(s);
  if (!r.ok) return r;
  passar(s, 4);
  anotar(s, r.texto);
  return r;
}

/** O final "O Fundador": quem chegou longe pode simplesmente criar a própria seita. */
export function podeFundar(s: Estado): string | null {
  if (s.reino < 4) return 'É preciso estar no reino da Grande Circulação.';
  if (s.prata < 150) return 'É preciso juntar 150 de prata para comprar o vale.';
  if (!Object.values(s.reputacao).some((r) => (r ?? 0) >= 30)) return 'É preciso ter reputação 30 em alguma região.';
  return null;
}

export function fundarSeita(s: Estado): Resultado {
  const motivo = podeFundar(s);
  if (motivo) return { ok: false, texto: motivo };
  s.prata -= 150;
  s.final = 'fundador';
  s.vivo = false;
  s.causa = 'final';
  const texto = 'Você para de perseguir a Fenda e funda a sua própria seita.';
  anotar(s, texto);
  return { ok: true, texto };
}

/** Mercado: onde a prata vira saúde, Qi, estudo ou influência. */
export const MERCADO: Partial<Record<RegiaoId, ('remedio' | 'pilula' | 'manual')[]>> = {
  baixio: ['remedio'],
  cais: ['remedio', 'pilula'],
  yeonseong: ['remedio', 'pilula', 'manual'],
  seoha: ['manual'],
  cheolsan: ['remedio'],
  agulhas: ['remedio'],
};
export const PRECO = { remedio: 15, pilula: 40, manual: 90, doacao: 50 } as const;

export function comprar(s: Estado, item: 'remedio' | 'pilula' | 'manual'): Resultado {
  if (!s.vivo) return { ok: false, texto: 'Não há mais o que comprar.' };
  if (!MERCADO[s.regiao]?.includes(item)) return { ok: false, texto: 'Ninguém vende isso aqui.' };
  const preco = PRECO[item];
  if (s.prata < preco) return { ok: false, texto: `Custa ${preco} de prata.` };
  let texto = '';
  if (item === 'remedio') {
    s.saude = Math.min(s.saudeMax, s.saude + Math.ceil(s.saudeMax * 0.5));
    texto = 'Um emplastro de raízes amargas e uma semana de cama. As feridas fecham pela metade.';
  } else if (item === 'pilula') {
    s.qi = Math.min(qiMax(s), s.qi + Math.round(qiMax(s) * 0.35));
    const c = doseCorrupcao(s, 3);
    s.corrupcao += c;
    texto = `Uma pílula vermelha com o selo dos Mok. O Qi sobe de uma vez, com um gosto de ferro no fundo da garganta (+${c} de corrupção).`;
  } else {
    const seoha = s.regiao === 'seoha';
    const marca = seoha ? `manual-seoha-${ano(s)}` : `manual-${ano(s)}`;
    if (s.marcas.includes(marca)) return { ok: false, texto: seoha ? 'O velho das ruínas só acha um manual inteiro por ano. Volte no ano que vem.' : 'O livreiro só recebe um manual bom por ano. Volte no ano que vem.' };
    s.marcas.push(marca);
    s.atributos.mente = Math.round((s.atributos.mente + 1) * 100) / 100;
    s.atributos.fluxo = Math.round((s.atributos.fluxo + 0.5) * 100) / 100;
    texto = seoha
      ? 'Um manual de antes da Febre, achado num baú de Seoha, com as bordas comidas por traça e a letra de alguém que morreu cedo. O que sobrou ainda ensina (Mente +1, Fluxo +0,5).'
      : 'Um manual de respiração copiado à mão por algum discípulo que precisava de dinheiro. Vale cada moeda (Mente +1, Fluxo +0,5).';
  }
  s.prata -= preco;
  passar(s, 1);
  anotar(s, texto);
  return { ok: true, texto };
}

/** Doação à própria seita: fortalece a seita no mundo e a sua posição nela. */
export function doarSeita(s: Estado): Resultado {
  const seita = seitaDe(s.seita);
  if (!seita || s.regiao !== seita.regiao || s.mundo.seitas[seita.id]?.destruida) return { ok: false, texto: 'Só dá para doar na sede da sua seita.' };
  if (s.prata < PRECO.doacao) return { ok: false, texto: `A doação mínima é de ${PRECO.doacao} de prata.` };
  s.prata -= PRECO.doacao;
  const e = s.mundo.seitas[seita.id];
  if (e) e.poder = Math.min(100, e.poder + 6);
  s.reputacao[seita.regiao] = Math.min(50, (s.reputacao[seita.regiao] ?? 0) + 4);
  passar(s, 1);
  const texto = `Você deixa ${PRECO.doacao} de prata no cofre ${seita.na.replace('n', 'd')} ${seita.nome}. Os anciãos passam a dizer o seu nome nas reuniões.`;
  anotar(s, texto);
  return { ok: true, texto };
}
