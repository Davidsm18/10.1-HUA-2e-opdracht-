# Online zetten op Hostinger

De app is een statische Vue-app plus één klein PHP-script. Op Hostinger is daarom geen Node.js nodig: je bouwt de app op je eigen computer en
uploadt de map `dist/`.

## 1. Bouwen

```bash
npm install
npm run build
```

Dit maakt de map `dist/` met daarin onder andere:

- `index.html`, `assets/` (JS/CSS), `video/`, `kaart/`, `img/`
- `.htaccess`: zorgt dat `/cms` en andere adressen werken, stuurt naar https en zet de beveiligingsheaders
- `api/hua-beeld.php`: zet in het CMS een archieflink om naar foto + gegevens

> Let op: `.htaccess` begint met een punt en is op een Mac verborgen. Druk in Finder op **Cmd + Shift + .** om hem te zien.

Met Supabase? Zet dan eerst `VITE_SUPABASE_URL` en `VITE_SUPABASE_ANON_KEY` in `.env.local` en bouw daarna opnieuw (zie [supabase-koppelen.md](supabase-koppelen.md)).
Zonder Supabase werkt het CMS online in demo-modus.

## 2. Uploaden

**Via Bestandsbeheer (makkelijkst):**

1. Maak een zip van de **inhoud** van `dist/` (niet de map zelf):
   `cd dist && zip -r ../oudegracht-hostinger.zip . && cd ..`
2. Log in op hPanel → **Websites** → je domein → **Bestandsbeheer** (File Manager).
3. Open `public_html` (of een submap/subdomein, zie hieronder). Verwijder de standaard `default.php` als die er staat.
4. Upload `oudegracht-hostinger.zip` en kies **Uitpakken** (Extract) in `public_html`.
5. Controleer dat `index.html`, `.htaccess` en de mappen `assets`, `video`, `api` direct in `public_html` staan.

**Of via FTP** (FileZilla): gegevens staan in hPanel → **Bestanden → FTP-accounts**. Sleep de inhoud van `dist/` naar `public_html`.

### Subdomein (aanrader)

Maak in hPanel → **Domeinen → Subdomeinen** bijvoorbeeld `oudegracht.jouwdomein.nl` aan. Hostinger maakt daar een eigen map voor; upload daar de
inhoud van `dist/`. De app moet in de **hoofdmap** van een (sub)domein staan, niet in een submap zoals `jouwdomein.nl/oudegracht/`.

### SSL

hPanel → **Beveiliging → SSL**: zet het gratis SSL-certificaat aan voor het (sub)domein. Daarna werkt de https-doorverwijzing uit `.htaccess`.

## 3. Controleren

| Wat | Hoe |
| --- | --- |
| App laadt | Open het domein: uitleg-pop-up, film speelt |
| Adressen werken | Open `/cms` direct en ververs de pagina: inlogscherm (geen 404) |
| Digibord | `/?kiosk=1` |
| PHP-script | `/api/hua-beeld?link=https://example.com` geeft `{"fout":"Gebruik een link van hetutrechtsarchief.nl ..."}` |
| Headers | securityheaders.com |
| Snelheid | PageSpeed Insights, laadtijd < 4 s |

Zet daarna de link in de README en in het testrapport.

## Nieuwe versie online zetten

`npm run build` en de inhoud van `dist/` opnieuw uploaden (bestaande bestanden overschrijven). De oude bestanden in `assets/` mogen blijven staan.
