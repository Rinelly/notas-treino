/* Os dois cartões do cardápio na tela Hoje: água e alimentação.
   A água registra dali mesmo; a alimentação leva para o Cardápio. */

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  GARRAFA_ML,
  fmtKcal,
  fmtLitros,
  garrafasFaltando,
  refeicaoDaVez,
  registroPorRefeicao,
  totalAgua,
  totalKcal,
} from '../lib/cardapio'
import { useDiaAtual } from '../lib/useDiaAtual'
import BarraKcal from './BarraKcal'
import { useCardapioDia } from './useCardapioDia'
import s from './CartoesHoje.module.scss'

const RAIO = 38
const VOLTA = 2 * Math.PI * RAIO

/** "Lanche da manhã" → "Lanche", para caber embaixo da bolinha */
const curto = (nome: string) => nome.split(' ')[0]

export default function CartoesHoje() {
  const navigate = useNavigate()
  const hoje = useDiaAtual()
  const c = useCardapioDia(hoje)

  const [agora, setAgora] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setAgora(new Date()), 60_000)
    return () => clearInterval(t)
  }, [])

  const aguaMl = totalAgua(c.agua)
  const meta = c.plano.metaAguaMl
  const faltam = garrafasFaltando(aguaMl, meta)
  const kcal = totalKcal(c.refeicoes)
  const restam = c.plano.tetoKcal - kcal
  const feitas = registroPorRefeicao(c.refeicoes)
  const daVez = refeicaoDaVez(c.plano, c.refeicoes, agora)
  const abrirCardapio = () => navigate('/fitness/cardapio')

  return (
    <div className={s.grade}>
      {/* ---------- água ---------- */}
      <section className={s.card}>
        <div className={s.topo}>
          <span className={s.rotulo}>Água</span>
          <span className={s.meta}>meta {fmtLitros(meta)}</span>
        </div>
        <div className={s.agua}>
          <div className={s.anel}>
            <svg width="92" height="92" viewBox="0 0 92 92" role="img" aria-label={`${fmtLitros(aguaMl)} de ${fmtLitros(meta)}`}>
              <circle cx="46" cy="46" r={RAIO} className={s.anelFundo} />
              <circle
                cx="46"
                cy="46"
                r={RAIO}
                className={s.anelCheio}
                strokeDasharray={`${Math.min(1, aguaMl / meta) * VOLTA} ${VOLTA}`}
                transform="rotate(-90 46 46)"
              />
            </svg>
            <div className={s.anelTexto}>
              <b>{fmtLitros(aguaMl)}</b>
              <span>de {fmtLitros(meta)}</span>
            </div>
          </div>
          <div className={s.aguaAcoes}>
            <div className={s.detalhe}>
              {faltam === 0 ? (
                'Meta do dia batida.'
              ) : (
                <>
                  Faltam <b>{faltam} {faltam === 1 ? 'garrafa' : 'garrafas'}</b> de {GARRAFA_ML} ml
                </>
              )}
            </div>
            <button type="button" className={s.botaoAgua} onClick={() => void c.beber(GARRAFA_ML)}>
              +{GARRAFA_ML} ml
            </button>
            {c.agua.length > 0 && (
              <button type="button" className={s.desfazer} onClick={() => void c.desfazerAgua()}>
                desfazer a última
              </button>
            )}
          </div>
        </div>
        {c.erro && <div className={s.erro}>{c.erro}</div>}
      </section>

      {/* ---------- alimentação ---------- */}
      <section className={s.card}>
        <div className={s.topo}>
          <span className={s.rotulo}>Alimentação</span>
          <button type="button" className={s.link} onClick={abrirCardapio}>
            abrir cardápio ›
          </button>
        </div>
        <div className={s.linhaKcal}>
          <span>
            <b className={s.kcal}>{fmtKcal(kcal)}</b>
            <span className={s.meta}> / {fmtKcal(c.plano.tetoKcal)} kcal</span>
          </span>
          <span className={s.meta}>
            {restam >= 0 ? `restam ${fmtKcal(restam)}` : `${fmtKcal(-restam)} acima`}
          </span>
        </div>
        <BarraKcal total={kcal} plano={c.plano} legenda={false} />
        <ol className={s.bolinhas}>
          {c.plano.refeicoes.map((r) => {
            const reg = feitas.get(r.id)
            const classe = reg
              ? reg.tipo === 'pulei'
                ? s.pulada
                : s.feita
              : daVez?.id === r.id
                ? s.vez
                : ''
            return (
              <li key={r.id} className={classe} title={`${r.horario} · ${r.nome}`}>
                <span className={s.bolinha} aria-hidden="true">
                  {reg ? (reg.tipo === 'pulei' ? '–' : '✓') : ''}
                </span>
                {curto(r.nome)}
              </li>
            )
          })}
        </ol>
        <button type="button" className={s.proxima} onClick={abrirCardapio}>
          {daVez ? (
            <span>
              <span className={s.meta}>Próxima:</span> <b>{daVez.nome}</b> · {daVez.horario}
            </span>
          ) : (
            <span>Todas as refeições de hoje registradas.</span>
          )}
          <span className={s.meta} aria-hidden="true">
            ›
          </span>
        </button>
      </section>
    </div>
  )
}
