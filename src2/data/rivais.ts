import type { RegiaoId } from './regioes';
import type { TrilhaId } from './tecnicas';

export interface ModeloRival {
  id: string;
  nome: string;
  seita: string | null;
  trilha: TrilhaId;
  feminino?: boolean;
  /** Velocidade de cultivo (1 = média). */
  talento: number;
  regiao: RegiaoId;
  cor: number;
  /** Uma linha sobre quem é, para a aba Mundo. */
  quem: string;
  /** Como cumprimenta o jogador, conforme o que lembra dele. */
  fala: { amigo: string; rival: string; inimigo: string };
}

export const RIVAIS: ModeloRival[] = [
  {
    id: 'eun-ho', nome: 'Cha Eun-ho', seita: 'lamina-serena', trilha: 'lamina', talento: 1.25, regiao: 'ohak', cor: 0x1c2a4a,
    quem: 'O órfão dos canais que jurou ser o primeiro sob o céu.',
    fala: {
      amigo: '"Ainda corre comigo até o moinho, se eu pedir?" Ele quase sorri.',
      rival: '"Você está mais forte. Eu também." Ele mede você da cabeça aos pés.',
      inimigo: '"Toda noite eu treino pensando no seu rosto." Ele nem tira a mão da espada.',
    },
  },
  {
    id: 'ji-hu', nome: 'Bang Ji-hu', seita: 'lua-afogada', trilha: 'lua', talento: 1.1, regiao: 'bambuzal', cor: 0x3b2a4f,
    quem: 'Filho de pescadores que bebeu da tigela aos doze anos e nunca mais dormiu direito.',
    fala: {
      amigo: '"O rio fala de você, sabia? Coisas boas, quase sempre."',
      rival: '"Quanto Qi selvagem você aguenta? Eu aguento mais."',
      inimigo: '"Da próxima vez, a tigela vai ter o seu sangue."',
    },
  },
  {
    id: 'dam-bi', nome: 'Yu Dam-bi', seita: 'lamparina-fria', trilha: 'punho', feminino: true, talento: 0.95, regiao: 'lamparina', cor: 0xc9a227,
    quem: 'Monja que cuida dos febris de dia e bate em pedra de gelo à noite.',
    fala: {
      amigo: '"Você respira melhor do que da última vez. Que bom."',
      rival: '"O Abade diz que a gente se parece. Eu discordo, mas com educação."',
      inimigo: '"Os monges não guardam rancor. Eu sou uma monja ruim."',
    },
  },
  {
    id: 'hwi-gang', nome: 'Tae Hwi-gang', seita: 'setimo-vento', trilha: 'vento', talento: 1.05, regiao: 'estepe', cor: 0x8a5a3a,
    quem: 'Neto do khan Tae Ma-seok, que quer ser lembrado por algo além do avô.',
    fala: {
      amigo: '"Tem um cavalo selado para você, se quiser vir."',
      rival: '"Na estepe, quem não cresce é pisado. Você cresceu."',
      inimigo: '"Meu avô quer sua cabeça. Eu só quero a luta."',
    },
  },
  {
    id: 'bo-ri', nome: 'Na Bo-ri', seita: null, trilha: 'andarilho', feminino: true, talento: 1, regiao: 'cais', cor: 0x2f5a46,
    quem: 'Remadora que aprendeu a lutar roubando golpes de quem passava pelo Cais.',
    fala: {
      amigo: '"Guardei um golpe novo para te mostrar. Roubei de um Mok."',
      rival: '"Aposto o almoço que eu ganho."',
      inimigo: '"O Cais não esquece quem pisou nele."',
    },
  },
];
