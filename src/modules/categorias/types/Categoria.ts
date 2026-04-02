export interface CategoriaTree {
  uuid: string
  nome: string
  icone: string
  tipo: 'E' | 'S'
  itens: CategoriaTree[] // A API chama as subcategorias de "itens"
}

export interface CategoriasGroupedResponse {
  receitas: CategoriaTree[]
  despesas: CategoriaTree[]
}
