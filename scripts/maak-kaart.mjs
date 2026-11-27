// Maakt de basiskaart (public/kaart/oudegracht.geojson) uit OpenStreetMap-data.
// Gebruik:  npm run kaart                      (haalt de data op bij de OSM-API)
//           node scripts/maak-kaart.mjs pad/naar/export.osm   (gebruikt een lokaal bestand)
// Kaartdata © OpenStreetMap-bijdragers, beschikbaar onder de ODbL-licentie.
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const BBOX = { west: 5.116, zuid: 52.0866, oost: 5.125, noord: 52.0934 }
const UIT = resolve(dirname(fileURLToPath(import.meta.url)), '../public/kaart/oudegracht.geojson')

function attrs(tag) {
  const out = {}
  for (const m of tag.matchAll(/(\w+(?::\w+)?)="([^"]*)"/g)) out[m[1]] = m[2]
  return out
}

function decodeer(s = '') {
  return s.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
}

async function laadOsm() {
  const bestand = process.argv[2]
  if (bestand) return readFile(bestand, 'utf8')
  const url = `https://api.openstreetmap.org/api/0.6/map?bbox=${BBOX.west},${BBOX.zuid},${BBOX.oost},${BBOX.noord}`
  console.log('OSM-data ophalen:', url)
  const res = await fetch(url, { headers: { 'User-Agent': 'ontmoet-de-oudegracht-schoolproject/1.0' } })
  if (!res.ok) throw new Error(`OSM-API gaf ${res.status}`)
  return res.text()
}

function binnenBbox([lon, lat]) {
  return lon >= BBOX.west && lon <= BBOX.oost && lat >= BBOX.zuid && lat <= BBOX.noord
}

const r6 = (n) => Math.round(n * 1e6) / 1e6

function soort(tags) {
  if (tags.natural === 'water' || tags.water || tags.waterway === 'riverbank') return 'water'
  if (tags.building) return 'gebouw'
  if (['grass', 'forest', 'meadow', 'village_green', 'flowerbed'].includes(tags.landuse) || ['park', 'garden'].includes(tags.leisure) || tags.natural === 'wood') return 'groen'
  if (tags.highway === 'pedestrian' && tags.area === 'yes') return 'plein'
  if (tags.highway) {
    if (['footway', 'path', 'cycleway', 'steps', 'platform'].includes(tags.highway)) return 'pad'
    if (['pedestrian', 'residential', 'unclassified', 'tertiary', 'secondary', 'primary', 'service', 'living_street', 'busway'].includes(tags.highway)) return 'weg'
  }
  return null
}

const xml = await laadOsm()
const nodes = new Map()
for (const m of xml.matchAll(/<node\b[^>]*>/g)) {
  const a = attrs(m[0])
  if (a.id && a.lat && a.lon) nodes.set(a.id, [r6(Number(a.lon)), r6(Number(a.lat))])
}

const features = []
const telling = {}
for (const m of xml.matchAll(/<way\b([^>]*)>([\s\S]*?)<\/way>/g)) {
  const body = m[2]
  const tags = {}
  for (const t of body.matchAll(/<tag k="([^"]*)" v="([^"]*)"\s*\/>/g)) tags[t[1]] = decodeer(t[2])
  const s = soort(tags)
  if (!s) continue
  const refs = [...body.matchAll(/<nd ref="(\d+)"\s*\/>/g)].map((x) => x[1])
  const coords = refs.map((r) => nodes.get(r)).filter(Boolean)
  if (coords.length < 2 || !coords.some(binnenBbox)) continue
  const gesloten = refs.length > 3 && refs[0] === refs[refs.length - 1]
  const vlak = ['water', 'gebouw', 'groen', 'plein'].includes(s)
  if (vlak && !gesloten) continue
  const props = { k: s }
  if ((s === 'weg' || s === 'plein') && tags.name) props.n = tags.name
  if (s === 'gebouw' && tags.name) props.n = tags.name
  features.push({
    type: 'Feature',
    properties: props,
    geometry: vlak ? { type: 'Polygon', coordinates: [coords] } : { type: 'LineString', coordinates: coords },
  })
  telling[s] = (telling[s] || 0) + 1
}

// Volgorde = tekenvolgorde: groen, water, pleinen, paden, wegen, gebouwen.
const volgorde = ['groen', 'water', 'plein', 'pad', 'weg', 'gebouw']
features.sort((a, b) => volgorde.indexOf(a.properties.k) - volgorde.indexOf(b.properties.k))

const geojson = {
  type: 'FeatureCollection',
  bron: 'Kaartdata © OpenStreetMap-bijdragers (ODbL), bewerkt voor Ontmoet de Oudegracht',
  bbox: [BBOX.west, BBOX.zuid, BBOX.oost, BBOX.noord],
  features,
}
await mkdir(dirname(UIT), { recursive: true })
await writeFile(UIT, JSON.stringify(geojson))
console.log('Geschreven:', UIT, telling, `${Math.round(JSON.stringify(geojson).length / 1024)} kB`)
