<script setup>
// Kies de plek van een punt op de kaart: tik op de kaart of sleep de rode stip.
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import L from 'leaflet'
import { maakKaart } from '@/composables/useBasiskaart'
import { ROUTE } from '@/data/route'

const props = defineProps({
  lat: { type: Number, default: null },
  lng: { type: Number, default: null },
  code: { type: String, default: '' },
  anderePunten: { type: Array, default: () => [] },
})
const emit = defineEmits(['update:lat', 'update:lng'])

const el = ref(null)
let kaart = null
let marker = null
let anderen = []

const rond = (n) => Math.round(n * 1e6) / 1e6
const escape = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

function icoon() {
  return L.divIcon({ className: 'cms-kaart__marker', html: `<span>${escape(props.code || '•')}</span>`, iconSize: [36, 36], iconAnchor: [18, 18] })
}

function zet(lat, lng) {
  emit('update:lat', rond(lat))
  emit('update:lng', rond(lng))
}

function tekenMarker() {
  if (!kaart) return
  const heeft = Number.isFinite(props.lat) && Number.isFinite(props.lng)
  if (!heeft) {
    marker?.remove()
    marker = null
    return
  }
  if (!marker) {
    marker = L.marker([props.lat, props.lng], { icon: icoon(), draggable: true, keyboard: true, title: 'Plek van dit punt (sleep om te verplaatsen)' }).addTo(kaart)
    marker.on('dragend', () => {
      const p = marker.getLatLng()
      zet(p.lat, p.lng)
    })
  } else {
    marker.setLatLng([props.lat, props.lng])
    marker.setIcon(icoon())
  }
}

function tekenAnderen() {
  anderen.forEach((m) => m.remove())
  anderen = props.anderePunten
    .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng))
    .map((p) =>
      L.marker([p.lat, p.lng], {
        icon: L.divIcon({ className: 'cms-kaart__ander', html: `<span>${escape(p.code)}</span>`, iconSize: [26, 26], iconAnchor: [13, 13] }),
        interactive: false,
        keyboard: false,
      }).addTo(kaart),
    )
}

onMounted(() => {
  const { kaart: k } = maakKaart(el.value, { minZoom: 15 })
  kaart = k
  L.polyline(ROUTE, { color: '#d72f19', weight: 4, opacity: 0.7, dashArray: '2 8', interactive: false }).addTo(kaart)
  kaart.on('click', (e) => zet(e.latlng.lat, e.latlng.lng))
  tekenAnderen()
  tekenMarker()
  if (marker) kaart.setView(marker.getLatLng(), 18)
})

onBeforeUnmount(() => {
  kaart?.stop()
  kaart?.remove()
  kaart = null
})

watch(() => [props.lat, props.lng, props.code], tekenMarker)
watch(() => props.anderePunten, tekenAnderen, { deep: true })
</script>

<template>
  <div class="cms-kaart">
    <div ref="el" style="height: 100%"></div>
  </div>
</template>
