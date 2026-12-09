/* =========================================================
   cardapio — as regras do cardápio e da água, sem banco e sem tela

   Tudo aqui é função pura, para dar pra testar: quanto já comeu,
   qual é a refeição da vez, como fica a semana.
   ========================================================= */

/** um alimento da opção, com as kcal dele (os números entre parênteses do PDF) */
export interface Item {
  nome: string
  kcal: number
}

export interface Opcao {
  /** fica gravado em cada registro: não renomear um id que já existe */
  id: string
  itens: Item[]
  /** os itens em texto corrido, como no PDF */
  descricao: string
  /** a soma dos itens */
  kcal: number
}

export interface Refeicao {
  id: string
  nome: string
  /** 'HH:MM' */
  horario: string
  opcoes: Opcao[]
}

export interface Plano {
  tetoKcal: number
  /** onde qualquer combinação do plano cai */
  faixaKcal: [number, number]
  metaAguaMl: number
  restricoes: string[]
  intro: string
  refeicoes: Refeicao[]
  pontos: { titulo: string; texto: string }[]
  rodape: string
}

/** plano: uma opção inteira · trocas: itens de opções diferentes */
export type TipoRegistro = 'plano' | 'trocas' | 'outro' | 'pulei'

export interface RegistroRefeicao {
  data: string
  refeicao: string
  tipo: TipoRegistro
  opcaoId: string | null
  /** cópia do texto do dia: o histórico não muda quando o plano mudar */
  descricao: string
  kcal: number
  /** cópia dos itens, quando veio do plano ou de trocas */
  itens?: Item[] | null
}

export interface RegistroAgua {
  id: number
  data: string
  ml: number
  criadoEm: string
}

/** uma garrafa: o tamanho do botão +500 ml */
export const GARRAFA_ML = 500

export function totalKcal(registros: RegistroRefeicao[]): number {
  return registros.reduce((a, r) => a + (r.tipo === 'pulei' ? 0 : r.kcal), 0)
}

export function totalAgua(registros: RegistroAgua[]): number {
  return registros.reduce((a, r) => a + r.ml, 0)
}

export function garrafasFaltando(totalMl: number, metaMl: number, garrafa = GARRAFA_ML): number {
  return Math.max(0, Math.ceil((metaMl - totalMl) / garrafa))
}

export function minutosDoHorario(h: string): number {
  const [hh, mm] = h.split(':').map(Number)
  return hh * 60 + (mm || 0)
}

export function registroPorRefeicao(registros: RegistroRefeicao[]): Map<string, RegistroRefeicao> {
  return new Map(registros.map((r) => [r.refeicao, r]))
}

/**
 * A refeição da vez: a primeira ainda sem registro cuja janela não
 * acabou. A janela de cada uma vai do seu horário até o horário da
 * seguinte (a última, até a meia-noite). Assim, às 15h40 com o café
 * esquecido, a da vez é o lanche da tarde — o café segue pendente
 * na lista, mas não fica pedindo atenção o dia inteiro.
 */
export function refeicaoDaVez(
  plano: Plano,
  registros: RegistroRefeicao[],
  agora: Date,
): Refeicao | null {
  const feitas = registroPorRefeicao(registros)
  const minutos = agora.getHours() * 60 + agora.getMinutes()
  const rs = plano.refeicoes
  for (let i = 0; i < rs.length; i++) {
    if (feitas.has(rs[i].id)) continue
    const fim = i + 1 < rs.length ? minutosDoHorario(rs[i + 1].horario) : 24 * 60
    if (minutos < fim) return rs[i]
  }
  return null
}

export function faixaDaRefeicao(r: Refeicao): [number, number] | null {
  if (r.opcoes.length === 0) return null
  const ks = r.opcoes.map((o) => o.kcal)
  return [Math.min(...ks), Math.max(...ks)]
}

/** 1800 → '1.800' (sem depender do Intl do aparelho) */
export function fmtKcal(n: number): string {
  const s = String(Math.round(n))
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

/** 1500 → '1,5 L', 3000 → '3 L' */
export function fmtLitros(ml: number): string {
  const l = Math.round(ml / 100) / 10
  return `${String(l).replace('.', ',')} L`
}

/* ---------- itens e trocas ---------- */

export function descricaoDosItens(itens: Item[]): string {
  return itens.map((i) => i.nome).join(' + ')
}

export function somaItens(itens: Item[]): number {
  return itens.reduce((a, i) => a + i.kcal, 0)
}

/** monta a opção a partir dos itens: texto e total saem deles, nunca desencontram */
export function opcao(id: string, itens: Item[]): Opcao {
  return { id, itens, descricao: descricaoDosItens(itens), kcal: somaItens(itens) }
}

const chaveItem = (i: Item) => `${i.nome}|${i.kcal}`

/**
 * Todos os alimentos que aparecem nas opções de uma refeição, sem
 * repetir (o azeite está em quase todas), na ordem em que aparecem.
 * É o cardápio de onde saem as trocas.
 */
export function itensDaRefeicao(r: Refeicao): Item[] {
  const vistos = new Set<string>()
  const saida: Item[] = []
  for (const o of r.opcoes) {
    for (const i of o.itens) {
      const k = chaveItem(i)
      if (!vistos.has(k)) {
        vistos.add(k)
        saida.push(i)
      }
    }
  }
  return saida
}

/** os itens já marcados numa refeição registrada, para reabrir as trocas */
export function itensDoRegistro(reg: RegistroRefeicao | undefined, r: Refeicao): Item[] {
  if (!reg || reg.tipo === 'pulei' || reg.tipo === 'outro') return []
  if (reg.itens?.length) return reg.itens
  return r.opcoes.find((o) => o.id === reg.opcaoId)?.itens ?? []
}

export function mesmoItem(a: Item, b: Item): boolean {
  return chaveItem(a) === chaveItem(b)
}

/* ---------- registros a partir de uma escolha ---------- */

export function registroDaOpcao(data: string, refeicao: Refeicao, opcao: Opcao): RegistroRefeicao {
  return {
    data,
    refeicao: refeicao.id,
    tipo: 'plano',
    opcaoId: opcao.id,
    descricao: opcao.descricao,
    kcal: opcao.kcal,
    itens: opcao.itens,
  }
}

/**
 * Refeição montada com trocas. Se os itens escolhidos forem
 * exatamente os de uma opção, ela vira essa opção: não há troca.
 */
export function registroTrocas(data: string, refeicao: Refeicao, itens: Item[]): RegistroRefeicao {
  const igual = refeicao.opcoes.find(
    (o) => o.itens.length === itens.length && o.itens.every((i) => itens.some((x) => mesmoItem(x, i))),
  )
  if (igual) return registroDaOpcao(data, refeicao, igual)
  return {
    data,
    refeicao: refeicao.id,
    tipo: 'trocas',
    opcaoId: null,
    descricao: descricaoDosItens(itens),
    kcal: somaItens(itens),
    itens,
  }
}

export function registroOutro(
  data: string,
  refeicao: Refeicao,
  descricao: string,
  kcal: number,
): RegistroRefeicao {
  return {
    data,
    refeicao: refeicao.id,
    tipo: 'outro',
    opcaoId: null,
    descricao: descricao.trim(),
    kcal: Math.max(0, Math.round(kcal)),
    itens: null,
  }
}

export function registroPulei(data: string, refeicao: Refeicao): RegistroRefeicao {
  return { data, refeicao: refeicao.id, tipo: 'pulei', opcaoId: null, descricao: '', kcal: 0, itens: null }
}

/* ---------- histórico ---------- */

export interface DiaResumo {
  chave: string
  kcal: number
  aguaMl: number
  /** refeições comidas (do plano ou outra coisa) */
  comidas: number
  puladas: number
  /** quantas refeições têm algum registro, pulada inclusive */
  registradas: number
}

/**
 * Um resumo por dia, na ordem das chaves, com dia sem nada valendo
 * zero. O banco só devolve os dias que existem, por isso a série é
 * montada a partir das chaves e não dos registros.
 */
export function resumirDias(
  chaves: string[],
  refeicoes: RegistroRefeicao[],
  agua: RegistroAgua[],
): DiaResumo[] {
  const porDia = new Map<string, DiaResumo>(
    chaves.map((chave) => [chave, { chave, kcal: 0, aguaMl: 0, comidas: 0, puladas: 0, registradas: 0 }]),
  )
  for (const r of refeicoes) {
    const d = porDia.get(r.data)
    if (!d) continue
    d.registradas++
    if (r.tipo === 'pulei') d.puladas++
    else {
      d.comidas++
      d.kcal += r.kcal
    }
  }
  for (const a of agua) {
    const d = porDia.get(a.data)
    if (d) d.aguaMl += a.ml
  }
  return chaves.map((c) => porDia.get(c)!)
}

/**
 * Média de kcal só dos dias que já acabaram e têm alguma refeição
 * comida: hoje ainda está pela metade, e um dia sem registro nenhum
 * é esquecimento, não jejum — os dois puxariam a média pra baixo.
 */
export function mediaKcal(dias: DiaResumo[], hoje: string): { media: number | null; dias: number } {
  const validos = dias.filter((d) => d.chave < hoje && d.comidas > 0)
  if (validos.length === 0) return { media: null, dias: 0 }
  const soma = validos.reduce((a, d) => a + d.kcal, 0)
  return { media: Math.round(soma / validos.length), dias: validos.length }
}

export function diasNaMetaDeAgua(dias: DiaResumo[], metaMl: number): number {
  return dias.filter((d) => d.aguaMl >= metaMl).length
}
