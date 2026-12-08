import { GARRAFA_ML } from '../lib/cardapio'
import s from './Cardapio.module.scss'

/** uma casinha por garrafa: 3 L são seis de 500 ml */
export default function BlocosAgua({ totalMl, metaMl }: { totalMl: number; metaMl: number }) {
  const n = Math.max(1, Math.round(metaMl / GARRAFA_ML))
  const cheias = Math.floor(totalMl / GARRAFA_ML)
  return (
    <div className={s.blocosAgua} style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className={i < cheias ? s.blocoCheio : s.bloco} />
      ))}
    </div>
  )
}
