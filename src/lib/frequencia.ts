/* =========================================================
   frequencia — dias ativos na academia e os dias que contam

   Dia POSSÍVEL: segunda a sexta que não é feriado. Sábado, domingo
   e feriado não entram na conta; treinar num deles é bônus (soma
   nos dias ativos, mas não aumenta os possíveis).

   Feriados: os nacionais (com Carnaval, Sexta-feira Santa e Corpus
   Christi, que mudam de data), os estaduais de Alagoas e os
   municipais de Maceió. Pontos facultativos (Quarta de Cinzas,
   véspera de Natal…) NÃO tiram o dia da conta.
   ========================================================= */

import { chaveData, dataDaChave } from './datas'

export const MOTIVOS = ['doente', 'cansaço', 'trabalho', 'viagem', 'compromisso', 'outro'] as const
export type Motivo = (typeof MOTIVOS)[number]

export interface Falta {
  data: string
  motivo: string
  nota: string | null
}

/** domingo de Páscoa (algoritmo de Meeus/Jones/Butcher) */
export function pascoa(ano: number): Date {
  const a = ano % 19
  const b = Math.floor(ano / 100)
  const c = ano % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const mes = Math.floor((h + l - 7 * m + 114) / 31)
  const dia = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(ano, mes - 1, dia)
}

const deslocar = (d: Date, dias: number) => {
  const x = new Date(d)
  x.setDate(x.getDate() + dias)
  return chaveData(x)
}

/** chave AAAA-MM-DD → nome do feriado */
export function feriadosDoAno(ano: number): Map<string, string> {
  const fixo = (mes: number, dia: number) => `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
  const p = pascoa(ano)
  return new Map<string, string>([
    // nacionais
    [fixo(1, 1), 'Confraternização Universal'],
    [deslocar(p, -48), 'Carnaval'],
    [deslocar(p, -47), 'Carnaval'],
    [deslocar(p, -2), 'Sexta-feira Santa'],
    [fixo(4, 21), 'Tiradentes'],
    [fixo(5, 1), 'Dia do Trabalho'],
    [deslocar(p, 60), 'Corpus Christi'],
    [fixo(9, 7), 'Independência'],
    [fixo(10, 12), 'Nossa Senhora Aparecida'],
    [fixo(11, 2), 'Finados'],
    [fixo(11, 15), 'Proclamação da República'],
    [fixo(11, 20), 'Consciência Negra'],
    [fixo(12, 25), 'Natal'],
    // Alagoas
    [fixo(6, 24), 'São João'],
    [fixo(6, 29), 'São Pedro'],
    [fixo(9, 16), 'Emancipação de Alagoas'],
    [fixo(11, 30), 'Dia do Evangélico'],
    // Maceió
    [fixo(8, 27), 'Nossa Senhora dos Prazeres'],
    [fixo(12, 8), 'Nossa Senhora da Conceição'],
  ])
}

const cache = new Map<number, Map<string, string>>()
export function feriado(chave: string): string | null {
  const ano = Number(chave.slice(0, 4))
  if (!cache.has(ano)) cache.set(ano, feriadosDoAno(ano))
  return cache.get(ano)!.get(chave) ?? null
}

/** segunda a sexta, fora feriado */
export function diaPossivel(chave: string): boolean {
  const dow = dataDaChave(chave).getDay()
  return dow >= 1 && dow <= 5 && feriado(chave) == null
}

function diasDoAno(ano: number): string[] {
  const saida: string[] = []
  for (let d = new Date(ano, 0, 1); d.getFullYear() === ano; d.setDate(d.getDate() + 1)) saida.push(chaveData(d))
  return saida
}

export interface ContagemAno {
  ano: number
  /** dias com treino no ano (sábado, domingo e feriado inclusive) */
  ativos: number
  /** seg a sex fora feriado, o ano todo */
  possiveisAno: number
  /** os possíveis que já passaram; hoje só entra se já treinou */
  possiveisAteHoje: number
  /** dias com treino até hoje (o mesmo que `ativos` enquanto o ano não acabou) */
  ativosAteHoje: number
  /** possíveis que já passaram sem treino e sem motivo */
  semMotivo: number
  /** faltas com motivo no ano */
  comMotivo: number
}

/**
 * `desde`: o primeiro dia que conta para "até hoje" e "sem motivo".
 * No ano em que o app começou a ser usado, os meses antes do
 * primeiro treino registrado não são falta — o app só não existia.
 */
export function contarAno(
  ano: number,
  ativos: Set<string>,
  faltas: Map<string, Falta>,
  hoje: string,
  desde: string = `${ano}-01-01`,
): ContagemAno {
  const dias = diasDoAno(ano)
  let possiveisAno = 0
  let possiveisAteHoje = 0
  let ativosAno = 0
  let ativosAteHoje = 0
  let semMotivo = 0
  let comMotivo = 0
  for (const d of dias) {
    const possivel = diaPossivel(d)
    const treinou = ativos.has(d)
    if (possivel) possiveisAno++
    if (treinou) ativosAno++
    if (d >= desde && (d < hoje || (d === hoje && treinou))) {
      if (possivel) possiveisAteHoje++
      if (treinou) ativosAteHoje++
    }
    // falta registrada e depois treinou no mesmo dia: vale o treino
    if (!treinou) {
      if (faltas.has(d)) comMotivo++
      else if (possivel && d < hoje && d >= desde) semMotivo++
    }
  }
  return { ano, ativos: ativosAno, possiveisAno, possiveisAteHoje, ativosAteHoje, semMotivo, comMotivo }
}

/** a frase da falta: "trabalho", ou o texto livre quando é "outro" */
export function textoDaFalta(f: Falta): string {
  return f.motivo === 'outro' && f.nota ? f.nota : f.motivo
}
