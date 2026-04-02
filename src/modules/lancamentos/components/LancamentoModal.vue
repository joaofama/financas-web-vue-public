<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center px-4">
    <div class="absolute inset-0 bg-black/70 backdrop-blur-sm" @click="$emit('close')"></div>

    <div
      class="relative bg-[#121214] border border-[#27272a] rounded-2xl w-full max-w-md shadow-2xl flex flex-col overflow-hidden animate-fade-in-up"
    >
      <div class="flex justify-between items-center p-6 border-b border-[#27272a]">
        <h2 class="text-xl font-bold text-white tracking-wide">
          {{ isEditing ? 'Editar Lançamento' : 'Novo Lançamento' }}
        </h2>
        <button @click="$emit('close')" class="text-gray-500 hover:text-white transition-colors">
          <XIcon class="w-6 h-6" />
        </button>
      </div>

      <form @submit.prevent="salvar" class="p-6 space-y-6">
        <div>
          <label class="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3"
            >Tipo de Fluxo</label
          >
          <div class="flex bg-[#1a1a1f] p-1 rounded-xl border border-[#27272a]">
            <button
              type="button"
              @click="form.tipo = 'E'"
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
              @click="form.tipo = 'S'"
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

        <div class="relative z-40">
          <label class="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2"
            >Categoria</label
          >

          <div
            v-if="isCategoriaOpen"
            @click="isCategoriaOpen = false"
            class="fixed inset-0 z-40"
          ></div>

          <button
            type="button"
            @click="isCategoriaOpen = !isCategoriaOpen"
            :class="isCategoriaOpen ? 'border-[#4f46e5]' : 'border-[#27272a]'"
            class="relative z-50 w-full bg-[#18181b] border rounded-xl px-4 py-3 flex justify-between items-center text-left transition-colors focus:outline-none"
          >
            <span :class="selectedCategoriaNome ? 'text-white font-semibold' : 'text-gray-500'">
              {{ selectedCategoriaNome || 'Selecione uma opção...' }}
            </span>
            <ChevronDownIcon
              class="w-4 h-4 text-gray-500 transition-transform duration-200"
              :class="{ 'rotate-180': isCategoriaOpen }"
            />
          </button>

          <div
            v-if="isCategoriaOpen"
            class="absolute top-[calc(100%+8px)] left-0 w-full bg-[#1a1a1f] border border-[#27272a] rounded-xl shadow-2xl z-50 max-h-72 flex flex-col overflow-hidden"
          >
            <div class="p-3 border-b border-[#27272a] sticky top-0 z-10">
              <div class="relative">
                <input
                  type="text"
                  v-model="categoriaBusca"
                  placeholder="Pesquisar categoria..."
                  class="w-full bg-[#121214] border border-[#27272a] rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-[#4f46e5] transition-colors"
                />
                <SearchIcon class="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
              </div>
            </div>

            <div class="overflow-y-auto grow custom-scrollbar">
              <div v-if="categoriaStore.isLoading" class="text-center p-4 text-gray-500 text-sm">
                Carregando categorias...
              </div>
              <div
                v-else-if="categoriasFiltradas.length === 0"
                class="text-center p-4 text-gray-500 text-sm"
              >
                Nenhuma categoria encontrada.
              </div>

              <div v-else class="flex flex-col p-1">
                <button
                  v-for="cat in categoriasFiltradas"
                  :key="cat.uuid"
                  type="button"
                  @click="selecionarCategoria(cat.uuid, cat.nome)"
                  class="w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-[#27272a]/70 transition-colors rounded-lg"
                  :class="cat.isSub ? 'pl-10 font-medium text-gray-400' : 'font-bold text-gray-200'"
                >
                  <component :is="getIcon(cat.icone)" class="w-4 h-4 shrink-0 text-gray-500" />
                  <span class="text-sm truncate">{{ cat.nome }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2"
              >Data</label
            >
            <input
              type="date"
              v-model="form.data"
              class="w-full bg-[#18181b] border border-[#27272a] rounded-xl px-4 py-3 text-white outline-none focus:border-[#4f46e5] transition-colors custom-date-input"
              required
            />
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2"
              >Valor</label
            >
            <div
              class="relative flex items-center bg-[#18181b] border border-[#27272a] rounded-xl focus-within:border-[#4f46e5] focus-within:ring-1 focus-within:ring-[#4f46e5] transition-all overflow-hidden"
            >
              <span class="pl-4 text-gray-500 font-bold select-none">R$</span>
              <input
                ref="valorInputRef"
                type="text"
                inputmode="numeric"
                v-model="formattedValor"
                @focus="forceCursorToEnd"
                @click="forceCursorToEnd"
                @keyup="forceCursorToEnd"
                class="w-full bg-transparent pl-2 pr-4 py-3 text-[#4f46e5] font-bold outline-none transition-colors"
                required
              />
            </div>
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2"
            >Descrição Opcional</label
          >
          <input
            type="text"
            v-model="form.descricao"
            placeholder="Ex: Mercado, Freelance..."
            class="w-full bg-[#18181b] border border-[#27272a] rounded-xl px-4 py-3 text-white placeholder-gray-600 outline-none focus:border-[#4f46e5] transition-colors"
          />
        </div>

        <div class="flex items-center gap-4 pt-4 border-t border-[#27272a]">
          <button
            type="button"
            @click="$emit('close')"
            class="flex-1 py-3 text-sm font-bold text-gray-400 hover:text-white transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            :disabled="isSubmitting || !form.valor || !form.categoriaUuid"
            class="flex-1 bg-[#4f46e5] hover:bg-[#4338ca] text-white py-3 rounded-xl font-bold text-sm transition-colors shadow-lg shadow-indigo-500/20 disabled:opacity-50"
          >
            {{
              isSubmitting
                ? 'Salvando...'
                : isEditing
                  ? 'Salvar Alterações'
                  : 'Confirmar Lançamento'
            }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick, type Component } from 'vue'
import {
  X as XIcon,
  ChevronDown as ChevronDownIcon,
  Search as SearchIcon,
  Tag as TagIcon,
  ArrowUpCircle as ArrowUpCircleIcon,
  ArrowDownCircle as ArrowDownCircleIcon,
} from 'lucide-vue-next'
import * as LucideIcons from 'lucide-vue-next'
import { api } from '@/shared/http/api'
import { useCategoriaStore } from '../../categorias/stores/categoriaStore'
import type { Lancamento } from '../types/Lancamento'

const props = defineProps<{
  item?: Lancamento | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'save'): void
}>()

const categoriaStore = useCategoriaStore()

const isSubmitting = ref(false)
const isCategoriaOpen = ref(false)
const categoriaBusca = ref('')

const isEditing = computed(() => !!props.item)

const form = ref({
  tipo: props.item?.tipo || 'S',
  categoriaUuid: props.item?.categoriaUuid || '',
  data: props.item?.data ? props.item.data.split('T')[0] : new Date().toISOString().split('T')[0],
  valor: props.item ? Math.abs(props.item.valor) : 0,
  descricao: props.item?.descricao || '',
})

// --- GESTÃO DE CURSOR E MÁSCARA ---
const valorInputRef = ref<HTMLInputElement | null>(null)

const forceCursorToEnd = () => {
  nextTick(() => {
    if (valorInputRef.value) {
      const length = valorInputRef.value.value.length
      valorInputRef.value.setSelectionRange(length, length)
    }
  })
}

const formattedValor = computed({
  get: () => {
    const valor = Number(form.value.valor) || 0
    return valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  },
  set: (newValue: string) => {
    const apenasNumeros = newValue.replace(/\D/g, '')
    form.value.valor = Number(apenasNumeros) / 100
    forceCursorToEnd()
  },
})

const selectedCategoriaNome = ref(props.item ? props.item.categoriaNome : '')

// --- LÓGICA DE CACHE UNIFICADA E ACHATADA ---
const categoriasFiltradas = computed(() => {
  const isReceita = form.value.tipo === 'E'
  const listaBase = isReceita ? categoriaStore.receitas : categoriaStore.despesas
  const termo = categoriaBusca.value.toLowerCase()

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

const selecionarCategoria = (uuid: string, nome: string) => {
  form.value.categoriaUuid = uuid
  selectedCategoriaNome.value = nome
  isCategoriaOpen.value = false
  categoriaBusca.value = ''
}

watch(
  () => form.value.tipo,
  () => {
    form.value.categoriaUuid = ''
    selectedCategoriaNome.value = ''
    categoriaBusca.value = ''
  },
)

const salvar = async () => {
  if (!form.value.categoriaUuid) {
    alert('Por favor, selecione uma categoria.')
    return
  }
  if (form.value.valor === 0) {
    alert('Por favor, insira um valor maior que zero.')
    return
  }

  isSubmitting.value = true
  try {
    const payload = {
      categoriaUuid: form.value.categoriaUuid,
      valor: Number(form.value.valor),
      data: new Date(form.value.data as string).toISOString(),
      tipo: form.value.tipo,
      descricao: form.value.descricao,
    }

    if (isEditing.value && props.item) {
      await api.put(`/api/transacoes/${props.item.uuid}`, payload)
    } else {
      await api.post('/api/transacoes', payload)
    }

    emit('save')
  } catch (error) {
    console.error('Erro ao salvar lançamento:', error)
    alert('Erro ao salvar o lançamento.')
  } finally {
    isSubmitting.value = false
  }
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

onMounted(() => {
  if (!categoriaStore.isLoaded) {
    categoriaStore.fetchCategoriasTree()
  }
})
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
.animate-fade-in-up {
  animation: fadeInUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #3f3f46;
  border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #52525b;
}
</style>
