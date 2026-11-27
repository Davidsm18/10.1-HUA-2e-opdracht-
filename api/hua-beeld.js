// Vercel serverless functie: GET /api/hua-beeld?link=https://hetutrechtsarchief.nl/beeld/...
import { zoekHuaBeeld } from './_hua-beeld-core.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ fout: 'Alleen GET is toegestaan.' })
    return
  }
  const resultaat = await zoekHuaBeeld(req.query?.link || '')
  if (resultaat.status === 200) {
    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800')
  }
  res.status(resultaat.status).json(resultaat.body)
}
