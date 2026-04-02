<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80">
    <div
      class="bg-[#121215] w-full max-w-md rounded-2xl border border-gray-800 overflow-hidden shadow-2xl"
    >
      <div class="flex justify-between items-center p-6 border-b border-gray-800">
        <h2 class="text-xl font-bold text-white">{{ despesa ? 'Editar' : 'Nova' }} Despesa Fixa</h2>
        <button @click="$emit('close')" class="text-gray-500 hover:text-white transition-colors">
          <XIcon class="w-5 h-5" />
        </button>
      </div>

      <div class="p-6">
        <form @submit.prevent="salvar">
          <div class="mb-5 relative">
            <label class="block text-gray-400 text-xs font-bold mb-2 uppercase tracking-wide"
              >Categoria</label
            >

            <div
              @click="isDropdownOpen = !isDropdownOpen"
              class="w-full bg-[#1a1a1f] border border-gray-800 rounded-lg p-3 flex justify-between items-center cursor-pointer hover:border-purple-500 transition-colors"
              :class="isDropdownOpen ? 'border-purple-500' : ''"
            >
              <span
                class="text-sm font-medium"
                :class="form.categoriaUuid ? 'text-white' : 'text-gray-500'"
              >
                {{ nomeCategoriaSelecionada }}
              </span>
              <ChevronDownIcon
                class="w-4 h-4 text-gray-500 transition-transform duration-200"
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
              class="absolute z-50 w-full mt-2 bg-[#1a1a1f] border border-gray-800 rounded-xl shadow-2xl overflow-hidden"
            >
              <div class="p-3 border-b border-gray-800">
                <div class="relative">
                  <SearchIcon class="w-4 h-4 text-gray-500 absolute left-3 top-2.5" />
                  <input
                    v-model="searchQuery"
                    type="text"
                    placeholder="Pesquisar categoria..."
                    class="w-full bg-[#121214] text-white border border-gray-800 rounded-lg py-2 pl-9 pr-3 text-sm focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>
              </div>

              <div class="max-h-60 overflow-y-auto custom-scrollbar">
                <div v-if="categoriaStore.isLoading" class="p-4 text-center text-sm text-gray-500">
                  Carregando categorias...
                </div>

                <div
                  v-else-if="categoriasFiltradas.length === 0"
                  class="p-4 text-center text-sm text-gray-500"
                >
                  Nenhuma categoria encontrada.
                </div>

                <div
                  v-else
                  v-for="cat in categoriasFiltradas"
                  :key="cat.uuid"
                  @click="selecionarCategoria(cat.uuid)"
                  class="px-4 py-3 flex items-center gap-3 cursor-pointer hover:bg-[#27272a]/50 transition-colors"
                  :class="cat.isSub ? 'pl-10 font-medium text-gray-400' : 'font-bold text-gray-200'"
                >
                  <component :is="getIcon(cat.icone)" class="w-4 h-4 shrink-0 text-gray-500" />
                  <span class="text-sm truncate">{{ cat.nome }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="flex gap-4 mb-8">
            <div class="w-1/2">
              <label class="block text-gray-400 text-xs font-bold mb-2 uppercase tracking-wide"
                >Dia Vencimento</label
              >
              <div class="relative">
                <CalendarIcon
                  class="w-4 h-4 text-gray-500 absolute left-3 top-3.5 pointer-events-none"
                />
                <select
                  v-model="form.diaVencimento"
                  class="w-full bg-[#1a1a1f] text-gray-300 border border-gray-800 rounded-lg p-3 pl-10 focus:outline-none focus:border-purple-500 transition-colors appearance-none"
                >
                  <option v-for="dia in 31" :key="dia" :value="dia">{{ dia }}</option>
                </select>
              </div>
            </div>

            <div class="w-1/2">
              <label class="block text-gray-400 text-xs font-bold mb-2 uppercase tracking-wide"
                >Valor</label
              >
              <div class="relative">
                <span class="text-gray-500 font-bold absolute left-3 top-3.5 pointer-events-none"
                  >R$</span
                >
                <input
                  type="number"
                  step="0.01"
                  v-model="form.valor"
                  class="w-full bg-[#1a1a1f] text-red-400 font-bold border border-gray-800 rounded-lg p-3 pl-10 focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>
            </div>
          </div>

          <div class="flex items-center justify-between mt-4">
            <button
              type="button"
              @click="$emit('close')"
              class="text-gray-400 hover:text-white font-medium text-sm transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="store.loading || !form.categoriaUuid"
              class="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:hover:bg-purple-600 text-white font-bold py-3 px-8 rounded-lg transition-colors"
            >
              {{ store.loading ? 'Salvando...' : 'Salvar Despesa Fixa' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, type Component } from 'vue'
import { XIcon, CalendarIcon, ChevronDownIcon, SearchIcon, TagIcon } from 'lucide-vue-next'
import * as LucideIcons from 'lucide-vue-next'
import type { DespesaFixa, DespesaFixaPayload } from '../types/DespesaFixa'
import { useDespesasFixasStore } from '../stores/despesasFixasStore'
import { useCategoriaStore } from '@/modules/categorias/stores/categoriaStore'

const props = defineProps<{
  despesa?: DespesaFixa | null
}>()

const emit = defineEmits(['close'])
const store = useDespesasFixasStore()
const categoriaStore = useCategoriaStore()

const form = ref<DespesaFixaPayload>({
  categoriaUuid: null,
  diaVencimento: 1,
  valor: 0.0,
})

const isDropdownOpen = ref(false)
const searchQuery = ref('')

onMounted(() => {
  if (!categoriaStore.isLoaded) {
    categoriaStore.fetchCategoriasTree()
  }

  if (props.despesa) {
    form.value = {
      categoriaUuid: props.despesa.categoriaUuid,
      diaVencimento: props.despesa.diaVencimento,
      valor: props.despesa.valor,
    }
  }
})

const selecionarCategoria = (uuid: string) => {
  form.value.categoriaUuid = uuid
  isDropdownOpen.value = false
  searchQuery.value = ''
}

const categoriasFiltradas = computed(() => {
  // Para Despesas Fixas, usamos APENAS as despesas do cache
  const listaBase = categoriaStore.despesas
  const termo = searchQuery.value.toLowerCase()

  const resultado: Array<{ uuid: string; nome: string; icone: string; isSub: boolean }> = []

  listaBase.forEach((cat) => {
    const matchPai = cat.nome.toLowerCase().includes(termo)

    if (cat.itens && cat.itens.length > 0) {
      const subsQueDeramMatch = cat.itens
        .filter((sub) => sub.nome.toLowerCase().includes(termo))
        .map((sub) => ({ uuid: sub.uuid, nome: sub.nome, icone: sub.icone, isSub: true }))

      if (matchPai || subsQueDeramMatch.length > 0) {
        resultado.push({ uuid: cat.uuid, nome: cat.nome, icone: cat.icone, isSub: false })
        const filhasParaAdicionar = matchPai
          ? cat.itens.map((s) => ({ uuid: s.uuid, nome: s.nome, icone: s.icone, isSub: true }))
          : subsQueDeramMatch
        resultado.push(...filhasParaAdicionar)
      }
    } else {
      if (matchPai) {
        resultado.push({ uuid: cat.uuid, nome: cat.nome, icone: cat.icone, isSub: false })
      }
    }
  })

  return resultado
})

const nomeCategoriaSelecionada = computed(() => {
  if (!form.value.categoriaUuid) return 'Selecione a categoria da conta...'

  for (const cat of categoriaStore.despesas) {
    if (cat.uuid === form.value.categoriaUuid) return cat.nome
    if (cat.itens) {
      const sub = cat.itens.find((s) => s.uuid === form.value.categoriaUuid)
      if (sub) return sub.nome
    }
  }
  return 'Categoria não encontrada'
})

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

const salvar = async () => {
  if (!form.value.categoriaUuid) return

  try {
    const payload = { ...form.value }

    if (props.despesa) {
      await store.atualizarDespesa(props.despesa.uuid, payload)
    } else {
      await store.criarDespesa(payload)
    }

    emit('close')
  } catch {
    console.log('Ação abortada devido a erro na Store.')
  }
}
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #27272a;
  border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #3f3f46;
}
</style>
