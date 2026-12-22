import { useEffect, useState } from 'react'
import { diasTreinadosNoMes } from '../db/queries'
import { getFaltas } from '../db/faltasQueries'
import { feriado, textoDaFalta, type Falta } from '../lib/frequencia'
import styles from './FrequencyCalendar.module.scss'

const nomesMeses = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
]
const diasSemanaAbrev = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']

function pad(n: number) {
  return String(n).padStart(2, '0')
}

export default function FrequencyCalendar({
  aoEscolherDia,
  recarregar = 0,
}: {
  aoEscolherDia?: (data: string) => void
  recarregar?: number
}) {
  const agora = new Date()
  const [ano, setAno] = useState(agora.getFullYear())
  const [mes, setMes] = useState(agora.getMonth())
  const [comProgresso, setComProgresso] = useState<Set<string>>(new Set())
  const [finalizados, setFinalizados] = useState<Set<string>>(new Set())
  const [faltas, setFaltas] = useState<Map<string, Falta>>(new Map())

  useEffect(() => {
    diasTreinadosNoMes(ano, mes).then(({ comProgresso, finalizados }) => {
      setComProgresso(comProgresso)
      setFinalizados(finalizados)
    })
    const fim = new Date(ano, mes + 1, 0).getDate()
    getFaltas(`${ano}-${pad(mes + 1)}-01`, `${ano}-${pad(mes + 1)}-${pad(fim)}`)
      .then(setFaltas)
      .catch(() => setFaltas(new Map()))
  }, [ano, mes, recarregar])

  function mesAnterior() {
    if (mes === 0) {
      setMes(11)
      setAno((a) => a - 1)
    } else {
      setMes((m) => m - 1)
    }
  }

  function mesSeguinte() {
    if (mes === 11) {
      setMes(0)
      setAno((a) => a + 1)
    } else {
      setMes((m) => m + 1)
    }
  }

  const offset = new Date(ano, mes, 1).getDay()
  const totalDias = new Date(ano, mes + 1, 0).getDate()

  const celulas: (number | null)[] = [
    ...Array(offset).fill(null),
    ...Array.from({ length: totalDias }, (_, i) => i + 1),
  ]
  while (celulas.length % 7 !== 0) celulas.push(null)

  const hojeStr = `${agora.getFullYear()}-${pad(agora.getMonth() + 1)}-${pad(agora.getDate())}`
  const ehMesAtual = ano === agora.getFullYear() && mes === agora.getMonth()

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <button type="button" onClick={mesAnterior} className={styles.nav} aria-label="Mês anterior">
          ‹
        </button>
        <span className={styles.titulo}>
          {nomesMeses[mes]} {ano}
        </span>
        <button type="button" onClick={mesSeguinte} className={styles.nav} aria-label="Próximo mês">
          ›
        </button>
      </div>

      <div className={styles.grid}>
        {diasSemanaAbrev.map((d, i) => (
          <div key={i} className={styles.diaSemana}>
            {d}
          </div>
        ))}
        {celulas.map((dia, i) => {
          if (dia == null) return <div key={i} className={styles.celulaVazia} />

          const dataStr = `${ano}-${pad(mes + 1)}-${pad(dia)}`
          const treinado = comProgresso.has(dataStr)
          const finalizado = finalizados.has(dataStr)
          const ehHoje = ehMesAtual && dataStr === hojeStr

          const nomeFeriado = feriado(dataStr)
          const falta = treinado ? undefined : faltas.get(dataStr)
          const classes = [styles.dia]
          if (treinado) classes.push(styles.treinado)
          if (falta) classes.push(styles.falta)
          if (nomeFeriado) classes.push(styles.feriado)
          if (ehHoje) classes.push(styles.hoje)
          const dica = nomeFeriado ?? (falta ? `faltou: ${textoDaFalta(falta)}` : undefined)

          // dia futuro não tem treino pra registrar
          const futuro = dataStr > hojeStr
          if (!aoEscolherDia || futuro) {
            return (
              <div key={i} className={classes.join(' ')} title={dica}>
                {dia}
                {finalizado && <span className={styles.marca}>✓</span>}
              </div>
            )
          }

          classes.push(styles.clicavel)
          return (
            <button
              key={i}
              type="button"
              className={classes.join(' ')}
              onClick={() => aoEscolherDia(dataStr)}
              title={dica}
              aria-label={`Treinos de ${dia}/${pad(mes + 1)}${dica ? ` (${dica})` : ''}`}
            >
              {dia}
              {finalizado && <span className={styles.marca}>✓</span>}
            </button>
          )
        })}
      </div>

      <div className={styles.legenda} aria-hidden="true">
        <span>
          <i className={styles.legTreino} /> treinou
        </span>
        <span>
          <i className={styles.legFalta} /> falta com motivo
        </span>
        <span>
          <i className={styles.legFeriado} /> feriado
        </span>
      </div>
    </div>
  )
}
