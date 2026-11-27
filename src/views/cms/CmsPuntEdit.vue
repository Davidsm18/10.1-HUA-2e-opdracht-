<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter, onBeforeRouteLeave } from 'vue-router'
import { useContentStore } from '@/stores/content'
import CmsVideo from '@/components/cms/CmsVideo.vue'
import CmsKaartKiezer from '@/components/cms/CmsKaartKiezer.vue'
import CmsAfbeeldingen from '@/components/cms/CmsAfbeeldingen.vue'
import { GELUIDEN, useGeluid } from '@/composables/useGeluid'
import { mmss } from '@/composables/useBeeld'
import { maakTijdlijn, positieOpTijd } from '@/composables/useRouteWiskunde'

const props = defineProps({ id: { type: String, default: null } })

const content = useContentStore()
const router = useRouter()
const geluid = useGeluid()

const leeg = () => ({
  id: null,
  code: '',
  type: 'plek',
  actief: true,
  volgorde: null,
  titel: { nl: '', en: '' },
  tekst: { nl: '', en: '' },
  kijkvraag: { nl: '', en: '' },
  lat: null,
  lng: null,
  tStart: 0,
  tEind: 10,
  tSpring: 0,
  geluid: 'geen',
  afbeeldingen: [],
})

const punt = ref(leeg())
const origineel = ref('')
const taal = ref('nl')
const fouten = ref({})
const melding = ref('')
const foutMelding = ref('')
const bezig = ref(false)
const videoRef = ref(null)
const huidigeTijd = ref(0)
const bestaatNiet = ref(false)
const verwijderVragen = ref(false)
let verlaatZonderVragen = false

const rond = (n) => Math.round(n * 1e6) / 1e6

function laadPunt() {
  bestaatNiet.value = false
  if (props.id) {
    const p = content.punten.find((x) => x.id === props.id)
    if (!p) {
      bestaatNiet.value = true
      return
    }
    const basis = leeg()
    punt.value = JSON.parse(
      JSON.stringify({
        ...basis,
        ...p,
        titel: { ...basis.titel, ...p.titel },
        tekst: { ...basis.tekst, ...p.tekst },
        kijkvraag: { ...basis.kijkvraag, ...p.kijkvraag },
      }),
    )
  } else {
    punt.value = leeg()
  }
  origineel.value = JSON.stringify(punt.value)
}

onMounted(async () => {
  await content.laad()
  laadPunt()
})

watch(() => props.id, laadPunt)

const gewijzigd = computed(() => origineel.value && JSON.stringify(punt.value) !== origineel.value)

onBeforeRouteLeave(() => {
  if (verlaatZonderVragen || !gewijzigd.value) return true
  return window.confirm('Je hebt wijzigingen die nog niet zijn opgeslagen. Weet je zeker dat je deze pagina wilt verlaten?')
})

const anderePunten = computed(() => content.gesorteerd.filter((p) => p.id !== punt.value.id))
const videoUrl = computed(() => content.instellingen.videoUrl)

function gebruikTijd(veld) {
  punt.value[veld] = Math.round(huidigeTijd.value * 10) / 10
}

function bekijk(veld) {
  videoRef.value?.zoek(punt.value[veld])
}

function zetOpBoot() {
  const pos = positieOpTijd(maakTijdlijn(content.instellingen.ijkpunten), Number(punt.value.tSpring) || 0)
  punt.value.lat = rond(pos.lat)
  punt.value.lng = rond(pos.lng)
}

function testGeluid() {
  geluid.ontgrendel()
  if (!geluid.aan.value) geluid.zetAan(true)
  setTimeout(() => geluid.speel(punt.value.geluid), 60)
}

function valideer() {
  const f = {}
  const p = punt.value
  const code = String(p.code || '').trim()
  if (!code) f.code = 'Vul een code in, bijvoorbeeld 2 of 2a.'
  else if (code.length > 4) f.code = 'Gebruik maximaal 4 tekens.'
  else if (content.punten.some((x) => x.id !== p.id && String(x.code).trim().toLowerCase() === code.toLowerCase()))
    f.code = 'Deze code wordt al gebruikt door een ander punt.'
  if (!p.titel.nl.trim()) f.titelNl = 'Vul een Nederlandse titel in.'
  const s = Number(p.tStart)
  const e = Number(p.tEind)
  const sp = Number(p.tSpring)
  if (!Number.isFinite(s) || s < 0) f.tStart = 'Vul een geldig startmoment in (seconden).'
  if (!Number.isFinite(e) || e <= s) f.tEind = 'Het eindmoment moet na het startmoment liggen.'
  if (!Number.isFinite(sp) || sp < 0) f.tSpring = 'Vul een geldig moment in (seconden).'
  if (!Number.isFinite(p.lat) || !Number.isFinite(p.lng)) f.plek = 'Kies de plek van dit punt op de kaart.'
  fouten.value = f
  return Object.keys(f).length === 0
}

async function opslaan() {
  melding.value = ''
  foutMelding.value = ''
  if (!valideer()) {
    foutMelding.value = 'Niet opgeslagen: controleer de velden met een foutmelding.'
    if (fouten.value.titelNl) taal.value = 'nl'
    return
  }
  bezig.value = true
  const p = {
    ...punt.value,
    code: punt.value.code.trim(),
    tStart: Number(punt.value.tStart),
    tEind: Number(punt.value.tEind),
    tSpring: Number(punt.value.tSpring),
  }
  const r = await content.puntOpslaan(p)
  bezig.value = false
  if (!r.success) {
    foutMelding.value = `Opslaan is mislukt: ${r.error}`
    return
  }
  punt.value = JSON.parse(JSON.stringify(r.punt))
  origineel.value = JSON.stringify(punt.value)
  melding.value = 'Opgeslagen! De wijziging is meteen te zien in de app.'
  if (!props.id) {
    verlaatZonderVragen = true
    router.replace({ name: 'cms-punt-edit', params: { id: r.punt.id } })
  }
}

async function verwijder() {
  bezig.value = true
  const r = await content.puntVerwijderen(punt.value.id)
  bezig.value = false
  if (!r.success) {
    foutMelding.value = `Verwijderen is mislukt: ${r.error}`
    return
  }
  verlaatZonderVragen = true
  router.push({ name: 'cms-dashboard' })
}

function annuleren() {
  router.push({ name: 'cms-dashboard' })
}
</script>

<template>
  <div v-if="bestaatNiet" class="cms-panel">
    <p>Dit punt bestaat niet (meer).</p>
    <RouterLink class="cms-btn cms-btn--ghost" :to="{ name: 'cms-dashboard' }">← Terug naar alle punten</RouterLink>
  </div>

  <form v-else novalidate @submit.prevent="opslaan">
    <div aria-live="polite">
      <div v-if="melding" class="cms-alert cms-alert--success">{{ melding }}</div>
    </div>
    <div v-if="foutMelding" class="cms-alert cms-alert--error" role="alert">{{ foutMelding }}</div>

    <!-- 1. Algemeen -->
    <section class="cms-panel">
      <h2 class="cms-panel__title">1. Algemeen</h2>
      <div class="cms-grid cms-grid--3">
        <div class="cms-field">
          <label for="code">Code op de kaart *</label>
          <input id="code" v-model="punt.code" type="text" maxlength="4" required :aria-invalid="fouten.code ? 'true' : 'false'" aria-describedby="code-hulp code-fout" />
          <span id="code-hulp" class="cms-hulp">Bijvoorbeeld 2 voor een brug en 2a voor een plek daarna.</span>
          <span v-if="fouten.code" id="code-fout" class="cms-foutje">{{ fouten.code }}</span>
        </div>
        <div class="cms-field">
          <label for="soort">Soort</label>
          <select id="soort" v-model="punt.type">
            <option value="brug">Brug (groot rondje)</option>
            <option value="plek">Plek (klein rondje)</option>
            <option value="start">Start</option>
          </select>
        </div>
        <div class="cms-field">
          <span class="cms-label">Zichtbaarheid</span>
          <label class="cms-check"><input v-model="punt.actief" type="checkbox" /> Tonen in de app</label>
        </div>
      </div>
    </section>

    <!-- 2. Teksten -->
    <section class="cms-panel">
      <h2 class="cms-panel__title">2. Teksten</h2>
      <p class="cms-panel__uitleg">Schrijf kort en duidelijk: de app is voor families met kinderen. De kijkvraag is een kleine opdracht om goed naar de film te kijken.</p>
      <div class="cms-tabs" role="tablist" aria-label="Taal">
        <button id="tab-nl" type="button" class="cms-tab" role="tab" :aria-selected="taal === 'nl'" aria-controls="paneel-taal" @click="taal = 'nl'">Nederlands</button>
        <button id="tab-en" type="button" class="cms-tab" role="tab" :aria-selected="taal === 'en'" aria-controls="paneel-taal" @click="taal = 'en'">English</button>
      </div>
      <div id="paneel-taal" role="tabpanel" :aria-labelledby="taal === 'nl' ? 'tab-nl' : 'tab-en'">
        <div class="cms-field">
          <label :for="`titel-${taal}`">Titel{{ taal === 'nl' ? ' *' : ' (Engels)' }}</label>
          <input
            :id="`titel-${taal}`"
            v-model="punt.titel[taal]"
            type="text"
            maxlength="80"
            :aria-invalid="taal === 'nl' && fouten.titelNl ? 'true' : 'false'"
            :aria-describedby="taal === 'nl' && fouten.titelNl ? 'titel-fout' : undefined"
          />
          <span v-if="taal === 'nl' && fouten.titelNl" id="titel-fout" class="cms-foutje">{{ fouten.titelNl }}</span>
        </div>
        <div class="cms-field">
          <label :for="`tekst-${taal}`">Informatie{{ taal === 'en' ? ' (Engels)' : '' }}</label>
          <textarea :id="`tekst-${taal}`" v-model="punt.tekst[taal]" rows="7" aria-describedby="tekst-hulp"></textarea>
          <span id="tekst-hulp" class="cms-hulp">{{ (punt.tekst[taal] || '').length }} tekens · Een lege regel begint een nieuwe alinea.</span>
        </div>
        <div class="cms-field">
          <label :for="`kijk-${taal}`">Kijkvraag voor kinderen{{ taal === 'en' ? ' (Engels)' : '' }}</label>
          <textarea :id="`kijk-${taal}`" v-model="punt.kijkvraag[taal]" rows="2"></textarea>
        </div>
      </div>
    </section>

    <!-- 3. Moment in de film -->
    <section class="cms-panel">
      <h2 class="cms-panel__title">3. Moment in de film</h2>
      <p class="cms-panel__uitleg">
        Zoek in de film het moment op en klik op ‘Huidige tijd’. <strong>Start</strong> en <strong>eind</strong> bepalen wanneer de
        informatie in beeld is. <strong>Varen naar</strong> is het moment waar de film naartoe gaat als een bezoeker het punt aantikt.
      </p>
      <CmsVideo ref="videoRef" :src="videoUrl" @tijd="huidigeTijd = $event" />
      <div class="cms-tijdrij">
        <div v-for="veld in [
          { key: 'tStart', label: 'Start (seconden) *' },
          { key: 'tEind', label: 'Eind (seconden) *' },
          { key: 'tSpring', label: 'Varen naar (seconden) *' },
        ]" :key="veld.key" class="cms-field">
          <label :for="veld.key">{{ veld.label }}</label>
          <div class="cms-tijdveld">
            <input :id="veld.key" v-model.number="punt[veld.key]" type="number" min="0" step="0.1" :aria-invalid="fouten[veld.key] ? 'true' : 'false'" />
            <span>{{ mmss(punt[veld.key]) }}</span>
          </div>
          <div class="cms-btn-row">
            <button type="button" class="cms-btn cms-btn--secondary cms-btn--klein" @click="gebruikTijd(veld.key)">⟵ Huidige tijd ({{ mmss(huidigeTijd) }})</button>
            <button type="button" class="cms-btn cms-btn--ghost cms-btn--klein" @click="bekijk(veld.key)">Bekijk</button>
          </div>
          <span v-if="fouten[veld.key]" class="cms-foutje">{{ fouten[veld.key] }}</span>
        </div>
      </div>
    </section>

    <!-- 4. Plek op de kaart -->
    <section class="cms-panel">
      <h2 class="cms-panel__title">4. Plek op de kaart</h2>
      <p class="cms-panel__uitleg">Tik op de kaart om de plek te kiezen of sleep de rode stip. De grijze rondjes zijn de andere punten.</p>
      <CmsKaartKiezer v-model:lat="punt.lat" v-model:lng="punt.lng" :code="punt.code" :andere-punten="anderePunten" />
      <div class="cms-btn-row" style="margin-top: 0.8rem">
        <button type="button" class="cms-btn cms-btn--ghost cms-btn--klein" @click="zetOpBoot">Zet op de plek van de boot bij ‘Varen naar’</button>
        <span class="cms-hulp" v-if="Number.isFinite(punt.lat)">Gekozen: {{ punt.lat }}, {{ punt.lng }}</span>
      </div>
      <p v-if="fouten.plek" class="cms-foutje" role="alert">{{ fouten.plek }}</p>
    </section>

    <!-- 5. Afbeeldingen -->
    <section class="cms-panel">
      <h2 class="cms-panel__title">5. Afbeeldingen uit het archief</h2>
      <p class="cms-panel__uitleg">Deze foto’s en tekeningen verschijnen bij dit punt. De eerste afbeelding komt vooraan.</p>
      <CmsAfbeeldingen v-model="punt.afbeeldingen" />
    </section>

    <!-- 6. Geluid -->
    <section class="cms-panel">
      <h2 class="cms-panel__title">6. Geluid</h2>
      <p class="cms-panel__uitleg">Dit geluid klinkt kort als de boot bij dit punt komt (geen muziek).</p>
      <div class="cms-btn-row">
        <div class="cms-field" style="margin: 0; min-width: 280px">
          <label for="geluid">Geluid bij dit punt</label>
          <select id="geluid" v-model="punt.geluid">
            <option v-for="g in GELUIDEN" :key="g.id" :value="g.id">{{ g.nl }}</option>
          </select>
        </div>
        <button type="button" class="cms-btn cms-btn--ghost" style="align-self: flex-end" :disabled="punt.geluid === 'geen'" @click="testGeluid">▶ Laat horen</button>
      </div>
    </section>

    <div class="cms-opslaanbalk">
      <button type="submit" class="cms-btn cms-btn--primary" :disabled="bezig">{{ bezig ? 'Bezig met opslaan…' : 'Opslaan' }}</button>
      <button type="button" class="cms-btn cms-btn--ghost" @click="annuleren">Annuleren</button>
      <span v-if="gewijzigd" class="cms-hulp">Niet-opgeslagen wijzigingen</span>
      <span class="cms-opslaanbalk__ruimte"></span>
      <template v-if="punt.id">
        <button v-if="!verwijderVragen" type="button" class="cms-btn cms-btn--ghost" @click="verwijderVragen = true">Verwijder punt</button>
        <div v-else class="cms-bevestig" role="alert">
          Punt echt verwijderen?
          <button type="button" class="cms-btn cms-btn--danger cms-btn--klein" @click="verwijder">Ja, verwijder</button>
          <button type="button" class="cms-btn cms-btn--ghost cms-btn--klein" @click="verwijderVragen = false">Annuleer</button>
        </div>
      </template>
    </div>
  </form>
</template>
