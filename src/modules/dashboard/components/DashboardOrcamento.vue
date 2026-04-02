<template>
  <div class="space-y-6">
    <div class="grid grid-cols-1 lg:grid-cols-4 gap-4">
      <div
        class="bg-[#18181b] border border-[#27272a] rounded-xl p-5 lg:col-span-1 shadow-lg flex flex-col justify-between"
      >
        <div class="flex justify-between items-end mb-3">
          <h3 class="text-emerald-500 font-bold text-lg tracking-wider">RECEITAS</h3>
          <div class="text-right">
            <span class="text-[10px] text-gray-500 uppercase">Meta</span>
            <p class="text-white font-bold">
              {{ formatarMoeda(orcamento.resumo.receitasPrevisto) }}
            </p>
          </div>
        </div>
        <div class="h-4 bg-[#27272a] rounded-full overflow-hidden mb-3 relative">
          <div
            class="h-full bg-emerald-500 rounded-full"
            :style="{ width: `${Math.min(orcamento.resumo.receitasPercentual, 100)}%` }"
          ></div>
          <span class="absolute left-2 top-0.5 text-[10px] font-bold text-white shadow-sm"
            >{{ orcamento.resumo.receitasPercentual }}%</span
          >
        </div>
        <div class="flex justify-between items-end">
          <div>
            <span class="text-[10px] text-gray-500 uppercase">Restante</span>
            <p class="text-orange-400 font-bold">
              {{ formatarMoeda(orcamento.resumo.receitasRestante) }}
            </p>
          </div>
          <div class="text-right">
            <span class="text-[10px] text-gray-500 uppercase">Realizado</span>
            <p class="text-white font-bold bg-[#27272a] px-2 py-0.5 rounded">
              {{ formatarMoeda(orcamento.resumo.receitasReal) }}
            </p>
          </div>
        </div>
      </div>

      <div
        class="bg-[#18181b] border border-[#27272a] rounded-xl p-5 lg:col-span-2 shadow-lg flex flex-col justify-between"
      >
        <div class="flex justify-between items-end mb-3">
          <h3 class="text-red-500 font-bold text-lg tracking-wider">GASTOS</h3>
          <div class="text-right">
            <span class="text-[10px] text-gray-500 uppercase">Meta</span>
            <p class="text-white font-bold">{{ formatarMoeda(orcamento.resumo.gastosPrevisto) }}</p>
          </div>
        </div>
        <div class="h-4 bg-[#27272a] rounded-full overflow-hidden mb-3 relative">
          <div
            class="h-full bg-red-500 rounded-full"
            :style="{ width: `${Math.min(orcamento.resumo.gastosPercentual, 100)}%` }"
          ></div>
          <span class="absolute left-2 top-0.5 text-[10px] font-bold text-white"
            >{{ orcamento.resumo.gastosPercentual }}%</span
          >
        </div>
        <div class="flex justify-between items-end">
          <div>
            <span class="text-[10px] text-gray-500 uppercase">Restante</span>
            <p class="text-orange-400 font-bold">
              {{ formatarMoeda(orcamento.resumo.gastosRestante) }}
            </p>
          </div>
          <div class="text-right">
            <span class="text-[10px] text-gray-500 uppercase">Realizado</span>
            <p class="text-white font-bold bg-[#27272a] px-2 py-0.5 rounded">
              {{ formatarMoeda(orcamento.resumo.gastosReal) }}
            </p>
          </div>
        </div>
      </div>

      <div class="flex flex-col gap-4 lg:col-span-1">
        <div class="h-16">
          <PeriodPicker
            :month="month"
            :year="year"
            @update:month="$emit('update:month', $event)"
            @update:year="$emit('update:year', $event)"
            @change="$emit('change')"
          />
        </div>
        <div
          class="bg-[#18181b] border border-[#27272a] rounded-xl p-4 shadow-lg flex-1 flex flex-col justify-center items-center"
        >
          <span class="text-xs text-gray-500 uppercase tracking-wider mb-1">Saldo Previsto</span>
          <span class="text-lg font-bold text-gray-400 mb-3">{{
            formatarMoeda(orcamento.resumo.saldoPrevisto)
          }}</span>

          <span class="text-xs text-gray-500 uppercase tracking-wider mb-1">Saldo Atual</span>
          <span
            class="text-xl font-bold"
            :class="orcamento.resumo.saldoReal >= 0 ? 'text-emerald-500' : 'text-red-500'"
            >{{ formatarMoeda(orcamento.resumo.saldoReal) }}</span
          >
        </div>
      </div>
    </div>

    <div class="bg-[#18181b] border border-[#27272a] rounded-xl p-4 shadow-lg">
      <p class="text-white text-sm font-semibold mb-3 flex items-center gap-2">
        <span class="text-orange-400"
          >📈 {{ orcamento.resumo.percentualComprometido }}% comprometido</span
        >
        <span class="text-gray-400 font-normal"
          >— {{ orcamento.resumo.mensagemComprometimento }}</span
        >
      </p>
      <div class="h-3 w-full bg-[#27272a] rounded-full overflow-hidden">
        <div
          class="h-full rounded-full transition-all duration-500"
          :class="orcamento.resumo.percentualComprometido > 100 ? 'bg-red-500' : 'bg-emerald-500'"
          :style="{ width: `${Math.min(orcamento.resumo.percentualComprometido, 100)}%` }"
        ></div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="bg-[#18181b] border border-[#27272a] rounded-xl p-5 shadow-lg lg:col-span-1">
        <h3 class="font-bold text-gray-300 text-sm mb-4 flex items-center gap-2">
          <span>💡</span> DICAS DO PERÍODO
        </h3>
        <div class="space-y-3">
          <div
            v-for="(insight, index) in orcamento.insights"
            :key="index"
            class="bg-[#27272a]/50 border border-[#3f3f46] rounded-lg p-3 flex gap-3 text-sm text-gray-300"
          >
            <span class="text-emerald-500" v-if="insight.includes('Bom')">✓</span>
            <span class="text-red-500" v-else>⚠️</span>
            {{ insight }}
          </div>
        </div>
      </div>

      <div class="lg:col-span-2 space-y-6">
        <div>
          <h3
            class="font-bold text-emerald-500 text-sm mb-3 uppercase tracking-widest pl-2 border-l-2 border-emerald-500"
          >
            Entradas Planejadas
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div
              v-for="cat in entradasPlanejadas"
              :key="cat.categoriaUuid"
              class="bg-white rounded-xl p-4 flex justify-between items-center shadow-md"
            >
              <div class="flex items-center gap-3">
                <div
                  class="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-emerald-500 text-xl"
                >
                  💳
                </div>
                <div>
                  <p class="font-bold text-gray-800">{{ cat.nome }}</p>
                  <p class="text-xs text-gray-500">Meta: {{ formatarMoeda(cat.valorPrevisto) }}</p>
                </div>
              </div>
              <div class="text-right">
                <p class="font-bold text-emerald-600 text-sm uppercase">A Receber</p>
                <p class="text-[10px] text-gray-400 flex items-center justify-end gap-1">
                  No plano <span class="text-emerald-500">✓</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3
            class="font-bold text-red-500 text-sm mb-3 uppercase tracking-widest pl-2 border-l-2 border-red-500"
          >
            Saídas Planejadas
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div
              v-for="cat in saidasPlanejadas"
              :key="cat.categoriaUuid"
              class="bg-white rounded-xl p-4 flex justify-between items-center shadow-md"
            >
              <div class="flex items-center gap-3">
                <div
                  class="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-orange-500 text-xl"
                >
                  {{ cat.status === 'Estourado' ? '⚠️' : '📄' }}
                </div>
                <div>
                  <p class="font-bold text-gray-800">{{ cat.nome }}</p>
                  <p class="text-xs text-gray-500">Meta: {{ formatarMoeda(cat.valorPrevisto) }}</p>
                </div>
              </div>
              <div class="text-right">
                <p
                  class="font-bold text-sm uppercase"
                  :class="cat.status === 'Estourado' ? 'text-red-500' : 'text-emerald-600'"
                >
                  {{ formatarMoeda(Math.abs(cat.saldoRestante)) }}
                  {{ cat.status === 'Estourado' ? 'A MAIS' : 'A MENOS' }}
                </p>
                <p class="text-[10px] text-gray-400 flex items-center justify-end gap-1">
                  {{ cat.status }}
                  <span v-if="cat.status === 'Dentro'" class="text-emerald-500">✓</span>
                  <span v-else class="text-red-500">!</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import PeriodPicker from '@/shared/components/PeriodPicker.vue'
import type { OrcamentoDashboard, OrcamentoCategoria } from '../types/Dashboard'

const props = defineProps<{
  orcamento: OrcamentoDashboard
  month: number
  year: number
}>()

defineEmits<{
  (e: 'update:month', value: number): void
  (e: 'update:year', value: number): void
  (e: 'change'): void
}>()

const entradasPlanejadas = computed(
  () => props.orcamento.categorias.filter((c: OrcamentoCategoria) => c.tipo === 'E') || [],
)
const saidasPlanejadas = computed(
  () => props.orcamento.categorias.filter((c: OrcamentoCategoria) => c.tipo === 'S') || [],
)

const formatarMoeda = (valor: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor)
</script>
