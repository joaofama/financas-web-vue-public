export interface Orcamento {
  uuid: string
  categoriaUuid: string
  categoriaNome: string
  categoriaIcone: string
  tipo: 'E' | 'S' // 'E' = Receita/Entrada, 'S' = Despesa/Saída
  valor: number
}

export interface OrcamentoPayload {
  categoriaUuid: string
  ano: number
  mes: number
  tipo: 'E' | 'S'
  valor: number
}

export interface CopiarOrcamentoPayload {
  anoOrigem: number
  mesOrigem: number
  anoDestino: number
  mesDestino: number
}
