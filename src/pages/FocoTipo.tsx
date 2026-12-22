/* =========================================================
   FocoTipo — as sub-abas Estudo e Trabalho

   A mesma lista de tarefas do Pomodoro, só com as daquele tipo,
   e o tempo de foco do dia e da semana naquele tipo. O cronômetro
   continua rodando ao trocar de sub-aba (ele mora no FocoProvider).
   ========================================================= */

import { Link } from 'react-router-dom'
import BlocoTarefas from '../foco/BlocoTarefas'
import { useFocoContexto } from '../foco/FocoContexto'
import type { TipoTarefa } from '../foco/tipos'
import { fmtHM, fmtRelogio } from '../lib/datas'
import s from './Foco.module.scss'
import p from './FocoTipo.module.scss'

const TEXTOS: Record<TipoTarefa, { titulo: string; lista: string; placeholder: string; comecar: string }> = {
  estudo: {
    titulo: 'Estudo hoje',
    lista: 'Estudo de hoje',
    placeholder: 'O que você vai estudar?',
    comecar: 'Começar um pomodoro de estudo',
  },
  trabalho: {
    titulo: 'Trabalho hoje',
    lista: 'Trabalho de hoje',
    placeholder: 'No que você vai trabalhar?',
    comecar: 'Começar um pomodoro de trabalho',
  },
}

export default function FocoTipo({ tipo }: { tipo: TipoTarefa }) {
  const { f, t } = useFocoContexto()
  const txt = TEXTOS[tipo]

  if (f.carregando) return <div className={s.page}>Carregando...</div>
  if (f.erro) {
    return (
      <div className={s.page}>
        <div className={s.card}>
          <h2 className={s.titulo}>Não consegui carregar o Foco</h2>
          <p style={{ color: 'var(--danger)', fontSize: 13 }}>{f.erro}</p>
        </div>
      </div>
    )
  }

  const seg = tipo === 'estudo' ? f.hoje.segEstudo : f.hoje.segTrabalho
  const semana = tipo === 'estudo' ? f.estatisticas.semanaEstudo : f.estatisticas.semanaTrabalho
  const pomodoros = f.tarefas.filter((x) => x.tipo === tipo).reduce((a, x) => a + x.pomodoros, 0)
  const metaSeg = f.config.metaHoras * 3600 || 1
  const rodandoNesteTipo = t.rodando && t.modo === 'foco' && f.tipoAtual === tipo

  return (
    <div className={s.page}>
      <section className={s.card}>
        <div className={p.topo}>
          <span className={p.rotulo}>{txt.titulo}</span>
          <span className={p.semana}>esta semana {fmtHM(semana)}</span>
        </div>
        <div className={p.numero}>
          {fmtHM(seg)}{' '}
          <small>
            · {pomodoros} {pomodoros === 1 ? 'pomodoro' : 'pomodoros'}
          </small>
        </div>
        <div className={p.barra}>
          <div className={`${p.fatia} ${p[tipo]}`} style={{ width: `${Math.min(100, (seg / metaSeg) * 100)}%` }} />
        </div>
        {rodandoNesteTipo && <div className={p.rodando}>Pomodoro rodando · {fmtRelogio(t.restanteMs)}</div>}
      </section>

      <BlocoTarefas titulo={txt.lista} tipo={tipo} placeholder={txt.placeholder} />

      <Link to="/foco/pomodoro" className={p.comecar}>
        {txt.comecar} ›
      </Link>
    </div>
  )
}
