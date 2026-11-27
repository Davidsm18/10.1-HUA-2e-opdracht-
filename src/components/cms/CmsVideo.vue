<script setup>
// Kleine filmspeler voor het CMS: zoek precies het moment op waarop iets in beeld komt.
import { ref } from 'vue'

const props = defineProps({ src: { type: String, required: true } })
const emit = defineEmits(['tijd'])

const video = ref(null)
const tijd = ref(0)
const duur = ref(0)
const fout = ref(false)

function opTijd() {
  tijd.value = video.value?.currentTime || 0
  emit('tijd', tijd.value)
}

function stap(s) {
  if (!video.value) return
  video.value.currentTime = Math.max(0, Math.min(duur.value || 9999, video.value.currentTime + s))
}

function zoek(t) {
  if (!video.value) return
  video.value.currentTime = Math.max(0, Number(t) || 0)
}

function formaat(s) {
  const m = Math.floor(s / 60)
  const rest = (s % 60).toFixed(1).padStart(4, '0')
  return `${m}:${rest}`
}

defineExpose({ zoek, tijd, duur })
</script>

<template>
  <div class="cms-video">
    <video
      ref="video"
      :src="props.src"
      controls
      muted
      playsinline
      preload="metadata"
      @loadedmetadata="duur = video.duration; fout = false"
      @timeupdate="opTijd"
      @seeked="opTijd"
      @error="fout = true"
    ></video>
    <div class="cms-video__balk">
      <button type="button" @click="stap(-5)">−5 s</button>
      <button type="button" @click="stap(-1)">−1 s</button>
      <button type="button" @click="stap(-0.2)">−0,2 s</button>
      <button type="button" @click="stap(0.2)">+0,2 s</button>
      <button type="button" @click="stap(1)">+1 s</button>
      <button type="button" @click="stap(5)">+5 s</button>
      <span class="cms-video__tijd" aria-live="off">{{ formaat(tijd) }} / {{ formaat(duur) }}</span>
    </div>
    <p v-if="fout" class="cms-alert cms-alert--error" style="margin: 0; border-radius: 0">
      De film kon niet worden geladen. Controleer het filmbestand bij Instellingen.
    </p>
  </div>
</template>
