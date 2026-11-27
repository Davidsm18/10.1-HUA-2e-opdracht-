// Gedeelde logica voor /api/hua-beeld (Vercel-functie) en de Vite dev-server.
// Zet een link naar een archiefbeeld van Het Utrechts Archief om naar
// { uuid, catalogusnummer, beschrijving, maker, link } zodat het CMS de foto
// automatisch kan tonen. Alleen links naar hetutrechtsarchief.nl worden opgehaald
// (geen open proxy).

const TOEGESTANE_HOSTS = ['hetutrechtsarchief.nl', 'www.hetutrechtsarchief.nl']
const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i

function antwoord(status, body) {
  return { status, body }
}

function decodeerHtml(tekst) {
  return tekst
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
}

// "903109, Gezicht op ... Gaard., Het Utrechts Archief, fotograaf/filmer"
export function ontleedOmschrijving(omschrijving) {
  const tekst = (omschrijving || '').trim()
  const m = tekst.match(/^([^,]+),\s([\s\S]+?\.)(?:,\s([\s\S]*))?$/)
  if (!m) return { catalogusnummer: '', beschrijving: tekst, maker: '' }
  const [, nummer, beschrijving, rest = ''] = m
  const delen = rest.split(/,\s/).filter(Boolean)
  const rolRe = /(fotogra|tekenaar|filmer|vervaardiger|kunstenaar|graveur|schilder|uitgever)/i
  if (delen.length && rolRe.test(delen[delen.length - 1])) delen.pop()
  return {
    catalogusnummer: nummer.trim(),
    beschrijving: beschrijving.trim(),
    maker: delen.join(', ').trim(),
  }
}

export async function zoekHuaBeeld(link) {
  let url
  try {
    url = new URL(String(link).trim())
  } catch {
    return antwoord(400, { fout: 'Dit is geen geldige link.' })
  }

  // Directe link naar de beeldserver: uuid staat er al in.
  if (url.hostname === 'images.memorix.nl') {
    const uuid = url.pathname.match(UUID_RE)?.[0]
    if (!uuid) return antwoord(400, { fout: 'Geen beeld-ID gevonden in deze link.' })
    return antwoord(200, { uuid: uuid.toLowerCase(), catalogusnummer: '', beschrijving: '', maker: '', link: url.href })
  }

  if (url.protocol !== 'https:' || !TOEGESTANE_HOSTS.includes(url.hostname)) {
    return antwoord(400, { fout: 'Gebruik een link van hetutrechtsarchief.nl (bijvoorbeeld https://hetutrechtsarchief.nl/beeld/...).' })
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const res = await fetch(url.href, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Ontmoet de Oudegracht CMS)' },
      signal: controller.signal,
      redirect: 'follow',
    })
    const eindUrl = new URL(res.url)
    if (!TOEGESTANE_HOSTS.includes(eindUrl.hostname)) {
      return antwoord(400, { fout: 'De link verwijst naar een andere website.' })
    }
    if (!res.ok) return antwoord(404, { fout: `Het archief gaf foutcode ${res.status}.` })
    const html = await res.text()
    const ogImage = html.match(/property="og:image"\s+content="([^"]+)"/)?.[1] || ''
    const ogDesc = html.match(/property="og:description"\s+content="([^"]*)"/)?.[1] || ''
    const uuid = ogImage.match(UUID_RE)?.[0]
    if (!uuid) return antwoord(404, { fout: 'Op deze pagina is geen afbeelding gevonden.' })
    const info = ontleedOmschrijving(decodeerHtml(ogDesc))
    return antwoord(200, { uuid: uuid.toLowerCase(), ...info, link: url.href })
  } catch (e) {
    const bericht = e?.name === 'AbortError' ? 'Het archief reageerde niet op tijd.' : 'Ophalen bij het archief is mislukt.'
    return antwoord(502, { fout: bericht })
  } finally {
    clearTimeout(timer)
  }
}
