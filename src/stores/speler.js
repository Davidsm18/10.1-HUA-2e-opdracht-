// Gedeelde toestand van de filmspeler. Kaart, routebalk en infopaneel lezen hier de tijd uit,
// zodat alles 'live' met de film meeloopt.
import { defineStore } from 'pinia'
import { ref, shallowRef } from 'vue'

const verminderdeBeweging = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export const useSpelerStore = defineStore('speler', () => {
  const video = shallowRef(null)
  const tijd = ref(0)
  const duur = ref(0)
  const speelt = ref(false)
  const status = ref('laden') // laden | klaar | fout
  const buffert = ref(false)
  const isEinde = ref(false)
  const vaart = ref(null) // { van, naar, vooruit } tijdens het vooruit/terug varen
  let lusId = 0
  let vaartId = 0

  function lus() {
    if (video.value && !vaart.value) tijd.value = video.value.currentTime
    lusId = requestAnimationFrame(lus)
  }

  function startLus() {
    cancelAnimationFrame(lusId)
    lusId = requestAnimationFrame(lus)
  }

  function stopLus() {
    cancelAnimationFrame(lusId)
    lusId = 0
    if (video.value && !vaart.value) tijd.value = video.value.currentTime
  }

  function koppel(el) {
    video.value = el
  }

  function ontkoppel() {
    stopLus()
    cancelAnimationFrame(vaartId)
    video.value = null
    speelt.value = false
    vaart.value = null
  }

  function begrens(t) {
    const max = duur.value ? duur.value - 0.05 : Number.MAX_SAFE_INTEGER
    return Math.max(0, Math.min(max, Number(t) || 0))
  }

  async function speel() {
    const v = video.value
    if (!v) return
    isEinde.value = false
    if (v.ended) v.currentTime = 0
    try {
      await v.play()
    } catch {
      // Afspelen geweigerd (bijv. nog niet geladen) — de gebruiker kan opnieuw op afspelen drukken.
    }
  }

  function pauzeer() {
    video.value?.pause()
  }

  function wissel() {
    if (speelt.value) pauzeer()
    else speel()
  }

  function zoek(t) {
    const v = video.value
    const doel = begrens(t)
    tijd.value = doel
    isEinde.value = false
    if (v) v.currentTime = doel
  }

  /**
   * 'Vaar' naar een tijdstip: de film spoelt zichtbaar vooruit of terug en de boot op de kaart
   * vaart mee. Daarna speelt de film verder.
   */
  function vaarNaar(doel, { speelDaarna = true } = {}) {
    const v = video.value
    const naar = begrens(doel)
    const van = tijd.value
    cancelAnimationFrame(vaartId)
    if (!v || Math.abs(naar - van) < 0.4 || verminderdeBeweging()) {
      vaart.value = null
      zoek(naar)
      if (speelDaarna) speel()
      return Promise.resolve()
    }
    v.pause()
    const ms = Math.min(1700, Math.max(650, Math.abs(naar - van) * 16))
    vaart.value = { van, naar, vooruit: naar > van, ms }
    const start = performance.now()
    return new Promise((klaar) => {
      const stap = (nu) => {
        const p = Math.min(1, (nu - start) / ms)
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2
        const t = van + (naar - van) * e
        tijd.value = t
        if (!v.seeking) {
          if (typeof v.fastSeek === 'function') v.fastSeek(t)
          else v.currentTime = t
        }
        if (p < 1) {
          vaartId = requestAnimationFrame(stap)
        } else {
          v.currentTime = naar
          tijd.value = naar
          vaart.value = null
          isEinde.value = false
          if (speelDaarna) speel()
          klaar()
        }
      }
      vaartId = requestAnimationFrame(stap)
    })
  }

  return {
    video,
    tijd,
    duur,
    speelt,
    status,
    buffert,
    isEinde,
    vaart,
    koppel,
    ontkoppel,
    startLus,
    stopLus,
    speel,
    pauzeer,
    wissel,
    zoek,
    vaarNaar,
  }
})
