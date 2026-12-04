/** Trilhas marciais e a árvore de técnicas de cada uma. */
export type TrilhaId = 'lamina' | 'punho' | 'lua' | 'vento' | 'andarilho';
export type TipoTecnica = 'golpe' | 'abertura' | 'quebra' | 'finalizador' | 'guarda' | 'esquiva' | 'foco';

export interface Trilha {
  id: TrilhaId;
  nome: string;
  seita: string | null;
  cor: number;
  passiva: string;
}

export const TRILHAS: Record<TrilhaId, Trilha> = {
  lamina: { id: 'lamina', nome: 'Caminho da Lâmina Serena', seita: 'lamina-serena', cor: 0xbfe3ff, passiva: 'Golpes causam 15% a mais; um finalizador depois de uma abertura causa 2,5× em vez de 2×.' },
  punho: { id: 'punho', nome: 'Caminho da Lamparina Fria', seita: 'lamparina-fria', cor: 0xfff1b8, passiva: 'A guarda devolve 6 de Qi; seus golpes abalam 30% mais a postura do inimigo.' },
  lua: { id: 'lua', nome: 'Caminho da Lua Afogada', seita: 'lua-afogada', cor: 0xc77dff, passiva: 'Seu veneno arde em dobro e você recupera 2 de Qi a mais por turno.' },
  vento: { id: 'vento', nome: 'Caminho do Sétimo Vento', seita: 'setimo-vento', cor: 0xff9a5c, passiva: 'No primeiro turno, seu golpe causa 50% a mais; suas quebras abalam 30% mais a postura.' },
  andarilho: { id: 'andarilho', nome: 'Caminho do Andarilho', seita: null, cor: 0x9fe6a0, passiva: 'Sem mestre nem regra: lê o inimigo com mais facilidade e paga 1 de Qi a menos por técnica.' },
};

export interface Tecnica {
  id: string;
  nome: string;
  trilha: TrilhaId | 'todas';
  reino: number;
  qi: number;
  tipo: TipoTecnica;
  /** Multiplicador do ataque. */
  dano: number;
  /** Multiplicador do dano à postura. */
  postura: number;
  texto: string;
  veneno?: number;
  cura?: number;
  qiGanho?: number;
  corrupcao?: number;
  custoVida?: number;
  atordoa?: boolean;
  /** Golpe pesado: só sai depois de um turno de preparo; uma quebra no meio do preparo o desfaz. */
  pesado?: boolean;
  /** Por quantos turnos a intenção do inimigo fica visível depois de usar esta técnica. */
  revela?: number;
  /** Frase do registro de combate para técnicas de apoio. */
  verbo?: string;
  /** Bifurcação: ao chegar ao reino, escolhe-se uma das duas técnicas do mesmo grupo. */
  grupo?: string;
}

const T = (t: Tecnica) => t;

export const TECNICAS: Tecnica[] = [
  T({ id: 'golpe-direto', nome: 'Golpe Direto', trilha: 'todas', reino: 0, qi: 0, tipo: 'golpe', dano: 0.8, postura: 1, texto: 'Um soco honesto, sem Qi.' }),
  T({ id: 'guarda', nome: 'Guarda', trilha: 'todas', reino: 0, qi: 0, tipo: 'guarda', dano: 0, postura: 0, texto: 'Fecha a defesa: reduz o dano e abala quem atacar.' }),
  T({ id: 'respirar', nome: 'Respirar', trilha: 'todas', reino: 0, qi: 0, tipo: 'foco', dano: 0, postura: 0, qiGanho: 8, texto: 'Recupera Qi e deixa o próximo golpe mais forte.' }),

  T({ id: 'corte-reto', nome: 'Corte da Escadaria', trilha: 'lamina', reino: 0, qi: 3, tipo: 'golpe', dano: 1.25, postura: 1, texto: 'O primeiro corte que todo discípulo de Ohak repete mil vezes.' }),
  T({ id: 'lamina-abre', nome: 'Lâmina que Abre a Névoa', trilha: 'lamina', reino: 1, qi: 5, tipo: 'abertura', dano: 0.6, postura: 1.2, texto: 'Um corte curto que desmonta a guarda e deixa o inimigo aberto.' }),
  T({ id: 'muralha-espadas', nome: 'Muralha de Espadas', trilha: 'lamina', reino: 2, qi: 6, tipo: 'guarda', dano: 0.8, postura: 1.5, grupo: 'lamina-2', texto: 'Guarda que devolve o golpe: quem atacar leva o próprio impulso de volta.' }),
  T({ id: 'mil-degraus', nome: 'Corte dos Mil Degraus', trilha: 'lamina', reino: 2, qi: 8, tipo: 'golpe', dano: 1.9, postura: 1.2, grupo: 'lamina-2', texto: 'Dez cortes que parecem um só.' }),
  T({ id: 'serenidade', nome: 'Respiração Serena', trilha: 'lamina', reino: 3, qi: 0, tipo: 'foco', dano: 0, postura: 0, qiGanho: 14, texto: 'O coração para de correr; o próximo golpe sai limpo.' }),
  T({ id: 'golpe-sem-retorno', nome: 'Golpe Que Não Volta', trilha: 'lamina', reino: 4, qi: 22, tipo: 'finalizador', dano: 4.2, postura: 2, grupo: 'lamina-4', texto: 'A técnica que partiu o reino há trezentos anos, ou um eco dela.' }),
  T({ id: 'selo-da-muralha', nome: 'Selo da Muralha', trilha: 'lamina', reino: 4, qi: 16, tipo: 'quebra', dano: 2, postura: 3, atordoa: true, grupo: 'lamina-4', texto: 'Prende o inimigo entre duas espadas de luz: ele fica atordoado.' }),

  T({ id: 'palma-fria', nome: 'Palma Fria', trilha: 'punho', reino: 0, qi: 2, tipo: 'golpe', dano: 1, postura: 1.6, texto: 'A mão aberta bate como gelo na água.' }),
  T({ id: 'sopro-lamparina', nome: 'Sopro da Lamparina', trilha: 'punho', reino: 1, qi: 0, tipo: 'foco', dano: 0, postura: 0, qiGanho: 8, cura: 0.15, texto: 'Respira devagar até as feridas fecharem um pouco.' }),
  T({ id: 'punho-de-gelo', nome: 'Punho de Gelo', trilha: 'punho', reino: 2, qi: 7, tipo: 'quebra', dano: 1.4, postura: 2.6, grupo: 'punho-2', texto: 'Um soco que congela a postura do inimigo.' }),
  T({ id: 'monge-imovel', nome: 'Monge Imóvel', trilha: 'punho', reino: 2, qi: 4, tipo: 'guarda', dano: 0, postura: 1.2, qiGanho: 6, grupo: 'punho-2', texto: 'Não se mexe, não cai, e ainda recupera o fôlego.' }),
  T({ id: 'mil-palmas', nome: 'Mil Palmas Frias', trilha: 'punho', reino: 3, qi: 9, tipo: 'abertura', dano: 1, postura: 1.8, texto: 'Uma chuva de palmas que não deixa espaço para defender.' }),
  T({ id: 'apagar-chama', nome: 'Apagar a Chama', trilha: 'punho', reino: 4, qi: 20, tipo: 'finalizador', dano: 3.4, postura: 2, grupo: 'punho-4', texto: 'Toca o centro do inimigo e apaga o Qi dele como quem sopra uma vela.' }),
  T({ id: 'lamparina-eterna', nome: 'Lamparina Eterna', trilha: 'punho', reino: 4, qi: 14, tipo: 'foco', dano: 0, postura: 0, cura: 0.45, qiGanho: 10, grupo: 'punho-4', texto: 'Cura quase metade das feridas e acalma o Qi selvagem.' }),

  T({ id: 'mordida-lua', nome: 'Mordida da Lua', trilha: 'lua', reino: 0, qi: 3, tipo: 'golpe', dano: 0.9, postura: 1, veneno: 3, texto: 'Unhas molhadas de água roxa.' }),
  T({ id: 'nevoa-roxa', nome: 'Névoa Roxa', trilha: 'lua', reino: 1, qi: 4, tipo: 'esquiva', dano: 0, postura: 0, texto: 'Some na névoa; quem atacar erra e fica exposto.' }),
  T({ id: 'agulha-afogada', nome: 'Agulha Afogada', trilha: 'lua', reino: 2, qi: 6, tipo: 'abertura', dano: 0.7, postura: 1.2, veneno: 6, grupo: 'lua-2', texto: 'Uma agulha no ponto certo: abre a guarda e envenena.' }),
  T({ id: 'beber-o-rio', nome: 'Beber o Rio', trilha: 'lua', reino: 2, qi: 0, tipo: 'foco', dano: 0, postura: 0, qiGanho: 22, corrupcao: 2, grupo: 'lua-2', texto: 'Puxa o Qi selvagem do ar. Muito Qi, um pouco de podridão.' }),
  T({ id: 'mare-alta', nome: 'Maré Alta', trilha: 'lua', reino: 3, qi: 10, tipo: 'golpe', dano: 1.6, postura: 1.3, veneno: 4, texto: 'Golpes que chegam em ondas, cada uma mais funda.' }),
  T({ id: 'lua-que-afoga', nome: 'A Lua que Afoga', trilha: 'lua', reino: 4, qi: 18, tipo: 'finalizador', dano: 3, postura: 2, grupo: 'lua-4', texto: 'Afoga o inimigo no próprio sangue envenenado: dobra contra quem está envenenado.' }),
  T({ id: 'rio-ao-ceu', nome: 'Devolver o Rio ao Céu', trilha: 'lua', reino: 4, qi: 10, tipo: 'quebra', dano: 2.7, postura: 3, custoVida: 8, grupo: 'lua-4', texto: 'Gasta o próprio sangue para quebrar qualquer guarda.' }),

  T({ id: 'estocada-vento', nome: 'Estocada do Vento', trilha: 'vento', reino: 0, qi: 3, tipo: 'golpe', dano: 1.15, postura: 1.1, texto: 'A ponta da lança chega antes do som.' }),
  T({ id: 'galope', nome: 'Galope Lateral', trilha: 'vento', reino: 1, qi: 4, tipo: 'esquiva', dano: 0, postura: 0, texto: 'Sai da linha do golpe como um cavalo que desvia de uma pedra.' }),
  T({ id: 'lanca-redemoinho', nome: 'Lança Redemoinho', trilha: 'vento', reino: 2, qi: 7, tipo: 'quebra', dano: 1.5, postura: 2.3, grupo: 'vento-2', texto: 'Gira a lança e arranca a guarda das mãos do inimigo.' }),
  T({ id: 'sete-estocadas', nome: 'Sete Estocadas', trilha: 'vento', reino: 2, qi: 6, tipo: 'abertura', dano: 1, postura: 1.3, grupo: 'vento-2', texto: 'Sete pontos de dor que deixam o inimigo aberto.' }),
  T({ id: 'vento-norte', nome: 'Vento do Norte', trilha: 'vento', reino: 3, qi: 11, tipo: 'golpe', dano: 2.1, postura: 1.4, texto: 'Uma carga que derruba cavalos.' }),
  T({ id: 'setimo-vento-t', nome: 'O Sétimo Vento', trilha: 'vento', reino: 4, qi: 20, tipo: 'finalizador', dano: 3.8, postura: 2, grupo: 'vento-4', texto: 'O vento que os cavaleiros dizem que só sopra uma vez na vida.' }),
  T({ id: 'tempestade-estepe', nome: 'Tempestade da Estepe', trilha: 'vento', reino: 4, qi: 15, tipo: 'quebra', dano: 2.4, postura: 3, atordoa: true, grupo: 'vento-4', texto: 'Areia, ferro e vento: o inimigo não sabe mais onde é o chão.' }),

  T({ id: 'pedrada-suja', nome: 'Pedrada Suja', trilha: 'andarilho', reino: 0, qi: 1, tipo: 'abertura', dano: 0.5, postura: 1, texto: 'Areia nos olhos. Não é bonito, mas abre a guarda.' }),
  T({ id: 'passo-de-garca', nome: 'Passo de Garça', trilha: 'andarilho', reino: 1, qi: 3, tipo: 'esquiva', dano: 0, postura: 0, texto: 'Um pé só, o corpo leve; o golpe passa pelo ar.' }),
  T({ id: 'golpe-roubado', nome: 'Golpe Roubado', trilha: 'andarilho', reino: 2, qi: 5, tipo: 'golpe', dano: 1.6, postura: 1.2, grupo: 'andarilho-2', texto: 'Uma técnica que você viu alguém fazer uma vez e copiou.' }),
  T({ id: 'olho-da-rua', nome: 'Olho da Rua', trilha: 'andarilho', reino: 2, qi: 2, tipo: 'foco', dano: 0, postura: 0, qiGanho: 10, grupo: 'andarilho-2', texto: 'Para, olha e entende o que o inimigo vai fazer.' }),
  T({ id: 'rasteira', nome: 'Rasteira do Cais', trilha: 'andarilho', reino: 3, qi: 6, tipo: 'quebra', dano: 1.3, postura: 2.2, texto: 'O truque dos remadores: o chão some debaixo do inimigo.' }),
  T({ id: 'ultimo-recurso', nome: 'Último Recurso', trilha: 'andarilho', reino: 4, qi: 16, tipo: 'finalizador', dano: 3.5, postura: 2, grupo: 'andarilho-4', texto: 'Tudo o que sobrou num golpe só.' }),
  T({ id: 'ninguem-pega-vento', nome: 'Ninguém Pega o Vento', trilha: 'andarilho', reino: 4, qi: 10, tipo: 'esquiva', dano: 0, postura: 0, cura: 0.25, grupo: 'andarilho-4', texto: 'Desaparece, respira, volta inteiro.' }),

  // Revisão do combate: uma técnica nova por caminho, sem bifurcação.
  T({ id: 'palma-que-detem', nome: 'Palma que Detém', trilha: 'punho', reino: 1, qi: 4, tipo: 'quebra', dano: 0.9, postura: 2.4, texto: 'Uma palma seca no peito: atravessa a guarda e corta o preparo de um golpe pesado.' }),
  T({ id: 'parede-de-vento', nome: 'Parede de Vento', trilha: 'vento', reino: 1, qi: 3, tipo: 'guarda', dano: 0.4, postura: 1.2, texto: 'A lança gira na frente do corpo e devolve parte do impacto.' }),
  T({ id: 'corte-cruzado', nome: 'Corte Cruzado', trilha: 'lamina', reino: 3, qi: 7, tipo: 'quebra', dano: 1.4, postura: 2.2, texto: 'Dois cortes em X: rompem a guarda e interrompem quem junta força.' }),
  T({ id: 'veu-da-mare', nome: 'Véu da Maré', trilha: 'lua', reino: 3, qi: 5, tipo: 'esquiva', dano: 0, postura: 0, cura: 0.1, texto: 'A névoa sobe como maré: só uma quebra acerta, e as feridas fecham um pouco.' }),
  T({ id: 'faro-de-bicho', nome: 'Faro de Bicho', trilha: 'andarilho', reino: 3, qi: 3, tipo: 'foco', dano: 0, postura: 0, qiGanho: 6, revela: 4, texto: 'Fareja o ar e o chão e respira fundo: nos três turnos seguintes você vê o que o inimigo vai fazer.' }),
];

/** Técnicas que só os inimigos usam (não aparecem na árvore do jogador). */
export const TECNICAS_INIMIGO: Tecnica[] = [
  T({ id: 'ruptura', nome: 'Golpe de Ruptura', trilha: 'todas', reino: 0, qi: 4, tipo: 'quebra', dano: 1, postura: 2.2, texto: 'Um golpe curto e seco, feito para arrancar a guarda de quem se encolhe.' }),
  T({ id: 'reunir-furia', nome: 'Reunir Fúria', trilha: 'todas', reino: 0, qi: 0, tipo: 'foco', dano: 0, postura: 0, verbo: 'se encolhe e junta força para um golpe pesado', texto: 'O corpo todo se contrai, de um jeito que um bom lutador reconhece de longe.' }),
  T({ id: 'investida-brutal', nome: 'Investida Brutal', trilha: 'todas', reino: 0, qi: 0, tipo: 'golpe', dano: 2, postura: 2, pesado: true, texto: 'Todo o peso do corpo num só golpe.' }),
  T({ id: 'concentrar-golpe', nome: 'Concentrar Golpe', trilha: 'todas', reino: 0, qi: 0, tipo: 'foco', dano: 0, postura: 0, verbo: 'recua um passo e concentra o Qi para um golpe pesado', texto: 'Firma os pés, segura o ar e mira um ponto só.' }),
  T({ id: 'golpe-devastador', nome: 'Golpe Devastador', trilha: 'todas', reino: 0, qi: 0, tipo: 'golpe', dano: 2, postura: 2, pesado: true, texto: 'Um golpe que despeja de uma vez todo o preparo.' }),
];

export const tecnicaPorId = (id: string) => TECNICAS.find((t) => t.id === id) ?? TECNICAS_INIMIGO.find((t) => t.id === id);
