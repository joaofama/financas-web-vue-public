<template>
  <div class="p-6 md:p-10 text-white min-h-[calc(100vh-5rem)] flex flex-col items-center">
    <div class="w-full max-w-3xl mb-10">
      <h1
        class="text-4xl md:text-5xl font-black italic tracking-widest text-white uppercase drop-shadow-md"
      >
        RELATÓRIOS
      </h1>
      <p class="text-gray-400 mt-2 text-sm md:text-base font-medium italic">
        Selecione o tipo e o período para exportar seus dados.
      </p>
    </div>

    <div
      class="w-full max-w-3xl bg-[#0b0b0c] border border-[#27272a] rounded-2xl p-6 md:p-8 shadow-2xl"
    >
      <form @submit.prevent="gerarRelatorio">
        <div class="mb-8 relative">
          <label
            class="block text-[10px] md:text-xs font-bold text-gray-500 uppercase tracking-widest mb-3"
          >
            Tipo de Relatório
          </label>

          <div
            @click="isDropdownOpen = !isDropdownOpen"
            class="w-full bg-[#121214] border border-[#27272a] rounded-xl p-4 flex justify-between items-center cursor-pointer hover:border-[#818cf8] transition-colors"
            :class="{ 'border-[#818cf8]': isDropdownOpen }"
          >
            <span class="text-sm md:text-base font-black italic tracking-wide text-white">
              {{ relatorioSelecionado.label }}
            </span>
            <ChevronDownIcon
              class="w-5 h-5 text-[#818cf8] transition-transform duration-300"
              :class="{ 'rotate-180': isDropdownOpen }"
            />
          </div>

          <div
            v-if="isDropdownOpen"
            @click="isDropdownOpen = false"
            class="fixed inset-0 z-40"
          ></div>

          <div
            v-if="isDropdownOpen"
            class="absolute top-[calc(100%+8px)] left-0 w-full bg-[#121214] border border-[#27272a] rounded-xl shadow-2xl z-50 overflow-hidden flex flex-col"
          >
            <button
              v-for="opcao in opcoesRelatorios"
              :key="opcao.id"
              type="button"
              @click="selecionarOpcao(opcao)"
              class="w-full text-left px-5 py-4 text-sm md:text-base font-black italic tracking-wide transition-colors"
              :class="
                relatorioSelecionado.id === opcao.id
                  ? 'bg-[#bfdbfe] text-[#1e3a8a]'
                  : 'text-gray-300 hover:bg-[#27272a] hover:text-white'
              "
            >
              {{ opcao.label }}
            </button>
          </div>
        </div>

        <div
          v-if="relatorioSelecionado.requiresDates"
          class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 animate-fade-in"
        >
          <div>
            <label
              class="block text-[10px] md:text-xs font-bold text-gray-500 uppercase tracking-widest mb-3"
              >Data Inicial</label
            >
            <div class="relative">
              <CalendarIcon
                class="absolute left-4 top-3.5 w-5 h-5 text-gray-500 pointer-events-none"
              />
              <input
                type="date"
                v-model="dataInicial"
                required
                class="w-full bg-[#121214] border border-[#27272a] rounded-xl p-3 pl-12 text-white focus:outline-none focus:border-[#818cf8] transition-colors custom-date-input"
              />
            </div>
          </div>
          <div>
            <label
              class="block text-[10px] md:text-xs font-bold text-gray-500 uppercase tracking-widest mb-3"
              >Data Final</label
            >
            <div class="relative">
              <CalendarIcon
                class="absolute left-4 top-3.5 w-5 h-5 text-gray-500 pointer-events-none"
              />
              <input
                type="date"
                v-model="dataFinal"
                required
                class="w-full bg-[#121214] border border-[#27272a] rounded-xl p-3 pl-12 text-white focus:outline-none focus:border-[#818cf8] transition-colors custom-date-input"
              />
            </div>
          </div>
        </div>

        <div v-else class="mb-8 w-full md:w-1/2 animate-fade-in">
          <label
            class="block text-[10px] md:text-xs font-bold text-gray-500 uppercase tracking-widest mb-3"
            >Ano de Referência</label
          >
          <div class="relative">
            <CalendarIcon
              class="absolute left-4 top-3.5 w-5 h-5 text-gray-500 pointer-events-none"
            />
            <input
              type="number"
              v-model="anoReferencia"
              required
              min="2000"
              max="2100"
              class="w-full bg-[#121214] border border-[#27272a] rounded-xl p-3 pl-12 text-white font-bold tracking-widest focus:outline-none focus:border-[#818cf8] transition-colors"
            />
          </div>
        </div>

        <div class="flex justify-end mt-10">
          <button
            type="submit"
            :disabled="store.isLoading"
            class="w-full md:w-auto bg-[#4f46e5] hover:bg-[#4338ca] text-white font-black italic tracking-widest py-4 px-10 rounded-xl transition-all shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <DownloadIcon class="w-5 h-5" v-if="!store.isLoading" />
            <Loader2Icon class="w-5 h-5 animate-spin" v-else />
            {{ store.isLoading ? 'GERANDO...' : 'GERAR RELATÓRIO PDF' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ChevronDownIcon, CalendarIcon, DownloadIcon, Loader2Icon } from 'lucide-vue-next'
import { useRelatoriosStore } from '../stores/relatoriosStore'

const store = useRelatoriosStore()

// --- DEFINIÇÃO DOS TIPOS DE RELATÓRIOS ---
type RelatorioOpcao = { id: number; label: string; requiresDates: boolean }

const opcoesRelatorios: RelatorioOpcao[] = [
  { id: 1, label: '01 - RELATÓRIO DE TRANSAÇÕES POR PERÍODO', requiresDates: true },
  { id: 2, label: '02 - RELATÓRIO DE DESPESAS POR CATEGORIA', requiresDates: true },
  { id: 3, label: '03 - RELATÓRIO ANUAL DE DESPESAS', requiresDates: false },
  { id: 4, label: '04 - RELATÓRIO ANUAL DE EVOLUÇÃO FINANCEIRA', requiresDates: false },
  { id: 5, label: '05 - RELATÓRIO ANUAL DE ORÇAMENTO', requiresDates: false },
]

// --- ESTADOS DA TELA ---
const isDropdownOpen = ref(false)

// GARANTIA TS: O 'as RelatorioOpcao' avisa o TypeScript que temos certeza que esse item existe
const relatorioSelecionado = ref<RelatorioOpcao>(opcoesRelatorios[0] as RelatorioOpcao)

// Valores Iniciais
const hoje = new Date()

// GARANTIA TS: O '|| ''' (ou vazio) avisa o TypeScript que o resultado sempre será string
const primeiroDiaMes =
  new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString().split('T')[0] || ''
const ultimoDiaMes =
  new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0).toISOString().split('T')[0] || ''

// GARANTIA TS: Tipamos os refs explicitamente como <string>
const dataInicial = ref<string>(primeiroDiaMes)
const dataFinal = ref<string>(ultimoDiaMes)
const anoReferencia = ref<number>(hoje.getFullYear())

// --- AÇÕES ---
const selecionarOpcao = (opcao: RelatorioOpcao) => {
  relatorioSelecionado.value = opcao
  isDropdownOpen.value = false
}

const gerarRelatorio = async () => {
  const id = relatorioSelecionado.value.id

  if (id === 1) {
    await store.gerarTransacoesPorPeriodo(dataInicial.value, dataFinal.value)
  } else if (id === 2) {
    await store.gerarDespesasPorCategoria(dataInicial.value, dataFinal.value)
  } else if (id === 3) {
    await store.gerarAnualDespesas(anoReferencia.value)
  } else if (id === 4) {
    await store.gerarEvolucaoFinanceira(anoReferencia.value)
  } else if (id === 5) {
    await store.gerarOrcamentoAnual(anoReferencia.value)
  }
}
</script>

<style scoped>
.custom-date-input::-webkit-calendar-picker-indicator {
  filter: invert(1);
  opacity: 0.6;
  cursor: pointer;
}
.custom-date-input::-webkit-calendar-picker-indicator:hover {
  opacity: 1;
}

/* Animação suave para as trocas de campos */
.animate-fade-in {
  animation: fadeIn 0.3s ease-out forwards;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
