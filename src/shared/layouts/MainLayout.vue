<template>
  <div class="min-h-screen bg-[#0b0b0c] text-white flex font-sans">
    <aside class="w-64 bg-[#0b0b0c] border-r border-[#1f1f23] flex flex-col justify-between">
      <div>
        <div class="h-20 flex items-center px-6 border-b border-[#1f1f23]">
          <div class="flex items-center gap-3">
            <div class="bg-[#4f46e5] p-1.5 rounded-lg">
              <span class="text-white font-bold text-xl leading-none">$</span>
            </div>
            <span class="text-xl font-black italic tracking-wider">FINANÇAS</span>
          </div>
        </div>

        <nav class="p-4 space-y-1">
          <RouterLink
            to="/dashboard"
            class="flex items-center gap-3 px-4 py-3 rounded-xl transition-colors border"
            :class="
              route.path.includes('/dashboard')
                ? 'bg-[#18181b] text-[#818cf8] border-[#27272a] font-medium'
                : 'text-gray-400 hover:text-white hover:bg-[#18181b] border-transparent'
            "
          >
            <HomeIcon class="w-5 h-5" />
            Dashboard
          </RouterLink>

          <RouterLink
            to="/lancamentos"
            class="flex items-center gap-3 px-4 py-3 rounded-xl transition-colors border"
            :class="
              route.path.includes('/lancamentos')
                ? 'bg-[#18181b] text-[#818cf8] border-[#27272a] font-medium'
                : 'text-gray-400 hover:text-white hover:bg-[#18181b] border-transparent'
            "
          >
            <ListIcon class="w-5 h-5" />
            Lançamentos
          </RouterLink>

          <RouterLink
            to="/categorias"
            class="flex items-center gap-3 px-4 py-3 rounded-xl transition-colors border"
            :class="
              route.path.includes('/categorias')
                ? 'bg-[#18181b] text-[#818cf8] border-[#27272a] font-medium'
                : 'text-gray-400 hover:text-white hover:bg-[#18181b] border-transparent'
            "
          >
            <FolderIcon class="w-5 h-5" />
            Categorias
          </RouterLink>

          <RouterLink
            to="/despesas-fixas"
            class="flex items-center gap-3 px-4 py-3 rounded-xl transition-colors border"
            :class="
              route.path.includes('/despesas-fixas')
                ? 'bg-[#18181b] text-[#818cf8] border-[#27272a] font-medium'
                : 'text-gray-400 hover:text-white hover:bg-[#18181b] border-transparent'
            "
          >
            <LockIcon class="w-5 h-5" />
            Despesas Fixas
          </RouterLink>

          <RouterLink
            to="/orcamento"
            class="flex items-center gap-3 px-4 py-3 rounded-xl transition-colors border"
            :class="
              route.path.includes('/orcamento')
                ? 'bg-[#18181b] text-[#818cf8] border-[#27272a] font-medium'
                : 'text-gray-400 hover:text-white hover:bg-[#18181b] border-transparent'
            "
          >
            <BriefcaseIcon class="w-5 h-5" />
            Orçamento
          </RouterLink>

          <RouterLink
            to="/relatorios"
            class="flex items-center gap-3 px-4 py-3 rounded-xl transition-colors border"
            :class="
              route.path.includes('/relatorios')
                ? 'bg-[#18181b] text-[#818cf8] border-[#27272a] font-medium'
                : 'text-gray-400 hover:text-white hover:bg-[#18181b] border-transparent'
            "
          >
            <PieChartIcon class="w-5 h-5" />
            Relatórios
          </RouterLink>
        </nav>
      </div>

      <div class="p-4 border-t border-[#1f1f23] space-y-1">
        <RouterLink
          to="/perfil"
          class="flex items-center gap-3 px-4 py-3 w-full rounded-xl transition-colors border"
          :class="
            route.path.includes('/perfil')
              ? 'bg-[#18181b] text-[#818cf8] border-[#27272a] font-medium'
              : 'text-gray-400 hover:text-white hover:bg-[#18181b] border-transparent'
          "
        >
          <UserIcon class="w-5 h-5" />
          Perfil
        </RouterLink>
        <button
          @click="handleLogout"
          class="flex items-center gap-3 px-4 py-3 w-full text-red-500 hover:bg-red-500/10 rounded-xl transition-colors"
        >
          <LogOutIcon class="w-5 h-5" />
          Sair
        </button>
      </div>
    </aside>

    <main class="flex-1 flex flex-col min-h-screen">
      <header
        class="h-20 bg-[#0b0b0c] border-b border-[#1f1f23] flex items-center justify-between px-8 shrink-0"
      >
        <div class="flex items-center gap-4 text-gray-300">
          <button class="hover:text-white">
            <MenuIcon class="w-6 h-6" />
          </button>
          <span class="font-semibold tracking-widest text-sm uppercase">{{ tituloPagina }}</span>
        </div>

        <div class="flex items-center gap-3">
          <div class="text-right hidden md:block">
            <p class="text-[10px] text-gray-400 uppercase tracking-wider">Usuário</p>
            <p class="text-sm font-semibold">{{ authStore.user?.nome || 'Carregando...' }}</p>
          </div>
          <div
            class="w-10 h-10 bg-gray-600 rounded-full border-2 border-gray-400 overflow-hidden shrink-0"
          >
            <div class="w-full h-full bg-linear-to-tr from-gray-700 to-gray-500"></div>
          </div>
        </div>
      </header>

      <div class="flex-1 p-8 bg-[#121214] overflow-y-auto">
        <RouterView />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute, RouterLink, RouterView } from 'vue-router'
import { useAuthStore } from '@/modules/auth/stores/authStore'
import {
  HomeIcon,
  ListIcon,
  FolderIcon,
  LockIcon,
  BriefcaseIcon,
  PieChartIcon,
  UserIcon,
  LogOutIcon,
  MenuIcon,
} from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const tituloPagina = computed(() => {
  if (!route.name) return ''
  return String(route.name).replace('-', ' ')
})

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}
</script>
