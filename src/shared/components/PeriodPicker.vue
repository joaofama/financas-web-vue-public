<template>
  <div class="relative flex flex-col h-full w-full">
    <div
      @click="togglePicker"
      class="bg-[#18181b] border border-[#27272a] rounded-xl p-4 flex flex-col items-center justify-center shadow-lg cursor-pointer hover:bg-[#27272a] transition-colors h-full w-full"
    >
      <span class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Período</span>
      <div class="flex items-center gap-2">
        <span class="text-xl font-bold text-white">{{ periodoFormatado }}</span>
        <span
          class="text-gray-400 transition-transform duration-200"
          :class="{ 'rotate-180': isOpen }"
          >⌄</span
        >
      </div>
    </div>

    <div
      v-if="isOpen"
      class="absolute top-[calc(100%+8px)] right-0 z-50 bg-[#18181b] border border-[#27272a] rounded-xl p-5 w-72 shadow-2xl"
    >
      <div class="flex justify-between items-center mb-6 text-white">
        <button @click.stop="prevYear" class="hover:text-[#818cf8] px-2 py-1 transition-colors">
          ❮
        </button>
        <span class="font-bold text-lg tracking-wider">{{ tempYear }}</span>
        <button @click.stop="nextYear" class="hover:text-[#818cf8] px-2 py-1 transition-colors">
          ❯
        </button>
      </div>

      <div class="grid grid-cols-3 gap-3">
        <button
          v-for="(mes, index) in meses"
          :key="mes"
          @click.stop="selectMonth(index)"
          :class="[
            'py-2 rounded-lg text-sm transition-all duration-200 uppercase tracking-wider',
            month === index + 1 && year === tempYear
              ? 'bg-[#4f46e5] text-white font-bold shadow-lg shadow-indigo-500/20'
              : 'text-gray-400 hover:bg-[#27272a] hover:text-white',
          ]"
        >
          {{ mes }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

// Definindo o que o componente recebe (props) e o que ele devolve (emits)
const props = defineProps<{
  month: number
  year: number
}>()

const emit = defineEmits<{
  (e: 'update:month', value: number): void
  (e: 'update:year', value: number): void
  (e: 'change'): void
}>()

// Estado local do componente
const isOpen = ref(false)
const tempYear = ref(props.year) // Ano temporário para navegação
const meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

const periodoFormatado = computed(() => {
  // Garantia de tipo seguro para o TypeScript (Fallback para string vazia)
  const mesString = meses[props.month - 1] || ''
  return `${mesString.toUpperCase()}/${props.year}`
})

const togglePicker = () => {
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    tempYear.value = props.year // Reseta o ano de navegação para o ano atual selecionado
  }
}

const prevYear = () => {
  tempYear.value--
}

const nextYear = () => {
  tempYear.value++
}

const selectMonth = (index: number) => {
  const selectedMonth = index + 1

  // Atualiza os valores no componente pai (DashboardView) via v-model
  emit('update:month', selectedMonth)
  emit('update:year', tempYear.value)

  // Emite o evento de mudança para o Dashboard disparar a API novamente
  emit('change')

  isOpen.value = false
}
</script>
