import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { DespesaFixa, DespesaFixaPayload, DespesasFixasPaginadas } from '../types/DespesaFixa'
// Importação corrigida com chaves {}
import { api } from '@/shared/http/api'

// Tipo para ajudar o TypeScript no catch sem usar 'any'
type ApiError = { response?: { data?: { message?: string } } }

export const useDespesasFixasStore = defineStore('despesasFixas', () => {
  // State
  const despesas = ref<DespesaFixa[]>([])
  const loading = ref<boolean>(false)
  const erro = ref<string | null>(null)

  // Paginação
  const paginaAtual = ref<number>(1)
  const totalPaginas = ref<number>(1)
  const totalItens = ref<number>(0)

  // Actions
  const carregarDespesas = async (page: number = 1, pageSize: number = 20) => {
    loading.value = true
    erro.value = null
    try {
      const response = await api.get<DespesasFixasPaginadas>(`/api/despesas-fixas`, {
        params: { page, pageSize },
      })

      despesas.value = response.data.items
      paginaAtual.value = response.data.page
      totalPaginas.value = response.data.totalPages
      totalItens.value = response.data.totalItems
    } catch (error) {
      console.error('Erro ao carregar despesas fixas:', error)
      const err = error as ApiError
      erro.value = err.response?.data?.message || 'Erro ao carregar os dados.'
    } finally {
      loading.value = false
    }
  }

  const criarDespesa = async (payload: DespesaFixaPayload) => {
    loading.value = true
    erro.value = null
    try {
      await api.post('/api/despesas-fixas', payload)
      await carregarDespesas(paginaAtual.value)
    } catch (error) {
      console.error('Erro ao criar despesa fixa:', error)
      const err = error as ApiError
      erro.value = err.response?.data?.message || 'Erro ao salvar os dados.'
      throw error
    } finally {
      loading.value = false
    }
  }

  const atualizarDespesa = async (uuid: string, payload: DespesaFixaPayload) => {
    loading.value = true
    erro.value = null
    try {
      await api.put(`/api/despesas-fixas/${uuid}`, payload)
      await carregarDespesas(paginaAtual.value)
    } catch (error) {
      console.error('Erro ao atualizar despesa fixa:', error)
      const err = error as ApiError
      erro.value = err.response?.data?.message || 'Erro ao atualizar os dados.'
      throw error
    } finally {
      loading.value = false
    }
  }

  const deletarDespesa = async (uuid: string) => {
    loading.value = true
    erro.value = null
    try {
      await api.delete(`/api/despesas-fixas/${uuid}`)
      await carregarDespesas(paginaAtual.value)
    } catch (error) {
      console.error('Erro ao deletar despesa fixa:', error)
      const err = error as ApiError
      erro.value = err.response?.data?.message || 'Erro ao excluir os dados.'
      throw error
    } finally {
      loading.value = false
    }
  }

  return {
    // State
    despesas,
    loading,
    erro,
    paginaAtual,
    totalPaginas,
    totalItens,

    // Actions
    carregarDespesas,
    criarDespesa,
    atualizarDespesa,
    deletarDespesa,
  }
})
