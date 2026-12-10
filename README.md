<div align="center">
  <img src="./public/icons/icon.svg" alt="AutoGaráž Logo" width="76" height="76" />
  <h1>AutoGaráž</h1>
  <p><strong>Elektronická servisní knížka &amp; evidence nákladů vozidel</strong></p>
  <p>
    <img src="https://img.shields.io/badge/Next.js-16.4-000000?style=flat-square&logo=next.js" alt="Next.js 16.4" />
    <img src="https://img.shields.io/badge/React-19.3-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19.3" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5" />
    <img src="https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Supabase-Auth%20%2B%20Postgres%20RLS-3ECF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
    <img src="https://img.shields.io/badge/Vercel-Ready-000000?style=flat-square&logo=vercel" alt="Vercel" />
    <img src="https://img.shields.io/badge/PWA-Mobile%20Ready-2563EB?style=flat-square" alt="PWA Ready" />
  </p>
  <p>
    <a href="#hlavní-funkce">Funkce</a> •
    <a href="#autentizace-a-zabezpečení">Zabezpečení</a> •
    <a href="#technologický-stack">Stack</a> •
    <a href="#struktura-projektu">Architektura</a> •
    <a href="#rychlé-lokální-spuštění">Lokální spuštění</a> •
    <a href="#napojení-na-supabase">Supabase</a> •
    <a href="#nasazení-na-vercel">Vercel</a>
  </p>
</div>

---

**AutoGaráž** je moderní full-stack webová aplikace a PWA pro správu vozového parku, evidenci servisních úkonů, hlídání platnosti dokladů a detailní analýzu provozních nákladů — kompletně v češtině a v tmavém rozhraní *Refined Obsidian*. Data jsou izolovaná per-uživatel pomocí **Supabase Auth**, **PostgreSQL Row Level Security (RLS)** a privátního **Supabase Storage**.

<div align="center">
  <img src="./docs/preview.jpg" alt="Náhled rozhraní AutoGaráž" width="100%" />
</div>
---

## Hlavní funkce

- **Přehledový dashboard (Bento KPI & Grafy)**
  - Okamžitý přehled celkových investic, poměru nákladů na **Díly vs. Práce**, přepočtu **nákladů na 1 km** a hlídání platnosti **STK, dálniční známky a pojištění**.
  - Interaktivní prstencový graf rozpadu podle kategorií a sloupcový graf vývoje výdajů v čase (měsíčně / ročně).
  - Rychlý přehled posledních 5 servisních záznamů.
- **Elektronická servisní knížka**
  - Evidence servisních zásahů s rozlišením kategorií (*Pravidelný servis*, *Oprava*, *Úpravy / Tuning*, *Detailing & Péče*, *Pneumatiky & Kola*, *Administrativa / STK / Poplatky*).
  - Ukládání OEM kódů dílů, odkazů na produkty, nájezdu v km a poznámek.
  - Fulltextové vyhledávání, filtrování podle kategorií a detailní náhled záznamu.
- **Fotogalerie & komprese médií**
  - Nahrávání úvodní fotografie vozidla i příloh (faktur, fotek dílů) přímo k servisním záznamům.
  - Automatická klientská komprese obrázků před nahráním do soukromého Supabase Storage bucketu (`garage-media`) se zobrazováním přes dočasné podepsané URL a celoobrazkový lightbox.
- **Správa více vozidel (Garáž)**
  - Rychlé přepínání mezi vozidly z postranního panelu i mobilní hlavičky, kopírování VIN jedním kliknutím.
- **Export & tisk do PDF**
  - Dedikovaný tiskový pohled (`@media print`) pro čistý export kompletní servisní historie do PDF při prodeji vozu nebo pro vlastní archiv.
- **Mobilní PWA & ukázkový režim**
  - Podpora instalace na plochu iOS/Android (`manifest.json`, bezpečné zóny `viewport-fit=cover`) a spodní navigace pro ovládání jednou rukou.
  - Bez nakonfigurovaného Supabase běží aplikace v lokálním ukázkovém režimu (`localStorage`).

---

## Autentizace a zabezpečení

- **Centrální `AuthProvider` (`src/components/auth-provider.tsx`)**
  - Spravuje `user`, `session`, `loading` a metody `signUp`, `signIn`, `signOut` s automatickou synchronizací přes `supabase.auth.onAuthStateChange` (perzistentní session po refreshi i napříč panely prohlížeče).
- **Přihlášení, registrace i Magic Link (`/prihlaseni`)**
  - Validace formátu e-mailu, minimální délky hesla **8 znaků** a shody hesla při registraci.
  - České chybové hlášky a upozornění na potvrzovací e-mail, pokud je v Supabase zapnutý.
- **Dvouvrstvá ochrana tras**
  - **Server-side**: `src/proxy.ts` + `src/lib/supabase/middleware.ts` ověřují session přes `supabase.auth.getUser()` a přesměrovávají nepřihlášené uživatele na `/prihlaseni`.
  - **Client-side**: `ProtectedRoute` (`src/components/protected-route.tsx`) hlídá změny stavu přihlášení v reálném čase (např. při odhlášení nebo vypršení session).
- **Row Level Security (RLS) & `profiles`**
  - Každý uživatel vidí a upravuje výhradně své řádky (`auth.uid() = user_id` / `id`) v tabulkách `profiles`, `vehicles`, `service_records`, `record_photos` a vlastní složku `{uid}/` v bucketu `garage-media`.
  - Po registraci trigger `on_auth_user_created` automaticky založí záznam v `public.profiles`.