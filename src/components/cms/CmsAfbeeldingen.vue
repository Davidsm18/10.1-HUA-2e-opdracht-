<script setup>
// Afbeeldingen bij een punt beheren: archieflink plakken of eigen foto uploaden,
// bijschrift (NL/EN) aanpassen, volgorde wijzigen en verwijderen.
import { ref } from 'vue'
import { beeldUrl } from '@/composables/useBeeld'
import { useImageUpload } from '@/composables/useImageUpload'

const props = defineProps({ modelValue: { type: Array, default: () => [] } })
const emit = defineEmits(['update:modelValue'])

const link = ref('')
const bezig = ref(false)
const melding = ref('')
const fout = ref('')
const bestandVeld = ref(null)
const { upload } = useImageUpload()

function update(lijst) {
  emit('update:modelValue', lijst)
}

function wijzig(i, veld, waarde) {
  const lijst = props.modelValue.map((a) => ({ ...a, bijschrift: { ...(a.bijschrift || {}) } }))
  if (veld === 'nl' || veld === 'en') lijst[i].bijschrift[veld] = waarde
  else lijst[i][veld] = waarde
  update(lijst)
}

function verplaats(i, richting) {
  const j = i + richting
  if (j < 0 || j >= props.modelValue.length) return
  const lijst = [...props.modelValue]
  ;[lijst[i], lijst[j]] = [lijst[j], lijst[i]]
  update(lijst)
}

function verwijder(i) {
  update(props.modelValue.filter((_, k) => k !== i))
}

async function haalOp() {
  fout.value = ''
  melding.value = ''
  const waarde = link.value.trim()
  if (!waarde) {
    fout.value = 'Plak eerst een link naar een afbeelding in de beeldbank van Het Utrechts Archief.'
    return
  }
  bezig.value = true
  try {
    const res = await fetch(`/api/hua-beeld?link=${encodeURIComponent(waarde)}`)
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.fout || 'Ophalen mislukt.')
    if (props.modelValue.some((a) => a.uuid === data.uuid)) throw new Error('Deze afbeelding staat al bij dit punt.')
    update([
      ...props.modelValue,
      {
        uuid: data.uuid,
        catalogusnummer: data.catalogusnummer || '',
        maker: data.maker || '',
        beschrijving: data.beschrijving || '',
        bijschrift: { nl: data.beschrijving || '', en: '' },
        link: data.link || waarde,
      },
    ])
    link.value = ''
    melding.value = 'Afbeelding toegevoegd. Pas het bijschrift eventueel aan (kort en duidelijk voor families).'
  } catch (e) {
    fout.value = e.message
  } finally {
    bezig.value = false
  }
}

async function kiesBestand(e) {
  const bestand = e.target.files?.[0]
  e.target.value = ''
  if (!bestand) return
  fout.value = ''
  melding.value = ''
  bezig.value = true
  const r = await upload(bestand)
  bezig.value = false
  if (!r.success) {
    fout.value = r.error
    return
  }
  update([...props.modelValue, { url: r.url, catalogusnummer: '', maker: '', beschrijving: '', bijschrift: { nl: '', en: '' }, link: '' }])
  melding.value = 'Foto toegevoegd. Vul een bijschrift in.'
}
</script>

<template>
  <div>
    <ul v-if="modelValue.length" class="cms-afb-lijst">
      <li v-for="(afb, i) in modelValue" :key="afb.uuid || afb.url || i" class="cms-afb">
        <img :src="beeldUrl(afb, 300)" :alt="`Afbeelding ${i + 1}`" loading="lazy" />
        <div>
          <div class="cms-grid">
            <div class="cms-field">
              <label :for="`afb-nl-${i}`">Bijschrift (Nederlands)</label>
              <input :id="`afb-nl-${i}`" type="text" :value="afb.bijschrift?.nl || ''" @input="wijzig(i, 'nl', $event.target.value)" />
            </div>
            <div class="cms-field">
              <label :for="`afb-en-${i}`">Bijschrift (Engels)</label>
              <input :id="`afb-en-${i}`" type="text" :value="afb.bijschrift?.en || ''" @input="wijzig(i, 'en', $event.target.value)" />
            </div>
            <div class="cms-field">
              <label :for="`afb-maker-${i}`">Maker</label>
              <input :id="`afb-maker-${i}`" type="text" :value="afb.maker || ''" @input="wijzig(i, 'maker', $event.target.value)" />
            </div>
            <div class="cms-field">
              <label :for="`afb-cat-${i}`">Catalogusnummer</label>
              <input :id="`afb-cat-${i}`" type="text" :value="afb.catalogusnummer || ''" @input="wijzig(i, 'catalogusnummer', $event.target.value)" />
            </div>
          </div>
          <p v-if="afb.beschrijving" class="cms-hulp" style="margin: 0">Archief: {{ afb.beschrijving }}</p>
        </div>
        <div class="cms-afb__knoppen">
          <button type="button" class="cms-btn cms-btn--ghost cms-btn--klein" :disabled="i === 0" :aria-label="`Afbeelding ${i + 1} naar voren`" @click="verplaats(i, -1)">▲</button>
          <button type="button" class="cms-btn cms-btn--ghost cms-btn--klein" :disabled="i === modelValue.length - 1" :aria-label="`Afbeelding ${i + 1} naar achteren`" @click="verplaats(i, 1)">▼</button>
          <button type="button" class="cms-btn cms-btn--verwijder cms-btn--klein cms-afb__verwijder" @click="verwijder(i)">Verwijder<span class="sr-only"> afbeelding {{ i + 1 }}</span></button>
        </div>
      </li>
    </ul>
    <p v-else class="cms-hulp">Er zijn nog geen afbeeldingen bij dit punt.</p>

    <div class="cms-toevoegen">
      <div class="cms-field">
        <label for="archieflink">Afbeelding uit de beeldbank toevoegen</label>
        <div class="cms-invoer-rij">
          <input id="archieflink" v-model="link" type="url" placeholder="https://hetutrechtsarchief.nl/beeld/…" @keydown.enter.prevent="haalOp" />
          <button type="button" class="cms-btn cms-btn--secondary" :disabled="bezig" @click="haalOp">Ophalen</button>
        </div>
        <span class="cms-hulp">Plak de link van een afbeelding op hetutrechtsarchief.nl. Foto, maker en nummer worden automatisch ingevuld.</span>
      </div>
      <div class="cms-field">
        <span class="cms-label">Of een eigen foto uploaden</span>
        <div>
          <button type="button" class="cms-btn cms-btn--ghost" :disabled="bezig" @click="bestandVeld.click()">📷 Foto kiezen…</button>
          <input ref="bestandVeld" type="file" accept="image/*" class="sr-only" tabindex="-1" aria-hidden="true" @change="kiesBestand" />
        </div>
        <span class="cms-hulp">JPG, PNG of WebP. De foto wordt automatisch verkleind.</span>
      </div>
    </div>
    <p v-if="bezig" class="cms-hulp" role="status">Bezig…</p>
    <p v-if="melding" class="cms-alert cms-alert--success" role="status" style="margin-top: 0.8rem">{{ melding }}</p>
    <p v-if="fout" class="cms-alert cms-alert--error" role="alert" style="margin-top: 0.8rem">{{ fout }}</p>
  </div>
</template>
