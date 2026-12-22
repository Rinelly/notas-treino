/* =========================================================
   CartaoAtivos — dias ativos no ano, na tela Hoje

   "114 de 250": dias com treino no ano contra os dias possíveis
   (seg a sex fora feriado). E, no dia, o "Não vou treinar hoje"
   para registrar o motivo da falta.
   ========================================================= */

import { useCallback, useEffect, useState } from 'react'
import { diasTreinadosEntre, primeiroDiaTreinado } from '../db/queries'
import { apagarFalta, getFaltas, salvarFalta } from '../db/faltasQueries'
import { contarAno, diaPossivel, feriado, textoDaFalta, type ContagemAno, type Falta } from '../lib/frequencia'
import { useDiaAtual } from '../lib/useDiaAtual'
import EscolherMotivo from './EscolherMotivo'
import s from './CartaoAtivos.module.scss'

export default function CartaoAtivos() {
  const hoje = useDiaAtual()
  const ano = Number(hoje.slice(0, 4))
  const [ativos, setAtivos] = useState<Set<string> | null>(null)
  const [faltas, setFaltas] = useState<Map<string, Falta>>(new Map())
  const [primeiro, setPrimeiro] = useState<string | null>(null)
  const [escolhendo, setEscolhendo] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const carregar = useCallback(async () => {
    try {
      const [t, f, p] = await Promise.all([
        diasTreinadosEntre(`${ano}-01-01`, `${ano}-12-31`),
        getFaltas(`${ano}-01-01`, `${ano}-12-31`).catch(() => new Map<string, Falta>()),
        primeiroDiaTreinado().catch(() => null),
      ])
      setAtivos(t.comProgresso)
      setFaltas(f)
      setPrimeiro(p)
      setErro(null)
    } catch (e) {
      setErro(e instanceof Error ? e.message : String(e))
    }
  }, [ano])

  useEffect(() => {
    void carregar()
  }, [carregar])

  async function registrar(f: Falta) {
    const antes = faltas
    setFaltas(new Map(faltas).set(f.data, f))
    setEscolhendo(false)
    try {
      await salvarFalta(f)
    } catch (e) {
      setFaltas(antes)
      setErro(e instanceof Error ? e.message : String(e))
    }
  }

  async function desfazer() {
    const antes = faltas
    const sem = new Map(faltas)
    sem.delete(hoje)
    setFaltas(sem)
    try {
      await apagarFalta(hoje)
    } catch (e) {
      setFaltas(antes)
      setErro(e instanceof Error ? e.message : String(e))
    }
  }

  if (!ativos) {
    return (
      <div className={s.card}>
        <div className={s.rotulo}>Dias ativos em {ano}</div>
        <div className={s.detalhe}>{erro ?? 'contando...'}</div>
      </div>
    )
  }

  const inicioAno = `${ano}-01-01`
  const desde = primeiro && primeiro > inicioAno ? primeiro : inicioAno
  const c: ContagemAno = contarAno(ano, ativos, faltas, hoje, desde)
  const [, mesDesde, diaDesde] = desde.split('-').map(Number)
  const pct = c.possiveisAteHoje ? Math.round((c.ativosAteHoje / c.possiveisAteHoje) * 100) : 0
  const treinouHoje = ativos.has(hoje)
  const faltaHoje = faltas.get(hoje)
  const feriadoHoje = feriado(hoje)

  return (
    <div className={s.card}>
      <div className={s.rotulo}>Dias ativos em {ano}</div>
      <div className={s.destaque}>
        {c.ativos} <small>de {c.possiveisAno}</small>
      </div>
      <div className={s.barra} aria-hidden="true">
        <div className={s.cheio} style={{ width: `${Math.min(100, (c.ativos / (c.possiveisAno || 1)) * 100)}%` }} />
      </div>
      <div className={s.detalhe}>
        até hoje: <b>{c.ativosAteHoje}</b> de {c.possiveisAteHoje} possíveis · {pct}%
        {desde > inicioAno && ` (desde ${diaDesde}/${String(mesDesde).padStart(2, '0')})`}
      </div>
      <div className={s.detalhe}>
        seg a sex, sem feriados
        {c.comMotivo > 0 && ` · ${c.comMotivo} ${c.comMotivo === 1 ? 'falta' : 'faltas'} com motivo`}
        {c.semMotivo > 0 && ` · ${c.semMotivo} sem motivo`}
      </div>

      {feriadoHoje ? (
        <div className={s.hoje}>Hoje é feriado ({feriadoHoje}): não conta.</div>
      ) : treinouHoje ? null : faltaHoje ? (
        <div className={s.hoje}>
          <span>
            Falta hoje: <b>{textoDaFalta(faltaHoje)}</b>
          </span>
          <span className={s.acoes}>
            <button type="button" className={s.link} onClick={() => setEscolhendo(true)}>
              trocar
            </button>
            <button type="button" className={s.link} onClick={() => void desfazer()}>
              desfazer
            </button>
          </span>
        </div>
      ) : diaPossivel(hoje) && !escolhendo ? (
        <button type="button" className={s.naoVou} onClick={() => setEscolhendo(true)}>
          Não vou treinar hoje
        </button>
      ) : null}

      {escolhendo && (
        <div className={s.motivos}>
          <div className={s.pergunta}>Por que não vai hoje?</div>
          <EscolherMotivo data={hoje} atual={faltaHoje} onEscolher={(f) => void registrar(f)} onCancelar={() => setEscolhendo(false)} />
        </div>
      )}

      {erro && <div className={s.erro}>{erro}</div>}
    </div>
  )
}
