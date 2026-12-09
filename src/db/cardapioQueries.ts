/* =========================================================
   cardapioQueries — plano, refeições e água no Supabase

   Refeição: uma linha por refeição por dia, gravada com upsert. O
   upsert substitui a linha inteira, e aqui é o certo: trocar de
   opção, pular ou "comi outra coisa" é sempre a refeição toda.

   Água: cada toque é um insert, e o total é a soma. Dois aparelhos
   tocando ao mesmo tempo viram duas linhas, nunca uma conta perdida.
   ========================================================= */

import type { Item, Plano, RegistroAgua, RegistroRefeicao, TipoRegistro } from '../lib/cardapio'
import { PLANO_PADRAO } from '../lib/planoPadrao'
import { supabase, uid } from '../lib/supabase'

type RefeicaoRow = {
  data: string
  refeicao: string
  tipo: TipoRegistro
  opcao_id: string | null
  descricao: string | null
  kcal: number
  itens: Item[] | null
}

type AguaRow = { id: number; data: string; ml: number; criado_em: string }

function checar<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message)
  return res.data
}

const paraRefeicao = (r: RefeicaoRow): RegistroRefeicao => ({
  data: r.data,
  refeicao: r.refeicao,
  tipo: r.tipo,
  opcaoId: r.opcao_id,
  descricao: r.descricao ?? '',
  kcal: r.kcal ?? 0,
  itens: r.itens ?? null,
})

const paraAgua = (r: AguaRow): RegistroAgua => ({
  id: r.id,
  data: r.data,
  ml: r.ml,
  criadoEm: r.criado_em,
})

/** o plano salvo, ou o do PDF enquanto ninguém editou */
export async function getPlano(): Promise<Plano> {
  const row = checar(
    await supabase.from('cardapio_plano').select('plano').maybeSingle(),
  ) as { plano: Plano } | null
  // um plano salvo no formato antigo (opções sem itens) não serve mais
  const ok = row?.plano?.refeicoes?.every((r) => r.opcoes.every((o) => Array.isArray(o.itens)))
  return row?.plano && ok ? { ...PLANO_PADRAO, ...row.plano } : PLANO_PADRAO
}

/** o PostgREST devolve no máximo 1000 linhas por vez; a exportação passa disso */
const PAGINA = 1000

/** refeições registradas entre duas datas, inclusive */
export async function getRefeicoes(de: string, ate: string): Promise<RegistroRefeicao[]> {
  const saida: RegistroRefeicao[] = []
  for (let inicio = 0; ; inicio += PAGINA) {
    const rows =
      (checar(
        await supabase
          .from('refeicoes_dia')
          .select('data, refeicao, tipo, opcao_id, descricao, kcal, itens')
          .gte('data', de)
          .lte('data', ate)
          .order('data', { ascending: true })
          .order('refeicao', { ascending: true })
          .range(inicio, inicio + PAGINA - 1),
      ) as RefeicaoRow[] | null) ?? []
    saida.push(...rows.map(paraRefeicao))
    if (rows.length < PAGINA) return saida
  }
}

export async function salvarRefeicao(r: RegistroRefeicao): Promise<void> {
  checar(
    await supabase.from('refeicoes_dia').upsert(
      {
        user_id: await uid(),
        data: r.data,
        refeicao: r.refeicao,
        tipo: r.tipo,
        opcao_id: r.opcaoId,
        descricao: r.descricao,
        kcal: r.kcal,
        itens: r.itens ?? null,
      },
      { onConflict: 'user_id,data,refeicao' },
    ),
  )
}

export async function apagarRefeicao(data: string, refeicao: string): Promise<void> {
  checar(await supabase.from('refeicoes_dia').delete().eq('data', data).eq('refeicao', refeicao))
}

export async function getAgua(de: string, ate: string): Promise<RegistroAgua[]> {
  const saida: RegistroAgua[] = []
  for (let inicio = 0; ; inicio += PAGINA) {
    const rows =
      (checar(
        await supabase
          .from('agua_registros')
          .select('id, data, ml, criado_em')
          .gte('data', de)
          .lte('data', ate)
          .order('criado_em', { ascending: true })
          .order('id', { ascending: true })
          .range(inicio, inicio + PAGINA - 1),
      ) as AguaRow[] | null) ?? []
    saida.push(...rows.map(paraAgua))
    if (rows.length < PAGINA) return saida
  }
}

export async function adicionarAgua(data: string, ml: number): Promise<RegistroAgua> {
  const row = checar(
    await supabase
      .from('agua_registros')
      .insert({ user_id: await uid(), data, ml })
      .select('id, data, ml, criado_em')
      .single(),
  ) as AguaRow
  return paraAgua(row)
}

export async function apagarAgua(id: number): Promise<void> {
  checar(await supabase.from('agua_registros').delete().eq('id', id))
}

/** tudo, para a exportação em /dados */
export async function todasRefeicoes(): Promise<RegistroRefeicao[]> {
  return getRefeicoes('2000-01-01', '2099-12-31')
}

export async function todaAgua(): Promise<RegistroAgua[]> {
  return getAgua('2000-01-01', '2099-12-31')
}
