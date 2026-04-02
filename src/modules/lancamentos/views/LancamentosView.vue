<template>
  <div class="space-y-6 flex flex-col min-h-full">
    <div class="flex flex-col xl:flex-row gap-4 justify-between items-center z-20">
      <button
        @click="abrirModalParaNovo"
        class="w-full xl:w-auto bg-[#4f46e5] hover:bg-[#4338ca] text-white font-semibold py-2.5 px-6 rounded-xl transition-colors shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2"
      >
        <span class="text-lg leading-none">+</span> Novo Lançamento
      </button>

      <div
        class="flex-1 w-full overflow-x-auto hide-scrollbar bg-[#18181b] border border-[#27272a] rounded-xl p-1 flex items-center shadow-sm"
      >
        <button
          v-for="(mes, index) in mesesNomes"
          :key="index"
          @click="selecionarMes(index + 1)"
          :class="[
            'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap flex-1 text-center',
            selectedMonth === index + 1
              ? 'bg-[#4f46e5] text-white shadow-md'
              : 'text-gray-400 hover:text-white hover:bg-[#27272a]',
          ]"
        >
          {{ mes }}
        </button>
      </div>

      <div class="relative">
        <div
          v-if="isYearDropdownOpen"
          @click="isYearDropdownOpen = false"
          class="fixed inset-0 z-30"
        ></div>
        <button
          @click="isYearDropdownOpen = !isYearDropdownOpen"
          class="relative z-40 bg-[#18181b] border border-[#27272a] hover:bg-[#27272a] rounded-xl px-5 py-2.5 flex items-center gap-3 text-white shadow-sm transition-colors w-full xl:w-auto"
        >
          <CalendarIcon class="w-4 h-4 text-gray-400" />
          <span class="font-bold text-lg">{{ selectedYear }}</span>
          <ChevronDownIcon
            class="w-4 h-4 text-gray-500 transition-transform duration-200"
            :class="{ 'rotate-180': isYearDropdownOpen }"
          />
        </button>
        <div
          v-if="isYearDropdownOpen"
          class="absolute top-[calc(100%+8px)] right-0 w-full xl:w-32 bg-[#18181b] border border-[#27272a] rounded-xl shadow-2xl z-50 py-2 overflow-hidden"
        >
          <button
            v-for="ano in anosDisponiveis"
            :key="ano"
            @click="selecionarAno(ano)"
            :class="[
              'w-full text-left px-5 py-3 font-semibold transition-colors',
              selectedYear === ano
                ? 'bg-[#4f46e5] text-white'
                : 'text-gray-400 hover:bg-[#27272a] hover:text-white',
            ]"
          >
            {{ ano }}
          </button>
        </div>
      </div>
    </div>

    <div class="flex flex-col sm:flex-row justify-between items-center gap-4 z-10">
      <div class="flex items-center gap-3 text-sm text-gray-400">
        <select
          v-model="pageSize"
          @change="mudarPageSize"
          class="bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-white outline-none focus:border-[#4f46e5] transition-colors appearance-none cursor-pointer"
        >
          <option :value="7">7</option>
          <option :value="10">10</option>
          <option :value="20">20</option>
          <option :value="50">50</option>
        </select>
        <span>resultados por página</span>
      </div>
      <div class="relative w-full sm:w-80">
        <input
          type="text"
          v-model="searchQuery"
          placeholder="Digite sua busca"
          class="w-full bg-[#18181b] border border-[#27272a] rounded-lg pl-4 pr-10 py-2 text-sm text-white placeholder-gray-600 outline-none focus:border-[#4f46e5] transition-colors"
        />
        <SearchIcon class="absolute right-3 top-2.5 w-4 h-4 text-gray-500" />
      </div>
    </div>

    <div class="grow flex flex-col min-h-100 z-10">
      <LancamentosTable
        :items="lancamentos"
        :is-loading="isLoading"
        :current-page="currentPage"
        :total-pages="totalPages"
        @page-change="mudarPagina"
        @edit="editarLancamento"
        @delete="excluirLancamento"
        class="flex-1"
      />
    </div>

    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mt-auto z-10">
      <div
        class="bg-[#18181b] border border-[#27272a] rounded-xl p-5 flex flex-col items-center justify-center shadow-lg"
      >
        <span class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2"
          >Saldo Inicial</span
        >
        <span class="text-xl font-bold text-white">{{ formatarMoeda(resumo.saldoInicial) }}</span>
      </div>
      <div
        class="bg-[#18181b] border border-[#27272a] rounded-xl p-5 flex flex-col items-center justify-center shadow-lg"
      >
        <span class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2"
          >Receitas</span
        >
        <span class="text-xl font-bold text-emerald-500"
          >+ {{ formatarMoeda(resumo.totalReceitas) }}</span
        >
      </div>
      <div
        class="bg-[#18181b] border border-[#27272a] rounded-xl p-5 flex flex-col items-center justify-center shadow-lg"
      >
        <span class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2"
          >Despesas</span
        >
        <span class="text-xl font-bold text-red-500"
          >- {{ formatarMoeda(resumo.totalDespesas) }}</span
        >
      </div>
      <div
        class="bg-[#18181b] border border-[#27272a] rounded-xl p-5 flex flex-col items-center justify-center shadow-lg"
      >
        <span class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2"
          >Saldo Atual</span
        >
        <span
          class="text-xl font-bold"
          :class="resumo.saldoAtual >= 0 ? 'text-emerald-500' : 'text-red-500'"
        >
          {{ formatarMoeda(resumo.saldoAtual) }}
        </span>
      </div>
    </div>

    <LancamentoModal
      v-if="isModalOpen"
      :item="lancamentoSelecionado"
      @close="fecharModal"
      @save="onLancamentoSalvo"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { api } from '@/shared/http/api'
import {
  Calendar as CalendarIcon,
  ChevronDown as ChevronDownIcon,
  Search as SearchIcon,
} from 'lucide-vue-next'
import LancamentosTable from '../components/LancamentosTable.vue'
import LancamentoModal from '../components/LancamentoModal.vue'
import type { Lancamento, LancamentoResumo, LancamentoPaginado } from '../types/Lancamento'

const isLoading = ref(true)
const isModalOpen = ref(false)
const isYearDropdownOpen = ref(false)

const selectedYear = ref(new Date().getFullYear())
const selectedMonth = ref(new Date().getMonth() + 1)
const anosDisponiveis = [2024, 2025, 2026, 2027, 2028]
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

const searchQuery = ref('')
const pageSize = ref(7)
const currentPage = ref(1)
const totalPages = ref(1)

const lancamentos = ref<Lancamento[]>([])
const resumo = ref<LancamentoResumo>({
  saldoInicial: 0,
  totalReceitas: 0,
  totalDespesas: 0,
  saldoAtual: 0,
})

// --- MAGIA DA EDIÇÃO AQUI ---
const lancamentoSelecionado = ref<Lancamento | null>(null)

const formatarMoeda = (valor: number) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor || 0)
}

// --- MÉTODOS DE AÇÃO ---
const abrirModalParaNovo = () => {
  lancamentoSelecionado.value = null // Limpa para garantir que é um NOVO lançamento
  isModalOpen.value = true
}

const editarLancamento = (item: Lancamento) => {
  lancamentoSelecionado.value = item // Joga os dados do item na variável
  isModalOpen.value = true // Abre o modal em modo de edição
}

const fecharModal = () => {
  isModalOpen.value = false
  lancamentoSelecionado.value = null
}

const onLancamentoSalvo = () => {
  fecharModal()
  carregarDados()
}

const selecionarAno = (ano: number) => {
  selectedYear.value = ano
  isYearDropdownOpen.value = false
  carregarDados()
}

const selecionarMes = (mes: number) => {
  if (selectedMonth.value === mes) return
  selectedMonth.value = mes
  currentPage.value = 1
  carregarDados()
}

const mudarPagina = (page: number) => {
  if (page < 1 || page > totalPages.value) return
  currentPage.value = page
  carregarLançamentos()
}

const mudarPageSize = () => {
  currentPage.value = 1
  carregarLançamentos()
}

const excluirLancamento = async (item: Lancamento) => {
  if (confirm(`Tem certeza que deseja excluir este lançamento de ${formatarMoeda(item.valor)}?`)) {
    try {
      await api.delete(`/api/transacoes/${item.uuid}`)
      carregarDados()
    } catch (error) {
      console.error('Erro ao excluir:', error)
    }
  }
}

// --- INTEGRAÇÃO ---
const carregarLançamentos = async () => {
  try {
    const params = new URLSearchParams({
      ano: selectedYear.value.toString(),
      mes: selectedMonth.value.toString(),
      page: currentPage.value.toString(),
      pageSize: pageSize.value.toString(),
    })
    if (searchQuery.value) params.append('busca', searchQuery.value)

    const { data } = await api.get<LancamentoPaginado>(
      `/api/transacoes/mensal?${params.toString()}`,
    )
    lancamentos.value = data.items || []
    totalPages.value = data.totalPages || 1
  } catch (error) {
    console.error('Erro ao carregar transações:', error)
    lancamentos.value = []
  }
}

const carregarResumo = async () => {
  try {
    const { data } = await api.get(
      `/api/transacoes/mensal/resumo?ano=${selectedYear.value}&mes=${selectedMonth.value}`,
    )
    resumo.value = {
      saldoInicial: data.saldoInicial || 0,
      totalReceitas: data.totalReceitas ?? data.receitas ?? 0,
      totalDespesas: data.totalDespesas ?? data.despesas ?? 0,
      saldoAtual: data.saldoAtual || 0,
    }
  } catch (error) {
    console.error('Erro ao carregar resumo mensal:', error)
    resumo.value = { saldoInicial: 0, totalReceitas: 0, totalDespesas: 0, saldoAtual: 0 }
  }
}

const carregarDados = async () => {
  isLoading.value = true
  await Promise.all([carregarLançamentos(), carregarResumo()])
  isLoading.value = false
}

let searchTimeout: ReturnType<typeof setTimeout>
watch(searchQuery, () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    currentPage.value = 1
    carregarLançamentos()
  }, 500)
})

onMounted(() => carregarDados())
</script>

<style scoped>
.hide-scrollbar::-webkit-scrollbar {
  display: none;
}
.hide-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
