import { describe, expect, it } from 'vitest'
import { chaveData } from './datas'
import { contarAno, diaPossivel, feriado, feriadosDoAno, pascoa, type Falta } from './frequencia'

describe('feriados', () => {
  it('Páscoa nos anos que importam', () => {
    expect(chaveData(pascoa(2026))).toBe('2026-04-05')
    expect(chaveData(pascoa(2027))).toBe('2027-03-28')
    expect(chaveData(pascoa(2028))).toBe('2028-04-16')
  })

  it('móveis de 2027: Carnaval, Sexta-feira Santa e Corpus Christi', () => {
    const f = feriadosDoAno(2027)
    expect(f.get('2027-02-08')).toBe('Carnaval')
    expect(f.get('2027-02-09')).toBe('Carnaval')
    expect(f.get('2027-03-26')).toBe('Sexta-feira Santa')
    expect(f.get('2027-05-27')).toBe('Corpus Christi')
  })

  it('estaduais de Alagoas e municipais de Maceió', () => {
    expect(feriado('2026-09-16')).toBe('Emancipação de Alagoas')
    expect(feriado('2026-11-30')).toBe('Dia do Evangélico')
    expect(feriado('2026-08-27')).toBe('Nossa Senhora dos Prazeres')
    expect(feriado('2026-12-08')).toBe('Nossa Senhora da Conceição')
  })

  it('ponto facultativo não é feriado', () => {
    expect(feriado('2026-12-24')).toBeNull()
    expect(feriado('2026-02-18')).toBeNull() // Quarta de Cinzas
  })
})

describe('diaPossivel', () => {
  it('segunda a sexta sim; sábado, domingo e feriado não', () => {
    expect(diaPossivel('2026-12-22')).toBe(true) // terça
    expect(diaPossivel('2026-12-19')).toBe(false) // sábado
    expect(diaPossivel('2026-12-20')).toBe(false) // domingo
    expect(diaPossivel('2026-12-25')).toBe(false) // Natal, sexta
  })
})

describe('contarAno', () => {
  const semFaltas = new Map<string, Falta>()

  it('2027 tem 261 dias úteis menos os feriados que caem em dia de semana', () => {
    const c = contarAno(2027, new Set(), semFaltas, '2027-01-01')
    // 261 seg-sex em 2027; feriados em dia de semana: 01/01, 08/02, 09/02, 26/03, 21/04,
    // 27/05, 24/06, 29/06, 27/08, 07/09, 16/09, 12/10, 02/11, 15/11, 30/11, 08/12 = 16
    expect(c.possiveisAno).toBe(261 - 16)
  })

  it('sábado conta como ativo, mas não como possível', () => {
    const ativos = new Set(['2026-12-21', '2026-12-19']) // segunda e sábado
    const c = contarAno(2026, ativos, semFaltas, '2026-12-22')
    expect(c.ativos).toBe(2)
    expect(c.ativosAteHoje).toBe(2)
  })

  it('hoje só vira possível depois de treinar', () => {
    const antes = contarAno(2026, new Set(), semFaltas, '2026-12-22')
    const depois = contarAno(2026, new Set(['2026-12-22']), semFaltas, '2026-12-22')
    expect(depois.possiveisAteHoje).toBe(antes.possiveisAteHoje + 1)
  })

  it('antes do primeiro treino registrado não conta como falta', () => {
    const c = contarAno(2026, new Set(['2026-12-21']), semFaltas, '2026-12-22', '2026-12-21')
    expect(c.possiveisAteHoje).toBe(1)
    expect(c.semMotivo).toBe(0)
    expect(c.possiveisAno).toBe(contarAno(2026, new Set(), semFaltas, '2026-12-22').possiveisAno)
  })

  it('separa faltas com e sem motivo', () => {
    const faltas = new Map<string, Falta>([['2026-12-21', { data: '2026-12-21', motivo: 'trabalho', nota: null }]])
    const c = contarAno(2026, new Set(['2026-12-18']), faltas, '2026-12-22')
    expect(c.comMotivo).toBe(1)
    // dias possíveis até 21/12 menos o treinado (18) e o com motivo (21)
    expect(c.semMotivo).toBe(c.possiveisAteHoje - 2)
  })
})
