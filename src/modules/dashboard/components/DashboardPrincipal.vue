<template>
  <div class="space-y-6">
    <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
      <div
        class="bg-[#18181b] border border-[#27272a] rounded-xl p-4 flex flex-col items-center justify-center shadow-lg"
      >
        <span class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2"
          >$ Saldo Inicial</span
        >
        <span
          class="text-2xl font-bold"
          :class="resumo.saldoInicial >= 0 ? 'text-emerald-500' : 'text-red-500'"
          >{{ formatarMoeda(resumo.saldoInicial) }}</span
        >
      </div>
      <div
        class="bg-[#18181b] border border-[#27272a] rounded-xl p-4 flex flex-col items-center justify-center shadow-lg"
      >
        <span class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2"
          >$ Receitas</span
        >
        <span class="text-2xl font-bold text-emerald-500">{{
          formatarMoeda(resumo.totalReceitas)
        }}</span>
      </div>
      <div
        class="bg-[#18181b] border border-[#27272a] rounded-xl p-4 flex flex-col items-center justify-center shadow-lg"
      >
        <span class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2"
          >$ Despesas</span
        >
        <span class="text-2xl font-bold text-red-500">{{
          formatarMoeda(resumo.totalDespesas)
        }}</span>
      </div>
      <div
        class="bg-[#18181b] border border-[#27272a] rounded-xl p-4 flex flex-col items-center justify-center shadow-lg"
      >
        <span class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2"
          >$ Saldo Atual</span
        >
        <span
          class="text-2xl font-bold"
          :class="resumo.saldoAtual >= 0 ? 'text-emerald-500' : 'text-red-500'"
          >{{ formatarMoeda(resumo.saldoAtual) }}</span
        >
      </div>

      <PeriodPicker
        :month="month"
        :year="year"
        @update:month="$emit('update:month', $event)"
        @update:year="$emit('update:year', $event)"
        @change="$emit('change')"
      />
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div
        class="bg-[#18181b] border border-[#27272a] rounded-xl p-6 lg:col-span-2 min-h-100 flex flex-col"
      >
        <h3 class="font-semibold text-white mb-2">Despesas por categoria</h3>
        <div class="grow">
          <highcharts :options="categoriasChartOptions" class="w-full h-full min-h-75"></highcharts>
        </div>
      </div>
      <div class="bg-[#18181b] border border-[#27272a] rounded-xl p-6 min-h-100 flex flex-col">
        <h3 class="font-semibold text-gray-400 text-sm mb-6 flex items-center gap-2">
          <span>🔒</span> FIXAS
        </h3>
        <div class="grow flex flex-col gap-3">
          <div
            v-for="item in despesasFixas.itens"
            :key="item.nome"
            class="flex justify-between items-center border-b border-[#27272a] pb-2 last:border-0"
          >
            <div class="flex items-center gap-3">
              <span class="text-gray-400 text-sm">📄</span>
              <span class="text-gray-300 text-sm font-medium uppercase"
                >{{ item.nome }}
                <span class="text-gray-500 text-xs">({{ item.diaVencimento }})</span></span
              >
            </div>
            <span class="text-blue-400 font-semibold text-sm">{{ formatarMoeda(item.valor) }}</span>
          </div>
          <div class="mt-auto pt-4 border-t border-[#3f3f46]">
            <div class="flex justify-between items-end">
              <span class="text-xs text-gray-500 uppercase font-semibold">Total Fixo</span>
              <span class="text-lg font-bold text-white">{{
                formatarMoeda(despesasFixas.total)
              }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-[#18181b] border border-[#27272a] rounded-xl p-6 min-h-75 flex flex-col">
      <h3 class="font-semibold text-white mb-2">Evolução das Finanças</h3>
      <div class="grow">
        <highcharts :options="evolucaoChartOptions" class="w-full h-full min-h-64"></highcharts>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Chart as Highcharts } from 'highcharts-vue'
import PeriodPicker from '@/shared/components/PeriodPicker.vue'
import type { ResumoMensal, DespesasFixas } from '../types/Dashboard'

// Recebe os dados do DashboardView
defineProps<{
  resumo: ResumoMensal
  despesasFixas: DespesasFixas
  categoriasChartOptions: Record<string, unknown>
  evolucaoChartOptions: Record<string, unknown>
  month: number
  year: number
}>()

// Avisa o DashboardView quando a data mudar
defineEmits<{
  (e: 'update:month', value: number): void
  (e: 'update:year', value: number): void
  (e: 'change'): void
}>()

const formatarMoeda = (valor: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor)
</script>
