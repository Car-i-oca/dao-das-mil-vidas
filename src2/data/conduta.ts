import type { Mods } from './personagem';
import type { RegiaoId } from './regioes';

/**
 * Perfil de conduta: três eixos que o mundo mede pelo que o jogador fez.
 * - palavra: cumpre o que diz (+) ou mente, trapaceia, trai, rouba (−)
 * - piedade: poupa, abriga, ajuda quem não pode pagar (+) ou mata, abandona, extorque (−)
 * - caminho: disciplina, seita ortodoxa, purificação (+) ou Qi selvagem, Culto, Fenda (−)
 */
export type Eixo = 'palavra' | 'piedade' | 'caminho';
export type PesoConduta = Partial<Record<Eixo, number>>;

export const NOME_EIXO: Record<Eixo, [string, string]> = {
  palavra: ['Trapaça', 'Palavra'],
  piedade: ['Crueldade', 'Piedade'],
  caminho: ['Fenda', 'Disciplina'],
};

export interface Alcunha {
  id: string;
  /** Título neutro (o jogador não tem gênero no texto). */
  titulo: string;
  eixo: Eixo | 'luta';
  sinal: 1 | -1;
  nivel: 1 | 2;
  /** Como as pessoas explicam o nome. */
  porque: string;
  /** O que muda no jogo, em uma linha. */
  efeito: string;
  mods: Partial<Mods>;
}

export const ALCUNHAS: Alcunha[] = [
  { id: 'palavra-firme', titulo: 'Palavra Firme', eixo: 'palavra', sinal: 1, nivel: 1, porque: 'Dizem que você paga o que deve e faz o que promete.', efeito: 'Trabalho paga 10% a mais e laços crescem 10% mais rápido.', mods: { salario: 1.1, lacos: 1.1 } },
  { id: 'palavra-de-ferro', titulo: 'Palavra de Ferro', eixo: 'palavra', sinal: 1, nivel: 2, porque: 'Mercadores fecham negócio só com o seu aperto de mão.', efeito: 'Trabalho paga 20% a mais e laços crescem 20% mais rápido.', mods: { salario: 1.2, lacos: 1.2 } },
  { id: 'lingua-dupla', titulo: 'Língua Dupla', eixo: 'palavra', sinal: -1, nivel: 1, porque: 'Avisam aos forasteiros que você sorri de um lado e cobra do outro.', efeito: 'Explorar acha algo 20% mais vezes; laços crescem 15% mais devagar.', mods: { achado: 1.2, lacos: 0.85 } },
  { id: 'raposa-de-mil-rostos', titulo: 'Raposa de Mil Rostos', eixo: 'palavra', sinal: -1, nivel: 2, porque: 'Ninguém sabe qual das suas histórias é a verdadeira.', efeito: 'Explorar acha algo 35% mais vezes; laços crescem 25% mais devagar.', mods: { achado: 1.35, lacos: 0.75 } },
  { id: 'mao-aberta', titulo: 'Mão Aberta', eixo: 'piedade', sinal: 1, nivel: 1, porque: 'Contam que você divide o arroz com quem não tem.', efeito: 'Laços crescem 20% mais rápido.', mods: { lacos: 1.2 } },
  { id: 'lanterna-dos-pobres', titulo: 'Lanterna dos Pobres', eixo: 'piedade', sinal: 1, nivel: 2, porque: 'Nos bairros pobres, acendem uma vela quando você passa.', efeito: 'Laços crescem 35% mais rápido e o trabalho paga 10% a mais.', mods: { lacos: 1.35, salario: 1.1 } },
  { id: 'mao-pesada', titulo: 'Mão Pesada', eixo: 'piedade', sinal: -1, nivel: 1, porque: 'Quem cruza o seu caminho numa briga não costuma levantar.', efeito: 'Perigo 20% menor ao explorar; laços crescem 15% mais devagar.', mods: { perigo: 0.8, lacos: 0.85 } },
  { id: 'sombra-sem-perdao', titulo: 'Sombra sem Perdão', eixo: 'piedade', sinal: -1, nivel: 2, porque: 'Mães usam o seu nome para fazer criança dormir cedo.', efeito: 'Perigo 35% menor ao explorar; laços crescem 30% mais devagar.', mods: { perigo: 0.65, lacos: 0.7 } },
  { id: 'raiz-limpa', titulo: 'Raiz Limpa', eixo: 'caminho', sinal: 1, nivel: 1, porque: 'Os monges dizem que o seu Qi corre sem lodo.', efeito: 'O Qi selvagem deixa 15% menos corrupção.', mods: { corrupcao: 0.85 } },
  { id: 'meridiano-de-jade', titulo: 'Meridiano de Jade', eixo: 'caminho', sinal: 1, nivel: 2, porque: 'Comentam que nem a Fenda acha por onde entrar em você.', efeito: 'O Qi selvagem deixa 30% menos corrupção e o estudo rende 10% a mais.', mods: { corrupcao: 0.7, treinoMente: 1.1 } },
  { id: 'sede-da-fenda', titulo: 'Sede da Fenda', eixo: 'caminho', sinal: -1, nivel: 1, porque: 'Juram que você bebe da Fenda como quem bebe água.', efeito: 'Meditar rende 15% a mais; o Qi selvagem corrompe 10% mais.', mods: { treinoFluxo: 1.15, corrupcao: 1.1 } },
  { id: 'boca-da-fenda', titulo: 'Boca da Fenda', eixo: 'caminho', sinal: -1, nivel: 2, porque: 'Os rezadores do Culto se curvam quando você entra.', efeito: 'Meditar rende 25% a mais; o Qi selvagem corrompe 15% mais.', mods: { treinoFluxo: 1.25, corrupcao: 1.15 } },
  { id: 'cem-combates', titulo: 'Cem Combates', eixo: 'luta', sinal: 1, nivel: 1, porque: 'Já não dá para contar as suas lutas nos dedos das duas mãos.', efeito: 'Treinar o corpo rende 10% a mais e o perigo ao explorar cai 10%.', mods: { treinoCorpo: 1.1, perigo: 0.9 } },
];

export const alcunhaPorId = (id: string | null | undefined) => ALCUNHAS.find((a) => a.id === id);

/** Pontos de um eixo para ganhar o nome (nível 1) e o nome maior (nível 2). */
export const LIMIAR = [4, 9] as const;
/** Vitórias para "Cem Combates", quando nenhum eixo pesa o bastante. */
export const LUTAS_PARA_FAMA = 30;

/** "do Baixio", "de Yeonseong": onde o nome corre. */
export const DE_REGIAO: Record<RegiaoId, string> = {
  baixio: 'do Baixio',
  yeonseong: 'de Yeonseong',
  ohak: 'de Ohak',
  lamparina: 'da Lamparina',
  bambuzal: 'do Bambuzal',
  estepe: 'da Estepe',
  margens: 'das Margens',
  cais: 'do Cais',
  seoha: 'de Seoha',
  cheolsan: 'de Cheolsan',
  agulhas: 'das Agulhas',
};
