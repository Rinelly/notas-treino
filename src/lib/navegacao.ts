/* As abas de cima e as sub-abas de cada uma, num lugar só.
   Ficam fora dos componentes para a referência não mudar a cada render. */

export interface SubAba {
  para: string
  rotulo: string
}

export const ABAS_FOCO: SubAba[] = [
  { para: '/foco/pomodoro', rotulo: 'Pomodoro' },
  { para: '/foco/estudo', rotulo: 'Estudo' },
  { para: '/foco/trabalho', rotulo: 'Trabalho' },
]

export const ABAS_FITNESS: SubAba[] = [
  { para: '/fitness/treinos', rotulo: 'Treinos' },
  { para: '/fitness/medidas', rotulo: 'Medidas' },
  { para: '/fitness/cardapio', rotulo: 'Cardápio' },
]

/** qual aba de cima acende para cada endereço — a sessão de treino é Fitness */
export function abaDoCaminho(caminho: string): 'hoje' | 'foco' | 'fitness' | null {
  if (caminho === '/') return 'hoje'
  if (caminho.startsWith('/foco')) return 'foco'
  if (caminho.startsWith('/fitness') || caminho.startsWith('/sessao')) return 'fitness'
  return null
}
