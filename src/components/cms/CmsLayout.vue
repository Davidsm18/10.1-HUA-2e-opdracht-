<script setup>
import { onMounted, computed } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useContentStore } from '@/stores/content'
import '@/assets/styles/cms.css'

const auth = useAuthStore()
const content = useContentStore()
const route = useRoute()
const router = useRouter()

onMounted(() => {
  auth.init()
  content.laad()
})

const pageTitle = computed(() => route.meta.titel || 'CMS')

async function uitloggen() {
  await auth.logout()
  router.push({ name: 'cms-login' })
}
</script>

<template>
  <div class="cms-app">
    <aside class="cms-sidebar">
      <div class="cms-sidebar__brand">
        <img src="/img/Logo_ingeklapt.png" alt="" />
        <div>
          <h1>CMS Ontmoet de Oudegracht</h1>
          <span>Het Utrechts Archief</span>
        </div>
      </div>

      <nav class="cms-nav" aria-label="CMS-menu">
        <RouterLink class="cms-nav__link" :to="{ name: 'cms-dashboard' }">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 21s-7-7.6-7-12a7 7 0 0 1 14 0c0 4.4-7 12-7 12Z" /><circle cx="12" cy="9" r="2.5" />
          </svg>
          Punten langs de route
        </RouterLink>
        <RouterLink class="cms-nav__link" :to="{ name: 'cms-punt-nieuw' }">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Nieuw punt
        </RouterLink>
        <RouterLink class="cms-nav__link" :to="{ name: 'cms-route' }">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 15h18l-3 4H6z" /><path d="M9 15V9h6v6" />
          </svg>
          Boot gelijk met film
        </RouterLink>
        <RouterLink class="cms-nav__link" :to="{ name: 'cms-instellingen' }">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
          </svg>
          Instellingen
        </RouterLink>

        <div class="cms-nav__divider"></div>

        <a class="cms-nav__link" href="/" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
          </svg>
          Bekijk de website <span class="sr-only">(opent in nieuw tabblad)</span>
        </a>

        <button type="button" class="cms-nav__link" @click="uitloggen">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Uitloggen
        </button>
      </nav>

      <div class="cms-sidebar__footer">Ontmoet de Oudegracht<br />Vue 3 + Vite · {{ content.modus === 'supabase' ? 'Supabase' : 'demo-modus' }}</div>
    </aside>

    <div class="cms-main">
      <header class="cms-topbar">
        <h2 class="cms-topbar__title">{{ pageTitle }}</h2>
        <div class="cms-topbar__user">
          <span :class="['cms-topbar__mode', auth.mode === 'supabase' ? 'cms-topbar__mode--supabase' : 'cms-topbar__mode--demo']">
            {{ auth.mode === 'supabase' ? 'Database (Supabase)' : 'Demo-modus' }}
          </span>
          <span>{{ auth.user?.email }}</span>
        </div>
      </header>

      <main class="cms-content">
        <div v-if="auth.mode === 'demo'" class="cms-alert cms-alert--waarschuwing">
          <strong>Demo-modus:</strong> er is nog geen database gekoppeld. Wijzigingen worden alleen in deze browser bewaard
          en zijn dus alleen op dit apparaat te zien.
        </div>
        <div v-if="content.fout" class="cms-alert cms-alert--error" role="alert">{{ content.fout }}</div>
        <RouterView />
      </main>
    </div>
  </div>
</template>
