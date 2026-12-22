/* faltasQueries — o motivo de cada dia sem academia, no Supabase */

import type { Falta } from '../lib/frequencia'
import { supabase, uid } from '../lib/supabase'

function checar<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message)
  return res.data
}

/** data → falta, entre duas datas inclusive */
export async function getFaltas(de: string, ate: string): Promise<Map<string, Falta>> {
  const rows =
    (checar(
      await supabase.from('faltas_academia').select('data, motivo, nota').gte('data', de).lte('data', ate),
    ) as Falta[] | null) ?? []
  return new Map(rows.map((r) => [r.data, { data: r.data, motivo: r.motivo, nota: r.nota }]))
}

/** registrar de novo o mesmo dia troca o motivo */
export async function salvarFalta(f: Falta): Promise<void> {
  checar(
    await supabase
      .from('faltas_academia')
      .upsert(
        { user_id: await uid(), data: f.data, motivo: f.motivo, nota: f.nota?.trim() || null },
        { onConflict: 'user_id,data' },
      ),
  )
}

export async function apagarFalta(data: string): Promise<void> {
  checar(await supabase.from('faltas_academia').delete().eq('data', data))
}
