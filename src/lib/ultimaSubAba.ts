/* Guarda, por aba, a última sub-aba aberta — Fitness volta direto em
   Treinos se é lá que você vive. É só conveniência: sem armazenamento
   (aba anônima, bloqueio do navegador) abre na primeira sub-aba. */

const PREFIXO = 'nav.ultima.'

export function lerUltima(chave: string): string | null {
  try {
    return localStorage.getItem(PREFIXO + chave)
  } catch {
    return null
  }
}

export function guardarUltima(chave: string, caminho: string) {
  try {
    localStorage.setItem(PREFIXO + chave, caminho)
  } catch {
    // sem armazenamento: na próxima vez abre na primeira sub-aba
  }
}

/** a última guardada, se ainda existir entre as sub-abas; senão a primeira */
export function destinoInicial(salva: string | null, caminhos: string[]): string {
  return salva && caminhos.includes(salva) ? salva : caminhos[0]
}
