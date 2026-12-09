import { Fragment } from 'react'
import type { Item } from '../lib/cardapio'
import s from './Cardapio.module.scss'

/** "Cuscuz de milho 120 g (135) + 2 ovos mexidos (145) + …", como no PDF */
export default function ItensTexto({ itens }: { itens: Item[] }) {
  return (
    <>
      {itens.map((it, n) => (
        <Fragment key={`${it.nome}-${n}`}>
          {n > 0 && ' + '}
          {it.nome}
          {it.kcal > 0 && <span className={s.kcalItem}> ({it.kcal})</span>}
        </Fragment>
      ))}
    </>
  )
}
