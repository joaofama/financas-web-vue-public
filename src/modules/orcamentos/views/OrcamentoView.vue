<template>
  <div class="p-6 text-white min-h-screen flex flex-col space-y-6">
    <div class="flex flex-col md:flex-row justify-between items-center gap-4 mb-2">
      <div>
        <h1 class="text-2xl font-bold flex items-center gap-2">
          <PieChartIcon class="w-6 h-6 text-[#818cf8]" />
          Metas de Orçamento
        </h1>
        <p class="text-gray-400 text-sm mt-1">Gestão de metas mensais</p>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div
          class="flex items-center bg-[#18181b] border border-[#27272a] rounded-lg overflow-hidden shadow-sm"
        >
          <button
            @click="mudarMes(-1)"
            class="p-2.5 hover:bg-[#27272a] text-gray-400 hover:text-white transition-colors"
          >
            <ChevronLeftIcon class="w-5 h-5" />
          </button>
          <div class="px-4 py-2 font-bold min-w-35 text-center text-sm">
            {{ mesFormatado }}
          </div>
          <button
            @click="mudarMes(1)"
            class="p-2.5 hover:bg-[#27272a] text-gray-400 hover:text-white transition-colors"
          >
            <ChevronRightIcon class="w-5 h-5" />
          </button>
        </div>

        <button
          @click="copiarDoMesAnterior"
          class="bg-[#18181b] hover:bg-[#27272a] border border-[#27272a] text-gray-300 px-4 py-2.5 rounded-lg font-medium flex items-center gap-2 transition-colors text-sm"
        >
          <CopyIcon class="w-4 h-4" /> Copiar Mês
        </button>

        <button
          @click="abrirModal()"
          class="bg-[#4f46e5] hover:bg-[#4338ca] text-white px-5 py-2.5 rounded-lg font-bold flex items-center gap-2 transition-colors text-sm shadow-lg shadow-indigo-500/20"
        >
          <PlusIcon class="w-4 h-4" /> Nova Meta
        </button>
      </div>
    </div>

    <div
      class="bg-[#121214] border border-[#27272a] rounded-xl overflow-hidden shadow-lg flex-1 flex flex-col relative"
    >
      <div
        v-if="store.isLoading"
        class="absolute inset-0 bg-[#121214]/80 flex items-center justify-center z-10"
      >
        <span class="text-[#818cf8] font-bold animate-pulse">Carregando metas...</span>
      </div>

      <div class="overflow-x-auto flex-1">
        <table class="w-full text-left text-sm">
          <thead
            class="text-[10px] text-gray-500 uppercase tracking-widest bg-[#18181b] border-b border-[#27272a]"
          >
            <tr>
              <th class="px-6 py-4 font-semibold">Categoria</th>
              <th class="px-6 py-4 font-semibold text-center">Tipo</th>
              <th class="px-6 py-4 font-semibold text-right">Valor Previsto</th>
              <th class="px-6 py-4 font-semibold text-right">Ações</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#27272a]">
            <tr v-if="store.orcamentos.length === 0 && !store.isLoading">
              <td colspan="4" class="px-6 py-10 text-center text-gray-500">
                Nenhuma meta cadastrada para este mês.
              </td>
            </tr>

            <tr
              v-for="item in orcamentosPaginados"
              :key="item.uuid"
              class="hover:bg-[#1a1a1f] transition-colors group"
            >
              <td class="px-6 py-4 font-bold text-gray-200">
                <div class="flex items-center gap-3">
                  <div class="p-2 bg-[#18181b] rounded-lg border border-[#27272a]">
                    <component :is="getIcon(item.categoriaIcone)" class="w-4 h-4 text-gray-400" />
                  </div>
                  {{ item.categoriaNome }}
                </div>
              </td>

              <td class="px-6 py-4 text-center">
                <span
                  v-if="item.tipo === 'S'"
                  class="bg-[#ff0055]/10 text-[#ff0055] border border-[#ff0055]/20 px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest"
                >
                  Despesa
                </span>
                <span
                  v-else
                  class="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest"
                >
                  Receita
                </span>
              </td>

              <td class="px-6 py-4 font-bold text-right text-white">
                {{ formatarMoeda(item.valor) }}
              </td>

              <td class="px-6 py-4 text-right">
                <div class="flex items-center justify-end gap-3 transition-opacity">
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
      </div>

      <div
        class="bg-[#18181b] border-t border-[#27272a] px-6 py-4 flex justify-between items-center shrink-0"
      >
        <div class="text-gray-400 font-medium text-sm">
          Total Previsto:
          <span class="text-white text-lg font-bold ml-2">{{ formatarMoeda(totalPrevisto) }}</span>
        </div>

        <div
          class="flex items-center gap-4 text-xs font-bold text-gray-600 uppercase tracking-widest"
        >
          <button
            :disabled="currentPage === 1"
            @click="currentPage--"
            class="hover:text-gray-300 disabled:opacity-50"
          >
            Anterior
          </button>

          <span v-if="totalPages > 0">{{ currentPage }} de {{ totalPages }}</span>
          <span v-else>0 de 0</span>

          <button
            :disabled="currentPage >= totalPages"
            @click="currentPage++"
            class="hover:text-gray-300 disabled:opacity-50"
          >
            Próximo
          </button>
        </div>
      </div>
    </div>

    <ModalOrcamento
      v-if="mostrarModal"
      :orcamento="orcamentoSelecionado"
      :ano-atual="anoAtual"
      :mes-atual="mesAtual"
      @close="mostrarModal = false"
      @salvar="salvarOrcamento"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, type Component } from 'vue'
import {
  PieChart as PieChartIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Copy as CopyIcon,
  Plus as PlusIcon,
  Tag as TagIcon,
} from 'lucide-vue-next'
import * as LucideIcons from 'lucide-vue-next'

import ModalOrcamento from '../components/ModalOrcamento.vue'
import type { Orcamento, OrcamentoPayload } from '../types/Orcamento'
import { useOrcamentoStore } from '../stores/orcamentoStore'

const store = useOrcamentoStore()

// --- CONTROLE DE MÊS / ANO ---
const dataAtual = new Date()
const anoAtual = ref(dataAtual.getFullYear())
const mesAtual = ref(dataAtual.getMonth() + 1)

const mesesNomes = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
]

const mesFormatado = computed(() => {
  return `${mesesNomes[mesAtual.value - 1]} de ${anoAtual.value}`
})

const mudarMes = (incremento: number) => {
  let novoMes = mesAtual.value + incremento
  let novoAno = anoAtual.value

  if (novoMes > 12) {
    novoMes = 1
    novoAno++
  } else if (novoMes < 1) {
    novoMes = 12
    novoAno--
  }

  mesAtual.value = novoMes
  anoAtual.value = novoAno
  currentPage.value = 1 // Reseta paginação ao mudar de mês
  store.carregarOrcamentos(anoAtual.value, mesAtual.value)
}

// --- PAGINAÇÃO LOCAL (No Frontend) ---
const currentPage = ref(1)
const itemsPerPage = 7

const totalPages = computed(() => Math.ceil(store.orcamentos.length / itemsPerPage))

const orcamentosPaginados = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return store.orcamentos.slice(start, end)
})

// --- TOTAIS E UTILITÁRIOS ---
const totalPrevisto = computed(() => {
  // Se quiser somar só despesas, filtre aqui. O cálculo abaixo soma todas as Despesas (S).
  return store.orcamentos
    .filter((item) => item.tipo === 'S')
    .reduce((acc, curr) => acc + curr.valor, 0)
})

const formatarMoeda = (valor: number) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor)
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
  return (icon as Component) || (TagIcon as Component)
}

// --- AÇÕES DO MODAL ---
const mostrarModal = ref(false)
const orcamentoSelecionado = ref<Orcamento | null>(null)

const abrirModal = (item: Orcamento | null = null) => {
  orcamentoSelecionado.value = item
  mostrarModal.value = true
}

const salvarOrcamento = async (payload: OrcamentoPayload) => {
  if (orcamentoSelecionado.value) {
    await store.atualizarOrcamento(orcamentoSelecionado.value.uuid, payload)
  } else {
    await store.criarOrcamento(payload)
  }
  mostrarModal.value = false
}

const deletar = async (uuid: string) => {
  if (confirm('Tem certeza que deseja excluir esta meta?')) {
    await store.deletarOrcamento(uuid, anoAtual.value, mesAtual.value)
  }
}

const copiarDoMesAnterior = async () => {
  let mesOrigem = mesAtual.value - 1
  let anoOrigem = anoAtual.value

  if (mesOrigem < 1) {
    mesOrigem = 12
    anoOrigem--
  }

  const msg = `Deseja copiar as metas de ${mesesNomes[mesOrigem - 1]} de ${anoOrigem} para ${mesesNomes[mesAtual.value - 1]} de ${anoAtual.value}?`

  if (confirm(msg)) {
    await store.copiarMes({
      anoOrigem,
      mesOrigem,
      anoDestino: anoAtual.value,
      mesDestino: mesAtual.value,
    })
  }
}

onMounted(() => {
  store.carregarOrcamentos(anoAtual.value, mesAtual.value)
})
</script>
