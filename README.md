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