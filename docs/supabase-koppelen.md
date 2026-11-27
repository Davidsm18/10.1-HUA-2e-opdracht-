# Database koppelen (Supabase)

Zonder database werkt alles al, maar dan bewaart het CMS wijzigingen alleen in je eigen browser (demo-modus).
Met Supabase worden wijzigingen voor iedereen opgeslagen en is het CMS beveiligd.

## Stappen

1. **Project.** Log in op <https://supabase.com> en open een project (een nieuw project, of je bestaande project: de tabellen van deze app beginnen met `og_`
   en zitten andere tabellen niet in de weg).
2. **Database inrichten.** Ga naar **SQL Editor → New query**, plak de inhoud van [`supabase/setup.sql`](../supabase/setup.sql) en klik **Run**.
3. **Inloggen uitzetten voor vreemden.** Ga naar **Authentication → Sign In / Providers** en zet **Allow new users to sign up** uit.
4. **CMS-gebruiker maken.** Ga naar **Authentication → Users → Add user → Create new user**, vul e-mailadres en wachtwoord in
   en zet *Auto Confirm User* aan.
5. **Beheerder maken.** Terug naar de **SQL Editor** en voer uit (met het e-mailadres van stap 4):
   ```sql
   insert into public.og_beheerders (email) values ('naam@voorbeeld.nl') on conflict do nothing;
   ```
6. **Sleutels in de app zetten.** Ga naar **Project Settings → API** en kopieer *Project URL* en de *anon public* key.
   - Op je computer: maak in de projectmap een bestand `.env.local` (voorbeeld: `.env.example`):
     ```
     VITE_SUPABASE_URL=https://xxxx.supabase.co
     VITE_SUPABASE_ANON_KEY=eyJ...
     ```
   - Online (Vercel): **Project → Settings → Environment Variables**, dezelfde twee variabelen toevoegen en opnieuw deployen.
7. **Inhoud in de database zetten.** Start de app, ga naar `/cms`, log in met de gebruiker van stap 4 en klik op
   **Standaardinhoud in de database zetten**.

Klaar: het label rechtsboven in het CMS toont nu **Database (Supabase)** in plaats van *Demo-modus*.

## Goed om te weten

- De *anon key* mag in de app staan: de beveiliging (Row Level Security) zorgt dat alleen beheerders kunnen schrijven.
- Geüploade foto’s komen in de opslagmap `oudegracht`. Een film uploaden kan tot de limiet van je Supabase-abonnement (gratis: 50 MB per bestand);
  de standaardfilm staat daarom gewoon bij de app zelf (`/video/oudegracht-1929.mp4`).
