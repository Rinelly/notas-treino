import { describe, expect, it } from 'vitest'
import { destinoInicial } from './ultimaSubAba'

const fitness = ['/fitness/treinos', '/fitness/medidas', '/fitness/cardapio']

describe('destinoInicial', () => {
  it('sem nada guardado, abre na primeira sub-aba', () => {
    expect(destinoInicial(null, fitness)).toBe('/fitness/treinos')
  })

  it('volta para a última sub-aba usada', () => {
    expect(destinoInicial('/fitness/medidas', fitness)).toBe('/fitness/medidas')
  })

  it('ignora um caminho guardado que não existe mais', () => {
    expect(destinoInicial('/fitness/antiga', fitness)).toBe('/fitness/treinos')
    expect(destinoInicial('/foco/pomodoro', fitness)).toBe('/fitness/treinos')
  })
})
