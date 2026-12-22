import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  getOrCriarSessaoEm,
  getOrCriarSessaoHoje,
  getRotinas,
  hoje,
  proximoTreino,
  sessoesDoDia,
  ultimaSessaoComProgresso,
} from '../db/queries'
import type { Rotina, Sessao } from '../types'
import FrequencyCalendar from '../components/FrequencyCalendar'
import EscolherMotivo from '../components/EscolherMotivo'
import { apagarFalta, getFaltas, salvarFalta } from '../db/faltasQueries'
import { diaPossivel, feriado, textoDaFalta, type Falta } from '../lib/frequencia'
import styles from './Home.module.scss'
import { partesDoNome } from '../lib/nomeTreino'

function dataAmigavel(data: string) {
  if (data === hoje()) return 'Hoje'

  const ontem = new Date()
  ontem.setDate(ontem.getDate() - 1)
  if (data === ontem.toISOString().slice(0, 10)) return 'Ontem'

  const [ano, mes, dia] = data.split('-')
  return `${dia}/${mes}/${ano}`
}

interface UltimoTreino {
  sessao: Sessao
  rotina: Rotina
  feitos: number
  total: number
}

type DiaAberto = {
  data: string
  existentes: { sessao: Sessao; rotina: Rotina }[]
  falta: Falta | null
}

export default function Home() {
  const navigate = useNavigate()
  const [rotinas, setRotinas] = useState<Rotina[]>([])
  const [proximaId, setProximaId] = useState<number | null>(null)
  const [ultimoTreino, setUltimoTreino] = useState<UltimoTreino | null>(null)
  const [diaAberto, setDiaAberto] = useState<DiaAberto | null>(null)
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [trocandoMotivo, setTrocandoMotivo] = useState(false)
  const [recarregarCalendario, setRecarregarCalendario] = useState(0)

  useEffect(() => {
    // getRotinas já vem na ordem do rodízio, com a letra
    getRotinas().then(setRotinas)
    proximoTreino().then((p) => setProximaId(p.rotina?.id ?? null))
    ultimaSessaoComProgresso().then(setUltimoTreino)
  }, [])

  async function abrirRotina(rotinaId: number) {
    const sessao = await getOrCriarSessaoHoje(rotinaId)
    navigate(`/sessao/${sessao.id}`)
  }

  const escolherDia = useCallback(async (data: string) => {
    setErro(null)
    setOcupado(true)
    try {
      const [existentes, faltas] = await Promise.all([
        sessoesDoDia(data),
        getFaltas(data, data).catch(() => new Map<string, Falta>()),
      ])
      setDiaAberto({ data, existentes, falta: faltas.get(data) ?? null })
      setTrocandoMotivo(false)
    } catch (e) {
      setErro(e instanceof Error ? e.message : String(e))
    } finally {
      setOcupado(false)
    }
  }, [])

  async function registrarFalta(f: Falta) {
    if (!diaAberto) return
    setErro(null)
    try {
      await salvarFalta(f)
      setDiaAberto({ ...diaAberto, falta: f })
      setTrocandoMotivo(false)
      setRecarregarCalendario((n) => n + 1)
    } catch (e) {
      setErro(e instanceof Error ? e.message : String(e))
    }
  }

  async function removerFalta() {
    if (!diaAberto) return
    setErro(null)
    try {
      await apagarFalta(diaAberto.data)
      setDiaAberto({ ...diaAberto, falta: null })
      setRecarregarCalendario((n) => n + 1)
    } catch (e) {
      setErro(e instanceof Error ? e.message : String(e))
    }
  }

  /** registra (ou reabre) o treino escolhido naquele dia */
  async function registrarNoDia(rotinaId: number) {
    if (!diaAberto) return
    setOcupado(true)
    setErro(null)
    try {
      const sessao = await getOrCriarSessaoEm(rotinaId, diaAberto.data)
      navigate(`/sessao/${sessao.id}`)
    } catch (e) {
      setErro(e instanceof Error ? e.message : String(e))
      setOcupado(false)
    }
  }

  return (
    <div className={styles.page}>
      <h1>Treinos</h1>

      {ultimoTreino && (
        <button
          type="button"
          className={styles.ultimoTreino}
          onClick={() => navigate(`/sessao/${ultimoTreino.sessao.id}`)}
        >
          <span className={styles.ultimoTreinoLabel}>Último treino</span>
          <span className={styles.ultimoTreinoNome}>{ultimoTreino.rotina.nome}</span>
          <span className={styles.ultimoTreinoMeta}>
            {dataAmigavel(ultimoTreino.sessao.data)} · {ultimoTreino.feitos}/{ultimoTreino.total} concluídos
          </span>
        </button>
      )}

      <FrequencyCalendar aoEscolherDia={(d) => void escolherDia(d)} recarregar={recarregarCalendario} />

      {diaAberto && (
        <div className={styles.painelDia}>
          <div className={styles.painelTopo}>
            <span className={styles.painelData}>{dataAmigavel(diaAberto.data)}</span>
            <button
              type="button"
              className={styles.fechar}
              onClick={() => setDiaAberto(null)}
            >
              fechar
            </button>
          </div>

          {diaAberto.existentes.length > 0 && (
            <ul className={styles.listaDia}>
              {diaAberto.existentes.map(({ sessao, rotina }) => (
                <li key={sessao.id}>
                  <button
                    type="button"
                    className={styles.opcaoDia}
                    onClick={() => navigate(`/sessao/${sessao.id}`)}
                  >
                    {partesDoNome(rotina.nome).curto}
                    {sessao.finalizada && <span className={styles.seloFeito}>✓</span>}
                  </button>
                </li>
              ))}
            </ul>
          )}

          <p className={styles.painelDica}>
            {diaAberto.existentes.length > 0
              ? 'Registrar outro treino nesse dia:'
              : 'Nenhum treino registrado nesse dia. Qual foi?'}
          </p>

          <ul className={styles.listaDia}>
            {rotinas
              .filter((r) => !diaAberto.existentes.some((e) => e.rotina.id === r.id))
              .map((rotina) => (
                <li key={rotina.id}>
                  <button
                    type="button"
                    className={styles.opcaoDia}
                    disabled={ocupado}
                    onClick={() => void registrarNoDia(rotina.id!)}
                  >
                    {partesDoNome(rotina.nome).curto}
                  </button>
                </li>
              ))}
          </ul>

          {/* faltou? só faz sentido em dia sem treino registrado */}
          {diaAberto.existentes.length === 0 && (
            <div className={styles.falta}>
              {feriado(diaAberto.data) ? (
                <p className={styles.painelDica}>
                  Feriado ({feriado(diaAberto.data)}): não conta como falta.
                </p>
              ) : diaAberto.falta && !trocandoMotivo ? (
                <div className={styles.faltaAtual}>
                  <span>
                    Faltou: <b>{textoDaFalta(diaAberto.falta)}</b>
                  </span>
                  <span className={styles.faltaAcoes}>
                    <button type="button" className={styles.fechar} onClick={() => setTrocandoMotivo(true)}>
                      trocar
                    </button>
                    <button type="button" className={styles.fechar} onClick={() => void removerFalta()}>
                      apagar
                    </button>
                  </span>
                </div>
              ) : (
                <>
                  <p className={styles.painelDica}>
                    {diaPossivel(diaAberto.data)
                      ? 'Ou faltou? Qual foi o motivo:'
                      : 'Fim de semana não conta como falta, mas dá para anotar o motivo:'}
                  </p>
                  <EscolherMotivo
                    data={diaAberto.data}
                    atual={diaAberto.falta}
                    onEscolher={(f) => void registrarFalta(f)}
                    onCancelar={trocandoMotivo ? () => setTrocandoMotivo(false) : undefined}
                  />
                </>
              )}
            </div>
          )}

          {erro && <div className={styles.erro}>{erro}</div>}
        </div>
      )}

      <ul className={styles.lista}>
        {rotinas.map((rotina) => (
          <li key={rotina.id}>
            <button
              type="button"
              onClick={() => abrirRotina(rotina.id!)}
              className={rotina.id === proximaId ? `${styles.item} ${styles.hoje}` : styles.item}
            >
              <div className={styles.itemDia}>
                <span>
                  {partesDoNome(rotina.nome).curto}
                  {rotina.id === proximaId && <span className={styles.selo}>atual</span>}
                </span>
                {rotina.diaSemana && <span className={styles.diaSemana}>{rotina.diaSemana}</span>}
              </div>
              <div className={styles.itemNome}>{partesDoNome(rotina.nome).detalhe}</div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
