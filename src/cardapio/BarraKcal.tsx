import { fmtKcal, type Plano } from '../lib/cardapio'
import s from './Cardapio.module.scss'

/**
 * A barra das calorias do dia, com a faixa do plano sombreada.
 * A escala é o teto; passou dele, a barra enche e o número conta o
 * resto — sem vermelho: o app registra, não cobra.
 */
export default function BarraKcal({ total, plano, legenda = true }: { total: number; plano: Plano; legenda?: boolean }) {
  const escala = Math.max(plano.tetoKcal, total) || 1
  const pct = (n: number) => `${Math.min(100, (n / escala) * 100)}%`
  const [min, max] = plano.faixaKcal
  return (
    <div className={s.barraKcal}>
      <div className={s.trilhoKcal} role="img" aria-label={`${total} de ${plano.tetoKcal} kcal`}>
        <div className={s.faixa} style={{ left: pct(min), width: `calc(${pct(max)} - ${pct(min)})` }} />
        <div className={s.preenchido} style={{ width: pct(total) }} />
      </div>
      {legenda && (
        <div className={s.legendaFaixa}>
          faixa do plano {fmtKcal(min)}–{fmtKcal(max)}
        </div>
      )}
    </div>
  )
}
