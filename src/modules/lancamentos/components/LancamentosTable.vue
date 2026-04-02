<template>
  <div
    class="bg-[#18181b] border border-[#27272a] rounded-xl shadow-lg flex flex-col overflow-hidden"
  >
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="border-b border-[#27272a] text-[10px] uppercase tracking-widest text-gray-500">
            <th class="p-4 font-semibold">Data</th>
            <th class="p-4 font-semibold">Categoria</th>
            <th class="p-4 font-semibold">Subcategoria</th>
            <th class="p-4 font-semibold">Descrição</th>
            <th class="p-4 font-semibold text-right">Valor</th>
            <th class="p-4 font-semibold text-center">Ações</th>
          </tr>
        </thead>
        <tbody class="text-sm">
          <tr v-if="isLoading" class="border-b border-[#27272a]">
            <td colspan="6" class="p-8 text-center text-gray-400 animate-pulse">
              Carregando lançamentos...
            </td>
          </tr>

          <tr v-else-if="items.length === 0" class="border-b border-[#27272a]">
            <td colspan="6" class="p-8 text-center text-gray-500">
              Nenhum lançamento encontrado para este período.
            </td>
          </tr>

          <tr
            v-else
            v-for="item in items"
            :key="item.uuid"
            class="border-b border-[#27272a] hover:bg-[#27272a]/50 transition-colors group"
          >
            <td class="p-4 text-gray-400">{{ formatarData(item.data) }}</td>

            <td class="p-4">
              <div class="flex items-center gap-2 text-white font-medium">
                <component
                  :is="getIcon(item.categoriaPaiIcone || item.categoriaIcone)"
                  class="w-4 h-4 text-[#818cf8] shrink-0"
                />
                {{ item.categoriaPaiNome || item.categoriaNome }}
              </div>
            </td>

            <td class="p-4 text-gray-400">
              <div class="flex items-center gap-2" v-if="item.categoriaPaiNome">
                <component
                  :is="getIcon(item.categoriaIcone)"
                  class="w-3.5 h-3.5 text-gray-500 shrink-0"
                />
                {{ item.categoriaNome }}
              </div>
              <span v-else class="text-gray-600">---</span>
            </td>

            <td class="p-4 text-gray-400 truncate max-w-50" :title="item.descricao">
              {{ item.descricao || '---' }}
            </td>
            <td
              class="p-4 text-right font-bold"
              :class="item.tipo === 'E' ? 'text-emerald-500' : 'text-red-500'"
            >
              {{ item.tipo === 'E' ? '+ ' : '- ' }}{{ formatarMoeda(item.valor) }}
            </td>
            <td class="p-4 text-center">
              <div class="flex items-center justify-center gap-3 transition-opacity">
                <button
                  @click="$emit('edit', item)"
                  class="hover:scale-110 transition-transform text-lg"
                  title="Editar"
                >
                  ✏️
                </button>
                <button
                  @click="$emit('delete', item)"
                  class="hover:scale-110 transition-transform text-lg"
                  title="Excluir"
                >
                  🗑️
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="p-4 border-t border-[#27272a] flex items-center justify-center gap-4 bg-[#18181b]">
      <button
        @click="$emit('page-change', currentPage - 1)"
        :disabled="currentPage === 1 || isLoading"
        class="text-xs font-bold text-gray-500 hover:text-white disabled:opacity-50 disabled:hover:text-gray-500 uppercase tracking-wider transition-colors"
      >
        Anterior
      </button>

      <div class="bg-[#27272a] px-3 py-1 rounded-md text-xs font-medium text-gray-300">
        <span class="text-white">{{ currentPage }}</span> de {{ totalPages || 1 }}
      </div>

      <button
        @click="$emit('page-change', currentPage + 1)"
        :disabled="currentPage >= totalPages || isLoading"
        class="text-xs font-bold text-gray-500 hover:text-white disabled:opacity-50 disabled:hover:text-gray-500 uppercase tracking-wider transition-colors"
      >
        Próximo
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { type Component } from 'vue'
import * as LucideIcons from 'lucide-vue-next'
import type { Lancamento } from '../types/Lancamento'

defineProps<{
  items: Lancamento[]
  isLoading: boolean
  currentPage: number
  totalPages: number
}>()

defineEmits<{
  (e: 'page-change', page: number): void
  (e: 'edit', item: Lancamento): void
  (e: 'delete', item: Lancamento): void
}>()

const formatarMoeda = (valor: number) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor || 0)
}

const formatarData = (dataIso: string) => {
  if (!dataIso) return '---'
  const data = new Date(dataIso)
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(data)
}

const toPascalCase = (str: string) => {
  if (!str) return 'Tag'
  return str
    .split(/[-_]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('')
}

const getIcon = (iconName: string): Component => {
  const pascalName = toPascalCase(iconName)
  const icon = LucideIcons[pascalName as keyof typeof LucideIcons]
  return (icon as Component) || (LucideIcons.Tag as Component)
}
</script>
