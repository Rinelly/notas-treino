/* =========================================================
   agenda — em que dia cada tarefa aparece

   Tarefa com data de hoje aparece hoje; com data futura fica em
   "Próximos dias" até o dia chegar; e a que ficou para trás sem
   ser feita continua aparecendo hoje, com a data de origem à
   vista ("de seg, 21"), até ser feita ou apagada. Só ao concluir
   ela ganha a data de hoje — aí conta como feita hoje.
   ========================================================= */

import { chaveData, dataDaChave } from '../lib/datas'
import type { Tarefa } from './tipos'

const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
const DIAS_LONGOS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

export function somarDias(chave: string, n: number): string {
  const d = dataDaChave(chave)
  d.setDate(d.getDate() + n)
  return chaveData(d)
}

/** tarefa atrasada: ficou num dia que já passou e não foi feita */
export function atrasada(t: Tarefa, hoje: string): boolean {
  return !t.feita && t.data != null && t.data < hoje
}

/** sem data conta como hoje (tarefas antigas, de antes da coluna existir) */
export function dataDe(t: Tarefa, hoje: string): string {
  return t.data ?? hoje
}

export function separarTarefas(todas: Tarefa[], hoje: string): { hoje: Tarefa[]; futuras: Tarefa[] } {
  const deHoje: Tarefa[] = []
  const futuras: Tarefa[] = []
  for (const t of todas) {
    const d = dataDe(t, hoje)
    if (d === hoje || atrasada(t, hoje)) deHoje.push(t)
    else if (d > hoje) futuras.push(t)
  }
  return { hoje: deHoje, futuras: ordenarPorData(futuras) }
}

/** por data; no mesmo dia, mantém a ordem em que chegaram */
export function ordenarPorData(ts: Tarefa[]): Tarefa[] {
  return ts
    .map((t, i) => ({ t, i }))
    .sort((a, b) => ((a.t.data ?? '') < (b.t.data ?? '') ? -1 : (a.t.data ?? '') > (b.t.data ?? '') ? 1 : a.i - b.i))
    .map((x) => x.t)
}

export interface GrupoDia {
  data: string
  tarefas: Tarefa[]
}

export function agruparPorDia(futuras: Tarefa[]): GrupoDia[] {
  const grupos: GrupoDia[] = []
  for (const t of ordenarPorData(futuras)) {
    const d = t.data ?? ''
    const ultimo = grupos[grupos.length - 1]
    if (ultimo && ultimo.data === d) ultimo.tarefas.push(t)
    else grupos.push({ data: d, tarefas: [t] })
  }
  return grupos
}

/** "qua, 23" — e com o mês quando passa de uma semana: "seg, 5 de jan" */
export function rotuloCurto(chave: string, hoje: string): string {
  const d = dataDaChave(chave)
  const base = `${DIAS[d.getDay()]}, ${d.getDate()}`
  return chave > somarDias(hoje, 6) || chave < somarDias(hoje, -6) ? `${base} de ${MESES[d.getMonth()]}` : base
}

/** título de um grupo em "Próximos dias" */
export function rotuloGrupo(chave: string, hoje: string): string {
  return chave === somarDias(hoje, 1) ? `Amanhã · ${rotuloCurto(chave, hoje)}` : rotuloCurto(chave, hoje)
}

/** a etiqueta de uma tarefa atrasada: "de ontem", "de seg, 21" */
export function rotuloOrigem(chave: string, hoje: string): string {
  return chave === somarDias(hoje, -1) ? 'de ontem' : `de ${rotuloCurto(chave, hoje)}`
}

/** o fim do título do bloco: "hoje", "amanhã", "sex, 25" */
export function tituloDoDia(chave: string, hoje: string): string {
  if (chave === hoje) return 'hoje'
  if (chave === somarDias(hoje, 1)) return 'amanhã'
  return rotuloCurto(chave, hoje)
}

/** a frase embaixo das pílulas: "Vai para quarta, 23 de dez" */
export function rotuloDestino(chave: string, hoje: string): string {
  if (chave === hoje) return 'hoje'
  const d = dataDaChave(chave)
  const dia = `${DIAS_LONGOS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`
  return chave === somarDias(hoje, 1) ? `amanhã, ${dia}` : dia
}

/** ao concluir uma tarefa atrasada, ela passa a ser de hoje */
export function alternarConclusao(t: Tarefa, hoje: string): Tarefa {
  const feita = !t.feita
  return { ...t, feita, data: feita && atrasada(t, hoje) ? hoje : t.data }
}

/** quantas tarefas há para amanhã, por tipo */
export function resumoAmanha(futuras: Tarefa[], hoje: string) {
  const amanha = somarDias(hoje, 1)
  const doDia = futuras.filter((t) => t.data === amanha && !t.feita)
  return {
    total: doDia.length,
    trabalho: doDia.filter((t) => t.tipo === 'trabalho').length,
    estudo: doDia.filter((t) => t.tipo === 'estudo').length,
  }
}
