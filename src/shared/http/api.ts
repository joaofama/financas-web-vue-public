import axios from 'axios'

// Cria uma instância base do Axios com a URL da sua API
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: '*/*',
  },
})

// INTERCEPTOR DE REQUISIÇÃO (Injeta o Token)
api.interceptors.request.use(
  (config) => {
    // Buscamos o token direto do localStorage.
    // (Evitamos importar o Pinia aqui para não gerar dependência circular)
    const token = localStorage.getItem('token')

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// INTERCEPTOR DE RESPOSTA (Trata erros globais, como Token expirado)
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    // Se a API do ASP.NET retornar 401 (Não Autorizado), deslogamos o usuário
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login' // Força o redirecionamento
    }

    return Promise.reject(error)
  },
)
