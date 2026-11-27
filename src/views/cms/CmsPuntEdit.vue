<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter, onBeforeRouteLeave } from 'vue-router'
import { useContentStore, STANDAARD_VOORLOOP } from '@/stores/content'
import CmsVideo from '@/components/cms/CmsVideo.vue'
import CmsKaartKiezer from '@/components/cms/CmsKaartKiezer.vue'
import CmsAfbeeldingen from '@/components/cms/CmsAfbeeldingen.vue'
import { GELUIDEN, useGeluid } from '@/composables/useGeluid'
import { mmss } from '@/composables/useBeeld'
import { positieOpTijd } from '@/composables/useRouteWiskunde'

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
  voorloop: null,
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

const anderePunten = computed(() => content.alleOpRoute.filter((p) => p.id !== punt.value.id))
const videoUrl = computed(() => content.instellingen.videoUrl)
const heeftPlek = computed(() => Number.isFinite(punt.value.lat) && Number.isFinite(punt.value.lng))
// Uitgerekend uit de plek op de kaart: wanneer is de boot hier, en wanneer verschijnt de informatie?
const berekend = computed(() => (heeftPlek.value ? content.berekenTijden(punt.value) : null))
const standaardVoorloop = computed(() => STANDAARD_VOORLOOP[punt.value.type] ?? 3)

function zetOpBoot() {
  const pos = positieOpTijd(content.tijdlijn, huidigeTijd.value)
  punt.value.lat = rond(pos.lat)
  punt.value.lng = rond(pos.lng)
}

function bekijk(t) {
  videoRef.value?.zoek(t)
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
  if (!Number.isFinite(p.lat) || !Number.isFinite(p.lng)) f.plek = 'Kies de plek van dit punt op de kaart.'
  if (p.voorloop !== null && p.voorloop !== '' && (!Number.isFinite(Number(p.voorloop)) || p.voorloop < 0 || p.voorloop > 60))
    f.voorloop = 'Kies een getal tussen 0 en 60 seconden, of laat het veld leeg.'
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
  const leegVeld = punt.value.voorloop === null || punt.value.voorloop === ''
  const p = { ...punt.value, code: punt.value.code.trim(), voorloop: leegVeld ? null : Number(punt.value.voorloop) }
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

    <!-- 3. Plek en moment -->
    <section class="cms-panel">
      <h2 class="cms-panel__title">3. Plek op de kaart</h2>
      <p class="cms-panel__uitleg">
        Zet de rode stip op de plek van het punt: tik op de kaart of sleep de stip. De app rekent zelf uit wanneer de boot daar in de
        film is. Bezoekers die het punt aantikken, varen er precies naartoe. Handig: spoel de film naar het goede moment en klik op
        <strong>Zet de stip op de plek van de boot</strong>.
      </p>
      <div class="cms-grid">
        <div>
          <CmsKaartKiezer v-model:lat="punt.lat" v-model:lng="punt.lng" :code="punt.code" :andere-punten="anderePunten" />
          <p v-if="fouten.plek" class="cms-foutje" role="alert">{{ fouten.plek }}</p>
        </div>
        <div>
          <CmsVideo ref="videoRef" :src="videoUrl" @tijd="huidigeTijd = $event" />
          <div class="cms-btn-row" style="margin-top: 0.6rem">
            <button type="button" class="cms-btn cms-btn--secondary cms-btn--klein" @click="zetOpBoot">
              📍 Zet de stip op de plek van de boot ({{ mmss(huidigeTijd) }})
            </button>
          </div>
        </div>
      </div>

      <div v-if="berekend" class="cms-alert cms-alert--info" style="margin-top: 1rem">
        De boot is hier op <strong>{{ mmss(berekend.tAankomst) }}</strong> in de film. De informatie verschijnt
        <strong>{{ berekend.voorloopGebruikt }} seconden</strong> eerder, vanaf <strong>{{ mmss(berekend.tVanaf) }}</strong>.
        <div class="cms-btn-row" style="margin-top: 0.5rem">
          <button type="button" class="cms-btn cms-btn--ghost cms-btn--klein" @click="bekijk(berekend.tVanaf)">▶ Bekijk vanaf {{ mmss(berekend.tVanaf) }}</button>
          <button type="button" class="cms-btn cms-btn--ghost cms-btn--klein" @click="bekijk(berekend.tAankomst)">▶ Bekijk aankomst ({{ mmss(berekend.tAankomst) }})</button>
        </div>
      </div>

      <div class="cms-field" style="max-width: 360px; margin-top: 1rem">
        <label for="voorloop">Informatie eerder tonen (seconden)</label>
        <input
          id="voorloop"
          v-model.number="punt.voorloop"
          type="number"
          min="0"
          max="60"
          step="1"
          :placeholder="`${standaardVoorloop} (standaard)`"
          :aria-invalid="fouten.voorloop ? 'true' : 'false'"
          aria-describedby="voorloop-hulp"
        />
        <span id="voorloop-hulp" class="cms-hulp">Leeg laten = standaard ({{ standaardVoorloop }} s). Een brug zie je in de film al van ver aankomen, dus daar mag de informatie eerder verschijnen.</span>
        <span v-if="fouten.voorloop" class="cms-foutje">{{ fouten.voorloop }}</span>
      </div>
    </section>

    <!-- 4. Afbeeldingen -->
    <section class="cms-panel">
      <h2 class="cms-panel__title">4. Afbeeldingen uit het archief</h2>
      <p class="cms-panel__uitleg">Deze foto’s en tekeningen verschijnen bij dit punt. De eerste afbeelding komt vooraan.</p>
      <CmsAfbeeldingen v-model="punt.afbeeldingen" />
    </section>

    <!-- 5. Geluid -->
    <section class="cms-panel">
      <h2 class="cms-panel__title">5. Geluid</h2>
      <p class="cms-panel__uitleg">Dit geluid klinkt kort als de informatie van dit punt verschijnt (geen muziek).</p>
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
