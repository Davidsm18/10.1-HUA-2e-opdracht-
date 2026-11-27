import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { translations } from '@/i18n/translations'

const STORAGE_KEY = 'oudegrachtTaal'

function get(obj, path) {
  return path.split('.').reduce((acc, key) => acc?.[key], obj)
}

export const useLangStore = defineStore('lang', () => {
  const stored = (() => {
    try {
      return localStorage.getItem(STORAGE_KEY)
    } catch {
      return null
    }
  })()

  const current = ref(stored === 'en' ? 'en' : 'nl')

  function zet(taal) {
    current.value = taal === 'en' ? 'en' : 'nl'
    try {
      localStorage.setItem(STORAGE_KEY, current.value)
    } catch {
      // localStorage kan geblokkeerd zijn — negeren
    }
  }

  function toggle() {
    zet(current.value === 'nl' ? 'en' : 'nl')
  }

  watch(
    current,
    (taal) => {
      if (typeof document !== 'undefined') document.documentElement.lang = taal
    },
    { immediate: true },
  )

  const dict = computed(() => translations[current.value])

  function t(path) {
    return get(dict.value, path) ?? get(translations.nl, path) ?? path
  }

  return { current, zet, toggle, t }
})
