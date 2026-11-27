<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useContentStore } from '@/stores/content'
import { GELUIDEN } from '@/composables/useGeluid'
import { mmss } from '@/composables/useBeeld'

const content = useContentStore()
const router = useRouter()

const zoek = ref('')
const melding = ref('')
const fout = ref('')
const bezig = ref(false)
const teVerwijderen = ref(null)
const herstelVragen = ref(false)
const importVeld = ref(null)

const lijst = computed(() => {
  const q = zoek.value.trim().toLowerCase()
  if (!q) return content.gesorteerd
  return content.gesorteerd.filter((p) =>
    [p.code, p.titel?.nl, p.titel?.en, p.tekst?.nl].some((v) => String(v || '').toLowerCase().includes(q)),
  )
})

function geluidNaam(id) {
  return GELUIDEN.find((g) => g.id === id)?.nl || '—'
}

function toon(bericht, isFout = false) {
  melding.value = isFout ? '' : bericht
  fout.value = isFout ? bericht : ''
  if (!isFout) setTimeout(() => (melding.value = ''), 3500)
}

async function uitvoeren(actie, succesTekst) {
  bezig.value = true
  const r = await actie()
  bezig.value = false
  if (r?.success === false) toon(`Er ging iets mis: ${r.error}`, true)
  else if (succesTekst) toon(succesTekst)
  return r
}

function bewerken(p) {
  router.push({ name: 'cms-punt-edit', params: { id: p.id } })
}

async function wisselZichtbaar(p) {
  await uitvoeren(() => content.puntOpslaan({ ...p, actief: p.actief === false }), `Punt ${p.code} is nu ${p.actief === false ? 'zichtbaar' : 'verborgen'} in de app.`)
}

async function verwijder(p) {
  teVerwijderen.value = null
  await uitvoeren(() => content.puntVerwijderen(p.id), `Punt ${p.code} (${p.titel?.nl}) is verwijderd.`)
}

async function verschuif(p, richting) {
  await uitvoeren(() => content.verschuif(p.id, richting))
}

async function zaai() {
  await uitvoeren(() => content.zaaiStandaard(), 'De standaardinhoud staat nu in de database.')
}

async function herstel() {
  herstelVragen.value = false
  await uitvoeren(() => content.herstelStandaard(), 'De standaardinhoud is teruggezet.')
}

function exporteer() {
  const blob = new Blob([content.exporteer()], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `ontmoet-de-oudegracht-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
  toon('De inhoud is gedownload als JSON-bestand (reservekopie).')
}

async function importeer(e) {
  const bestand = e.target.files?.[0]
  e.target.value = ''
  if (!bestand) return
  if (bestand.size > 5 * 1024 * 1024) {
    toon('Dit bestand is te groot (maximaal 5 MB).', true)
    return
  }
  const tekst = await bestand.text()
  await uitvoeren(() => content.importeer(tekst), 'De inhoud uit het bestand is ingeladen.')
}
</script>

<template>
  <div>
    <div aria-live="polite">
      <div v-if="melding" class="cms-alert cms-alert--success">{{ melding }}</div>
    </div>
    <div v-if="fout" class="cms-alert cms-alert--error" role="alert">{{ fout }}</div>

    <div v-if="content.modus === 'supabase' && content.databaseLeeg" class="cms-alert cms-alert--info">
      <p style="margin: 0 0 0.6rem">
        De database is nog leeg. De app toont nu de standaardinhoud. Zet die eerst in de database, dan kun je hem aanpassen.
      </p>
      <button type="button" class="cms-btn cms-btn--secondary" :disabled="bezig" @click="zaai">Standaardinhoud in de database zetten</button>
    </div>

    <section class="cms-panel">
      <h2 class="cms-panel__title">Punten langs de route</h2>
      <p class="cms-panel__uitleg">
        Elk punt is een brug of plek langs de Oudegracht. Een punt verschijnt in de app als de boot er in de film langs vaart,
        met tekst, een kijkvraag en foto’s uit het archief. Bezoekers kunnen een punt aantikken om ernaartoe te varen.
      </p>
      <div class="cms-btn-row" style="justify-content: space-between">
        <div class="cms-field" style="margin: 0; min-width: 260px">
          <label for="zoek">Zoeken</label>
          <input id="zoek" v-model="zoek" type="search" placeholder="Code, titel of tekst…" />
        </div>
        <div class="cms-btn-row">
          <RouterLink class="cms-btn cms-btn--primary" :to="{ name: 'cms-punt-nieuw' }">+ Nieuw punt</RouterLink>
        </div>
      </div>
    </section>

    <div v-if="content.laden" class="cms-loading">Inhoud laden…</div>

    <section v-else class="cms-panel" style="padding: 0">
      <div class="cms-tabel-wrap">
        <table class="cms-table">
          <caption class="sr-only">Alle punten langs de route, in de volgorde van de vaart</caption>
          <thead>
            <tr>
              <th scope="col">Volgorde</th>
              <th scope="col">Code</th>
              <th scope="col">Titel</th>
              <th scope="col">Moment in film</th>
              <th scope="col">Foto’s</th>
              <th scope="col">Geluid</th>
              <th scope="col">In de app</th>
              <th scope="col">Acties</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!lijst.length">
              <td colspan="8" class="cms-empty">Geen punten gevonden.</td>
            </tr>
            <tr v-for="(p, i) in lijst" :key="p.id" :class="{ 'is-verborgen': p.actief === false }">
              <td>
                <div class="cms-volgorde">
                  <button type="button" :disabled="i === 0 || bezig || !!zoek" :aria-label="`${p.code} omhoog`" @click="verschuif(p, -1)">▲</button>
                  <button type="button" :disabled="i === lijst.length - 1 || bezig || !!zoek" :aria-label="`${p.code} omlaag`" @click="verschuif(p, 1)">▼</button>
                </div>
              </td>
              <td><span class="cms-code" :class="{ 'cms-code--plek': p.type === 'plek' }">{{ p.code }}</span></td>
              <td>
                <strong>{{ p.titel?.nl || '(geen titel)' }}</strong>
                <div class="cms-hulp">{{ p.type === 'brug' ? 'Brug' : p.type === 'start' ? 'Start' : 'Plek' }}<span v-if="!p.titel?.en"> · Engelse titel ontbreekt</span></div>
              </td>
              <td style="white-space: nowrap; font-variant-numeric: tabular-nums">{{ mmss(p.tStart) }} – {{ mmss(p.tEind) }}</td>
              <td>{{ p.afbeeldingen?.length || 0 }}</td>
              <td>{{ geluidNaam(p.geluid) }}</td>
              <td>
                <label class="cms-check">
                  <input type="checkbox" :checked="p.actief !== false" :disabled="bezig" @change="wisselZichtbaar(p)" />
                  <span>{{ p.actief === false ? 'Verborgen' : 'Zichtbaar' }}</span>
                </label>
              </td>
              <td>
                <div v-if="teVerwijderen === p.id" class="cms-bevestig" role="alert">
                  Zeker weten?
                  <button type="button" class="cms-btn cms-btn--danger cms-btn--klein" @click="verwijder(p)">Ja, verwijder</button>
                  <button type="button" class="cms-btn cms-btn--ghost cms-btn--klein" @click="teVerwijderen = null">Annuleer</button>
                </div>
                <div v-else class="cms-btn-row">
                  <button type="button" class="cms-btn cms-btn--secondary cms-btn--klein" @click="bewerken(p)">Bewerk<span class="sr-only"> {{ p.code }}</span></button>
                  <button type="button" class="cms-btn cms-btn--ghost cms-btn--klein" :disabled="bezig" @click="teVerwijderen = p.id">Verwijder<span class="sr-only"> {{ p.code }}</span></button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="cms-panel">
      <h2 class="cms-panel__title">Reservekopie</h2>
      <p class="cms-panel__uitleg">
        Download alle inhoud als bestand om een reservekopie te bewaren, of laad een eerder bewaard bestand weer in.
      </p>
      <div class="cms-btn-row">
        <button type="button" class="cms-btn cms-btn--ghost" @click="exporteer">⬇ Download inhoud (JSON)</button>
        <button type="button" class="cms-btn cms-btn--ghost" :disabled="bezig" @click="importVeld.click()">⬆ Inhoud inladen…</button>
        <input ref="importVeld" type="file" accept="application/json,.json" class="sr-only" tabindex="-1" aria-hidden="true" @change="importeer" />
        <template v-if="!herstelVragen">
          <button type="button" class="cms-btn cms-btn--ghost" :disabled="bezig" @click="herstelVragen = true">↺ Standaardinhoud terugzetten</button>
        </template>
        <div v-else class="cms-bevestig" role="alert">
          Alle wijzigingen gaan verloren. Doorgaan?
          <button type="button" class="cms-btn cms-btn--danger cms-btn--klein" @click="herstel">Ja, terugzetten</button>
          <button type="button" class="cms-btn cms-btn--ghost cms-btn--klein" @click="herstelVragen = false">Annuleer</button>
        </div>
      </div>
    </section>
  </div>
</template>
