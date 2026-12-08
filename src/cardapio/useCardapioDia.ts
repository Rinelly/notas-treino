/* =========================================================
   useCardapioDia — o plano, as refeições e a água de um dia

   Usado pela aba Cardápio e pelos cartões do Hoje. Toda ação
   atualiza a tela na hora e grava em seguida; se a gravação
   falhar, a tela volta ao que era e o erro aparece.
   ========================================================= */

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  adicionarAgua,
  apagarAgua,
  apagarRefeicao,
  getAgua,
  getPlano,
  getRefeicoes,
  salvarRefeicao,
} from '../db/cardapioQueries'
import type { Plano, RegistroAgua, RegistroRefeicao } from '../lib/cardapio'
import { PLANO_PADRAO } from '../lib/planoPadrao'

function mensagem(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e)
  // tabela que ainda não existe: falta rodar o SQL
  if (/refeicoes_dia|agua_registros|cardapio_plano/.test(msg) && /does not exist|schema cache/.test(msg)) {
    return 'As tabelas do cardápio ainda não existem. Rode supabase/migracao-cardapio.sql no SQL Editor do Supabase.'
  }
  return msg
}

export function useCardapioDia(data: string) {
  const [plano, setPlano] = useState<Plano>(PLANO_PADRAO)
  const [refeicoes, setRefeicoes] = useState<RegistroRefeicao[]>([])
  const [agua, setAgua] = useState<RegistroAgua[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  // a resposta de um dia que já não está na tela não pode sobrescrever o atual
  const dataRef = useRef(data)
  useEffect(() => {
    dataRef.current = data
  }, [data])

  const recarregar = useCallback(async () => {
    const pedida = data
    setCarregando(true)
    try {
      const [p, r, a] = await Promise.all([getPlano(), getRefeicoes(pedida, pedida), getAgua(pedida, pedida)])
      if (dataRef.current !== pedida) return
      setPlano(p)
      setRefeicoes(r)
      setAgua(a)
      setErro(null)
    } catch (e) {
      if (dataRef.current === pedida) setErro(mensagem(e))
    } finally {
      if (dataRef.current === pedida) setCarregando(false)
    }
  }, [data])

  useEffect(() => {
    void recarregar()
  }, [recarregar])

  /** troca (ou cria) o registro de uma refeição */
  const registrar = useCallback(async (r: RegistroRefeicao) => {
    let antes: RegistroRefeicao[] = []
    setRefeicoes((atual) => {
      antes = atual
      return [...atual.filter((x) => x.refeicao !== r.refeicao), r]
    })
    try {
      await salvarRefeicao(r)
      setErro(null)
    } catch (e) {
      setRefeicoes(antes)
      setErro(mensagem(e))
    }
  }, [])

  const desfazerRefeicao = useCallback(
    async (refeicao: string) => {
      let antes: RegistroRefeicao[] = []
      setRefeicoes((atual) => {
        antes = atual
        return atual.filter((x) => x.refeicao !== refeicao)
      })
      try {
        await apagarRefeicao(data, refeicao)
        setErro(null)
      } catch (e) {
        setRefeicoes(antes)
        setErro(mensagem(e))
      }
    },
    [data],
  )

  const beber = useCallback(
    async (ml: number) => {
      // id negativo até o banco devolver o de verdade
      const provisorio: RegistroAgua = { id: -Date.now(), data, ml, criadoEm: new Date().toISOString() }
      setAgua((atual) => [...atual, provisorio])
      try {
        const salvo = await adicionarAgua(data, ml)
        setAgua((atual) => atual.map((a) => (a.id === provisorio.id ? salvo : a)))
        setErro(null)
      } catch (e) {
        setAgua((atual) => atual.filter((a) => a.id !== provisorio.id))
        setErro(mensagem(e))
      }
    },
    [data],
  )

  /** apaga o último gole registrado */
  const desfazerAgua = useCallback(async () => {
    const ultimo = [...agua].reverse().find((a) => a.id > 0)
    if (!ultimo) return
    setAgua((atual) => atual.filter((a) => a.id !== ultimo.id))
    try {
      await apagarAgua(ultimo.id)
      setErro(null)
    } catch (e) {
      setAgua((atual) => [...atual, ultimo].sort((a, b) => (a.criadoEm < b.criadoEm ? -1 : 1)))
      setErro(mensagem(e))
    }
  }, [agua])

  return {
    plano,
    refeicoes,
    agua,
    carregando,
    erro,
    recarregar,
    registrar,
    desfazerRefeicao,
    beber,
    desfazerAgua,
  }
}
