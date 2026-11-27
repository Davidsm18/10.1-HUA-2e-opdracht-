// Inhoud van de applicatie (punten langs de route + instellingen).
// Met Supabase: lezen/schrijven in de database. Zonder Supabase (demo-modus): standaardinhoud,
// en wijzigingen uit het CMS worden in de browser (localStorage) bewaard.
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase, supabaseEnabled } from '@/composables/useSupabase'
import { standaardPunten, standaardInstellingen } from '@/data/standaard'
import { maakTijdlijn, projecteer, tijdOpAfstand } from '@/composables/useRouteWiskunde'

const LOKAAL_KEY = 'oudegracht-cms-v2'

// Hoeveel seconden vóór aankomst van de boot de informatie verschijnt (als het punt zelf niets aangeeft).
export const STANDAARD_VOORLOOP = { brug: 10, plek: 3, start: 0 }
const kopie = (x) => JSON.parse(JSON.stringify(x))

function isObject(x) {
  return x && typeof x === 'object' && !Array.isArray(x)
}

export function samenvoegen(basis, extra) {
  if (!isObject(extra)) return extra === undefined ? basis : extra
  const uit = { ...basis }
  for (const [k, v] of Object.entries(extra)) {
    uit[k] = isObject(v) && isObject(basis?.[k]) ? samenvoegen(basis[k], v) : v
  }
  return uit
}

function naarRij(p) {
  return {
    id: p.id,
    code: p.code,
    volgorde: p.volgorde,
    type: p.type,
    actief: p.actief !== false,
    titel: p.titel,
    tekst: p.tekst,
    kijkvraag: p.kijkvraag,
    lat: p.lat,
    lng: p.lng,
    voorloop: Number.isFinite(Number(p.voorloop)) && p.voorloop !== '' && p.voorloop !== null ? Number(p.voorloop) : null,
    geluid: p.geluid,
    afbeeldingen: p.afbeeldingen || [],
  }
}

/** Alleen de velden die we opslaan (de uitgerekende tijden niet). */
function opTeSlaan(p) {
  // eslint-disable-next-line no-unused-vars
  const { s, tAankomst, tVanaf, tSpring, ...rest } = p
  return rest
}

function vanRij(r) {
  return {
    id: r.id,
    code: r.code || '',
    volgorde: r.volgorde ?? 0,
    type: r.type || 'plek',
    actief: r.actief !== false,
    titel: r.titel || {},
    tekst: r.tekst || {},
    kijkvraag: r.kijkvraag || {},
    lat: r.lat,
    lng: r.lng,
    voorloop: r.voorloop ?? null,
    geluid: r.geluid || 'geen',
    afbeeldingen: r.afbeeldingen || [],
  }
}

function nieuwId() {
  return globalThis.crypto?.randomUUID?.() || `p-${Date.now()}-${Math.round(Math.random() * 1e6)}`
}

export const useContentStore = defineStore('content', () => {
  const punten = ref(kopie(standaardPunten))
  const instellingen = ref(kopie(standaardInstellingen))
  const geladen = ref(false)
  const laden = ref(false)
  const fout = ref(null)
  const databaseLeeg = ref(false)
  const lokaalAangepast = ref(false)
  const modus = supabaseEnabled ? 'supabase' : 'demo'

  // De tijdlijn (ijkpunten) koppelt filmtijd aan plekken op de route.
  const tijdlijn = computed(() => maakTijdlijn(instellingen.value.ijkpunten))

  /**
   * Rekent voor een punt uit wanneer de boot er in de film is:
   *  s         = afstand langs de route (meter)
   *  tAankomst = moment waarop de boot bij het punt is
   *  tVanaf    = moment waarop de informatie verschijnt (voorloop seconden eerder)
   *  tSpring   = waar de film naartoe vaart als je het punt aantikt (boot komt bij het punt aan)
   */
  function berekenTijden(p) {
    const lat = Number(p.lat)
    const lng = Number(p.lng)
    const s = Number.isFinite(lat) && Number.isFinite(lng) ? projecteer(lat, lng).s : 0
    const tAankomst = tijdOpAfstand(tijdlijn.value, s)
    const eigen = p.voorloop === '' || p.voorloop === null || p.voorloop === undefined ? NaN : Number(p.voorloop)
    const voorloop = Number.isFinite(eigen) ? Math.max(0, eigen) : STANDAARD_VOORLOOP[p.type] ?? 3
    const tVanaf = p.type === 'start' ? 0 : Math.max(0, tAankomst - voorloop)
    const tSpring = p.type === 'start' ? 0 : Math.max(0, tAankomst - (p.type === 'brug' ? 3 : 1))
    return { ...p, s, tAankomst, tVanaf, tSpring, voorloopGebruikt: voorloop }
  }

  const gesorteerd = computed(() => [...punten.value].sort((a, b) => (a.volgorde ?? 0) - (b.volgorde ?? 0)))
  // Alle punten met uitgerekende tijden, in de volgorde van de vaart (zuid → noord).
  const alleOpRoute = computed(() =>
    gesorteerd.value.map(berekenTijden).sort((a, b) => a.s - b.s || (a.volgorde ?? 0) - (b.volgorde ?? 0)),
  )
  const zichtbaar = computed(() => alleOpRoute.value.filter((p) => p.actief !== false))
  const opTijd = zichtbaar

  /** Het punt dat bij tijdstip t hoort: het laatste punt waarvan de informatie al verschenen is. */
  function puntOpTijd(t) {
    let gevonden = null
    for (const p of zichtbaar.value) if (p.tVanaf <= t + 0.01) gevonden = p
    return gevonden || zichtbaar.value[0] || null
  }

  function leesLokaal() {
    try {
      const raw = localStorage.getItem(LOKAAL_KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  }

  function schrijfLokaal() {
    try {
      localStorage.setItem(LOKAAL_KEY, JSON.stringify({ punten: punten.value, instellingen: instellingen.value }))
      lokaalAangepast.value = true
      return { success: true }
    } catch {
      return { success: false, error: 'Opslaan in de browser is mislukt (te weinig opslagruimte). Gebruik kleinere foto’s of een archieflink.' }
    }
  }

  async function laad(forceer = false) {
    if ((geladen.value || laden.value) && !forceer) return
    laden.value = true
    fout.value = null
    try {
      if (supabaseEnabled) {
        const [puntenRes, instRes] = await Promise.all([
          supabase.from('og_punten').select('*').order('volgorde'),
          supabase.from('og_instellingen').select('data').eq('id', 1).maybeSingle(),
        ])
        if (puntenRes.error) throw puntenRes.error
        if (instRes.error) throw instRes.error
        databaseLeeg.value = !puntenRes.data?.length
        punten.value = databaseLeeg.value ? kopie(standaardPunten) : puntenRes.data.map(vanRij)
        instellingen.value = samenvoegen(kopie(standaardInstellingen), instRes.data?.data || {})
      } else {
        const lokaal = leesLokaal()
        if (lokaal) {
          punten.value = Array.isArray(lokaal.punten) ? lokaal.punten : kopie(standaardPunten)
          instellingen.value = samenvoegen(kopie(standaardInstellingen), lokaal.instellingen || {})
          lokaalAangepast.value = true
        }
      }
    } catch (e) {
      fout.value = `De inhoud kon niet uit de database worden geladen (${e.message || e}). De standaardinhoud wordt getoond.`
      punten.value = kopie(standaardPunten)
      instellingen.value = kopie(standaardInstellingen)
    } finally {
      geladen.value = true
      laden.value = false
    }
  }

  /** Zet de standaardinhoud in een lege database (eenmalig, of als herstel). */
  async function zaaiStandaard() {
    if (!supabaseEnabled) return { success: true }
    const { error: e1 } = await supabase.from('og_punten').upsert(standaardPunten.map(naarRij))
    if (e1) return { success: false, error: e1.message }
    const { error: e2 } = await supabase.from('og_instellingen').upsert({ id: 1, data: instellingen.value })
    if (e2) return { success: false, error: e2.message }
    databaseLeeg.value = false
    return { success: true }
  }

  async function puntOpslaan(punt) {
    const p = opTeSlaan(kopie(punt))
    delete p.voorloopGebruikt
    if (!p.id) p.id = nieuwId()
    if (p.volgorde === undefined || p.volgorde === null || p.volgorde === '') {
      p.volgorde = Math.max(0, ...punten.value.map((x) => Number(x.volgorde) || 0)) + 10
    }
    if (supabaseEnabled) {
      if (databaseLeeg.value) {
        const zaai = await zaaiStandaard()
        if (!zaai.success) return zaai
      }
      const { error } = await supabase.from('og_punten').upsert(naarRij(p))
      if (error) return { success: false, error: error.message }
    }
    const i = punten.value.findIndex((x) => x.id === p.id)
    if (i >= 0) punten.value.splice(i, 1, p)
    else punten.value.push(p)
    if (!supabaseEnabled) {
      const res = schrijfLokaal()
      if (!res.success) return res
    }
    return { success: true, punt: p }
  }

  async function puntVerwijderen(id) {
    if (supabaseEnabled) {
      if (databaseLeeg.value) {
        const zaai = await zaaiStandaard()
        if (!zaai.success) return zaai
      }
      const { error } = await supabase.from('og_punten').delete().eq('id', id)
      if (error) return { success: false, error: error.message }
    }
    punten.value = punten.value.filter((p) => p.id !== id)
    return supabaseEnabled ? { success: true } : schrijfLokaal()
  }

  async function verschuif(id, richting) {
    const lijst = gesorteerd.value
    const i = lijst.findIndex((p) => p.id === id)
    const j = i + (richting < 0 ? -1 : 1)
    if (i < 0 || j < 0 || j >= lijst.length) return { success: true }
    const a = { ...lijst[i], volgorde: lijst[j].volgorde }
    const b = { ...lijst[j], volgorde: lijst[i].volgorde }
    if (a.volgorde === b.volgorde) b.volgorde += richting < 0 ? 1 : -1
    const r1 = await puntOpslaan(a)
    if (!r1.success) return r1
    return puntOpslaan(b)
  }

  async function instellingenOpslaan(nieuw) {
    const data = kopie(nieuw)
    if (supabaseEnabled) {
      if (databaseLeeg.value) {
        const zaai = await zaaiStandaard()
        if (!zaai.success) return zaai
      }
      const { error } = await supabase.from('og_instellingen').upsert({ id: 1, data })
      if (error) return { success: false, error: error.message }
    }
    instellingen.value = samenvoegen(kopie(standaardInstellingen), data)
    return supabaseEnabled ? { success: true } : schrijfLokaal()
  }

  async function herstelStandaard() {
    punten.value = kopie(standaardPunten)
    instellingen.value = kopie(standaardInstellingen)
    if (supabaseEnabled) {
      const huidige = await supabase.from('og_punten').select('id')
      const standaardIds = new Set(standaardPunten.map((p) => p.id))
      const teVerwijderen = (huidige.data || []).map((r) => r.id).filter((id) => !standaardIds.has(id))
      if (teVerwijderen.length) {
        const { error } = await supabase.from('og_punten').delete().in('id', teVerwijderen)
        if (error) return { success: false, error: error.message }
      }
      return zaaiStandaard()
    }
    try {
      localStorage.removeItem(LOKAAL_KEY)
    } catch {
      // negeren
    }
    lokaalAangepast.value = false
    return { success: true }
  }

  function exporteer() {
    return JSON.stringify(
      { app: 'ontmoet-de-oudegracht', versie: 1, datum: new Date().toISOString(), punten: gesorteerd.value, instellingen: instellingen.value },
      null,
      2,
    )
  }

  async function importeer(json) {
    let data
    try {
      data = typeof json === 'string' ? JSON.parse(json) : json
    } catch {
      return { success: false, error: 'Dit bestand is geen geldig JSON-bestand.' }
    }
    if (!data || !Array.isArray(data.punten)) return { success: false, error: 'In dit bestand staan geen punten van Ontmoet de Oudegracht.' }
    const nieuwePunten = data.punten.filter((p) => p && typeof p === 'object' && p.titel).map((p) => ({ ...p, id: p.id || nieuwId() }))
    if (!nieuwePunten.length) return { success: false, error: 'Het bestand bevat geen bruikbare punten.' }
    if (supabaseEnabled) {
      const { error } = await supabase.from('og_punten').upsert(nieuwePunten.map(naarRij))
      if (error) return { success: false, error: error.message }
      const ids = new Set(nieuwePunten.map((p) => p.id))
      const oud = punten.value.map((p) => p.id).filter((id) => !ids.has(id))
      if (oud.length) await supabase.from('og_punten').delete().in('id', oud)
      databaseLeeg.value = false
    }
    punten.value = nieuwePunten
    if (data.instellingen) {
      const r = await instellingenOpslaan(samenvoegen(kopie(standaardInstellingen), data.instellingen))
      if (!r.success) return r
    }
    return supabaseEnabled ? { success: true } : schrijfLokaal()
  }

  return {
    punten,
    instellingen,
    geladen,
    laden,
    fout,
    modus,
    databaseLeeg,
    lokaalAangepast,
    tijdlijn,
    gesorteerd,
    alleOpRoute,
    zichtbaar,
    opTijd,
    berekenTijden,
    puntOpTijd,
    laad,
    zaaiStandaard,
    puntOpslaan,
    puntVerwijderen,
    verschuif,
    instellingenOpslaan,
    herstelStandaard,
    exporteer,
    importeer,
  }
})
