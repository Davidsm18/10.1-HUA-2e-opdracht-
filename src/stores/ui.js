import { defineStore } from 'pinia'
import { ref } from 'vue'

const INTRO_KEY = 'oudegrachtIntroGezien'

function leesKiosk() {
  if (typeof window === 'undefined') return false
  try {
    const params = new URLSearchParams(window.location.search)
    if (params.has('kiosk')) sessionStorage.setItem('oudegrachtKiosk', params.get('kiosk') === '0' ? '0' : '1')
    return sessionStorage.getItem('oudegrachtKiosk') === '1'
  } catch {
    return new URLSearchParams(window.location.search).has('kiosk')
  }
}

export const useUiStore = defineStore('ui', () => {
  const introOpen = ref(false)
  const introNieuweStart = ref(false) // uitleg verscheen vanzelf: na 'Start' begint de film vooraan
  const kaartGroot = ref(false) // kaart vergroot over het hele scherm, film klein in de hoek
  const colofonOpen = ref(false)
  const lightbox = ref(null) // { puntId, index }
  const kiosk = ref(leesKiosk())
  const wachtstand = ref(false) // 'attract mode': film speelt, niemand gebruikt het scherm
  const aankondiging = ref('')
  const volledigScherm = ref(false)

  function introGezien() {
    try {
      return sessionStorage.getItem(INTRO_KEY) === '1'
    } catch {
      return false
    }
  }

  function markeerIntroGezien() {
    try {
      sessionStorage.setItem(INTRO_KEY, '1')
    } catch {
      // negeren
    }
  }

  function sluitAlles() {
    introOpen.value = false
    colofonOpen.value = false
    lightbox.value = null
    kaartGroot.value = false
  }

  return {
    introOpen,
    introNieuweStart,
    kaartGroot,
    colofonOpen,
    lightbox,
    kiosk,
    wachtstand,
    aankondiging,
    volledigScherm,
    introGezien,
    markeerIntroGezien,
    sluitAlles,
  }
})
