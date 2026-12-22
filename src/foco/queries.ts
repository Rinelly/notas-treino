import { supabase, uid } from "../lib/supabase";
import { separarTarefas } from "./agenda";
import { hojeChave } from "../lib/datas";
import {
  CONFIG_PADRAO,
  diaVazio,
  tipoSeguro,
  type Config,
  type Dia,
  type Tarefa,
  type TipoTarefa,
} from "./tipos";

function checar<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

type ConfigRow = {
  goal_hours: number | string;
  focus_min: number;
  short_min: number;
  long_min: number;
  long_every: number;
  sound: boolean;
  last_type: string | null;
  academia_dia?: number | null;
};

export async function getConfig(): Promise<Config> {
  const row = checar(
    await supabase.from("settings").select("*").maybeSingle(),
  ) as ConfigRow | null;

  if (!row) return { ...CONFIG_PADRAO };

  return {
    metaHoras: Number(row.goal_hours) || CONFIG_PADRAO.metaHoras,
    focoMin: row.focus_min ?? CONFIG_PADRAO.focoMin,
    curtaMin: row.short_min ?? CONFIG_PADRAO.curtaMin,
    longaMin: row.long_min ?? CONFIG_PADRAO.longaMin,
    longaCada: row.long_every ?? CONFIG_PADRAO.longaCada,
    som: row.sound ?? CONFIG_PADRAO.som,
    ultimoTipo: tipoSeguro(row.last_type),
    academiaDia: row.academia_dia ?? null,
  };
}

export async function salvarConfig(c: Config) {
  checar(
    await supabase.from("settings").upsert(
      {
        user_id: await uid(),
        goal_hours: c.metaHoras,
        focus_min: c.focoMin,
        short_min: c.curtaMin,
        long_min: c.longaMin,
        long_every: c.longaCada,
        sound: c.som,
        last_type: c.ultimoTipo,
        academia_dia: c.academiaDia,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    ),
  );
}

type DiaRow = {
  date: string;
  seconds: number;
  seconds_work: number;
  seconds_study: number;
  pomodoros: number;
  note: string | null;
};

const COLUNAS_DIA =
  "date, seconds, seconds_work, seconds_study, pomodoros, note";

function paraDia(r: DiaRow): Dia {
  return {
    chave: r.date,
    seg: r.seconds ?? 0,
    segTrabalho: r.seconds_work ?? 0,
    segEstudo: r.seconds_study ?? 0,
    pomodoros: r.pomodoros ?? 0,
    nota: r.note ?? "",
  };
}

export async function getDia(chave: string): Promise<Dia> {
  const row = checar(
    await supabase
      .from("days")
      .select(COLUNAS_DIA)
      .eq("date", chave)
      .maybeSingle(),
  ) as DiaRow | null;
  return row ? paraDia(row) : diaVazio(chave);
}

export async function getDias(de: string, ate: string): Promise<Dia[]> {
  const rows =
    (checar(
      await supabase
        .from("days")
        .select(COLUNAS_DIA)
        .gte("date", de)
        .lte("date", ate),
    ) as DiaRow[] | null) ?? [];
  return rows.map(paraDia);
}

/**
 * Soma no dia em vez de sobrescrever.
 *
 * A gravação antiga mandava o TOTAL (`seconds = 7200`), e aí dois
 * aparelhos no mesmo dia se apagavam: o último a salvar vencia.
 * Agora vai só o pedaço acumulado e quem soma é o Postgres, na
 * função `registrar_dia` (supabase/migracao-somar-dia.sql).
 *
 * `nota` só é enviada quando muda: texto não se soma, e mandar
 * junto com tempo faria uma aba antiga apagar o que a outra
 * escreveu.
 *
 * Devolve o dia já somado, como está no servidor.
 */
export async function somarNoDia(
  chave: string,
  pedaco: { seg: number; segTrabalho: number; segEstudo: number; pomodoros: number },
  nota?: string,
): Promise<Dia> {
  const { data, error } = await supabase
    .rpc("registrar_dia", {
      p_data: chave,
      p_seg: Math.round(pedaco.seg),
      p_seg_trab: Math.round(pedaco.segTrabalho),
      p_seg_est: Math.round(pedaco.segEstudo),
      p_pom: Math.round(pedaco.pomodoros),
      p_nota: nota ?? null,
    })
    .single();

  if (error) throw new Error(error.message);
  return paraDia(data as DiaRow);
}

type TarefaRow = {
  id: string;
  name: string;
  type: string | null;
  done: boolean;
  pomodoros: number;
  date: string | null;
};

function paraTarefa(r: TarefaRow): Tarefa {
  return {
    id: r.id,
    nome: r.name,
    tipo: tipoSeguro(r.type),
    feita: r.done,
    pomodoros: r.pomodoros ?? 0,
    data: r.date,
  };
}

/**
 * Todas as tarefas, de qualquer dia. Tarefa antiga sem data ganha a
 * de hoje (e é gravada assim). Atrasadas NÃO têm a data reescrita:
 * a data de origem é o que mostra "de seg, 21" na lista de hoje.
 */
export async function getTarefas(): Promise<Tarefa[]> {
  const hoje = hojeChave();
  const rows =
    (checar(
      await supabase
        .from("tasks")
        .select("id, name, type, done, pomodoros, date")
        .order("created_at", { ascending: true }),
    ) as TarefaRow[] | null) ?? [];

  const todas = rows.map(paraTarefa);
  for (const t of todas) {
    if (!t.data) {
      t.data = hoje;
      void salvarTarefa(t).catch(() => {});
    }
  }
  return todas;
}

export async function getTarefasDeHoje(): Promise<Tarefa[]> {
  return separarTarefas(await getTarefas(), hojeChave()).hoje;
}

export async function salvarTarefa(t: Tarefa) {
  checar(
    await supabase.from("tasks").upsert(
      {
        id: t.id,
        user_id: await uid(),
        name: t.nome,
        type: t.tipo,
        done: t.feita,
        pomodoros: t.pomodoros,
        date: t.data,
      },
      { onConflict: "id" },
    ),
  );
}

export async function apagarTarefa(id: string) {
  checar(await supabase.from("tasks").delete().eq("id", id));
}

export function novaTarefa(nome: string, tipo: TipoTarefa, data: string = hojeChave()): Tarefa {
  return {
    id: crypto.randomUUID(),
    nome: nome.trim().slice(0, 200),
    tipo,
    feita: false,
    pomodoros: 0,
    data,
  };
}
