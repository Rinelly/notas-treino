import { describe, expect, it } from 'vitest'
import {
  diasNaMetaDeAgua,
  faixaDaRefeicao,
  fmtKcal,
  fmtLitros,
  garrafasFaltando,
  mediaKcal,
  refeicaoDaVez,
  registroDaOpcao,
  registroOutro,
  registroPulei,
  resumirDias,
  totalAgua,
  totalKcal,
  type RegistroAgua,
  type RegistroRefeicao,
} from './cardapio'
import { PLANO_PADRAO } from './planoPadrao'

const D = '2026-12-08'
const [cafe, lancheManha, almoco, lancheTarde, jantar] = PLANO_PADRAO.refeicoes
const as = (h: number, m = 0) => new Date(2026, 11, 8, h, m)

describe('o plano padrão', () => {
  it('tem as cinco refeições do PDF em ordem de horário', () => {
    expect(PLANO_PADRAO.refeicoes.map((r) => r.horario)).toEqual([
      '07:00',
      '10:00',
      '12:30',
      '15:30',
      '19:00',
    ])
  })

  it('não repete id de refeição nem de opção', () => {
    const ids = PLANO_PADRAO.refeicoes.flatMap((r) => [r.id, ...r.opcoes.map((o) => o.id)])
    expect(new Set(ids).size).toBe(ids.length)
  })

  // o PDF arredonda a faixa: a combinação mais leve dá 1.475, não 1.480
  it('qualquer combinação fica dentro da faixa e abaixo do teto', () => {
    const faixas = PLANO_PADRAO.refeicoes.map((r) => faixaDaRefeicao(r)!)
    const min = faixas.reduce((a, f) => a + f[0], 0)
    const max = faixas.reduce((a, f) => a + f[1], 0)
    expect(min).toBeGreaterThanOrEqual(PLANO_PADRAO.faixaKcal[0] - 10)
    expect(max).toBeLessThanOrEqual(PLANO_PADRAO.faixaKcal[1])
    expect(max).toBeLessThan(PLANO_PADRAO.tetoKcal)
  })
})

describe('totais do dia', () => {
  it('pular não soma, outra coisa soma', () => {
    const regs = [
      registroDaOpcao(D, cafe, cafe.opcoes[0]),
      registroPulei(D, lancheManha),
      registroOutro(D, almoco, 'Feijoada light', 610),
    ]
    expect(totalKcal(regs)).toBe(420 + 610)
  })

  it('água é a soma dos toques', () => {
    const agua: RegistroAgua[] = [
      { id: 1, data: D, ml: 500, criadoEm: '' },
      { id: 2, data: D, ml: 500, criadoEm: '' },
      { id: 3, data: D, ml: 500, criadoEm: '' },
    ]
    expect(totalAgua(agua)).toBe(1500)
    expect(garrafasFaltando(1500, 3000)).toBe(3)
    expect(garrafasFaltando(2800, 3000)).toBe(1)
    expect(garrafasFaltando(3500, 3000)).toBe(0)
  })

  it('outra coisa limpa o texto e não aceita kcal negativa', () => {
    const r = registroOutro(D, jantar, '  pizza sem glúten  ', -20)
    expect(r.descricao).toBe('pizza sem glúten')
    expect(r.kcal).toBe(0)
  })
})

describe('refeicaoDaVez', () => {
  it('de madrugada a da vez é o café', () => {
    expect(refeicaoDaVez(PLANO_PADRAO, [], as(5))?.id).toBe('cafe')
  })

  it('café esquecido não prende a vez depois que a janela dele passa', () => {
    const regs: RegistroRefeicao[] = [registroDaOpcao(D, almoco, almoco.opcoes[6])]
    expect(refeicaoDaVez(PLANO_PADRAO, regs, as(15, 40))?.id).toBe('lanche-tarde')
  })

  it('ainda dentro da janela, a refeição continua sendo a da vez', () => {
    expect(refeicaoDaVez(PLANO_PADRAO, [], as(9, 59))?.id).toBe('cafe')
    expect(refeicaoDaVez(PLANO_PADRAO, [], as(10, 0))?.id).toBe('lanche-manha')
  })

  it('registrada (comida ou pulada) passa a vez para a próxima', () => {
    const regs = [registroPulei(D, lancheTarde)]
    expect(refeicaoDaVez(PLANO_PADRAO, regs, as(16))?.id).toBe('jantar')
  })

  it('jantar vale até a meia-noite; tudo registrado, não há da vez', () => {
    expect(refeicaoDaVez(PLANO_PADRAO, [], as(23, 50))?.id).toBe('jantar')
    const todas = PLANO_PADRAO.refeicoes.map((r) => registroPulei(D, r))
    expect(refeicaoDaVez(PLANO_PADRAO, todas, as(12))).toBeNull()
  })
})

describe('formatos', () => {
  it('kcal com ponto de milhar', () => {
    expect(fmtKcal(1800)).toBe('1.800')
    expect(fmtKcal(885)).toBe('885')
    expect(fmtKcal(12345)).toBe('12.345')
  })

  it('litros com vírgula e sem ,0', () => {
    expect(fmtLitros(1500)).toBe('1,5 L')
    expect(fmtLitros(3000)).toBe('3 L')
    expect(fmtLitros(0)).toBe('0 L')
  })
})

describe('histórico', () => {
  const chaves = ['2026-12-05', '2026-12-06', '2026-12-07', D]
  const refeicoes: RegistroRefeicao[] = [
    registroDaOpcao('2026-12-06', cafe, cafe.opcoes[0]),
    registroDaOpcao('2026-12-06', almoco, almoco.opcoes[0]),
    registroPulei('2026-12-06', lancheManha),
    registroDaOpcao('2026-12-07', jantar, jantar.opcoes[0]),
    registroDaOpcao(D, cafe, cafe.opcoes[1]),
    registroDaOpcao('2026-11-30', cafe, cafe.opcoes[0]), // fora da janela
  ]
  const agua: RegistroAgua[] = [
    { id: 1, data: '2026-12-06', ml: 3000, criadoEm: '' },
    { id: 2, data: '2026-12-07', ml: 1000, criadoEm: '' },
  ]
  const dias = resumirDias(chaves, refeicoes, agua)

  it('preenche os dias vazios e ignora o que está fora da janela', () => {
    expect(dias.map((d) => d.chave)).toEqual(chaves)
    expect(dias[0]).toEqual({ chave: '2026-12-05', kcal: 0, aguaMl: 0, comidas: 0, puladas: 0, registradas: 0 })
    expect(dias[1]).toMatchObject({ kcal: 900, comidas: 2, puladas: 1, registradas: 3, aguaMl: 3000 })
  })

  it('a média deixa de fora hoje e os dias sem registro', () => {
    expect(mediaKcal(dias, D)).toEqual({ media: Math.round((900 + 380) / 2), dias: 2 })
    expect(mediaKcal([], D)).toEqual({ media: null, dias: 0 })
  })

  it('conta os dias que bateram a meta de água', () => {
    expect(diasNaMetaDeAgua(dias, 3000)).toBe(1)
  })
})
