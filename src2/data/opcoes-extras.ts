import type { Estado } from '../core/estado';
import type { Opcao } from './eventos';

/**
 * Opções que só aparecem para quem tem um talento, um defeito, uma origem, um caminho ou uma alcunha.
 * Entram no fim das opções do evento `evento`, com o `selo` (nome do traço) em cima do botão.
 * No máximo 2 por evento aparecem ao mesmo tempo (as primeiras desta lista que valerem).
 */
export interface OpcaoExtra {
  evento: string;
  selo: string;
  quando: (s: Estado) => boolean;
  opcao: Opcao;
}

import { EXTRAS_TRACOS } from './opcoes-tracos';
import { EXTRAS_ORIGENS } from './opcoes-origens';
import { EXTRAS_ALCUNHA } from './opcoes-alcunha';
import { EXTRAS_BAIXIO } from './opcoes-baixio';
import { EXTRAS_REGIOES } from './opcoes-regioes';

export const OPCOES_EXTRAS: OpcaoExtra[] = [...EXTRAS_ALCUNHA, ...EXTRAS_TRACOS, ...EXTRAS_ORIGENS, ...EXTRAS_BAIXIO, ...EXTRAS_REGIOES];
