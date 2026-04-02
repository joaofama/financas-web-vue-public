<template>
  <div class="space-y-6 flex flex-col min-h-full">
    <div v-if="isLoading" class="flex justify-center items-center h-64 grow">
      <p class="text-gray-400 animate-pulse">Carregando dados do painel...</p>
    </div>

    <div v-else class="space-y-6 grow flex flex-col">
      <DashboardPrincipal
        v-if="activeTab === 0"
        :resumo="resumo"
        :despesasFixas="despesasFixas"
        :categoriasChartOptions="categoriasChartOptions"
        :evolucaoChartOptions="evolucaoChartOptions"
        v-model:month="selectedMonth"
        v-model:year="selectedYear"
        @change="carregarDadosDoDashboard"
        class="animate-fade-in"
      />

      <DashboardOrcamento
        v-else-if="activeTab === 1 && orcamento"
        :orcamento="orcamento"
        v-model:month="selectedMonth"
        v-model:year="selectedYear"
        @change="carregarDadosDoDashboard"
        class="animate-fade-in"
      />

      <div class="mt-auto pt-6 flex flex-col items-center justify-center">
        <div
          class="bg-[#18181b] border border-[#27272a] rounded-full px-4 py-2 flex items-center gap-4 shadow-lg"
        >
          <button @click="setTab(0)" class="text-gray-400 hover:text-white transition-colors">
            ❮
          </button>

          <button
            @click="toggleTimer"
            class="w-8 h-8 flex items-center justify-center bg-[#27272a] rounded-full hover:bg-[#3f3f46] text-white transition-colors"
          >
            <span v-if="isTimerPlaying" class="text-xs">⏸</span>
            <span v-else class="text-xs pl-0.5">▶</span>
          </button>

          <button @click="setTab(1)" class="text-gray-400 hover:text-white transition-colors">
            ❯
          </button>

          <div class="w-px h-4 bg-[#3f3f46] mx-2"></div>

          <div class="flex gap-2">
            <button
              @click="setTab(0)"
              :class="activeTab === 0 ? 'w-6 bg-[#818cf8]' : 'w-2 bg-[#3f3f46] hover:bg-gray-500'"
              class="h-2 rounded-full transition-all duration-300"
            ></button>
            <button
              @click="setTab(1)"
              :class="activeTab === 1 ? 'w-6 bg-[#818cf8]' : 'w-2 bg-[#3f3f46] hover:bg-gray-500'"
              class="h-2 rounded-full transition-all duration-300"
            ></button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { api } from '@/shared/http/api'
import type {
  ResumoMensal,
  DespesasFixas,
  CategoriaPrincipal,
  ComparativoAnual,
  OrcamentoDashboard,
} from '../types/Dashboard'

// Importando os componentes "Dumb"
import DashboardPrincipal from '../components/DashboardPrincipal.vue'
import DashboardOrcamento from '../components/DashboardOrcamento.vue'

// --- ESTADO ---
const isLoading = ref(true)
const selectedYear = ref(2026)
const selectedMonth = ref(3)

const activeTab = ref(0)
const isTimerPlaying = ref(true)
let timerInterval: ReturnType<typeof setInterval> | null = null

const resumo = ref<ResumoMensal>({
  saldoInicial: 0,
  totalReceitas: 0,
  totalDespesas: 0,
  saldoAtual: 0,
})
const despesasFixas = ref<DespesasFixas>({ itens: [], total: 0 })
const orcamento = ref<OrcamentoDashboard | null>(null)

// --- LÓGICA DO TIMER ---
const startTimer = () => {
  if (timerInterval) clearInterval(timerInterval)
  timerInterval = setInterval(() => {
    activeTab.value = activeTab.value === 0 ? 1 : 0
  }, 10000)
}
const stopTimer = () => {
  if (timerInterval) clearInterval(timerInterval)
}
const toggleTimer = () => {
  isTimerPlaying.value = !isTimerPlaying.value
  if (isTimerPlaying.value) startTimer()
  else stopTimer()
}
const setTab = (index: number) => {
  activeTab.value = index
  if (isTimerPlaying.value) startTimer()
}

// --- CONFIGURAÇÃO DOS GRÁFICOS ---
const categoriasChartOptions = ref({
  chart: { type: 'column', backgroundColor: 'transparent', style: { fontFamily: 'inherit' } },
  title: { text: undefined },
  credits: { enabled: false },
  legend: { enabled: false },
  xAxis: {
    categories: [] as string[],
    labels: { style: { color: '#ffffff', fontSize: '10px', fontWeight: 'bold' } },
    lineColor: '#ffffff',
    tickWidth: 0,
  },
  yAxis: { title: { text: undefined }, labels: { enabled: false }, gridLineWidth: 0 },
  tooltip: { valuePrefix: 'R$ ', valueDecimals: 2 },
  plotOptions: {
    column: {
      borderRadius: 4,
      borderWidth: 0,
      colorByPoint: true,
      dataLabels: {
        enabled: true,
        formatter: function (this: { y?: number | null }) {
          return 'R$ ' + (this.y || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })
        },
        style: { color: '#ffffff', textOutline: 'none', fontWeight: 'bold', fontSize: '11px' },
      },
    },
  },
  colors: [
    '#2cb1ff',
    '#7c5cfc',
    '#ffb84c',
    '#e05a2b',
    '#5c9cfc',
    '#b44cff',
    '#ff4c4c',
    '#ff4c4c',
    '#ffb84c',
  ],
  series: [{ type: 'column', name: 'Valor', data: [] as number[] }],
})

const evolucaoChartOptions = ref({
  chart: { type: 'spline', backgroundColor: 'transparent', style: { fontFamily: 'inherit' } },
  title: { text: undefined },
  credits: { enabled: false },
  legend: { itemStyle: { color: '#9ca3af' }, itemHoverStyle: { color: '#ffffff' } },
  xAxis: {
    categories: [] as string[],
    labels: { style: { color: '#9ca3af' } },
    lineColor: '#3f3f46',
    tickColor: '#3f3f46',
  },
  yAxis: {
    title: { text: undefined },
    labels: { style: { color: '#9ca3af' } },
    gridLineColor: '#27272a',
    gridLineDashStyle: 'Dash' as const,
  },
  tooltip: { shared: true, valuePrefix: 'R$ ', valueDecimals: 2 },
  series: [
    {
      type: 'spline',
      name: 'Receita',
      data: [] as number[],
      color: '#10b981',
      marker: { symbol: 'circle' },
    },
    {
      type: 'spline',
      name: 'Despesa',
      data: [] as number[],
      color: '#ef4444',
      marker: { symbol: 'circle' },
    },
  ],
})

// --- CARREGAMENTO DE DADOS ---
const carregarDadosDoDashboard = async () => {
  isLoading.value = true
  try {
    const ano = selectedYear.value
    const mes = selectedMonth.value

    const [resumoRes, categoriasRes, fixasRes, evolucaoRes, orcamentoRes] = await Promise.all([
      api.get(`/api/dashboard/mensal/resumo?ano=${ano}&mes=${mes}`),
      api.get(`/api/dashboard/mensal/categorias?ano=${ano}&mes=${mes}`),
      api.get(`/api/dashboard/despesas-fixas`),
      api.get(`/api/dashboard/comparativo-anual?ano=${ano}`),
      api.get(`/api/dashboard/mensal/orcamentos?ano=${ano}&mes=${mes}`),
    ])

    resumo.value = resumoRes.data
    despesasFixas.value = fixasRes.data
    orcamento.value = orcamentoRes.data

    const catsData: CategoriaPrincipal[] = categoriasRes.data.principal
    categoriasChartOptions.value.xAxis = Object.assign({}, categoriasChartOptions.value.xAxis, {
      categories: catsData.map((c) => c.name),
    })
    categoriasChartOptions.value.series = [
      { type: 'column', name: 'Valor', data: catsData.map((c) => c.y) },
    ]

    const evoData: ComparativoAnual = evolucaoRes.data
    evolucaoChartOptions.value.xAxis = Object.assign({}, evolucaoChartOptions.value.xAxis, {
      categories: evoData.labels,
    })
    evolucaoChartOptions.value.series = [
      {
        type: 'spline',
        name: 'Receita',
        data: evoData.receitas,
        color: '#10b981',
        marker: { symbol: 'circle' },
      },
      {
        type: 'spline',
        name: 'Despesa',
        data: evoData.despesas,
        color: '#ef4444',
        marker: { symbol: 'circle' },
      },
    ]
  } catch (error) {
    console.error('Erro ao carregar o dashboard:', error)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  carregarDadosDoDashboard()
  startTimer()
})

onUnmounted(() => {
  stopTimer()
})
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.4s ease-in-out;
}
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
