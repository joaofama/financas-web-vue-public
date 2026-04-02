import { defineStore } from 'pinia'
import { ref } from 'vue'
import { api } from '@/shared/http/api'

export const useRelatoriosStore = defineStore('relatorios', () => {
  const isLoading = ref(false)

  // Função genérica para baixar o PDF
  const baixarRelatorio = async (endpoint: string, nomePadrao: string) => {
    isLoading.value = true
    try {
      // É crucial passar o responseType como 'blob' para arquivos
      const response = await api.get(endpoint, { responseType: 'blob' })

      // Cria um objeto Blob com o PDF retornado
      const blob = new Blob([response.data], { type: 'application/pdf' })

      // Cria um link temporário na memória do navegador
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url

      // Tenta extrair o nome do arquivo do header 'content-disposition', se não conseguir usa o padrão
      const contentDisposition = response.headers['content-disposition']
      let nomeArquivo = nomePadrao

      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^"]+)"?/)
        if (match && match[1]) {
          nomeArquivo = match[1]
        }
      }

      link.setAttribute('download', nomeArquivo)
      document.body.appendChild(link)
      link.click()

      // Limpeza
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Erro ao gerar relatório:', error)
      alert('Ocorreu um erro ao tentar gerar o relatório.')
    } finally {
      isLoading.value = false
    }
  }

  // Endpoints Específicos
  const gerarTransacoesPorPeriodo = (inicio: string, fim: string) => {
    // Tira os traços da data para o nome do arquivo ficar mais limpo
    const dataIni = inicio.replace(/-/g, '')
    const dataFim = fim.replace(/-/g, '')
    return baixarRelatorio(
      `/api/relatorios/transacoes?inicio=${inicio}&fim=${fim}`,
      `relatorio_transacoes_${dataIni}_a_${dataFim}.pdf`,
    )
  }

  const gerarDespesasPorCategoria = (inicio: string, fim: string) => {
    const dataIni = inicio.replace(/-/g, '')
    const dataFim = fim.replace(/-/g, '')
    return baixarRelatorio(
      `/api/relatorios/despesas-categoria?inicio=${inicio}&fim=${fim}`,
      `relatorio_despesas_categoria_${dataIni}_a_${dataFim}.pdf`,
    )
  }

  const gerarAnualDespesas = (ano: number) => {
    return baixarRelatorio(`/api/relatorios/anual/${ano}`, `relatorio_anual_despesas_${ano}.pdf`)
  }

  const gerarEvolucaoFinanceira = (ano: number) => {
    return baixarRelatorio(
      `/api/relatorios/evolucao-financeira/${ano}`,
      `relatorio_evolucao_${ano}.pdf`,
    )
  }

  const gerarOrcamentoAnual = (ano: number) => {
    return baixarRelatorio(
      `/api/relatorios/orcamento-anual/${ano}`,
      `relatorio_orcamento_${ano}.pdf`,
    )
  }

  return {
    isLoading,
    gerarTransacoesPorPeriodo,
    gerarDespesasPorCategoria,
    gerarAnualDespesas,
    gerarEvolucaoFinanceira,
    gerarOrcamentoAnual,
  }
})
