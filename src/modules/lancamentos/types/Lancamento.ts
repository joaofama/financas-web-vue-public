export interface Lancamento {
  uuid: string
  valor: number
  data: string
  tipo: 'E' | 'S'
  descricao?: string
  categoriaUuid: string
  categoriaNome: string
  categoriaIcone: string
  categoriaPaiUuid?: string
  categoriaPaiNome?: string
  categoriaPaiIcone?: string
}

export interface LancamentoResumo {
  saldoInicial: number
  totalReceitas: number
  totalDespesas: number
  saldoAtual: number
}

export interface LancamentoPaginado {
  items: Lancamento[]
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
}
