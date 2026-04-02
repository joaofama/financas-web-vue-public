import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../modules/auth/views/LoginView.vue'
import MainLayout from '../shared/layouts/MainLayout.vue'
import { useAuthStore } from '../modules/auth/stores/authStore'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: LoginView,
    },
    {
      // Rota Pai que carrega o Layout
      path: '/',
      component: MainLayout,
      meta: { requiresAuth: true },
      // Rotas filhas que abrem DENTRO do MainLayout
      children: [
        {
          path: '',
          redirect: '/dashboard',
        },
        {
          path: 'dashboard',
          name: 'dashboard',
          component: () => import('../modules/dashboard/views/DashboardView.vue'),
        },
        {
          path: 'lancamentos',
          name: 'lancamentos',
          component: () => import('../modules/lancamentos/views/LancamentosView.vue'),
        },
        {
          path: 'categorias',
          name: 'categorias',
          component: () => import('../modules/categorias/views/CategoriasView.vue'),
        },
        {
          path: 'despesas-fixas',
          name: 'despesas-fixas',
          component: () => import('../modules/despesas-fixas/views/DespesasFixasView.vue'),
        },
        {
          path: 'orcamento',
          name: 'orcamento',
          component: () => import('../modules/orcamentos/views/OrcamentoView.vue'),
        },
        {
          path: 'relatorios',
          name: 'relatorios',
          component: () => import('../modules/relatorios/views/RelatoriosView.vue'),
        },
        {
          // <--- Rota de Perfil adicionada aqui! --->
          path: 'perfil',
          name: 'perfil',
          component: () => import('../modules/perfil/views/PerfilView.vue'),
        },
      ],
    },
  ],
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  const isAuthenticated = !!authStore.token

  // Verifica se alguma rota no caminho inteiro exige autenticação
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)

  if (requiresAuth && !isAuthenticated) {
    next({ name: 'login' })
  } else if (to.name === 'login' && isAuthenticated) {
    next({ name: 'dashboard' })
  } else {
    next()
  }
})

export default router
