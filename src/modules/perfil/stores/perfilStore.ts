import { defineStore } from 'pinia'
import { ref } from 'vue'
import { api } from '@/shared/http/api'
import type { PerfilUsuario, AtualizarPerfilPayload, AtualizarSenhaPayload } from '../types/Perfil'
import { useAuthStore } from '@/modules/auth/stores/authStore'

export const usePerfilStore = defineStore('perfil', () => {
  const perfil = ref<PerfilUsuario | null>(null)
  const isLoading = ref(false)

  // Opcional: Atualiza o nome global na AuthStore para refletir no cabeçalho
  const authStore = useAuthStore()

  const carregarPerfil = async () => {
    isLoading.value = true
    try {
      const { data } = await api.get<PerfilUsuario>('/api/usuarios/perfil')
      perfil.value = data

      // Sincroniza o authStore para o menu do topo atualizar
      if (authStore.user) {
        authStore.user.nome = data.nome
      }
    } catch (error) {
      console.error('Erro ao carregar perfil:', error)
    } finally {
      isLoading.value = false
    }
  }

  const atualizarPerfil = async (payload: AtualizarPerfilPayload) => {
    isLoading.value = true
    try {
      await api.put('/api/usuarios', payload)
      await carregarPerfil() // Recarrega para ter os dados mais frescos
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const atualizarSenha = async (payload: AtualizarSenhaPayload) => {
    isLoading.value = true
    try {
      await api.put('/api/usuarios/senha', payload)
    } catch (error) {
      console.error('Erro ao atualizar senha:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const atualizarFoto = async (foto: File) => {
    isLoading.value = true
    try {
      const formData = new FormData()
      formData.append('Foto', foto)

      await api.post('/api/usuarios/perfil/foto', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      await carregarPerfil()
    } catch (error) {
      console.error('Erro ao atualizar foto:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  return {
    perfil,
    isLoading,
    carregarPerfil,
    atualizarPerfil,
    atualizarSenha,
    atualizarFoto,
  }
})
