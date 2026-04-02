import { defineStore } from 'pinia'
import { ref } from 'vue'
import { api } from '@/shared/http/api'
import type { Orcamento, OrcamentoPayload, CopiarOrcamentoPayload } from '../types/Orcamento'

type ApiError = { response?: { data?: { message?: string } } }

export const useOrcamentoStore = defineStore('orcamento', () => {
  const orcamentos = ref<Orcamento[]>([])
  const isLoading = ref(false)
  const erro = ref<string | null>(null)

  const carregarOrcamentos = async (ano: number, mes: number) => {
    isLoading.value = true
    erro.value = null
    try {
      const { data } = await api.get<Orcamento[]>(`/api/orcamentos/mensal?ano=${ano}&mes=${mes}`)
      orcamentos.value = data || []
    } catch (error) {
      console.error('Erro ao carregar orçamentos:', error)
      const err = error as ApiError
      erro.value = err.response?.data?.message || 'Erro ao carregar orçamentos.'
      orcamentos.value = []
    } finally {
      isLoading.value = false
    }
  }

  const criarOrcamento = async (payload: OrcamentoPayload) => {
    isLoading.value = true
    try {
      await api.post('/api/orcamentos', payload)
      await carregarOrcamentos(payload.ano, payload.mes)
    } catch (error) {
      console.error('Erro ao criar orçamento:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const atualizarOrcamento = async (uuid: string, payload: OrcamentoPayload) => {
    isLoading.value = true
    try {
      await api.put(`/api/orcamentos/${uuid}`, payload)
      await carregarOrcamentos(payload.ano, payload.mes)
    } catch (error) {
      console.error('Erro ao atualizar orçamento:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const deletarOrcamento = async (uuid: string, ano: number, mes: number) => {
    isLoading.value = true
    try {
      await api.delete(`/api/orcamentos/${uuid}`)
      await carregarOrcamentos(ano, mes)
    } catch (error) {
      console.error('Erro ao deletar orçamento:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const copiarMes = async (payload: CopiarOrcamentoPayload) => {
    isLoading.value = true
    try {
      await api.post('/api/orcamentos/copiar', payload)
      await carregarOrcamentos(payload.anoDestino, payload.mesDestino)
    } catch (error) {
      console.error('Erro ao copiar mês:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  return {
    orcamentos,
    isLoading,
    erro,
    carregarOrcamentos,
    criarOrcamento,
    atualizarOrcamento,
    deletarOrcamento,
    copiarMes,
  }
})
