/* Os motivos rápidos de uma falta na academia, mais "outro" com texto */

import { useState } from 'react'
import { MOTIVOS, type Falta } from '../lib/frequencia'
import s from './EscolherMotivo.module.scss'

interface Props {
  data: string
  atual?: Falta | null
  onEscolher: (f: Falta) => void
  onCancelar?: () => void
}

export default function EscolherMotivo({ data, atual, onEscolher, onCancelar }: Props) {
  const [outro, setOutro] = useState(atual?.motivo === 'outro')
  const [texto, setTexto] = useState(atual?.motivo === 'outro' ? (atual.nota ?? '') : '')

  return (
    <div className={s.caixa}>
      <div className={s.chips} role="group" aria-label="Motivo da falta">
        {MOTIVOS.map((m) => {
          const ativo = m === 'outro' ? outro : !outro && atual?.motivo === m
          return (
            <button
              key={m}
              type="button"
              className={`${s.chip} ${ativo ? s.ativo : ''}`}
              aria-pressed={ativo}
              onClick={() => {
                if (m === 'outro') setOutro(true)
                else onEscolher({ data, motivo: m, nota: null })
              }}
            >
              {m}
            </button>
          )
        })}
      </div>
      {outro && (
        <form
          className={s.outro}
          onSubmit={(e) => {
            e.preventDefault()
            if (texto.trim()) onEscolher({ data, motivo: 'outro', nota: texto.trim() })
          }}
        >
          <input
            aria-label="Qual foi o motivo"
            placeholder="Qual foi o motivo?"
            maxLength={120}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            autoFocus
          />
          <button type="submit" disabled={!texto.trim()}>
            Salvar
          </button>
        </form>
      )}
      {onCancelar && (
        <button type="button" className={s.cancelar} onClick={onCancelar}>
          cancelar
        </button>
      )}
    </div>
  )
}
