<template>
  <div
    class="min-h-screen bg-[#0b0b0c] flex flex-col items-center justify-center p-4 text-white font-sans"
  >
    <div class="text-center max-w-2xl mb-8">
      <h1 class="text-4xl font-extrabold mb-4 tracking-tight">Controle Financeiro Pessoal</h1>
      <p class="text-gray-400 text-sm leading-relaxed max-w-xl mx-auto">
        Para onde esta indo meu dinheiro? Para administrar bem suas finanças, você precisa saber
        quanto dinheiro ganha (receitas) e para onde ele vai (despesas).
      </p>
    </div>

    <div class="bg-[#18181b] border border-[#27272a] rounded-xl p-8 w-full max-w-md shadow-2xl">
      <h2 class="text-2xl font-bold text-center mb-8">Login</h2>

      <form @submit.prevent="handleLogin" class="space-y-5">
        <div>
          <label for="email" class="block text-sm font-medium text-gray-400 mb-1.5">Email</label>
          <input
            type="email"
            id="email"
            v-model="email"
            placeholder="seu@email.com"
            class="w-full bg-[#27272a] border border-transparent focus:border-[#3b82f6] rounded-md px-4 py-2.5 text-white placeholder-gray-500 outline-none transition-colors duration-200"
            required
          />
        </div>

        <div>
          <div class="flex justify-between items-center mb-1.5">
            <label for="password" class="block text-sm font-medium text-gray-400">Senha</label>
            <a href="#" class="text-xs text-[#3b82f6] hover:underline transition-all"
              >Esqueceu a senha?</a
            >
          </div>
          <input
            type="password"
            id="password"
            v-model="password"
            placeholder="••••••••"
            class="w-full bg-[#27272a] border border-transparent focus:border-[#3b82f6] rounded-md px-4 py-2.5 text-white placeholder-gray-500 outline-none transition-colors duration-200"
            required
          />
        </div>

        <button
          type="submit"
          :disabled="isLoading"
          class="w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-semibold py-2.5 px-4 rounded-md transition-colors duration-200 mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ isLoading ? 'Entrando...' : 'Entrar' }}
        </button>

        <p v-if="errorMessage" class="text-red-500 text-sm text-center mt-3">
          {{ errorMessage }}
        </p>
      </form>

      <div class="flex items-center my-6">
        <div class="grow border-t border-[#3f3f46]"></div>
        <span class="px-4 text-xs text-gray-500 uppercase tracking-wider">Ou</span>
        <div class="grow border-t border-[#3f3f46]"></div>
      </div>

      <div class="text-center text-sm text-gray-400">
        Não tem uma conta?
        <a href="#" class="text-[#3b82f6] font-semibold hover:underline transition-all"
          >Crie uma agora</a
        >
      </div>
    </div>

    <div class="mt-16 text-xs text-gray-500">
      © 2026 Finanças App. Todos os direitos reservados.
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { useAuthStore } from '../stores/authStore'
import { useCategoriaStore } from '@/modules/categorias/stores/categoriaStore' // <-- Importamos a store de categorias
import { api } from '@/shared/http/api'

const router = useRouter()
const authStore = useAuthStore()
const categoriaStore = useCategoriaStore() // <-- Instanciamos a store

// Estado do formulário
const email = ref<string>('joaofama@gmail.com')
const password = ref<string>('paradise')
const isLoading = ref<boolean>(false)
const errorMessage = ref<string>('')

const handleLogin = async () => {
  isLoading.value = true
  errorMessage.value = ''

  const payload = {
    email: email.value,
    senha: password.value,
  }

  try {
    const response = await api.post('/api/auth/login', payload)
    const data = response.data

    // 1. Salva os dados de autenticação na Store
    authStore.setAuthData(data.token, data.uuid, data.nome)

    // 2. MAGIA ACONTECENDO AQUI: Pré-carrega as categorias no cache do Pinia!
    await categoriaStore.fetchCategoriasTree()

    console.log('Login efetuado e categorias cacheadas com sucesso!')

    // 3. Redireciona para o Dashboard
    router.push('/dashboard')
  } catch (error) {
    console.error('Erro na autenticação:', error)

    if (axios.isAxiosError(error)) {
      if (error.response?.status === 400 || error.response?.status === 401) {
        errorMessage.value = 'E-mail ou senha incorretos.'
      } else {
        errorMessage.value = 'Ocorreu um erro ao conectar com o servidor.'
      }
    } else if (error instanceof Error) {
      errorMessage.value = error.message
    } else {
      errorMessage.value = 'Ocorreu um erro inesperado.'
    }
  } finally {
    isLoading.value = false
  }
}
</script>
