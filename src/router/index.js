import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView, meta: { titel: 'Ontmoet de Oudegracht – Het Utrechts Archief' } },
    {
      path: '/cms/login',
      name: 'cms-login',
      component: () => import('@/views/cms/CmsLogin.vue'),
      meta: { titel: 'Inloggen – CMS Ontmoet de Oudegracht' },
    },
    {
      path: '/cms',
      component: () => import('@/components/cms/CmsLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        { path: '', name: 'cms-dashboard', component: () => import('@/views/cms/CmsDashboard.vue'), meta: { titel: 'Punten langs de route' } },
        { path: 'punt/nieuw', name: 'cms-punt-nieuw', component: () => import('@/views/cms/CmsPuntEdit.vue'), meta: { titel: 'Nieuw punt' } },
        { path: 'punt/:id', name: 'cms-punt-edit', component: () => import('@/views/cms/CmsPuntEdit.vue'), props: true, meta: { titel: 'Punt bewerken' } },
        { path: 'route', name: 'cms-route', component: () => import('@/views/cms/CmsRoute.vue'), meta: { titel: 'Boot gelijk laten lopen met de film' } },
        { path: 'instellingen', name: 'cms-instellingen', component: () => import('@/views/cms/CmsInstellingen.vue'), meta: { titel: 'Instellingen' } },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach(async (to) => {
  if (!to.meta.requiresAuth && !to.matched.some((r) => r.meta.requiresAuth)) return true
  const auth = useAuthStore()
  await auth.init()
  if (!auth.isLoggedIn) return { name: 'cms-login', query: { redirect: to.fullPath } }
  return true
})

router.afterEach((to) => {
  const titel = to.meta.titel
  document.title = to.path.startsWith('/cms') && to.name !== 'cms-login' ? `${titel} – CMS Ontmoet de Oudegracht` : titel || 'Ontmoet de Oudegracht'
})

export default router
