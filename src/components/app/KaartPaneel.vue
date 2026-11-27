<script setup>
// Interactieve kaart die live met de film meeloopt: de boot vaart over de route,
// het gevaren stuk kleurt rood. Tik op een punt of op de route om erheen te varen.
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import L from 'leaflet'
import { useSpelerStore } from '@/stores/speler'
import { useContentStore } from '@/stores/content'
import { useLangStore } from '@/stores/lang'
import { useUiStore } from '@/stores/ui'
import { useGeluid } from '@/composables/useGeluid'
import { maakKaart, routeGrenzen, BOOT_SVG } from '@/composables/useBasiskaart'
import { ROUTE, HERKENNINGSPUNTEN } from '@/data/route'
import { maakTijdlijn, afstandOpTijd, puntOpAfstand, routeTot, projecteer, tijdOpAfstand } from '@/composables/useRouteWiskunde'
import { tekst } from '@/composables/useBeeld'

const props = defineProps({ punt: { type: Object, default: null } })

const speler = useSpelerStore()
const content = useContentStore()
const lang = useLangStore()
const ui = useUiStore()
const geluid = useGeluid()

const VOLG_ZOOM = 17.75
const kaartEl = ref(null)
const volgen = ref(true)
let kaart = null
let boot = null
let gevaren = null
let markers = new Map()
let labels = []
let waarnemer = null
let laatsteS = -1
let laatstePan = 0

const tijdlijn = computed(() => maakTijdlijn(content.instellingen.ijkpunten))

function escape(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
}

function vaarNaar(t) {
  geluid.ontgrendel()
  geluid.woesj(t > speler.tijd, 1)
  speler.vaarNaar(t)
}

function tekenMarkers() {
  if (!kaart) return
  markers.forEach((m) => m.remove())
  markers = new Map()
  content.zichtbaar.forEach((p) => {
    if (!Number.isFinite(Number(p.lat)) || !Number.isFinite(Number(p.lng))) return
    const titel = tekst(p.titel, lang.current)
    const icoon = L.divIcon({
      className: `poi poi--${p.type}`,
      html: `<span class="poi__code">${escape(p.code)}</span>`,
      iconSize: [46, 46],
      iconAnchor: [23, 23],
    })
    const m = L.marker([p.lat, p.lng], { icon: icoon, keyboard: true, riseOnHover: true, title: titel })
    m.on('click', () => vaarNaar(p.tSpring))
    m.addTo(kaart)
    const el = m.getElement()
    if (el) {
      el.setAttribute('role', 'button')
      el.setAttribute('aria-label', `${lang.t('app.vaarNaar')} ${p.code} – ${titel}`)
    }
    markers.set(p.id, m)
  })
  markeerActief()
}

function tekenLabels() {
  labels.forEach((l) => l.remove())
  labels = HERKENNINGSPUNTEN.map((h) => {
    let naam = escape(tekst(h.naam, lang.current))
    // Op het digibord in de Expo: laat zien waar de bezoeker zelf staat.
    if (h.soort === 'hua' && ui.kiosk) naam = `${lang.current === 'en' ? 'You are here' : 'Hier ben je'} · ${naam}`
    return L.marker([h.lat, h.lng], {
      icon: L.divIcon({
        className: `kaart-herkenning kaart-herkenning--${h.soort}`,
        html: `<span>${naam}</span>`,
        iconSize: null,
      }),
      interactive: false,
      keyboard: false,
    }).addTo(kaart)
  })
}

function zetZoomKlasse() {
  kaartEl.value?.classList.toggle('is-ver', kaart.getZoom() < 17)
}

function markeerActief() {
  markers.forEach((m, id) => {
    const el = m.getElement()
    if (!el) return
    const actief = id === props.punt?.id
    el.classList.toggle('is-actief', actief)
    m.setZIndexOffset(actief ? 500 : 0)
  })
}

function werkBootBij() {
  if (!kaart || !boot) return
  const s = afstandOpTijd(tijdlijn.value, speler.tijd)
  if (Math.abs(s - laatsteS) < 0.05) return
  laatsteS = s
  const pos = puntOpAfstand(s)
  boot.setLatLng([pos.lat, pos.lng])
  const binnen = boot.getElement()?.querySelector('.boot')
  if (binnen) binnen.style.transform = `rotate(${pos.hoek}deg)`
  gevaren.setLatLngs(routeTot(s))
  // 'Live meelopen': de kaart schuift rustig mee met de boot.
  const nu = performance.now()
  if (volgen.value && nu - laatstePan > 220) {
    laatstePan = nu
    kaart.panTo([pos.lat, pos.lng], { animate: true, duration: 0.22, easeLinearity: 1, noMoveStart: true })
  }
}

function heleRoute() {
  volgen.value = false
  const marge = ui.kaartGroot ? { paddingTopLeft: [60, 70], paddingBottomRight: [60, 90] } : { padding: [24, 24] }
  kaart?.fitBounds(routeGrenzen(), { ...marge, animate: true })
}

function startVolgen() {
  volgen.value = true
  if (!kaart) return
  const pos = puntOpAfstand(afstandOpTijd(tijdlijn.value, speler.tijd))
  kaart.setView([pos.lat, pos.lng], Math.max(kaart.getZoom(), VOLG_ZOOM), { animate: true })
}

function wisselVolgen() {
  if (volgen.value) volgen.value = false
  else startVolgen()
}

function wisselGroot() {
  geluid.ontgrendel()
  geluid.tik()
  ui.kaartGroot = !ui.kaartGroot
}

// Kaart groot: hele route in beeld en verder uit kunnen zoomen. Kaart klein: weer de boot volgen.
// De nieuwe weergave wordt pas ingesteld als het paneel echt van grootte is veranderd (zie ResizeObserver).
let naGrootteWissel = null
function pasWeergaveAan() {
  if (!kaart || !naGrootteWissel) return
  const groot = naGrootteWissel === 'groot'
  naGrootteWissel = null
  if (groot) {
    volgen.value = false
    kaart.setMinZoom(14.75)
    heleRoute()
  } else {
    kaart.setMinZoom(15.5)
    startVolgen()
  }
}

watch(
  () => ui.kaartGroot,
  async (groot) => {
    naGrootteWissel = groot ? 'groot' : 'klein'
    await nextTick()
    // Vangnet: als de ResizeObserver om wat voor reden niet afgaat.
    setTimeout(pasWeergaveAan, 400)
  },
)

onMounted(() => {
  const { kaart: k } = maakKaart(kaartEl.value)
  kaart = k

  L.polyline(ROUTE, { color: '#1e534b', weight: 5, opacity: 0.55, dashArray: '1 9', lineCap: 'round', interactive: false }).addTo(kaart)
  gevaren = L.polyline([], { color: '#d72f19', weight: 6, opacity: 0.95, lineCap: 'round', interactive: false }).addTo(kaart)

  // Brede onzichtbare lijn: makkelijk aan te tikken met een vinger.
  const tikLijn = L.polyline(ROUTE, { weight: 34, opacity: 0, interactive: true, className: 'route-tiklijn' }).addTo(kaart)
  tikLijn.on('click', (e) => {
    const { s } = projecteer(e.latlng.lat, e.latlng.lng)
    vaarNaar(tijdOpAfstand(tijdlijn.value, s))
  })

  // Eigen laag voor de boot, zodat hij altijd boven de punten vaart.
  kaart.createPane('bootLaag').style.zIndex = 640
  boot = L.marker(ROUTE[0], {
    icon: L.divIcon({ className: 'boot-marker', html: `<div class="boot">${BOOT_SVG}</div>`, iconSize: [40, 40], iconAnchor: [20, 20] }),
    interactive: false,
    keyboard: false,
    pane: 'bootLaag',
  }).addTo(kaart)

  tekenLabels()
  tekenMarkers()
  kaart.on('zoomend', zetZoomKlasse)
  startVolgen()
  zetZoomKlasse()
  werkBootBij()

  kaart.on('dragstart', () => {
    volgen.value = false
  })

  let resizeTimer = 0
  waarnemer = new ResizeObserver(() => {
    kaart?.invalidateSize({ pan: false })
    clearTimeout(resizeTimer)
    resizeTimer = setTimeout(pasWeergaveAan, 60)
  })
  waarnemer.observe(kaartEl.value)
})

onBeforeUnmount(() => {
  waarnemer?.disconnect()
  volgen.value = false
  naGrootteWissel = null
  // Eerst lopende schuif-animaties stoppen, anders tekent Leaflet nog na op een opgeruimde kaart.
  kaart?.stop()
  kaart?.remove()
  kaart = null
})

watch(() => speler.tijd, werkBootBij)
watch(tijdlijn, () => {
  laatsteS = -1
  werkBootBij()
})
watch(() => props.punt?.id, markeerActief)
watch(() => [content.zichtbaar, lang.current], tekenMarkers, { deep: true })
watch(() => lang.current, tekenLabels)
// Na de wachtstand (digibord) volgt de kaart de boot weer.
watch(
  () => ui.wachtstand,
  (wacht) => {
    if (wacht) startVolgen()
  },
)
</script>

<template>
  <section class="kaartpaneel paneel" aria-labelledby="kaart-titel">
    <header class="paneelkop paneelkop--kaart">
      <div>
        <h2 id="kaart-titel" class="paneelkop__naam">{{ lang.t('kaart.titel') }}</h2>
        <p class="paneelkop__sub">{{ lang.t('kaart.tikRoute') }}</p>
      </div>
      <button type="button" class="kaartknop kaartknop--tekst kaartknop--groot" :aria-pressed="ui.kaartGroot" @click="wisselGroot">
        <span aria-hidden="true">{{ ui.kaartGroot ? '⤡' : '⤢' }}</span> {{ ui.kaartGroot ? lang.t('kaart.verklein') : lang.t('kaart.vergroot') }}
      </button>
    </header>
    <div class="kaartpaneel__vlak">
      <div ref="kaartEl" class="kaartpaneel__kaart" role="region" :aria-label="lang.t('kaart.label')"></div>
      <div class="kaartpaneel__knoppen">
        <div class="kaartknop-groep">
          <button type="button" class="kaartknop" :aria-label="lang.t('kaart.inzoomen')" @click="kaart?.zoomIn()">+</button>
          <button type="button" class="kaartknop" :aria-label="lang.t('kaart.uitzoomen')" @click="kaart?.zoomOut()">−</button>
        </div>
      </div>
      <div class="kaartpaneel__onder">
        <button type="button" class="kaartknop kaartknop--tekst" @click="heleRoute">{{ lang.t('kaart.heleRoute') }}</button>
        <button type="button" class="kaartknop kaartknop--tekst" :aria-pressed="volgen" @click="wisselVolgen">
          {{ volgen ? lang.t('kaart.volgUit') : lang.t('kaart.volg') }}
        </button>
      </div>
    </div>
  </section>
</template>
