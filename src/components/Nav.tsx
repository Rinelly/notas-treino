import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import { abaDoCaminho } from '../lib/navegacao'
import BotaoTema from './BotaoTema'
import s from './Nav.module.scss'

function Icone({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  )
}

const abas = [
  {
    id: 'hoje',
    para: '/',
    rotulo: 'Hoje',
    icone: (
      <Icone>
        <path d="M4 10.4 12 4l8 6.4V19a1 1 0 0 1-1 1h-4.4v-5.6H9.4V20H5a1 1 0 0 1-1-1Z" />
      </Icone>
    ),
  },
  {
    id: 'foco',
    para: '/foco',
    rotulo: 'Foco',
    icone: (
      <Icone>
        <circle cx="12" cy="13.5" r="7.2" />
        <path d="M12 9.6v3.9l2.6 1.6M9.6 3h4.8" />
      </Icone>
    ),
  },
  {
    id: 'fitness',
    para: '/fitness',
    rotulo: 'Fitness',
    icone: (
      <Icone>
        <path d="M6.6 7v10M17.4 7v10M3.6 9.6v4.8M20.4 9.6v4.8M6.6 12h10.8" />
      </Icone>
    ),
  },
] as const

export default function Nav() {
  const { sair } = useAuth()
  const ativa = abaDoCaminho(useLocation().pathname)

  return (
    <>
      {/* a faixa vai de ponta a ponta (fundo e borda inferior), mas o
          conteúdo dela anda no mesmo trilho das páginas — senão o
          "Rinelly" desalinha da borda dos cartões */}
      <nav className={s.barra}>
        <div className={s.interno}>
          <span className={s.marca}>Rinelly</span>

          <div className={s.abas}>
            {abas.map((a) => (
              <Link
                key={a.id}
                to={a.para}
                className={`${s.link} ${ativa === a.id ? s.ativo : ''}`}
                aria-current={ativa === a.id ? 'page' : undefined}
              >
                {a.rotulo}
              </Link>
            ))}
          </div>

          <BotaoTema />

          <button type="button" className={s.sair} onClick={() => void sair()}>
            Sair
          </button>
        </div>
      </nav>

      {/* no celular as abas descem para o pé da tela, ao alcance do polegar.
          Fica fora da .barra de propósito: o backdrop-filter dela prenderia
          um position: fixed aqui dentro à própria barra, e não à tela */}
      <nav className={s.inferior} aria-label="Abas">
        {abas.map((a) => (
          <Link
            key={a.id}
            to={a.para}
            className={`${s.item} ${ativa === a.id ? s.ativo : ''}`}
            aria-current={ativa === a.id ? 'page' : undefined}
          >
            {a.icone}
            <span>{a.rotulo}</span>
          </Link>
        ))}
      </nav>
    </>
  )
}
