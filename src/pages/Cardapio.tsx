/* =========================================================
   Cardápio — o plano alimentar e o que foi comido no dia

   Três visões numa sub-aba só: Dia (registrar), Plano (consultar)
   e Histórico (7 dias). A visão fica no endereço (?ver=plano) para
   o voltar do celular funcionar e dar pra salvar atalho.
   ========================================================= */

import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import BarraKcal from '../cardapio/BarraKcal'
import BlocosAgua from '../cardapio/BlocosAgua'
import CartaoRefeicao from '../cardapio/CartaoRefeicao'
import HistoricoView from '../cardapio/HistoricoView'
import PlanoView from '../cardapio/PlanoView'
import { useCardapioDia } from '../cardapio/useCardapioDia'
import {
  GARRAFA_ML,
  fmtKcal,
  minutosDoHorario,
  fmtLitros,
  refeicaoDaVez,
  registroPorRefeicao,
  totalAgua,
  totalKcal,
} from '../lib/cardapio'
import { chaveData, dataDaChave, dataLonga } from '../lib/datas'
import { useDiaAtual } from '../lib/useDiaAtual'
import s from '../cardapio/Cardapio.module.scss'

type Visao = 'dia' | 'plano' | 'historico'

const VISOES: { id: Visao; rotulo: string }[] = [
  { id: 'dia', rotulo: 'Dia' },
  { id: 'plano', rotulo: 'Plano' },
  { id: 'historico', rotulo: 'Histórico' },
]

function somarDias(chave: string, n: number) {
  const d = dataDaChave(chave)
  d.setDate(d.getDate() + n)
  return chaveData(d)
}

export default function Cardapio() {
  const [params, setParams] = useSearchParams()
  const visao: Visao = (['dia', 'plano', 'historico'] as const).find((v) => v === params.get('ver')) ?? 'dia'

  const hoje = useDiaAtual()
  const [data, setData] = useState(hoje)
  // virou o dia com a tela aberta em "hoje": acompanha
  const [hojeVisto, setHojeVisto] = useState(hoje)
  if (hoje !== hojeVisto) {
    setHojeVisto(hoje)
    if (data === hojeVisto) setData(hoje)
  }

  const c = useCardapioDia(data)

  // undefined = automático (abre a refeição da vez); string/null = escolha da pessoa
  const [aberta, setAberta] = useState<string | null | undefined>(undefined)
  useEffect(() => {
    setAberta(undefined)
  }, [data])

  // o "agora" só importa para achar a refeição da vez; um minuto de precisão basta
  const [agora, setAgora] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setAgora(new Date()), 60_000)
    return () => clearInterval(t)
  }, [])

  function trocarVisao(v: Visao) {
    setParams(v === 'dia' ? {} : { ver: v }, { replace: true })
  }

  const ehHoje = data === hoje
  const daVez = ehHoje ? refeicaoDaVez(c.plano, c.refeicoes, agora) : null
  const rotuloVez =
    daVez && agora.getHours() * 60 + agora.getMinutes() < minutosDoHorario(daVez.horario)
      ? 'PRÓXIMA'
      : 'AGORA'
  const abertaId = aberta === undefined ? (daVez?.id ?? null) : aberta
  const porRefeicao = registroPorRefeicao(c.refeicoes)
  const kcal = totalKcal(c.refeicoes)
  const aguaMl = totalAgua(c.agua)
  const restam = c.plano.tetoKcal - kcal

  return (
    <div className={s.page}>
      <nav className={s.visoes} aria-label="Visões do cardápio">
        {VISOES.map((v) => (
          <button
            key={v.id}
            type="button"
            className={`${s.visao} ${visao === v.id ? s.visaoAtiva : ''}`}
            aria-current={visao === v.id ? 'page' : undefined}
            onClick={() => trocarVisao(v.id)}
          >
            {v.rotulo}
          </button>
        ))}
      </nav>

      {c.erro && <div className={s.erro}>{c.erro}</div>}

      {visao === 'plano' && <PlanoView plano={c.plano} />}
      {visao === 'historico' && <HistoricoView plano={c.plano} hoje={hoje} />}

      {visao === 'dia' && (
        <div className={s.coluna}>
          <div className={s.navDia}>
            <button
              type="button"
              className={s.botaoRedondo}
              aria-label="Dia anterior"
              onClick={() => setData(somarDias(data, -1))}
            >
              ‹
            </button>
            <div className={s.dataAtual}>
              <b>{ehHoje ? 'Hoje' : data === somarDias(hoje, -1) ? 'Ontem' : 'Outro dia'}</b>
              <span>{dataLonga(dataDaChave(data))}</span>
            </div>
            <button
              type="button"
              className={s.botaoRedondo}
              aria-label="Próximo dia"
              disabled={ehHoje}
              onClick={() => setData(somarDias(data, 1))}
            >
              ›
            </button>
          </div>

          <section className={s.resumo}>
            <div className={s.linhaKcal}>
              <div>
                <span className={s.kcalGrande}>{fmtKcal(kcal)}</span>
                <span className={s.de}> / {fmtKcal(c.plano.tetoKcal)} kcal</span>
              </div>
              <span className={s.sub}>
                {restam >= 0 ? `restam ${fmtKcal(restam)}` : `${fmtKcal(-restam)} acima do teto`}
              </span>
            </div>
            <BarraKcal total={kcal} plano={c.plano} />
            <div className={s.divisor} />
            <div className={s.linhaAgua}>
              <div className={s.aguaInfo}>
                <span>
                  <b>Água</b>{' '}
                  <span className={s.sub}>
                    {fmtLitros(aguaMl)} de {fmtLitros(c.plano.metaAguaMl)}
                  </span>
                </span>
                <BlocosAgua totalMl={aguaMl} metaMl={c.plano.metaAguaMl} />
                {c.agua.length > 0 && (
                  <button type="button" className={s.desfazer} onClick={() => void c.desfazerAgua()}>
                    desfazer a última
                  </button>
                )}
              </div>
              <button type="button" className={s.botaoAgua} onClick={() => void c.beber(GARRAFA_ML)}>
                +{GARRAFA_ML} ml
              </button>
            </div>
          </section>

          {c.carregando && c.refeicoes.length === 0 ? (
            <div className={s.carregando}>Carregando...</div>
          ) : (
            c.plano.refeicoes.map((r) => (
              <CartaoRefeicao
                key={`${data}-${r.id}`}
                data={data}
                refeicao={r}
                registro={porRefeicao.get(r.id)}
                aberta={abertaId === r.id}
                daVez={daVez?.id === r.id}
                rotuloVez={rotuloVez}
                onAlternar={() => setAberta(abertaId === r.id ? null : r.id)}
                onRegistrar={(reg) => {
                  void c.registrar(reg)
                  // registrou: fecha e deixa a próxima da vez abrir sozinha
                  setAberta(undefined)
                }}
                onDesfazer={() => void c.desfazerRefeicao(r.id)}
              />
            ))
          )}
        </div>
      )}
    </div>
  )
}
