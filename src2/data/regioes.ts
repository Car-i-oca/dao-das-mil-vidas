export type RegiaoId =
  | 'baixio'
  | 'yeonseong'
  | 'ohak'
  | 'lamparina'
  | 'bambuzal'
  | 'estepe'
  | 'margens'
  | 'cais'
  | 'seoha'
  | 'cheolsan'
  | 'agulhas';

export interface Regiao {
  id: RegiaoId;
  nome: string;
  /** Com preposição, para frases: "no Baixio", "à Estepe". */
  em: string;
  para: string;
  resumo: string;
  /** Prata por mês de trabalho. */
  salario: number;
  /** 0 = seguro, 3 = mortal para quem não cultiva. */
  perigo: number;
  /** Rotas: destino e semanas de viagem a pé. */
  rotas: Partial<Record<RegiaoId, number>>;
  /** Rotas de/para cá são de barco (Medo de Água dobra o tempo). */
  barco?: boolean;
  /** Cores da cena 3D: céu, névoa, terreno, brilho da Fenda. */
  cores: { ceu: number; nevoa: number; terra: number; fenda: number };
}

export const REGIOES: Record<RegiaoId, Regiao> = {
  baixio: {
    id: 'baixio',
    nome: 'Baixio das Garças',
    em: 'no Baixio das Garças',
    para: 'ao Baixio das Garças',
    resumo: 'Arrozais alagados e palafitas. Ninguém manda aqui, e por isso ninguém protege.',
    salario: 3,
    perigo: 0,
    rotas: { yeonseong: 2, cais: 1, agulhas: 2 },
    cores: { ceu: 0xbcd3d6, nevoa: 0xa9c4c4, terra: 0x5d7a4a, fenda: 0x7fe0ff },
  },
  yeonseong: {
    id: 'yeonseong',
    nome: 'Yeonseong, a Cidade Murada',
    em: 'em Yeonseong',
    para: 'a Yeonseong',
    resumo: 'Mercados, casas de chá e espiões do Clã Mok em cada esquina.',
    salario: 6,
    perigo: 1,
    rotas: { baixio: 2, ohak: 3, bambuzal: 3, estepe: 4, seoha: 3, cheolsan: 3 },
    cores: { ceu: 0xe2c9a6, nevoa: 0xd1b48e, terra: 0x7d6a55, fenda: 0xffc46b },
  },
  ohak: {
    id: 'ohak',
    nome: 'Montes de Ohak',
    em: 'nos Montes de Ohak',
    para: 'aos Montes de Ohak',
    resumo: 'Escadarias de pedra até as nuvens. Lá em cima, a Seita da Lâmina Serena.',
    salario: 2,
    perigo: 1,
    rotas: { yeonseong: 3, lamparina: 2 },
    cores: { ceu: 0xc7ccd6, nevoa: 0xb3b9c4, terra: 0x6b6f78, fenda: 0xbfe3ff },
  },
  lamparina: {
    id: 'lamparina',
    nome: 'Mosteiro da Lamparina Fria',
    em: 'no Mosteiro da Lamparina Fria',
    para: 'ao Mosteiro da Lamparina Fria',
    resumo: 'Planalto gelado onde os monges ensinam a respirar perto do abismo sem cair nele.',
    salario: 1,
    perigo: 1,
    rotas: { ohak: 2, agulhas: 3 },
    cores: { ceu: 0xdfe8f0, nevoa: 0xeaf1f6, terra: 0x9aa7b0, fenda: 0xfff3c4 },
  },
  bambuzal: {
    id: 'bambuzal',
    nome: 'Bambuzal Negro',
    em: 'no Bambuzal Negro',
    para: 'ao Bambuzal Negro',
    resumo: 'Névoa roxa entre bambus escuros. O Culto da Lua Afogada reza para a Fenda.',
    salario: 2,
    perigo: 2,
    rotas: { yeonseong: 3, margens: 2, seoha: 2 },
    cores: { ceu: 0x4a3f5c, nevoa: 0x5b4a6e, terra: 0x2f3a2c, fenda: 0xc77dff },
  },
  estepe: {
    id: 'estepe',
    nome: 'Estepe de Ferro',
    em: 'na Estepe de Ferro',
    para: 'à Estepe de Ferro',
    resumo: 'Pradaria seca e pedras de ímã. Os Cavaleiros do Sétimo Vento contam a riqueza em cavalos.',
    salario: 4,
    perigo: 2,
    rotas: { yeonseong: 4, margens: 3, cheolsan: 2 },
    cores: { ceu: 0xe8d7b0, nevoa: 0xd6c08f, terra: 0x8a7a4e, fenda: 0xff8a5c },
  },
  margens: {
    id: 'margens',
    nome: 'Margens da Fenda',
    em: 'nas Margens da Fenda',
    para: 'às Margens da Fenda',
    resumo: 'Pontes de corda sobre o abismo. Bestas sobem com o Qi selvagem; caçadores descem atrás de tesouros.',
    salario: 5,
    perigo: 3,
    rotas: { bambuzal: 2, estepe: 3, cais: 3, seoha: 2 },
    cores: { ceu: 0x2b2f3f, nevoa: 0x3a3550, terra: 0x3d3a38, fenda: 0xff4fa3 },
  },
  cais: {
    id: 'cais',
    nome: 'Cais dos Remadores',
    em: 'no Cais dos Remadores',
    para: 'ao Cais dos Remadores',
    resumo: 'Barcaças, armazéns e a rede de quem carrega o reino nas costas.',
    salario: 4,
    perigo: 1,
    rotas: { baixio: 1, margens: 3 },
    barco: true,
    cores: { ceu: 0xa8c0cf, nevoa: 0x8fa9b8, terra: 0x5a5a50, fenda: 0x6bd6c9 },
  },
  seoha: {
    id: 'seoha',
    nome: 'Seoha, a Cidade Vazia',
    em: 'em Seoha',
    para: 'a Seoha',
    resumo: 'Ruas inteiras abandonadas no Século da Febre. Saqueadores reviram as casas, e os Velados não mostram o rosto a ninguém.',
    salario: 3,
    perigo: 2,
    rotas: { yeonseong: 3, bambuzal: 2, margens: 2 },
    cores: { ceu: 0x9a9488, nevoa: 0x8a847a, terra: 0x5a554e, fenda: 0xb7ff7a },
  },
  cheolsan: {
    id: 'cheolsan',
    nome: 'Minas de Cheolsan',
    em: 'nas Minas de Cheolsan',
    para: 'às Minas de Cheolsan',
    resumo: 'Galerias de ferro negro e forjas que nunca esfriam. Quem desce para cavar já deve prata aos Mok antes de subir.',
    salario: 7,
    perigo: 2,
    rotas: { estepe: 2, yeonseong: 3 },
    cores: { ceu: 0x6e5a4e, nevoa: 0x5e4c42, terra: 0x3a3230, fenda: 0xff6a2a },
  },
  agulhas: {
    id: 'agulhas',
    nome: 'Lago das Sete Agulhas',
    em: 'no Lago das Sete Agulhas',
    para: 'ao Lago das Sete Agulhas',
    resumo: 'Água parada como vidro sobre a escola afundada da Rainha das Sete Agulhas. As agulheiras tratam de quem chega.',
    salario: 2,
    perigo: 1,
    rotas: { baixio: 2, lamparina: 3 },
    cores: { ceu: 0xcfe0e6, nevoa: 0xbcd2da, terra: 0x6a8a7a, fenda: 0x9ef0ff },
  },
};

export const ORDEM_REGIOES: RegiaoId[] = ['baixio', 'cais', 'agulhas', 'yeonseong', 'ohak', 'lamparina', 'cheolsan', 'bambuzal', 'seoha', 'estepe', 'margens'];
