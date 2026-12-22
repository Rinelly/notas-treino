/* =========================================================
   FocoContexto — o pomodoro vive acima das sub-abas do Foco

   O cronômetro e o estado do dia ficam aqui, na moldura da aba
   Foco, e não dentro da tela do Pomodoro. Assim, ir para Estudo
   ou Trabalho com o pomodoro rodando não zera nada: as sub-abas
   trocam, o cronômetro continua.
   ========================================================= */

import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { fmtRelogio } from '../lib/datas'
import { useFoco } from './useFoco'
import { useTimer } from './useTimer'

type Foco = ReturnType<typeof useFoco>
type Timer = ReturnType<typeof useTimer>

const Contexto = createContext<{ f: Foco; t: Timer } | null>(null)

export function FocoProvider({ children }: { children: ReactNode }) {
  const f = useFoco()
  const t = useTimer(f.config, {
    aoAcumular: f.acumularSegundos,
    aoConcluir: (eraFoco) => {
      if (eraFoco) f.concluirPomodoro()
    },
  })

  // o tempo no título da aba, em qualquer sub-aba do Foco
  useEffect(() => {
    const rotulo = t.modo === 'foco' ? 'Foco' : t.modo === 'curta' ? 'Pausa curta' : 'Pausa longa'
    document.title = (t.rodando ? fmtRelogio(t.restanteMs) + ' · ' : '') + rotulo
    return () => {
      document.title = 'Notas de Treino'
    }
  }, [t.modo, t.rodando, t.restanteMs])

  return <Contexto.Provider value={{ f, t }}>{children}</Contexto.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function useFocoContexto() {
  const c = useContext(Contexto)
  if (!c) throw new Error('useFocoContexto fora do FocoProvider')
  return c
}
