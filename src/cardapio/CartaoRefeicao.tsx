import { useState } from 'react'
import {
  faixaDaRefeicao,
  fmtKcal,
  itensDaRefeicao,
  itensDoRegistro,
  mesmoItem,
  registroDaOpcao,
  registroOutro,
  registroPulei,
  registroTrocas,
  somaItens,
  type Item,
  type RegistroRefeicao,
  type Refeicao,
} from '../lib/cardapio'
import ItensTexto from './ItensTexto'
import s from './Cardapio.module.scss'

interface Props {
  data: string
  refeicao: Refeicao
  registro: RegistroRefeicao | undefined
  aberta: boolean
  daVez: boolean
  /** 'AGORA' quando o horário já chegou, 'PRÓXIMA' quando ainda não */
  rotuloVez: string
  onAlternar: () => void
  onRegistrar: (r: RegistroRefeicao) => void
  onDesfazer: () => void
}

function Marca({ registro }: { registro: RegistroRefeicao | undefined }) {
  if (!registro) return <span className={s.marca} aria-hidden="true" />
  if (registro.tipo === 'pulei')
    return (
      <span className={`${s.marca} ${s.marcaPulei}`} aria-hidden="true">
        –
      </span>
    )
  return (
    <span className={`${s.marca} ${s.marcaFeita}`} aria-hidden="true">
      ✓
    </span>
  )
}

export default function CartaoRefeicao({
  data,
  refeicao,
  registro,
  aberta,
  daVez,
  rotuloVez,
  onAlternar,
  onRegistrar,
  onDesfazer,
}: Props) {
  const [outra, setOutra] = useState(false)
  // trocas: null = fechado; lista = os itens marcados
  const [trocas, setTrocas] = useState<Item[] | null>(null)
  const [texto, setTexto] = useState('')
  const [kcalTexto, setKcalTexto] = useState('')
  const faixa = faixaDaRefeicao(refeicao)
  const indice = registro?.opcaoId ? refeicao.opcoes.findIndex((o) => o.id === registro.opcaoId) : -1

  function salvarOutra(e: React.FormEvent) {
    e.preventDefault()
    const kcal = Number(kcalTexto.replace(',', '.'))
    if (!texto.trim() || !Number.isFinite(kcal)) return
    onRegistrar(registroOutro(data, refeicao, texto, kcal))
    setOutra(false)
    setTexto('')
    setKcalTexto('')
  }

  function alternarItem(it: Item) {
    setTrocas((atual) =>
      atual == null
        ? atual
        : atual.some((x) => mesmoItem(x, it))
          ? atual.filter((x) => !mesmoItem(x, it))
          : [...atual, it],
    )
  }

  function salvarTrocas() {
    if (!trocas || trocas.length === 0) return
    // na ordem em que os itens aparecem na lista, não na ordem dos toques
    const ordem = itensDaRefeicao(refeicao)
    const ordenados = [...trocas].sort(
      (a, b) => ordem.findIndex((x) => mesmoItem(x, a)) - ordem.findIndex((x) => mesmoItem(x, b)),
    )
    onRegistrar(registroTrocas(data, refeicao, ordenados))
    setTrocas(null)
  }

  function ajustarKcal(valor: string) {
    if (!registro || registro.tipo === 'pulei') return
    const kcal = Math.round(Number(valor.replace(',', '.')))
    if (!Number.isFinite(kcal) || kcal < 0 || kcal === registro.kcal) return
    onRegistrar({ ...registro, kcal })
  }

  const resumo =
    registro?.tipo === 'pulei'
      ? 'Pulei'
      : registro
        ? registro.descricao || 'Outra coisa'
        : `${refeicao.opcoes.length} opções${faixa ? ` · ~${faixa[0]}–${faixa[1]} kcal` : ''}`

  const subtitulo =
    registro?.tipo === 'plano' && indice >= 0
      ? `Opção ${indice + 1}`
      : registro?.tipo === 'trocas'
        ? 'Com trocas'
        : registro?.tipo === 'outro'
          ? 'Fora do plano'
          : null

  return (
    <section
      className={[
        s.refeicao,
        registro?.tipo === 'pulei' ? s.pulada : '',
        aberta ? s.aberta : '',
        aberta && daVez ? s.daVez : '',
      ].join(' ')}
    >
      <button type="button" className={s.cabecaRefeicao} onClick={onAlternar} aria-expanded={aberta}>
        <Marca registro={registro} />
        <span className={s.meio}>
          <span className={s.hora}>
            {aberta && daVez ? <b>{rotuloVez} · {refeicao.horario}</b> : `${refeicao.horario} · ${refeicao.nome}`}
          </span>
          {aberta && daVez ? (
            <span className={s.nomeGrande}>{refeicao.nome}</span>
          ) : (
            <span className={registro?.tipo === 'pulei' ? s.resumoApagado : s.resumoTexto}>{resumo}</span>
          )}
          {!aberta && subtitulo && <span className={s.sub}>{subtitulo}</span>}
        </span>
        {registro && registro.tipo !== 'pulei' ? (
          <span className={s.kcal}>{fmtKcal(registro.kcal)} kcal</span>
        ) : registro ? (
          <span className={s.kcalApagada}>0 kcal</span>
        ) : (
          <span className={s.seta} aria-hidden="true">
            {aberta ? '⌃' : '›'}
          </span>
        )}
      </button>

      {aberta && (
        <div className={s.corpo}>
          {!trocas && (
          <div className={s.opcoes}>
            {refeicao.opcoes.map((o, i) => {
              const escolhida = registro?.opcaoId === o.id
              return (
                <button
                  key={o.id}
                  type="button"
                  className={`${s.opcao} ${escolhida ? s.escolhida : ''}`}
                  aria-pressed={escolhida}
                  onClick={() => onRegistrar(registroDaOpcao(data, refeicao, o))}
                >
                  <span className={s.opcaoNum}>{i + 1}</span>
                  <span className={s.opcaoTexto}>
                    <ItensTexto itens={o.itens} />
                  </span>
                  <b className={s.opcaoKcal}>{o.kcal}</b>
                </button>
              )
            })}
          </div>
          )}

          {!trocas && registro && registro.tipo !== 'pulei' && (
            <label className={s.ajuste}>
              kcal desta refeição
              <input
                key={`${registro.opcaoId}-${registro.kcal}`}
                type="number"
                inputMode="numeric"
                min={0}
                max={5000}
                defaultValue={registro.kcal}
                onBlur={(e) => ajustarKcal(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
                }}
              />
            </label>
          )}

          {trocas ? (
            <div className={s.trocas}>
              <div className={s.trocasTopo}>
                <b>Monte com itens de qualquer opção</b>
                <span className={s.sub}>
                  {fmtKcal(somaItens(trocas))} kcal
                  {faixa && ` · faixa ~${faixa[0]}–${faixa[1]}`}
                </span>
              </div>
              <div className={s.listaItens}>
                {itensDaRefeicao(refeicao).map((it) => {
                  const marcado = trocas.some((x) => mesmoItem(x, it))
                  return (
                    <button
                      key={`${it.nome}|${it.kcal}`}
                      type="button"
                      className={`${s.itemTroca} ${marcado ? s.escolhida : ''}`}
                      aria-pressed={marcado}
                      onClick={() => alternarItem(it)}
                    >
                      <span className={s.caixa} aria-hidden="true">
                        {marcado ? '✓' : ''}
                      </span>
                      <span className={s.opcaoTexto}>{it.nome}</span>
                      <b className={s.opcaoKcal}>{it.kcal}</b>
                    </button>
                  )
                })}
              </div>
              <div className={`${s.botoes} ${s.fixoEmbaixo}`}>
                <button type="button" className={s.principal} disabled={trocas.length === 0} onClick={salvarTrocas}>
                  Salvar · {fmtKcal(somaItens(trocas))} kcal
                </button>
                <button type="button" className={s.secundario} onClick={() => setTrocas(null)}>
                  Cancelar
                </button>
              </div>
            </div>
          ) : outra ? (
            <form className={s.formOutra} onSubmit={salvarOutra}>
              <label>
                O que você comeu
                <input
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  placeholder="ex.: omelete com legumes"
                  autoFocus
                />
              </label>
              <label>
                kcal (aproximado)
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={5000}
                  value={kcalTexto}
                  onChange={(e) => setKcalTexto(e.target.value)}
                  placeholder="350"
                />
              </label>
              <div className={s.botoes}>
                <button type="submit" className={s.principal} disabled={!texto.trim() || kcalTexto === ''}>
                  Salvar
                </button>
                <button type="button" className={s.secundario} onClick={() => setOutra(false)}>
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            <div className={`${s.botoes} ${s.tres}`}>
              <button
                type="button"
                className={`${s.secundario} ${registro?.tipo === 'trocas' ? s.ativo : ''}`}
                onClick={() => {
                  setOutra(false)
                  setTrocas(itensDoRegistro(registro, refeicao))
                }}
              >
                Montar com trocas
              </button>
              <button type="button" className={s.secundario} onClick={() => setOutra(true)}>
                Comi outra coisa
              </button>
              <button
                type="button"
                className={`${s.secundario} ${registro?.tipo === 'pulei' ? s.ativo : ''}`}
                onClick={() => onRegistrar(registroPulei(data, refeicao))}
              >
                Pulei
              </button>
            </div>
          )}

          {registro && (
            <button type="button" className={s.desfazer} onClick={onDesfazer}>
              apagar o registro desta refeição
            </button>
          )}
        </div>
      )}
    </section>
  )
}
