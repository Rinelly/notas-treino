import { faixaDaRefeicao, type Plano } from '../lib/cardapio'
import ItensTexto from './ItensTexto'
import s from './Cardapio.module.scss'

/** o plano alimentar para consulta, do jeito que está no PDF */
export default function PlanoView({ plano }: { plano: Plano }) {
  return (
    <div className={s.coluna}>
      <div className={s.etiquetas}>
        {plano.restricoes.map((r) => (
          <span key={r} className={s.etiqueta}>
            {r}
          </span>
        ))}
      </div>
      <p className={s.intro}>{plano.intro}</p>

      {plano.refeicoes.map((r, i) => {
        const f = faixaDaRefeicao(r)
        return (
          <details key={r.id} className={s.planoRefeicao} open={i === 0}>
            <summary>
              <span>
                <b>
                  {r.horario} · {r.nome}
                </b>
                <span className={s.sub}>
                  {r.opcoes.length} opções{f ? ` · ~${f[0]}–${f[1]} kcal` : ''}
                </span>
              </span>
              <span className={s.seta} aria-hidden="true">
                ›
              </span>
            </summary>
            <ol className={s.listaPlano}>
              {r.opcoes.map((o) => (
                <li key={o.id}>
                  <span>
                    <ItensTexto itens={o.itens} />
                  </span>
                  <b>{o.kcal}</b>
                </li>
              ))}
            </ol>
          </details>
        )
      })}

      <section className={s.pontos}>
        <h2>Pontos de atenção</h2>
        <ul>
          {plano.pontos.map((p) => (
            <li key={p.titulo}>
              <b>{p.titulo}:</b> {p.texto}
            </li>
          ))}
        </ul>
        <p className={s.rodape}>{plano.rodape}</p>
      </section>
    </div>
  )
}
