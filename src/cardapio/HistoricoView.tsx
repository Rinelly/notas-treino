import { useEffect, useState } from 'react'
import { getAgua, getRefeicoes } from '../db/cardapioQueries'
import {
  diasNaMetaDeAgua,
  fmtKcal,
  fmtLitros,
  mediaKcal,
  resumirDias,
  type DiaResumo,
  type Plano,
} from '../lib/cardapio'
import { dataDaChave, ultimosDias } from '../lib/datas'
import s from './Cardapio.module.scss'

const DIAS_CURTO = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
const ALTURA_KCAL = 150
const ALTURA_AGUA = 64

export default function HistoricoView({ plano, hoje }: { plano: Plano; hoje: string }) {
  const [dias, setDias] = useState<DiaResumo[] | null>(null)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    let vivo = true
    const chaves = ultimosDias(7).map((d) => d.chave)
    Promise.all([getRefeicoes(chaves[0], chaves[6]), getAgua(chaves[0], chaves[6])])
      .then(([r, a]) => {
        if (vivo) setDias(resumirDias(chaves, r, a))
      })
      .catch((e) => {
        if (vivo) setErro(e instanceof Error ? e.message : String(e))
      })
    return () => {
      vivo = false
    }
  }, [hoje])

  if (erro) return <div className={s.erro}>{erro}</div>
  if (!dias) return <div className={s.carregando}>Carregando...</div>

  const media = mediaKcal(dias, hoje)
  const naMeta = diasNaMetaDeAgua(dias, plano.metaAguaMl)
  const escalaKcal = Math.max(plano.tetoKcal * 1.1, ...dias.map((d) => d.kcal))
  const escalaAgua = Math.max(plano.metaAguaMl, ...dias.map((d) => d.aguaMl))
  const yK = (n: number) => (n / escalaKcal) * ALTURA_KCAL
  const yA = (n: number) => (n / escalaAgua) * ALTURA_AGUA
  const rotulo = (c: string) => (c === hoje ? 'hoje' : DIAS_CURTO[dataDaChave(c).getDay()])

  return (
    <div className={s.coluna}>
      <div className={s.numeros}>
        <div className={s.numero}>
          <span className={s.numeroRotulo}>Média de kcal</span>
          <b>{media.media == null ? '—' : fmtKcal(media.media)}</b>
          <span className={s.sub}>
            {media.dias === 0
              ? 'nenhum dia completo ainda'
              : `${media.dias} ${media.dias === 1 ? 'dia completo' : 'dias completos'}`}
          </span>
        </div>
        <div className={s.numero}>
          <span className={s.numeroRotulo}>Água na meta</span>
          <b>{naMeta} de 7</b>
          <span className={s.sub}>dias com {fmtLitros(plano.metaAguaMl)}</span>
        </div>
      </div>

      <section className={s.grafico}>
        <div className={s.graficoTopo}>
          <b>Calorias · 7 dias</b>
          <span className={s.sub}>faixa do plano sombreada</span>
        </div>
        <div className={s.area} style={{ height: ALTURA_KCAL }}>
          <div
            className={s.faixaGrafico}
            style={{ bottom: yK(plano.faixaKcal[0]), height: yK(plano.faixaKcal[1]) - yK(plano.faixaKcal[0]) }}
          />
          <div className={s.linhaTeto} style={{ bottom: yK(plano.tetoKcal) }}>
            <span>{fmtKcal(plano.tetoKcal)}</span>
          </div>
          <div className={s.barras}>
            {dias.map((d) => (
              <div
                key={d.chave}
                className={`${s.barraDia} ${d.chave === hoje ? s.parcial : ''}`}
                style={{ height: yK(d.kcal) }}
                title={`${rotulo(d.chave)}: ${fmtKcal(d.kcal)} kcal`}
              />
            ))}
          </div>
        </div>
        <div className={s.eixo}>
          {dias.map((d) => (
            <span key={d.chave} className={d.chave === hoje ? s.eixoHoje : ''}>
              {rotulo(d.chave)}
            </span>
          ))}
        </div>
      </section>

      <section className={s.grafico}>
        <div className={s.graficoTopo}>
          <b>Água · 7 dias</b>
        </div>
        <div className={s.area} style={{ height: ALTURA_AGUA }}>
          <div className={s.linhaTeto} style={{ bottom: yA(plano.metaAguaMl) }}>
            <span>{fmtLitros(plano.metaAguaMl)}</span>
          </div>
          <div className={s.barras}>
            {dias.map((d) => (
              <div
                key={d.chave}
                className={`${s.barraDia} ${s.barraAgua}`}
                style={{ height: yA(d.aguaMl) }}
                title={`${rotulo(d.chave)}: ${fmtLitros(d.aguaMl)}`}
              />
            ))}
          </div>
        </div>
        <div className={s.eixo}>
          {dias.map((d) => (
            <span key={d.chave} className={d.chave === hoje ? s.eixoHoje : ''}>
              {rotulo(d.chave)}
            </span>
          ))}
        </div>
      </section>

      <table className={s.tabela}>
        <thead>
          <tr>
            <th>Dia</th>
            <th>kcal</th>
            <th>água</th>
            <th>refeições</th>
          </tr>
        </thead>
        <tbody>
          {[...dias].reverse().map((d) => (
            <tr key={d.chave}>
              <td>
                {rotulo(d.chave)}, {dataDaChave(d.chave).getDate()}
              </td>
              <td>{d.comidas > 0 ? fmtKcal(d.kcal) : '—'}</td>
              <td>{d.aguaMl > 0 ? fmtLitros(d.aguaMl) : '—'}</td>
              <td>
                {d.comidas}/{plano.refeicoes.length}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
