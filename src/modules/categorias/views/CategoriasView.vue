<template>
  <div class="flex flex-col h-[calc(100vh-8rem)] min-h-150 space-y-6">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-0 pb-4">
      <div
        class="bg-[#121214] border border-[#27272a] rounded-2xl flex flex-col h-full overflow-hidden shadow-lg"
      >
        <div
          class="p-6 border-b border-[#27272a] flex justify-between items-center bg-[#18181b] shrink-0"
        >
          <div class="flex items-center gap-3">
            <div class="p-2 bg-emerald-500/10 rounded-lg">
              <ArrowDownCircleIcon class="w-6 h-6 text-emerald-500" />
            </div>
            <h2 class="text-xl font-bold text-emerald-500 tracking-wide">Entradas</h2>
          </div>
          <button
            @click="abrirModalNova('E')"
            class="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm shadow-md"
          >
            Nova
          </button>
        </div>

        <div class="p-4 flex-1 min-h-0 overflow-y-auto space-y-3 custom-scrollbar">
          <div v-if="categoriaStore.isLoading" class="text-center text-gray-500 py-10">
            Carregando...
          </div>

          <div
            v-else
            v-for="cat in receitasPaginadas"
            :key="cat.uuid"
            class="bg-[#18181b] border border-[#27272a] hover:border-[#3f3f46] rounded-xl p-4 flex justify-between items-center transition-colors group"
          >
            <div class="flex items-center gap-4 font-bold text-sm text-gray-300">
              <component :is="getIcon(cat.icone)" class="w-5 h-5 text-emerald-500" />
              {{ cat.nome }}
            </div>

            <div class="flex items-center gap-3">
              <button
                @click="editar(cat)"
                class="hover:scale-110 transition-transform text-lg"
                title="Editar"
              >
                ✏️
              </button>
              <button
                @click="excluir(cat.uuid)"
                class="hover:scale-110 transition-transform text-lg"
                title="Excluir"
              >
                🗑️
              </button>
            </div>
          </div>
        </div>

        <div
          class="p-4 bg-[#18181b] border-t border-[#27272a] flex justify-center items-center gap-4 shrink-0"
        >
          <button
            @click="pageReceitas--"
            :disabled="pageReceitas === 1"
            class="text-xs font-bold text-gray-500 hover:text-white disabled:opacity-30 uppercase tracking-widest transition-colors"
          >
            Anterior
          </button>
          <span class="text-xs font-bold text-gray-400"
            >{{ pageReceitas }} / {{ totalPagesReceitas || 1 }}</span
          >
          <button
            @click="pageReceitas++"
            :disabled="pageReceitas >= totalPagesReceitas"
            class="text-xs font-bold text-gray-500 hover:text-white disabled:opacity-30 uppercase tracking-widest transition-colors"
          >
            Próximo
          </button>
        </div>
      </div>

      <div
        class="bg-[#121214] border border-[#27272a] rounded-2xl flex flex-col h-full overflow-hidden shadow-lg"
      >
        <div
          class="p-6 border-b border-[#27272a] flex justify-between items-center bg-[#18181b] shrink-0"
        >
          <div class="flex items-center gap-3">
            <div class="p-2 bg-red-500/10 rounded-lg">
              <ArrowUpCircleIcon class="w-6 h-6 text-red-500" />
            </div>
            <h2 class="text-xl font-bold text-red-500 tracking-wide">Saídas</h2>
          </div>
          <button
            @click="abrirModalNova('S')"
            class="bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm shadow-md"
          >
            Nova
          </button>
        </div>

        <div class="p-4 flex-1 min-h-0 overflow-y-auto space-y-4 custom-scrollbar">
          <div v-if="categoriaStore.isLoading" class="text-center text-gray-500 py-10">
            Carregando...
          </div>

          <div
            v-else
            v-for="cat in despesasPaginadas"
            :key="cat.uuid"
            class="bg-[#18181b] border border-[#27272a] rounded-xl overflow-hidden transition-all duration-300 shrink-0"
          >
            <div
              @click="toggleAccordion(cat.uuid)"
              class="p-4 flex justify-between items-center group bg-[#1c1c1f] cursor-pointer hover:bg-[#27272a]/50 transition-colors"
            >
              <div class="flex items-center gap-4 font-bold text-sm text-white select-none">
                <component :is="getIcon(cat.icone)" class="w-5 h-5 text-red-500" />
                {{ cat.nome }}
              </div>

              <div class="flex items-center gap-3">
                <div class="flex items-center gap-3">
                  <button
                    @click.stop="abrirModalNovaSub('S', cat.uuid)"
                    class="hover:scale-110 transition-transform text-lg"
                    title="Adicionar Subcategoria"
                  >
                    ➕
                  </button>
                  <button
                    @click.stop="editar(cat)"
                    class="hover:scale-110 transition-transform text-lg"
                    title="Editar Pai"
                  >
                    ✏️
                  </button>
                  <button
                    @click.stop="excluir(cat.uuid)"
                    class="hover:scale-110 transition-transform text-lg"
                    title="Excluir Pai"
                  >
                    🗑️
                  </button>
                </div>
                <ChevronDownIcon
                  v-if="cat.itens && cat.itens.length > 0"
                  class="w-5 h-5 text-gray-500 transition-transform duration-300 ml-2"
                  :class="{ 'rotate-180': expandedCategories.includes(cat.uuid) }"
                />
              </div>
            </div>

            <div
              v-if="cat.itens && cat.itens.length > 0 && expandedCategories.includes(cat.uuid)"
              class="border-t border-[#27272a]/50 bg-[#121214] animate-fade-in-down"
            >
              <div
                v-for="sub in cat.itens"
                :key="sub.uuid"
                class="pl-12 pr-4 py-3 flex justify-between items-center hover:bg-[#27272a]/30 transition-colors border-l-2 border-transparent hover:border-red-500/50 group"
              >
                <div class="flex items-center gap-3 text-sm text-gray-400 font-medium select-none">
                  <component :is="getIcon(sub.icone)" class="w-4 h-4 text-gray-500" />
                  {{ sub.nome }}
                </div>
                <div class="flex items-center gap-3">
                  <button
                    @click="editar(sub)"
                    class="hover:scale-110 transition-transform text-lg"
                    title="Editar"
                  >
                    ✏️
                  </button>
                  <button
                    @click="excluir(sub.uuid)"
                    class="hover:scale-110 transition-transform text-lg"
                    title="Excluir"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          class="p-4 bg-[#18181b] border-t border-[#27272a] flex justify-center items-center gap-4 shrink-0"
        >
          <button
            @click="pageDespesas--"
            :disabled="pageDespesas === 1"
            class="text-xs font-bold text-gray-500 hover:text-white disabled:opacity-30 uppercase tracking-widest transition-colors"
          >
            Anterior
          </button>
          <span class="text-xs font-bold text-gray-400"
            >{{ pageDespesas }} / {{ totalPagesDespesas || 1 }}</span
          >
          <button
            @click="pageDespesas++"
            :disabled="pageDespesas >= totalPagesDespesas"
            class="text-xs font-bold text-gray-500 hover:text-white disabled:opacity-30 uppercase tracking-widest transition-colors"
          >
            Próximo
          </button>
        </div>
      </div>
    </div>

    <CategoriaModal
      v-if="isModalOpen"
      :itemToEdit="itemSelecionado"
      :tipoFluxo="tipoModal"
      :categoriaPaiUuid="paiUuidSelecionado"
      @close="fecharModal"
      @save="onSalvo"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, type Component } from 'vue'
import {
  ArrowDownCircle as ArrowDownCircleIcon,
  ArrowUpCircle as ArrowUpCircleIcon,
  ChevronDown as ChevronDownIcon,
} from 'lucide-vue-next'
import * as LucideIcons from 'lucide-vue-next'
import { api } from '@/shared/http/api'
import { useCategoriaStore } from '../stores/categoriaStore'
import type { CategoriaTree } from '../types/Categoria'
import CategoriaModal from '../components/CategoriaModal.vue'

const categoriaStore = useCategoriaStore()

const isModalOpen = ref(false)
const tipoModal = ref<'E' | 'S'>('S')
const itemSelecionado = ref<CategoriaTree | null>(null)
const paiUuidSelecionado = ref<string | null>(null)

const expandedCategories = ref<string[]>([])

const toggleAccordion = (uuid: string) => {
  if (expandedCategories.value.includes(uuid)) {
    expandedCategories.value = expandedCategories.value.filter((id) => id !== uuid)
  } else {
    expandedCategories.value.push(uuid)
  }
}

const itemsPerPageReceitas = 7
const itemsPerPageDespesas = 7
const pageReceitas = ref(1)
const pageDespesas = ref(1)

const totalPagesReceitas = computed(() =>
  Math.ceil(categoriaStore.receitas.length / itemsPerPageReceitas),
)
const receitasPaginadas = computed(() => {
  const start = (pageReceitas.value - 1) * itemsPerPageReceitas
  return categoriaStore.receitas.slice(start, start + itemsPerPageReceitas)
})

const totalPagesDespesas = computed(() =>
  Math.ceil(categoriaStore.despesas.length / itemsPerPageDespesas),
)
const despesasPaginadas = computed(() => {
  const start = (pageDespesas.value - 1) * itemsPerPageDespesas
  return categoriaStore.despesas.slice(start, start + itemsPerPageDespesas)
})

const abrirModalNova = (tipo: 'E' | 'S') => {
  itemSelecionado.value = null
  paiUuidSelecionado.value = null
  tipoModal.value = tipo
  isModalOpen.value = true
}

const abrirModalNovaSub = (tipo: 'E' | 'S', paiUuid: string) => {
  itemSelecionado.value = null
  paiUuidSelecionado.value = paiUuid
  tipoModal.value = tipo
  isModalOpen.value = true

  if (!expandedCategories.value.includes(paiUuid)) {
    expandedCategories.value.push(paiUuid)
  }
}

const editar = (item: CategoriaTree) => {
  itemSelecionado.value = item
  tipoModal.value = item.tipo || 'S'
  paiUuidSelecionado.value = null
  isModalOpen.value = true
}

const excluir = async (uuid: string) => {
  if (
    confirm(
      'Tem certeza que deseja excluir esta categoria? Isso pode afetar lançamentos vinculados.',
    )
  ) {
    try {
      await api.delete(`/api/categorias/${uuid}`)
      await categoriaStore.fetchCategoriasTree(true)
    } catch (error) {
      console.error('Erro ao excluir:', error)
      alert('Erro ao excluir a categoria.')
    }
  }
}

const fecharModal = () => {
  isModalOpen.value = false
  itemSelecionado.value = null
  paiUuidSelecionado.value = null
}

const onSalvo = async () => {
  fecharModal()
  await categoriaStore.fetchCategoriasTree(true)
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
  return (icon as Component) || (LucideIcons.Tag as Component)
}

onMounted(() => {
  if (!categoriaStore.isLoaded) {
    categoriaStore.fetchCategoriasTree()
  }
})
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

.animate-fade-in-down {
  animation: fadeInDown 0.2s ease-out forwards;
}
@keyframes fadeInDown {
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
