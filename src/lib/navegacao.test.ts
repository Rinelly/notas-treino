import { describe, expect, it } from 'vitest'
import { abaDoCaminho } from './navegacao'

describe('abaDoCaminho', () => {
  it('acende Hoje só na raiz', () => {
    expect(abaDoCaminho('/')).toBe('hoje')
  })

  it('acende Foco em qualquer sub-aba dele', () => {
    expect(abaDoCaminho('/foco')).toBe('foco')
    expect(abaDoCaminho('/foco/estudo')).toBe('foco')
  })

  it('a sessão de treino conta como Fitness', () => {
    expect(abaDoCaminho('/fitness/medidas')).toBe('fitness')
    expect(abaDoCaminho('/sessao/42')).toBe('fitness')
  })

  it('telas de fora das abas não acendem nada', () => {
    expect(abaDoCaminho('/dados')).toBeNull()
  })
})
