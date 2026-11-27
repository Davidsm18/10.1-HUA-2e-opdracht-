import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase, supabaseEnabled } from '@/composables/useSupabase'

const STORAGE_KEY = 'oudegrachtCmsDemoGebruiker'
const DEMO = { email: 'admin@hua.nl', password: 'admin123' }

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const loading = ref(false)
  const error = ref(null)
  let gestart = false

  const isLoggedIn = computed(() => user.value !== null)
  const mode = computed(() => (supabaseEnabled ? 'supabase' : 'demo'))

  async function init() {
    if (gestart) return
    gestart = true
    if (supabaseEnabled) {
      const { data } = await supabase.auth.getSession()
      user.value = data.session?.user ?? null
      supabase.auth.onAuthStateChange((_event, session) => {
        user.value = session?.user ?? null
      })
    } else {
      try {
        const saved = sessionStorage.getItem(STORAGE_KEY)
        if (saved) user.value = JSON.parse(saved)
      } catch {
        user.value = null
      }
    }
  }

  async function login(email, password) {
    loading.value = true
    error.value = null
    try {
      if (!supabaseEnabled) {
        if (email.trim().toLowerCase() === DEMO.email && password === DEMO.password) {
          user.value = { email: DEMO.email, id: 'demo-admin', isDemo: true }
          try {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(user.value))
          } catch {
            // negeren
          }
          return true
        }
        error.value = 'Onjuist e-mailadres of wachtwoord.'
        return false
      }
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (authError) {
        error.value = authError.message === 'Invalid login credentials' ? 'Onjuist e-mailadres of wachtwoord.' : authError.message
        return false
      }
      user.value = data.user
      return true
    } finally {
      loading.value = false
    }
  }

  async function logout() {
    if (supabaseEnabled) await supabase.auth.signOut()
    else {
      try {
        sessionStorage.removeItem(STORAGE_KEY)
      } catch {
        // negeren
      }
    }
    user.value = null
  }

  return { user, loading, error, isLoggedIn, mode, init, login, logout, demo: DEMO }
})
