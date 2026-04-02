export interface DespesaFixa {
  uuid: string
  categoriaUuid: string
  categoriaNome: string
  categoriaIcone: string
  categoriaPaiNome: string | null
  categoriaPaiIcone: string | null
  valor: number
  diaVencimento: number
  descricao: string | null
  dataCriacao: string
}

export interface DespesaFixaPayload {
  categoriaUuid: string | null
  valor: number
  diaVencimento: number
}

// Faltou essa interface!
export interface DespesasFixasPaginadas {
  items: DespesaFixa[]
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
}
