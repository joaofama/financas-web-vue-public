<template>
  <div class="p-6 md:p-8 text-white min-h-[calc(100vh-5rem)]">
    <div class="mb-8">
      <h1 class="text-2xl font-bold flex items-center gap-3">
        <FingerprintIcon class="w-7 h-7 text-[#4f46e5]" />
        Meu Perfil
      </h1>
      <p class="text-gray-400 text-sm mt-1">
        Gerencie suas informações, saldo de abertura e segurança
      </p>
    </div>

    <div v-if="store.isLoading && !store.perfil" class="flex justify-center py-20">
      <Loader2Icon class="w-8 h-8 text-[#4f46e5] animate-spin" />
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div class="lg:col-span-1">
        <div
          class="bg-[#121214] border border-[#27272a] rounded-2xl p-8 flex flex-col items-center shadow-lg"
        >
          <div class="relative group">
            <div
              class="w-32 h-32 rounded-full border-4 border-[#27272a] overflow-hidden bg-[#0b0b0c] flex items-center justify-center"
            >
              <img
                v-if="store.perfil?.fotoPerfilUrl"
                :src="store.perfil.fotoPerfilUrl"
                alt="Foto de Perfil"
                class="w-full h-full object-cover"
              />
              <UserIcon v-else class="w-16 h-16 text-gray-600" />
            </div>

            <button
              @click="triggerFileInput"
              class="absolute bottom-0 right-0 bg-[#4f46e5] hover:bg-[#4338ca] p-2.5 rounded-full transition-colors shadow-lg border-2 border-[#121214]"
              title="Trocar Foto"
            >
              <CameraIcon class="w-4 h-4 text-white" />
            </button>
            <input
              type="file"
              ref="fileInputRef"
              accept="image/*"
              class="hidden"
              @change="handleFileUpload"
            />
          </div>

          <h2 class="text-xl font-bold mt-5 text-center">{{ store.perfil?.nome || 'Usuário' }}</h2>
          <p class="text-sm text-gray-500 mt-1 text-center">{{ store.perfil?.email }}</p>

          <div class="mt-6 pt-6 border-t border-[#27272a] w-full text-center">
            <p class="text-xs font-bold text-gray-500 uppercase tracking-widest">Membro desde</p>
            <p class="text-sm font-medium text-gray-300 mt-1">{{ dataCadastroFormatada }}</p>
          </div>
        </div>
      </div>

      <div class="lg:col-span-2 space-y-8">
        <div class="bg-[#121214] border border-[#27272a] rounded-2xl p-6 md:p-8 shadow-lg">
          <h3 class="text-lg font-bold flex items-center gap-2 mb-6">
            <CheckCircle2Icon class="w-5 h-5 text-emerald-500" />
            Informações Gerais
          </h3>

          <form @submit.prevent="salvarPerfil">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label
                  class="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2"
                  >Nome Completo</label
                >
                <div class="relative">
                  <UserIcon class="absolute left-4 top-3.5 w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    v-model="formPerfil.nome"
                    required
                    class="w-full bg-[#0b0b0c] border border-[#27272a] rounded-xl p-3 pl-11 text-white focus:outline-none focus:border-[#4f46e5] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  class="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2"
                  >E-mail</label
                >
                <div class="relative">
                  <MailIcon class="absolute left-4 top-3.5 w-4 h-4 text-gray-500" />
                  <input
                    type="email"
                    v-model="formPerfil.email"
                    required
                    class="w-full bg-[#0b0b0c] border border-[#27272a] rounded-xl p-3 pl-11 text-white focus:outline-none focus:border-[#4f46e5] transition-colors"
                  />
                </div>
              </div>
            </div>

            <div class="bg-[#0b0b0c] border border-[#27272a] rounded-xl p-5 mb-6">
              <label
                class="flex items-center gap-2 text-[10px] font-bold text-[#818cf8] uppercase tracking-widest mb-3"
              >
                Saldo Inicial de Cadastro <LinkIcon class="w-3 h-3" />
              </label>
              <div class="flex items-center">
                <span class="text-xl font-bold text-[#4f46e5] mr-3">R$</span>
                <input
                  type="text"
                  inputmode="numeric"
                  v-model="saldoFormatado"
                  class="w-full bg-transparent text-2xl md:text-3xl font-bold text-white outline-none"
                />
              </div>
            </div>

            <div class="flex justify-end">
              <button
                type="submit"
                :disabled="store.isLoading"
                class="bg-[#4f46e5] hover:bg-[#4338ca] text-white text-sm font-bold py-3 px-6 rounded-xl flex items-center gap-2 transition-colors disabled:opacity-50 shadow-lg shadow-indigo-500/20"
              >
                <SaveIcon class="w-4 h-4" />
                Guardar Alterações
              </button>
            </div>
          </form>
        </div>

        <div class="bg-[#121214] border border-[#27272a] rounded-2xl p-6 md:p-8 shadow-lg">
          <h3 class="text-lg font-bold flex items-center gap-2 mb-6">
            <LockIcon class="w-5 h-5 text-[#ff0055]" />
            Segurança e Senha
          </h3>

          <form @submit.prevent="salvarSenha">
            <div class="mb-6">
              <label
                class="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2"
                >Senha Atual</label
              >
              <div class="relative">
                <KeyIcon class="absolute left-4 top-3.5 w-4 h-4 text-gray-500" />
                <input
                  type="password"
                  v-model="formSenha.senhaAtual"
                  placeholder="••••••••"
                  required
                  class="w-full bg-[#0b0b0c] border border-[#27272a] rounded-xl p-3 pl-11 text-white focus:outline-none focus:border-[#ff0055] transition-colors"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label
                  class="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2"
                  >Nova Senha</label
                >
                <input
                  type="password"
                  v-model="formSenha.novaSenha"
                  placeholder="Mínimo 6 caract."
                  required
                  class="w-full bg-[#0b0b0c] border border-[#27272a] rounded-xl p-3 text-white focus:outline-none focus:border-[#ff0055] transition-colors"
                />
              </div>

              <div>
                <label
                  class="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2"
                  >Confirmar Nova Senha</label
                >
                <input
                  type="password"
                  v-model="confirmarSenha"
                  placeholder="Repita a senha"
                  required
                  class="w-full bg-[#0b0b0c] border border-[#27272a] rounded-xl p-3 text-white focus:outline-none focus:border-[#ff0055] transition-colors"
                />
              </div>
            </div>

            <div class="flex justify-end">
              <button
                type="submit"
                :disabled="store.isLoading"
                class="bg-[#27272a] hover:bg-[#3f3f46] text-white text-sm font-bold py-3 px-6 rounded-xl transition-colors disabled:opacity-50"
              >
                Atualizar Senha
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  FingerprintIcon,
  UserIcon,
  CameraIcon,
  CheckCircle2Icon,
  MailIcon,
  LinkIcon,
  SaveIcon,
  LockIcon,
  KeyIcon,
  Loader2Icon,
} from 'lucide-vue-next'
import { usePerfilStore } from '../stores/perfilStore'

const store = usePerfilStore()

// --- ESTADOS DO FORMULÁRIO GERAL ---
const formPerfil = ref({
  nome: '',
  email: '',
  saldoInicial: 0,
})

// Máscara de Moeda para o Saldo Inicial
const saldoFormatado = computed({
  get: () => {
    return formPerfil.value.saldoInicial.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  },
  set: (newValue: string) => {
    const apenasNumeros = newValue.replace(/\D/g, '')
    formPerfil.value.saldoInicial = Number(apenasNumeros) / 100
  },
})

// --- ESTADOS DA SENHA ---
const formSenha = ref({
  senhaAtual: '',
  novaSenha: '',
})
const confirmarSenha = ref('')

// --- ESTADOS DA FOTO ---
const fileInputRef = ref<HTMLInputElement | null>(null)

// --- INICIALIZAÇÃO ---
onMounted(async () => {
  await store.carregarPerfil()
  if (store.perfil) {
    formPerfil.value.nome = store.perfil.nome
    formPerfil.value.email = store.perfil.email
    formPerfil.value.saldoInicial = store.perfil.saldoInicial
  }
})

const dataCadastroFormatada = computed(() => {
  if (!store.perfil?.dataCadastro) return '---'
  const data = new Date(store.perfil.dataCadastro)
  return new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(data)
})

// --- AÇÕES ---
const salvarPerfil = async () => {
  try {
    await store.atualizarPerfil(formPerfil.value)
    alert('Perfil atualizado com sucesso!')
  } catch {
    alert('Erro ao atualizar perfil.')
  }
}

const salvarSenha = async () => {
  if (formSenha.value.novaSenha !== confirmarSenha.value) {
    alert('A nova senha e a confirmação não conferem.')
    return
  }

  try {
    await store.atualizarSenha(formSenha.value)
    alert('Senha atualizada com sucesso!')
    formSenha.value.senhaAtual = ''
    formSenha.value.novaSenha = ''
    confirmarSenha.value = ''
  } catch {
    alert('Erro ao atualizar senha. Verifique sua senha atual.')
  }
}

// Dispara o clique no input hidden quando clica no ícone da câmera
const triggerFileInput = () => {
  fileInputRef.value?.click()
}

const handleFileUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    const file = target.files[0]

    // Trava de segurança para garantir que "file" não é undefined
    if (!file) return

    // Validação básica
    if (!file.type.startsWith('image/')) {
      alert('Por favor, selecione apenas arquivos de imagem.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      // 5MB limit
      alert('A imagem deve ter no máximo 5MB.')
      return
    }

    try {
      await store.atualizarFoto(file)
      alert('Foto atualizada com sucesso!')
    } catch {
      alert('Erro ao fazer upload da foto.')
    } finally {
      // Limpa o input para permitir subir a mesma foto de novo se necessário
      target.value = ''
    }
  }
}
</script>
