<script setup>
// IJkpunten: op welk moment vaart de boot in de film onder welke brug door?
// Daarmee loopt de boot op de kaart precies gelijk met de film.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import L from 'leaflet'
import { useContentStore } from '@/stores/content'
import { standaardInstellingen } from '@/data/standaard'
import CmsVideo from '@/components/cms/CmsVideo.vue'
import { maakKaart, BOOT_SVG } from '@/composables/useBasiskaart'
import { ROUTE } from '@/data/route'
import { maakTijdlijn, afstandOpTijd, puntOpAfstand } from '@/composables/useRouteWiskunde'
import { mmss } from '@/composables/useBeeld'

const content = useContentStore()
const ijkpunten = ref([])
const videoRef = ref(null)
const huidigeTijd = ref(0)
const melding = ref('')
const fout = ref('')
const kaartEl = ref(null)
let kaart = null
let boot = null
let markers = []

const tijdlijn = computed(() => maakTijdlijn(ijkpunten.value))

function laad() {
  ijkpunten.value = JSON.parse(JSON.stringify(content.instellingen.ijkpunten || []))
}

function werkBootBij() {
  if (!boot) return
  const pos = puntOpAfstand(afstandOpTijd(tijdlijn.value, huidigeTijd.value))
  boot.setLatLng([pos.lat, pos.lng])
  const el = boot.getElement()?.querySelector('.boot')
  if (el) el.style.transform = `rotate(${pos.hoek}deg)`
}

function tekenIjkpunten() {
  if (!kaart) return
  markers.forEach((m) => m.remove())
  markers = ijkpunten.value.map((p, i) =>
    L.circleMarker([p.lat, p.lng], { radius: 7, color: '#1e534b', weight: 2, fillColor: '#fff', fillOpacity: 1 })
      .bindTooltip(`${i + 1}. ${p.naam}`, { direction: 'right' })
      .addTo(kaart),
  )
}

onMounted(async () => {
  await content.laad()
  laad()
  const { kaart: k } = maakKaart(kaartEl.value)
  kaart = k
  L.polyline(ROUTE, { color: '#d72f19', weight: 4, opacity: 0.8, interactive: false }).addTo(kaart)
  boot = L.marker(ROUTE[0], {
    icon: L.divIcon({ className: 'boot-marker', html: `<div class="boot">${BOOT_SVG}</div>`, iconSize: [40, 40], iconAnchor: [20, 20] }),
    interactive: false,
    keyboard: false,
  }).addTo(kaart)
  tekenIjkpunten()
  werkBootBij()
})

onBeforeUnmount(() => {
  kaart?.stop()
  kaart?.remove()
  kaart = null
})

watch(huidigeTijd, werkBootBij)
watch(ijkpunten, () => {
  tekenIjkpunten()
  werkBootBij()
}, { deep: true })

function gebruikTijd(i) {
  ijkpunten.value[i].t = Math.round(huidigeTijd.value * 10) / 10
}

function bekijk(i) {
  videoRef.value?.zoek(ijkpunten.value[i].t)
}

function standaard() {
  ijkpunten.value = JSON.parse(JSON.stringify(standaardInstellingen.ijkpunten))
}

async function opslaan() {
  melding.value = ''
  fout.value = ''
  const lijst = ijkpunten.value.map((p) => ({ ...p, t: Number(p.t) }))
  if (lijst.some((p) => !Number.isFinite(p.t) || p.t < 0)) {
    fout.value = 'Elk ijkpunt moet een geldige tijd hebben (seconden, 0 of meer).'
    return
  }
  for (let i = 1; i < lijst.length; i++) {
    if (lijst[i].t <= lijst[i - 1].t) {
      fout.value = `‘${lijst[i].naam}’ moet later in de film zijn dan ‘${lijst[i - 1].naam}’.`
      return
    }
  }
  const r = await content.instellingenOpslaan({ ...content.instellingen, ijkpunten: lijst })
  if (!r.success) fout.value = `Opslaan is mislukt: ${r.error}`
  else melding.value = 'Opgeslagen! De boot op de kaart volgt nu deze tijden.'
}
</script>

<template>
  <div>
    <div aria-live="polite">
      <div v-if="melding" class="cms-alert cms-alert--success">{{ melding }}</div>
    </div>
    <div v-if="fout" class="cms-alert cms-alert--error" role="alert">{{ fout }}</div>

    <section class="cms-panel">
      <h2 class="cms-panel__title">Boot op de kaart gelijk laten lopen met de film</h2>
      <p class="cms-panel__uitleg">
        Speel de film af en kijk of de boot op de kaart op de goede plek vaart. Loopt hij voor of achter? Zoek dan in de film
        het moment op waarop de boot precies onder een brug door vaart en klik bij die brug op ‘Huidige tijd’.
        Vergeet niet op te slaan.
      </p>
      <div class="cms-grid">
        <CmsVideo ref="videoRef" :src="content.instellingen.videoUrl" @tijd="huidigeTijd = $event" />
        <div class="cms-kaart" style="height: 100%; min-height: 320px">
          <div ref="kaartEl" style="height: 100%"></div>
        </div>
      </div>
    </section>

    <section class="cms-panel" style="padding: 0">
      <div class="cms-tabel-wrap">
        <table class="cms-table">
          <caption class="sr-only">IJkpunten van de vaarroute</caption>
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Plek op de route</th>
              <th scope="col">Moment in de film (seconden)</th>
              <th scope="col">Acties</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(p, i) in ijkpunten" :key="i">
              <td>{{ i + 1 }}</td>
              <td><strong>{{ p.naam }}</strong></td>
              <td>
                <div class="cms-tijdveld cms-field" style="margin: 0">
                  <label class="sr-only" :for="`ijk-${i}`">Tijd voor {{ p.naam }}</label>
                  <input :id="`ijk-${i}`" v-model.number="p.t" type="number" min="0" step="0.1" />
                  <span>{{ mmss(p.t) }}</span>
                </div>
              </td>
              <td>
                <div class="cms-btn-row">
                  <button type="button" class="cms-btn cms-btn--secondary cms-btn--klein" @click="gebruikTijd(i)">⟵ Huidige tijd</button>
                  <button type="button" class="cms-btn cms-btn--ghost cms-btn--klein" @click="bekijk(i)">Bekijk</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <div class="cms-opslaanbalk">
      <button type="button" class="cms-btn cms-btn--primary" @click="opslaan">Opslaan</button>
      <button type="button" class="cms-btn cms-btn--ghost" @click="laad">Wijzigingen ongedaan maken</button>
      <span class="cms-opslaanbalk__ruimte"></span>
      <button type="button" class="cms-btn cms-btn--ghost" @click="standaard">Standaardtijden invullen</button>
    </div>
  </div>
</template>
