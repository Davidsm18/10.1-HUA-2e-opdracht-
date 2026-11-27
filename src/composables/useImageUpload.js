// Foto uploaden vanuit het CMS. De foto wordt eerst verkleind (scheelt laadtijd en opslag).
// Met Supabase gaat hij naar de opslag (bucket 'oudegracht'); in demo-modus wordt hij als
// data-URL in de browser bewaard.
import { supabase, supabaseEnabled, OPSLAG_BUCKET } from './useSupabase'

const MAX_BESTAND = 15 * 1024 * 1024

function verklein(bestand, maxZijde, kwaliteit) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(bestand)
    const img = new Image()
    img.onload = () => {
      const schaal = Math.min(1, maxZijde / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * schaal)
      canvas.height = Math.round(img.height * schaal)
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Verkleinen mislukt'))), 'image/jpeg', kwaliteit)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Dit bestand is geen afbeelding die de browser kan lezen.'))
    }
    img.src = url
  })
}

function naarDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

export function useImageUpload() {
  async function upload(bestand) {
    if (!bestand?.type?.startsWith('image/')) return { success: false, error: 'Kies een afbeelding (jpg, png of webp).' }
    if (bestand.size > MAX_BESTAND) return { success: false, error: 'Deze afbeelding is te groot (maximaal 15 MB).' }
    try {
      if (!supabaseEnabled) {
        const blob = await verklein(bestand, 1000, 0.78)
        return { success: true, url: await naarDataUrl(blob) }
      }
      const blob = await verklein(bestand, 1800, 0.85)
      const veiligeNaam = bestand.name.toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9-]+/g, '-').slice(0, 40) || 'foto'
      const pad = `fotos/${Date.now()}-${veiligeNaam}.jpg`
      const { error } = await supabase.storage.from(OPSLAG_BUCKET).upload(pad, blob, { contentType: 'image/jpeg', upsert: false })
      if (error) return { success: false, error: error.message }
      const { data } = supabase.storage.from(OPSLAG_BUCKET).getPublicUrl(pad)
      return { success: true, url: data.publicUrl }
    } catch (e) {
      return { success: false, error: e.message || 'Uploaden mislukt.' }
    }
  }

  return { upload }
}
