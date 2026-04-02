import { defineStore } from 'pinia'
import { ref } from 'vue'
import { api } from '@/shared/http/api'
import type { CategoriaTree, CategoriasGroupedResponse } from '../types/Categoria'

export const useCategoriaStore = defineStore('categoria', () => {
  // Estado (Cache) dividido como a API manda
  const receitas = ref<CategoriaTree[]>([])
  const despesas = ref<CategoriaTree[]>([])

  const isLoading = ref(false)
  const isLoaded = ref(false) // Flag para saber se já buscamos no login

  // Ação para buscar dados com cache
  const fetchCategoriasTree = async (forceRefresh = false) => {
    // Se já carregou no login e não estamos forçando, retorna instantaneamente
    if (isLoaded.value && !forceRefresh) return

    isLoading.value = true
    try {
      const { data } = await api.get<CategoriasGroupedResponse>('/api/categorias/tree-grouped')
      receitas.value = data.receitas || []
      despesas.value = data.despesas || []
      isLoaded.value = true
    } catch (error) {
      console.error('Erro ao buscar árvore de categorias:', error)
    } finally {
      isLoading.value = false
    }
  }

  const invalidateCache = () => {
    isLoaded.value = false
    receitas.value = []
    despesas.value = []
  }

  return {
    receitas,
    despesas,
    isLoading,
    isLoaded,
    fetchCategoriasTree,
    invalidateCache,
  }
})
