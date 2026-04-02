<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center px-4">
    <div class="absolute inset-0 bg-black/70 backdrop-blur-sm" @click="$emit('close')"></div>

    <div
      class="relative bg-[#121214] border border-[#27272a] rounded-2xl w-full max-w-sm shadow-2xl flex flex-col overflow-hidden animate-fade-in-up"
    >
      <div class="flex justify-between items-center p-6 border-b border-[#27272a]">
        <h2 class="text-xl font-bold text-white tracking-wide">
          {{
            isEditing ? 'Editar Categoria' : isSubcategoria ? 'Nova Subcategoria' : 'Nova Categoria'
          }}
        </h2>
        <button @click="$emit('close')" class="text-gray-500 hover:text-white transition-colors">
          <XIcon class="w-6 h-6" />
        </button>
      </div>

      <form @submit.prevent="salvar" class="p-6 space-y-6">
        <div>
          <label class="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2"
            >Nome da Categoria</label
          >
          <input
            type="text"
            v-model="form.nome"
            placeholder="Ex: Alimentação, Lazer..."
            class="w-full bg-[#18181b] border border-[#27272a] rounded-xl px-4 py-3 text-white placeholder-gray-600 outline-none focus:border-[#a855f7] transition-colors"
            required
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2"
            >Ícone da Categoria</label
          >
          <div class="bg-[#18181b] border border-[#27272a] rounded-xl p-4 flex items-center gap-4">
            <div
              class="w-12 h-12 rounded-lg bg-[#27272a] flex items-center justify-center border border-[#3f3f46]"
            >
              <component :is="getIcon(form.icone)" class="w-6 h-6 text-[#a855f7]" />
            </div>
            <div>
              <p class="text-sm font-bold text-white">Visualização: {{ form.icone }}</p>
              <p class="text-[10px] text-gray-500 uppercase tracking-widest">
                Aparecerá no Dashboard
              </p>
            </div>
          </div>
        </div>

        <div class="space-y-3">
          <div class="relative">
            <input
              type="text"
              v-model="iconeBusca"
              placeholder="Pesquisar ícone por nome..."
              class="w-full bg-[#0b0b0c] border border-[#27272a] rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder-gray-600 outline-none focus:border-[#a855f7] transition-colors"
            />
            <SearchIcon class="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
          </div>

          <div
            class="h-40 overflow-y-auto custom-scrollbar bg-[#0b0b0c] border border-[#27272a] rounded-xl p-2 grid grid-cols-6 gap-2"
          >
            <button
              v-for="icon in iconesFiltrados"
              :key="icon"
              type="button"
              @click="form.icone = icon"
              class="aspect-square flex items-center justify-center rounded-lg hover:bg-[#27272a] transition-colors group"
              :class="
                form.icone === icon
                  ? 'bg-[#27272a] border border-[#a855f7]'
                  : 'border border-transparent'
              "
              :title="icon"
            >
              <component
                :is="getIcon(icon)"
                class="w-5 h-5 transition-colors"
                :class="
                  form.icone === icon ? 'text-[#a855f7]' : 'text-gray-500 group-hover:text-white'
                "
              />
            </button>
            <div
              v-if="iconesFiltrados.length === 0"
              class="col-span-6 text-center text-xs text-gray-500 py-4"
            >
              Nenhum ícone encontrado.
            </div>
          </div>
        </div>

        <div class="flex items-center justify-end gap-4 pt-4">
          <button
            type="button"
            @click="$emit('close')"
            class="text-sm font-bold text-gray-400 hover:text-white transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            :disabled="isSubmitting"
            class="bg-[#a855f7] hover:bg-[#9333ea] text-white py-2.5 px-6 rounded-xl font-bold text-sm transition-colors shadow-lg shadow-purple-500/20 disabled:opacity-50"
          >
            {{ isSubmitting ? 'Salvando...' : 'Guardar' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, type Component } from 'vue'
import { X as XIcon, Search as SearchIcon } from 'lucide-vue-next'
import * as LucideIcons from 'lucide-vue-next'
import { api } from '@/shared/http/api'
import type { CategoriaTree } from '../types/Categoria'

const props = defineProps<{
  itemToEdit?: CategoriaTree | null
  tipoFluxo: 'E' | 'S' // Recebe de fora se é 'E' (Entrada) ou 'S' (Saída)
  categoriaPaiUuid?: string | null // Se preenchido, significa que estamos criando uma Subcategoria
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'save'): void
}>()

const isSubmitting = ref(false)
const iconeBusca = ref('')

const isEditing = computed(() => !!props.itemToEdit)
const isSubcategoria = computed(() => !!props.categoriaPaiUuid)

const form = ref({
  nome: props.itemToEdit?.nome || '',
  icone: props.itemToEdit?.icone || 'tag',
  tipo: props.tipoFluxo,
  categoriaPaiUuid: props.categoriaPaiUuid || null,
})

// Lista dos ~90 ícones mais úteis do Lucide para apps financeiros e do dia a dia
const commonIcons = [
  'tag',
  'home',
  'shopping-cart',
  'car',
  'heart',
  'heart-pulse',
  'zap',
  'droplets',
  'flame',
  'wifi',
  'smartphone',
  'monitor',
  'tv',
  'gamepad-2',
  'book-open',
  'graduation-cap',
  'briefcase',
  'wallet',
  'banknote',
  'coins',
  'credit-card',
  'piggy-bank',
  'landmark',
  'trending-up',
  'trending-down',
  'pie-chart',
  'bar-chart-3',
  'percent',
  'receipt',
  'file-text',
  'shopping-bag',
  'shopping-basket',
  'coffee',
  'utensils',
  'pizza',
  'sandwich',
  'apple',
  'croissant',
  'ice-cream',
  'bone',
  'dog',
  'cat',
  'paw-print',
  'scissors',
  'shirt',
  'gift',
  'plane',
  'bus',
  'train',
  'bike',
  'fuel',
  'wrench',
  'settings',
  'shield-check',
  'shield-plus',
  'alert-triangle',
  'stethoscope',
  'pill',
  'syringe',
  'brain',
  'hand-heart',
  'hand-coins',
  'party-popper',
  'film',
  'music',
  'camera',
  'headphones',
  'mic',
  'globe',
  'map-pin',
  'award',
  'trophy',
  'star',
  'sun',
  'moon',
  'cloud',
  'umbrella',
  'anchor',
  'key',
  'lock',
  'unlock',
  'mail',
  'message-circle',
  'phone',
  'video',
  'printer',
  'paperclip',
  'layers',
  'box',
  'package',
]

const iconesFiltrados = computed(() => {
  if (!iconeBusca.value) return commonIcons
  return commonIcons.filter((i) => i.toLowerCase().includes(iconeBusca.value.toLowerCase()))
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
  return (icon as Component) || (LucideIcons.Tag as Component)
}

const salvar = async () => {
  isSubmitting.value = true
  try {
    const payload = {
      nome: form.value.nome,
      icone: form.value.icone,
      tipo: form.value.tipo,
      categoriaPaiUuid: form.value.categoriaPaiUuid,
    }

    if (isEditing.value && props.itemToEdit) {
      // Endpoint de Atualização
      await api.put(`/api/categorias/${props.itemToEdit.uuid}`, {
        nome: payload.nome,
        icone: payload.icone,
      })
    } else {
      // Endpoint de Criação
      await api.post('/api/categorias', payload)
    }

    emit('save')
  } catch (error) {
    console.error('Erro ao salvar categoria:', error)
    alert('Erro ao salvar categoria.')
  } finally {
    isSubmitting.value = false
  }
}
</script>

<style scoped>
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
