/* =========================================================
   escolherTreino — qual treino o painel mostra

   Separado do acesso ao banco de propósito: a regra tem alguns
   casos, e isso é o tipo de coisa que só se confere com teste.
   Quem busca os dados é proximoTreino.

   Desde dez/2026 o treino é escolhido pelo DIA DA SEMANA da
   rotina ("Segunda", "Sábado"...). O rodízio A→B→C→A antigo fazia
   um treino extra no sábado empurrar a semana inteira uma casa.
   O rodízio só sobra para rotinas sem dia da semana reconhecível.
   ========================================================= */

import type { Rotina } from '../types'

export interface SessaoResumo {
  id: number
  rotina_id: number
  /** AAAA-MM-DD */
  data: string
  finalizada: boolean
}

export interface TreinoEscolhido {
  rotina: Rotina | null
  sessaoId: number | null
  feitos: number
  total: number
  finalizada: boolean
  emAndamento: boolean
  /** AAAA-MM-DD da última vez que ESTE treino foi feito antes de hoje */
  ultimaVez: string | null
  /** as rotinas têm dia da semana e nenhuma é de hoje (ex.: domingo) */
  descanso: boolean
}

export const SEM_TREINO: TreinoEscolhido = {
  rotina: null,
  sessaoId: null,
  feitos: 0,
  total: 0,
  finalizada: false,
  emAndamento: false,
  ultimaVez: null,
  descanso: false,
}

const DIAS = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado']

/**
 * "Segunda", "segunda-feira", "Sábado (opcional)" → 1, 1, 6.
 * Devolve null quando não dá pra reconhecer o dia.
 */
export function indiceDoDia(diaSemana: string | undefined | null): number | null {
  const primeira = (diaSemana ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .split(/[^a-z]+/)[0]
  if (!primeira) return null
  const i = DIAS.indexOf(primeira)
  return i >= 0 ? i : null
}

/** dia da semana (0 = domingo) de uma data AAAA-MM-DD, sem fuso no meio */
function diaDaSemana(dataStr: string): number {
  const [a, m, d] = dataStr.split('-').map(Number)
  return new Date(a, m - 1, d).getDay()
}

/**
 * A regra, em ordem:
 *
 * 1. já existe sessão de HOJE com alguma coisa feita (ou finalizada)
 *    → mostra ELA, com o estado real. Vale também quando você
 *    escolheu na mão um treino de outro dia.
 * 2. se alguma rotina tem dia da semana, mostra a rotina de hoje;
 *    se nenhuma é de hoje (domingo, por exemplo), é dia de descanso.
 * 3. sem dia da semana em nenhuma rotina, cai no rodízio antigo:
 *    o próximo depois da última sessão com progresso, ou o primeiro.
 *
 * `sessoes` precisa vir da mais recente para a mais antiga.
 */
export function escolherTreino(
  rotinas: Rotina[],
  sessoes: SessaoResumo[],
  feitosPorSessao: Map<number, number>,
  hojeStr: string,
): TreinoEscolhido {
  if (rotinas.length === 0) return SEM_TREINO

  const temAlgo = (s: SessaoResumo) =>
    s.finalizada || (feitosPorSessao.get(s.id) ?? 0) > 0

  /** a vez mais recente deste mesmo treino ANTES de hoje — sessoes vem em ordem decrescente */
  const ultimaVezDe = (rotinaId: number) =>
    sessoes.find((s) => s.rotina_id === rotinaId && s.data < hojeStr && temAlgo(s))?.data ??
    null

  const deHoje = sessoes.find((s) => s.data === hojeStr && temAlgo(s))
  if (deHoje) {
    const rotina = rotinas.find((r) => r.id === deHoje.rotina_id)
    if (rotina) {
      const feitos = feitosPorSessao.get(deHoje.id) ?? 0
      return {
        rotina,
        sessaoId: deHoje.id,
        feitos,
        total: rotina.exercicios.length,
        finalizada: deHoje.finalizada,
        emAndamento: !deHoje.finalizada && feitos > 0,
        ultimaVez: ultimaVezDe(rotina.id!),
        descanso: false,
      }
    }
  }

  let alvo = rotinas[0]
  const porDia = rotinas.some((r) => indiceDoDia(r.diaSemana) !== null)

  if (porDia) {
    const hojeIdx = diaDaSemana(hojeStr)
    const doDia = rotinas.find((r) => indiceDoDia(r.diaSemana) === hojeIdx)
    if (!doDia) return { ...SEM_TREINO, descanso: true }
    alvo = doDia
  } else {
    const anterior = sessoes.find((s) => s.data < hojeStr && temAlgo(s)) ?? null
    if (anterior) {
      const i = rotinas.findIndex((r) => r.id === anterior.rotina_id)
      if (i >= 0) alvo = rotinas[(i + 1) % rotinas.length]
    }
  }

  // pode existir uma sessão de hoje ainda vazia (aberta e não usada):
  // reaproveita em vez de criar outra
  const sessaoVaziaHoje = sessoes.find(
    (s) => s.data === hojeStr && s.rotina_id === alvo.id,
  )

  return {
    rotina: alvo,
    sessaoId: sessaoVaziaHoje?.id ?? null,
    feitos: 0,
    total: alvo.exercicios.length,
    finalizada: false,
    emAndamento: false,
    ultimaVez: ultimaVezDe(alvo.id!),
    descanso: false,
  }
}
