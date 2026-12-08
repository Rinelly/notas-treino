import { useEffect } from 'react'
import { Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import type { SubAba } from '../lib/navegacao'
import { destinoInicial, guardarUltima, lerUltima } from '../lib/ultimaSubAba'
import s from './Secao.module.scss'

interface Props {
  /** nome curto da aba, usado para lembrar a última sub-aba */
  chave: string
  abas: SubAba[]
}

/** Moldura de uma aba com sub-abas (Foco, Fitness): as pílulas em cima, a sub-página embaixo. */
export function Secao({ chave, abas }: Props) {
  const { pathname } = useLocation()

  useEffect(() => {
    if (abas.some((a) => a.para === pathname)) guardarUltima(chave, pathname)
  }, [chave, abas, pathname])

  return (
    <>
      <nav className={s.subAbas} aria-label="Seções">
        <div className={s.trilho}>
          {abas.map((a) => (
            <NavLink
              key={a.para}
              to={a.para}
              className={({ isActive }) => `${s.pilula} ${isActive ? s.ativa : ''}`}
            >
              {a.rotulo}
            </NavLink>
          ))}
        </div>
      </nav>
      <Outlet />
    </>
  )
}

/** a aba sozinha (/fitness, /foco) abre na última sub-aba usada */
export function AbrirUltima({ chave, abas }: Props) {
  const destino = destinoInicial(
    lerUltima(chave),
    abas.map((a) => a.para),
  )
  return <Navigate to={destino} replace />
}
