import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  // Estado reativo
  const token = ref<string | null>(localStorage.getItem('token'))
  const user = ref<{ uuid: string; nome: string } | null>(null)

  // Ações (equivalente aos métodos de um Service)
  const setAuthData = (newToken: string, uuid: string, nome: string) => {
    token.value = newToken
    user.value = { uuid, nome }
    localStorage.setItem('token', newToken)
  }

  const logout = () => {
    token.value = null
    user.value = null
    localStorage.removeItem('token')
  }

  return { token, user, setAuthData, logout }
})
