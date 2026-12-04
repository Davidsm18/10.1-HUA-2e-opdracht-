<script setup>
import { computed, onMounted, ref } from 'vue'
import { useContentStore } from '@/stores/content'
import { supabase, supabaseEnabled, OPSLAG_BUCKET } from '@/composables/useSupabase'

const content = useContentStore()
const inst = ref(null)
const taal = ref('nl')
const melding = ref('')
const fout = ref('')
const bezig = ref(false)
const uploadStatus = ref('')
const videoVeld = ref(null)
const gekopieerd = ref(false)

const kioskLink = computed(() => `${window.location.origin}/?kiosk=1`)

onMounted(async () => {
  await content.laad()
  inst.value = JSON.parse(JSON.stringify(content.instellingen))
})

async function opslaan() {
  melding.value = ''
  fout.value = ''
  const s = Number(inst.value.inactiefSeconden)
  if (!Number.isFinite(s) || s < 20 || s > 900) {
    fout.value = 'Kies een wachttijd tussen 20 en 900 seconden.'
    return
  }
  if (!String(inst.value.videoUrl || '').trim()) {
    fout.value = 'Vul het adres van de film in.'
    return
  }
  bezig.value = true
  const r = await content.instellingenOpslaan({ ...inst.value, inactiefSeconden: s, videoUrl: inst.value.videoUrl.trim() })
  bezig.value = false
  if (!r.success) fout.value = `Opslaan is mislukt: ${r.error}`
  else melding.value = 'Instellingen opgeslagen.'
}

async function uploadVideo(e) {
  const bestand = e.target.files?.[0]
  e.target.value = ''
  if (!bestand) return
  if (!bestand.type.startsWith('video/')) {
    fout.value = 'Kies een videobestand (bijvoorbeeld .mp4).'
    return
  }
  uploadStatus.value = 'Film wordt geüpload… (dit kan even duren)'
  const pad = `film/${Date.now()}-${bestand.name.toLowerCase().replace(/[^a-z0-9.-]+/g, '-')}`
  const { error } = await supabase.storage.from(OPSLAG_BUCKET).upload(pad, bestand, { contentType: bestand.type })
  if (error) {
    uploadStatus.value = ''
    fout.value = `Uploaden is mislukt: ${error.message}`
    return
  }
  inst.value.videoUrl = supabase.storage.from(OPSLAG_BUCKET).getPublicUrl(pad).data.publicUrl
  uploadStatus.value = 'Film geüpload. Klik op Opslaan om hem te gebruiken.'
}

async function kopieer() {
  try {
    await navigator.clipboard.writeText(kioskLink.value)
    gekopieerd.value = true
    setTimeout(() => (gekopieerd.value = false), 2000)
  } catch {
    gekopieerd.value = false
  }
}
</script>

<template>
  <div v-if="!inst" class="cms-loading">Laden…</div>
  <form v-else novalidate @submit.prevent="opslaan">
    <div aria-live="polite">
      <div v-if="melding" class="cms-alert cms-alert--success">{{ melding }}</div>
    </div>
    <div v-if="fout" class="cms-alert cms-alert--error" role="alert">{{ fout }}</div>

    <section class="cms-panel">
      <h2 class="cms-panel__title">Film</h2>
      <div class="cms-field">
        <label for="video">Adres van de film</label>
        <input id="video" v-model="inst.videoUrl" type="text" aria-describedby="video-hulp" />
        <span id="video-hulp" class="cms-hulp">Standaard: <code>/video/oudegracht-1929.mp4</code> (het bestand staat bij de website zelf).</span>
      </div>
      <div v-if="supabaseEnabled" class="cms-btn-row">
        <button type="button" class="cms-btn cms-btn--ghost" @click="videoVeld.click()">🎞 Andere film uploaden…</button>
        <input ref="videoVeld" type="file" accept="video/mp4,video/webm,video/*" class="sr-only" tabindex="-1" aria-hidden="true" @change="uploadVideo" />
        <span v-if="uploadStatus" class="cms-hulp" role="status">{{ uploadStatus }}</span>
      </div>
    </section>

    <section class="cms-panel">
      <h2 class="cms-panel__title">Digibord</h2>
      <div class="cms-field" style="max-width: 320px">
        <label for="wacht">Terug naar de wachtstand na (seconden)</label>
        <input id="wacht" v-model.number="inst.inactiefSeconden" type="number" min="20" max="900" step="10" aria-describedby="wacht-hulp" />
        <span id="wacht-hulp" class="cms-hulp">Als niemand het scherm zo lang aanraakt, begint de website opnieuw (alleen in kioskmodus).</span>
      </div>
      <div class="cms-field">
        <span class="cms-label">Link voor het digibord (kioskmodus)</span>
        <div class="cms-kiosklink">
          <code>{{ kioskLink }}</code>
          <button type="button" class="cms-btn cms-btn--ghost cms-btn--klein" @click="kopieer">{{ gekopieerd ? 'Gekopieerd ✓' : 'Kopieer link' }}</button>
        </div>
        <span class="cms-hulp">In kioskmodus zijn de links naar hetutrechtsarchief.nl verborgen en begint de website vanzelf opnieuw na de wachttijd.</span>
      </div>
    </section>

    <section class="cms-panel">
      <h2 class="cms-panel__title">Teksten van de pop-ups</h2>
      <div class="cms-tabs" role="tablist" aria-label="Taal">
        <button id="itab-nl" type="button" class="cms-tab" role="tab" :aria-selected="taal === 'nl'" aria-controls="ipaneel" @click="taal = 'nl'">Nederlands</button>
        <button id="itab-en" type="button" class="cms-tab" role="tab" :aria-selected="taal === 'en'" aria-controls="ipaneel" @click="taal = 'en'">English</button>
      </div>
      <div id="ipaneel" role="tabpanel" :aria-labelledby="taal === 'nl' ? 'itab-nl' : 'itab-en'">
        <div class="cms-field">
          <label :for="`intro-titel-${taal}`">Titel van de uitleg (start-pop-up)</label>
          <input :id="`intro-titel-${taal}`" v-model="inst.intro.titel[taal]" type="text" maxlength="60" />
        </div>
        <div class="cms-field">
          <label :for="`intro-tekst-${taal}`">Korte uitleg</label>
          <textarea :id="`intro-tekst-${taal}`" v-model="inst.intro.tekst[taal]" rows="4"></textarea>
        </div>
        <div class="cms-field">
          <label :for="`colofon-${taal}`">Colofon: over de website</label>
          <textarea :id="`colofon-${taal}`" v-model="inst.colofon.tekst[taal]" rows="3"></textarea>
        </div>
      </div>
      <div class="cms-field">
        <label for="makers">Makers (colofon)</label>
        <input id="makers" v-model="inst.colofon.makers" type="text" maxlength="200" />
        <span class="cms-hulp">Bijvoorbeeld: Teamnaam – Voornaam Achternaam en Voornaam Achternaam, Grafisch Lyceum Utrecht.</span>
      </div>
    </section>

    <div class="cms-opslaanbalk">
      <button type="submit" class="cms-btn cms-btn--primary" :disabled="bezig">{{ bezig ? 'Bezig…' : 'Opslaan' }}</button>
    </div>
  </form>
</template>
