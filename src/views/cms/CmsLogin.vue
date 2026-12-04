<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import '@/assets/styles/cms.css'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const email = ref('')
const password = ref('')

function veiligeRedirect() {
  const r = route.query.redirect
  return typeof r === 'string' && r.startsWith('/cms') ? r : { name: 'cms-dashboard' }
}

onMounted(async () => {
  await auth.init()
  if (auth.isLoggedIn) router.replace(veiligeRedirect())
})

async function submit() {
  const ok = await auth.login(email.value, password.value)
  if (ok) router.replace(veiligeRedirect())
}
</script>

<template>
  <div class="cms-login">
    <main class="cms-login__card">
      <img class="cms-login__logo" src="/img/Logo_ingeklapt.png" alt="Het Utrechts Archief" />
      <h1 class="cms-login__title">CMS inloggen</h1>
      <p class="cms-login__subtitle">Beheer de inhoud van ‘Ontmoet de Oudegracht’.</p>

      <form novalidate @submit.prevent="submit">
        <div v-if="auth.error" class="cms-alert cms-alert--error" role="alert">{{ auth.error }}</div>

        <div class="cms-field">
          <label for="email">E-mailadres</label>
          <input id="email" v-model="email" type="email" required autocomplete="username" :aria-invalid="auth.error ? 'true' : 'false'" />
        </div>

        <div class="cms-field">
          <label for="password">Wachtwoord</label>
          <input id="password" v-model="password" type="password" required autocomplete="current-password" :aria-invalid="auth.error ? 'true' : 'false'" />
        </div>

        <div class="cms-btn-row">
          <button type="submit" class="cms-btn cms-btn--primary" :disabled="auth.loading || !email || !password">
            {{ auth.loading ? 'Bezig…' : 'Inloggen' }}
          </button>
          <RouterLink class="cms-btn cms-btn--ghost" :to="{ name: 'home' }">← Naar de website</RouterLink>
        </div>
      </form>

      <div v-if="auth.mode === 'demo'" class="cms-login__hint">
        <strong>Demo-modus:</strong> er is nog geen database gekoppeld. Log in met
        <code>{{ auth.demo.email }}</code> / <code>{{ auth.demo.password }}</code>. Wijzigingen worden alleen in deze
        browser bewaard.
      </div>
    </main>
  </div>
</template>
