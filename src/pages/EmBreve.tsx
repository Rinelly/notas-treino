import s from './EmBreve.module.scss'

/** lugar reservado para uma sub-aba que ainda vai ser construída */
export default function EmBreve({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className={s.page}>
      <div className={s.card}>
        <span className={s.selo}>Em breve</span>
        <h1>{titulo}</h1>
        <p>{texto}</p>
      </div>
    </div>
  )
}
