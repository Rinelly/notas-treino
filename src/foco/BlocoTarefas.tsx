/* =========================================================
   BlocoTarefas — as tarefas de hoje e as dos próximos dias

   Usado no Pomodoro (todas as tarefas) e nas sub-abas Estudo e
   Trabalho (só as daquele tipo, e toda tarefa nova já nasce dele).
   ========================================================= */

import { useEffect, useState } from 'react'
import { hojeChave } from '../lib/datas'
import { agruparPorDia, atrasada, rotuloDestino, rotuloGrupo, rotuloOrigem, somarDias } from './agenda'
import { useFocoContexto } from './FocoContexto'
import type { TipoTarefa } from './tipos'
import s from '../pages/Foco.module.scss'
import a from './Tarefas.module.scss'

interface Props {
  titulo: string
  /** só as tarefas deste tipo; sem ele, todas, com o seletor de tipo */
  tipo?: TipoTarefa
  placeholder?: string
}

export default function BlocoTarefas({ titulo, tipo, placeholder = 'No que você vai trabalhar?' }: Props) {
  const { f } = useFocoContexto()
  const hoje = hojeChave()
  const amanha = somarDias(hoje, 1)

  const [texto, setTexto] = useState('')
  const [tipoNovo, setTipoNovo] = useState<TipoTarefa>(tipo ?? f.config.ultimoTipo)
  const [destino, setDestino] = useState(hoje)
  const [verFuturas, setVerFuturas] = useState(false)
  const [abertaId, setAbertaId] = useState<string | null>(null)

  useEffect(() => {
    if (!tipo) setTipoNovo(f.config.ultimoTipo)
  }, [tipo, f.config.ultimoTipo])

  // virou o dia: o destino que era "hoje" passa a ser o novo hoje
  const destinoValido = destino < hoje ? hoje : destino

  const doTipo = <T extends { tipo: TipoTarefa }>(l: T[]) => (tipo ? l.filter((t) => t.tipo === tipo) : l)
  const deHoje = doTipo(f.tarefas)
  const futuras = doTipo(f.futuras)
  const grupos = agruparPorDia(futuras)

  function adicionar() {
    if (!texto.trim()) return
    f.adicionarTarefa(texto, tipo ?? tipoNovo, destinoValido)
    setTexto('')
    // programou para outro dia: abre a lista para a tarefa aparecer
    if (destinoValido > hoje) setVerFuturas(true)
  }

  const pilula = (ativa: boolean) => `${a.pilula} ${ativa ? a.pilulaAtiva : ''}`
  const outraData = destinoValido !== hoje && destinoValido !== amanha

  return (
    <section className={s.card}>
      <h2 className={s.titulo}>{titulo}</h2>

      <div className={s.adicionar}>
        <input
          type="text"
          maxLength={120}
          placeholder={placeholder}
          aria-label="Nova tarefa"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') adicionar()
          }}
        />
        {!tipo && (
          <select
            aria-label="Tipo da tarefa"
            value={tipoNovo}
            onChange={(e) => setTipoNovo(e.target.value as TipoTarefa)}
          >
            <option value="estudo">estudo</option>
            <option value="trabalho">trabalho</option>
          </select>
        )}
        <button type="button" title="Adicionar" aria-label="Adicionar" onClick={adicionar}>
          +
        </button>
      </div>

      <div className={a.quando} role="group" aria-label="Para quando">
        <button type="button" className={pilula(destinoValido === hoje)} aria-pressed={destinoValido === hoje} onClick={() => setDestino(hoje)}>
          Hoje
        </button>
        <button type="button" className={pilula(destinoValido === amanha)} aria-pressed={destinoValido === amanha} onClick={() => setDestino(amanha)}>
          Amanhã
        </button>
        <label className={pilula(outraData)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
            <path d="M3.5 10h17M8 3v4M16 3v4" />
          </svg>
          {outraData ? rotuloGrupo(destinoValido, hoje) : 'Escolher data'}
          <input
            type="date"
            className={a.dataEscondida}
            aria-label="Escolher data"
            min={hoje}
            value={destinoValido}
            onChange={(e) => e.target.value && setDestino(e.target.value)}
          />
        </label>
      </div>
      {destinoValido !== hoje && (
        <p className={a.destino}>
          Vai para <b>{rotuloDestino(destinoValido, hoje)}</b>.
        </p>
      )}

      {deHoje.length === 0 ? (
        <div className={s.vazio}>
          Nenhuma tarefa {tipo ? `de ${tipo} ` : ''}para hoje.
          <br />
          Adicione o que quer fazer e clique no nome pra deixar ativa.
        </div>
      ) : (
        <ul className={s.lista}>
          {deHoje.map((tar) => (
            <li
              key={tar.id}
              className={[s.tarefa, tar.feita ? s.feita : '', tar.id === f.tarefaAtivaId ? s.ativa : ''].join(' ')}
            >
              <button
                type="button"
                className={s.marcar}
                title="Concluir"
                aria-label={tar.feita ? 'Desmarcar' : 'Concluir'}
                onClick={() => f.alternarFeita(tar.id)}
              >
                {tar.feita ? '✓' : ''}
              </button>
              <span className={a.nomeComOrigem}>
                <span className={s.nome} title="Clique pra marcar como tarefa ativa" onClick={() => f.ativarTarefa(tar.id)}>
                  {tar.nome}
                </span>
                {atrasada(tar, hoje) && tar.data && <span className={a.origem}>{rotuloOrigem(tar.data, hoje)}</span>}
              </span>
              {!tipo && (
                <button
                  type="button"
                  className={`${s.etiqueta} ${s[tar.tipo]}`}
                  title="Trocar entre trabalho e estudo"
                  onClick={() => f.alternarTipo(tar.id)}
                >
                  {tar.tipo}
                </button>
              )}
              <span className={s.pomos}>{tar.pomodoros} 🍅</span>
              {!tar.feita && (
                <button
                  type="button"
                  className={a.paraDepois}
                  title="Passar para amanhã"
                  aria-label={`Passar ${tar.nome} para amanhã`}
                  onClick={() => f.moverTarefa(tar.id, amanha)}
                >
                  ↷
                </button>
              )}
              <button type="button" className={s.remover} title="Remover" aria-label="Remover" onClick={() => f.removerTarefa(tar.id)}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      {futuras.length > 0 && (
        <div className={a.futuras}>
          <button type="button" className={a.cabecaFuturas} aria-expanded={verFuturas} onClick={() => setVerFuturas((v) => !v)}>
            <span>
              Próximos dias{' '}
              <span className={a.contagem}>
                · {futuras.length} {futuras.length === 1 ? 'tarefa' : 'tarefas'}
                {tipo ? ` de ${tipo}` : ''}
              </span>
            </span>
            <span className={`${a.seta} ${verFuturas ? a.setaAberta : ''}`} aria-hidden="true">
              ›
            </span>
          </button>

          {verFuturas &&
            grupos.map((g) => (
              <div key={g.data} className={a.grupo}>
                <div className={a.dia}>{rotuloGrupo(g.data, hoje)}</div>
                {g.tarefas.map((tar) => {
                  const aberta = abertaId === tar.id
                  return (
                    <div key={tar.id} className={`${a.futura} ${aberta ? a.futuraAberta : ''}`}>
                      <button
                        type="button"
                        className={a.linhaFutura}
                        aria-expanded={aberta}
                        onClick={() => setAbertaId(aberta ? null : tar.id)}
                      >
                        <span className={`${a.ponto} ${a[tar.tipo]}`} aria-hidden="true" />
                        <span className={a.nomeFutura}>{tar.nome}</span>
                        <span className={a.seta} aria-hidden="true">
                          {aberta ? '⌃' : '›'}
                        </span>
                      </button>
                      {aberta && (
                        <div className={a.acoes}>
                          <input
                            type="date"
                            aria-label={`Data de ${tar.nome}`}
                            min={hoje}
                            value={tar.data ?? ''}
                            onChange={(e) => {
                              if (!e.target.value) return
                              f.moverTarefa(tar.id, e.target.value)
                              if (e.target.value <= hoje) setAbertaId(null)
                            }}
                          />
                          <button
                            type="button"
                            className={a.fazerHoje}
                            onClick={() => {
                              f.moverTarefa(tar.id, hoje)
                              setAbertaId(null)
                            }}
                          >
                            Fazer hoje
                          </button>
                          <button
                            type="button"
                            className={a.apagar}
                            aria-label={`Apagar ${tar.nome}`}
                            onClick={() => f.removerTarefa(tar.id)}
                          >
                            ×
                          </button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            ))}
        </div>
      )}
    </section>
  )
}
