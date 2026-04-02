<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80">
    <div
      class="bg-[#121215] w-full max-w-md rounded-2xl border border-[#27272a] overflow-hidden shadow-2xl"
    >
      <div class="flex justify-between items-center p-6 border-b border-[#27272a]">
        <h2 class="text-xl font-bold text-white">{{ orcamento ? 'Editar Meta' : 'Nova Meta' }}</h2>
        <button @click="$emit('close')" class="text-gray-500 hover:text-white transition-colors">
          <XIcon class="w-5 h-5" />
        </button>
      </div>

      <div class="p-6">
        <form @submit.prevent="salvar">
          <div class="mb-5">
            <label class="block text-gray-400 text-xs font-bold mb-2 uppercase tracking-wide"
              >Tipo de Fluxo</label
            >
            <div class="flex bg-[#1a1a1f] p-1 rounded-xl border border-[#27272a]">
              <button
                type="button"
                @click="alterarTipo('E')"
                class="flex-1 flex justify-center items-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all"
                :class="
                  form.tipo === 'E'
                    ? 'bg-[#10b981] text-white shadow-md'
                    : 'text-gray-500 hover:text-gray-300'
                "
              >
                <ArrowUpCircleIcon class="w-4 h-4" /> Receita
              </button>
              <button
                type="button"
                @click="alterarTipo('S')"
                class="flex-1 flex justify-center items-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all"
                :class="
                  form.tipo === 'S'
                    ? 'bg-[#ff0055] text-white shadow-md'
                    : 'text-gray-500 hover:text-gray-300'
                "
              >
                <ArrowDownCircleIcon class="w-4 h-4" /> Despesa
              </button>
            </div>
          </div>

          <div class="mb-5 relative">
            <label class="block text-gray-400 text-xs font-bold mb-2 uppercase tracking-wide"
              >Categoria</label
            >

            <div
              @click="isDropdownOpen = !isDropdownOpen"
              class="w-full bg-[#1a1a1f] border border-[#27272a] rounded-lg p-3 flex justify-between items-center cursor-pointer hover:border-[#4f46e5] transition-colors"
              :class="isDropdownOpen ? 'border-[#4f46e5]' : ''"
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
              class="absolute z-50 w-full mt-2 bg-[#1a1a1f] border border-[#27272a] rounded-xl shadow-2xl overflow-hidden"
            >
              <div class="p-3 border-b border-[#27272a]">
                <div class="relative">
                  <SearchIcon class="w-4 h-4 text-gray-500 absolute left-3 top-2.5" />
                  <input
                    v-model="searchQuery"
                    type="text"
                    placeholder="Pesquisar categoria..."
                    class="w-full bg-[#121214] text-white border border-[#27272a] rounded-lg py-2 pl-9 pr-3 text-sm focus:outline-none focus:border-[#4f46e5] transition-colors"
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

          <div class="mb-8 mt-4">
            <label class="block text-gray-400 text-xs font-bold mb-2 uppercase tracking-wide"
              >Valor da Meta</label
            >
            <div class="relative">
              <span class="text-gray-500 font-bold absolute left-4 top-3.5 pointer-events-none"
                >R$</span
              >
              <input
                type="number"
                step="0.01"
                v-model="form.valor"
                required
                class="w-full bg-[#1a1a1f] text-white font-bold border border-[#27272a] rounded-lg p-3 pl-11 focus:outline-none focus:border-[#4f46e5] transition-colors"
              />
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
              :disabled="!form.categoriaUuid"
              class="bg-[#4f46e5] hover:bg-[#4338ca] disabled:opacity-50 disabled:hover:bg-[#4f46e5] text-white font-bold py-3 px-10 rounded-xl transition-colors shadow-lg shadow-indigo-500/20"
            >
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, type Component } from 'vue'
import {
  XIcon,
  ArrowUpCircleIcon,
  ArrowDownCircleIcon,
  ChevronDownIcon,
  SearchIcon,
  TagIcon,
} from 'lucide-vue-next'
import * as LucideIcons from 'lucide-vue-next'
import type { Orcamento, OrcamentoPayload } from '../types/Orcamento'
import { useCategoriaStore } from '@/modules/categorias/stores/categoriaStore'

const props = defineProps<{
  orcamento?: Orcamento | null
  anoAtual: number
  mesAtual: number
}>()

const emit = defineEmits(['close', 'salvar'])

const categoriaStore = useCategoriaStore()

const form = ref<OrcamentoPayload>({
  categoriaUuid: '',
  tipo: 'S', // Padrão: Despesa
  valor: 0.0,
  ano: props.anoAtual,
  mes: props.mesAtual,
})

const isDropdownOpen = ref(false)
const searchQuery = ref('')

onMounted(() => {
  if (!categoriaStore.isLoaded) {
    categoriaStore.fetchCategoriasTree()
  }

  if (props.orcamento) {
    form.value = {
      categoriaUuid: props.orcamento.categoriaUuid,
      tipo: props.orcamento.tipo,
      valor: props.orcamento.valor,
      ano: props.anoAtual,
      mes: props.mesAtual,
    }
  }
})

const alterarTipo = (novoTipo: 'E' | 'S') => {
  if (form.value.tipo !== novoTipo) {
    form.value.tipo = novoTipo
    form.value.categoriaUuid = ''
    searchQuery.value = ''
  }
}

const selecionarCategoria = (uuid: string) => {
  form.value.categoriaUuid = uuid
  isDropdownOpen.value = false
  searchQuery.value = ''
}

const categoriasFiltradas = computed(() => {
  const isReceita = form.value.tipo === 'E'
  const listaBase = isReceita ? categoriaStore.receitas : categoriaStore.despesas
  const termo = searchQuery.value.toLowerCase()

  const resultado: Array<{ uuid: string; nome: string; icone: string; isSub: boolean }> = []

  listaBase.forEach((cat) => {
    const matchPai = cat.nome.toLowerCase().includes(termo)

    if (isReceita) {
      if (matchPai) {
        resultado.push({ uuid: cat.uuid, nome: cat.nome, icone: cat.icone, isSub: false })
      }
    } else {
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
    }
  })

  return resultado
})

const nomeCategoriaSelecionada = computed(() => {
  if (!form.value.categoriaUuid) return 'Escolha a categoria da meta...'

  const isReceita = form.value.tipo === 'E'
  const listaBase = isReceita ? categoriaStore.receitas : categoriaStore.despesas

  for (const cat of listaBase) {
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

const salvar = () => {
  emit('salvar', { ...form.value })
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
