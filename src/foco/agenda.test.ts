import { describe, expect, it } from 'vitest'
import {
  agruparPorDia,
  alternarConclusao,
  resumoAmanha,
  rotuloDestino,
  rotuloGrupo,
  rotuloOrigem,
  separarTarefas,
  tituloDoDia,
  somarDias,
} from './agenda'
import type { Tarefa } from './tipos'

const HOJE = '2026-12-22' // terça
let n = 0
const t = (data: string | null, extra: Partial<Tarefa> = {}): Tarefa => ({
  id: String(++n),
  nome: `t${n}`,
  tipo: 'estudo',
  feita: false,
  pomodoros: 0,
  data,
  ...extra,
})

describe('separarTarefas', () => {
  it('hoje, atrasadas não feitas e sem data ficam em hoje; futuras ficam separadas', () => {
    const lista = [
      t(HOJE),
      t('2026-12-21'),
      t('2026-12-20', { feita: true }),
      t(null),
      t('2026-12-29'),
      t('2026-12-23'),
    ]
    const r = separarTarefas(lista, HOJE)
    expect(r.hoje.map((x) => x.data)).toEqual([HOJE, '2026-12-21', null])
    expect(r.futuras.map((x) => x.data)).toEqual(['2026-12-23', '2026-12-29'])
  })

  it('o dia que chega puxa as tarefas dele para hoje', () => {
    const lista = [t('2026-12-23'), t('2026-12-24')]
    expect(separarTarefas(lista, '2026-12-23').hoje).toHaveLength(1)
    expect(separarTarefas(lista, '2026-12-23').futuras).toHaveLength(1)
  })
})

describe('agruparPorDia', () => {
  it('agrupa por data em ordem, mantendo a ordem de chegada no mesmo dia', () => {
    const a = t('2026-12-29', { nome: 'a' })
    const b = t('2026-12-23', { nome: 'b' })
    const c = t('2026-12-29', { nome: 'c' })
    const g = agruparPorDia([a, b, c])
    expect(g.map((x) => x.data)).toEqual(['2026-12-23', '2026-12-29'])
    expect(g[1].tarefas.map((x) => x.nome)).toEqual(['a', 'c'])
  })
})

describe('rótulos', () => {
  it('amanhã ganha o nome; longe ganha o mês', () => {
    expect(rotuloGrupo('2026-12-23', HOJE)).toBe('Amanhã · qua, 23')
    expect(rotuloGrupo('2026-12-25', HOJE)).toBe('sex, 25')
    expect(rotuloGrupo('2027-01-05', HOJE)).toBe('ter, 5 de jan')
  })

  it('origem de uma atrasada', () => {
    expect(rotuloOrigem('2026-12-21', HOJE)).toBe('de ontem')
    expect(rotuloOrigem('2026-12-19', HOJE)).toBe('de sáb, 19')
  })

  it('destino de uma tarefa nova', () => {
    expect(rotuloDestino(HOJE, HOJE)).toBe('hoje')
    expect(rotuloDestino('2026-12-23', HOJE)).toBe('amanhã, quarta, 23 de dez')
    expect(rotuloDestino('2026-12-29', HOJE)).toBe('terça, 29 de dez')
  })

  it('título do bloco conforme o dia escolhido', () => {
    expect(tituloDoDia(HOJE, HOJE)).toBe('hoje')
    expect(tituloDoDia('2026-12-23', HOJE)).toBe('amanhã')
    expect(tituloDoDia('2026-12-25', HOJE)).toBe('sex, 25')
  })

  it('virada de mês e de ano', () => {
    expect(somarDias('2026-12-31', 1)).toBe('2027-01-01')
    expect(somarDias('2027-03-01', -1)).toBe('2027-02-28')
  })
})

describe('alternarConclusao', () => {
  it('concluir uma atrasada traz a data para hoje', () => {
    const r = alternarConclusao(t('2026-12-20'), HOJE)
    expect(r).toMatchObject({ feita: true, data: HOJE })
  })

  it('concluir ou desfazer uma de hoje não mexe na data', () => {
    const feita = alternarConclusao(t(HOJE), HOJE)
    expect(feita.data).toBe(HOJE)
    expect(alternarConclusao(feita, HOJE)).toMatchObject({ feita: false, data: HOJE })
  })
})

describe('resumoAmanha', () => {
  it('conta só as de amanhã ainda não feitas, por tipo', () => {
    const r = resumoAmanha(
      [
        t('2026-12-23', { tipo: 'trabalho' }),
        t('2026-12-23'),
        t('2026-12-23', { feita: true }),
        t('2026-12-24'),
      ],
      HOJE,
    )
    expect(r).toEqual({ total: 2, trabalho: 1, estudo: 1 })
  })
})
