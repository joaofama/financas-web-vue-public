export interface ResumoMensal {
  saldoInicial: number
  totalReceitas: number
  totalDespesas: number
  saldoAtual: number
}

export interface CategoriaPrincipal {
  name: string
  y: number
  drilldown: string
}

export interface DespesaFixaItem {
  nome: string
  icone: string // Ex: 'file-text', 'wifi'
  diaVencimento: number
  valor: number
}

export interface DespesasFixas {
  itens: DespesaFixaItem[]
  total: number
}

export interface ComparativoAnual {
  labels: string[]
  receitas: number[]
  despesas: number[]
}

export interface OrcamentoResumo {
  receitasReal: number
  receitasPrevisto: number
  receitasRestante: number
  receitasPercentual: number
  gastosReal: number
  gastosPrevisto: number
  gastosRestante: number
  gastosPercentual: number
  saldoReal: number
  saldoPrevisto: number
  saldoRestante: number
  saldoPercentual: number
  percentualComprometido: number
  mensagemComprometimento: string
}

export interface OrcamentoCategoria {
  categoriaUuid: string
  nome: string
  icone: string
  tipo: string
  valorPrevisto: number
  valorGasto: number
  saldoRestante: number
  percentualConsumido: number
  status: string
}

export interface OrcamentoDashboard {
  resumo: OrcamentoResumo
  categorias: OrcamentoCategoria[]
  insights: string[]
}
