<template>
  <div class="p-6 text-white min-h-screen">
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-2xl font-bold flex items-center gap-2">
          <LockIcon class="w-6 h-6 text-purple-500" />
          Despesas Fixas
        </h1>
        <p class="text-gray-400 text-sm mt-1">Gerencie suas contas recorrentes mensais</p>
      </div>
      <button
        @click="abrirModal()"
        class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
      >
        <PlusIcon class="w-5 h-5" /> Nova Despesa Fixa
      </button>
    </div>

    <div
      v-if="store.erro"
      class="bg-red-500/10 border border-red-500 text-red-500 p-4 rounded-lg mb-6"
    >
      {{ store.erro }}
    </div>

    <div class="bg-[#121215] border border-gray-800 rounded-xl overflow-hidden relative shadow-lg">
      <div
        v-if="store.loading"
        class="absolute inset-0 bg-[#121215]/80 flex items-center justify-center z-10"
      >
        <span class="text-purple-500 font-bold">Carregando...</span>
      </div>

      <table class="w-full text-left text-sm">
        <thead class="text-xs text-gray-500 uppercase bg-[#0a0a0c] border-b border-gray-800">
          <tr>
            <th class="px-6 py-4 font-semibold tracking-wider">Dia</th>
            <th class="px-6 py-4 font-semibold tracking-wider">Categoria</th>
            <th class="px-6 py-4 font-semibold tracking-wider">Subcategoria</th>
            <th class="px-6 py-4 font-semibold tracking-wider">Valor</th>
            <th class="px-6 py-4 font-semibold tracking-wider text-right">Ações</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-800/50">
          <tr v-if="store.despesas.length === 0 && !store.loading">
            <td colspan="5" class="px-6 py-8 text-center text-gray-500">
              Nenhuma despesa fixa encontrada.
            </td>
          </tr>

          <tr
            v-for="item in store.despesas"
            :key="item.uuid"
            class="hover:bg-[#1a1a1f] transition-colors group"
          >
            <td class="px-6 py-4">
              <span
                class="bg-[#1e1e24] text-purple-400 border border-gray-700 px-3 py-1 rounded-md font-bold text-xs"
              >
                {{ item.diaVencimento.toString().padStart(2, '0') }}
              </span>
            </td>

            <td class="px-6 py-4 font-bold text-gray-200">
              <div class="flex items-center gap-2">
                <component :is="getIcon(item.categoriaPaiIcone)" class="w-4 h-4 text-purple-500" />
                {{ item.categoriaPaiNome || 'GERAL' }}
              </div>
            </td>

            <td class="px-6 py-4 text-gray-400 uppercase text-xs font-semibold">
              <div class="flex items-center gap-2">
                <component :is="getIcon(item.categoriaIcone)" class="w-4 h-4 text-gray-500" />
                {{ item.categoriaNome }}
              </div>
            </td>

            <td class="px-6 py-4 font-bold text-red-500">
              {{ formatarMoeda(item.valor) }}
            </td>

            <td class="px-6 py-4 text-right">
              <div class="flex items-center justify-end gap-3">
                <button
                  @click="abrirModal(item)"
                  class="hover:scale-110 transition-transform text-lg"
                  title="Editar"
                >
                  ✏️
                </button>
                <button
                  @click="deletar(item.uuid)"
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

      <div
        class="bg-[#0a0a0c] border-t border-gray-800 px-6 py-4 flex justify-between items-center"
      >
        <div class="text-gray-400 font-medium">
          Total Mensal:
          <span class="text-white text-lg font-bold ml-2">{{ formatarMoeda(totalMensal) }}</span>
        </div>
        <div
          class="flex items-center gap-4 text-xs font-bold text-gray-600 uppercase tracking-widest"
        >
          <button
            :disabled="store.paginaAtual === 1"
            @click="store.carregarDespesas(store.paginaAtual - 1)"
            class="hover:text-gray-300 disabled:opacity-50"
          >
            Anterior
          </button>

          <span>{{ store.paginaAtual }} de {{ store.totalPaginas }}</span>

          <button
            :disabled="store.paginaAtual === store.totalPaginas"
            @click="store.carregarDespesas(store.paginaAtual + 1)"
            class="hover:text-gray-300 disabled:opacity-50"
          >
            Próximo
          </button>
        </div>
      </div>
    </div>

    <ModalDespesaFixa
      v-if="mostrarModal"
      :despesa="despesaSelecionada"
      @close="mostrarModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, type Component } from 'vue'
import {
  Lock as LockIcon,
  Plus as PlusIcon,
  Home as HomeIcon,
  FileText as FileTextIcon,
  Wifi as WifiIcon,
  Droplets as DropletsIcon,
  Zap as ZapIcon,
  ShieldPlus as ShieldPlusIcon,
} from 'lucide-vue-next'
import ModalDespesaFixa from '../components/ModalDespesaFixa.vue'
import type { DespesaFixa } from '../types/DespesaFixa'
import { useDespesasFixasStore } from '../stores/despesasFixasStore'

const store = useDespesasFixasStore()

const mostrarModal = ref(false)
const despesaSelecionada = ref<DespesaFixa | null>(null)

const formatarMoeda = (valor: number) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor)
}

const totalMensal = computed(() => store.despesas.reduce((acc, curr) => acc + curr.valor, 0))

const getIcon = (iconName: string | null) => {
  if (!iconName) return FileTextIcon

  const icons: Record<string, Component> = {
    home: HomeIcon,
    'file-text': FileTextIcon,
    wifi: WifiIcon,
    droplets: DropletsIcon,
    zap: ZapIcon,
    'shield-plus': ShieldPlusIcon,
  }
  return icons[iconName] || FileTextIcon
}

const abrirModal = (despesa: DespesaFixa | null = null) => {
  despesaSelecionada.value = despesa
  mostrarModal.value = true
}

const deletar = async (uuid: string) => {
  if (confirm('Tem certeza que deseja excluir esta despesa fixa?')) {
    await store.deletarDespesa(uuid)
  }
}

onMounted(() => {
  store.carregarDespesas()
})
</script>
