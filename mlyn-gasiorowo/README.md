# Młyn Gąsiorowo – nowa strona (Astro + Decap CMS)

Statyczna wersja serwisu https://mlyn-gasiorowo.pl, przeniesiona z WordPressa + Elementora.
Wszystkie zaindeksowane adresy zostają bez zmian.

## 1. Analiza obecnej strony (stan na 3.12.2026)

| Obszar | Stan obecny | Problem |
|---|---|---|
| Technologia | WordPress, Hello Elementor, 14 wtyczek (Elementor, Royal Addons, Essential Addons, Mega Menu, CF7, cookie consent, Independent Analytics Pro, WebP Express…) + mod_pagespeed | Ciężko, drogo w utrzymaniu, aktualizacje i luki bezpieczeństwa |
| Wydajność (strona główna) | 111 żądań, ~5,1 MB, ~1,2 MB JavaScriptu, LCP ok. 5 s | Słaba ocena Core Web Vitals (czynnik rankingowy) |
| UX | Ściana cookies zasłaniająca całą stronę, sekcje i galerie ładowane leniwie (puste bloki przy przewijaniu), slider aktualności jako pierwsza sekcja, brak wyraźnego CTA i telefonu | Trudno szybko znaleźć ofertę i kontakt, zwłaszcza na telefonie |
| Treść | 16 stron, 105 wpisów (79 blog, 25 aktualności), 21 tagów (7 bez wpisów), kategoria „Uncategorized” | Zduplikowane slugi (`catering-wielkanocny-3`, `-4`, `gasiorowski-zestaw-grillowy-2`), puste archiwa tagów |
| Media | Obrazy przez mod_pagespeed (`x…pagespeed.ic.….webp`), 39 odwołań do nieistniejących plików (404) w starych wpisach | Błędy 404, brak wymiarów (CLS) |
| SEO | Yoast: title/description ustawione, sitemap `post-sitemap.xml` + `page-sitemap.xml` | Linki do nieistniejących stron (`…styczen-czerwiec-2024/`, `…2025/`, `…przedszkolne-…-2026/`), link do `wp-admin` w treści, brakujące kotwice w programach wycieczek |
| Formularz | Contact Form 7 → `/podziekowanie/` | – |

## 2. Co zrobiono

- **Astro 7 (SSG)** – czysty HTML/CSS, praktycznie zero JS (menu mobilne i lightbox inline). Strona główna: 19 żądań, ~0,9 MB (wobec 111 żądań / 5,1 MB).
- **Decap CMS** (headless, oparty o Git) pod `/admin/` – edycja wpisów, stron, galerii, pól SEO, zdjęć. Treść to pliki Markdown w `src/content/`.
- **Nowy wygląd** – kolory z logo, sekcje: hero z CTA i telefonem, kafelki oferty, aktualności, liczby, wyposażenie ośrodka, Gospoda, blog, sekcja kontaktowa; przycisk „Zadzwoń” na telefonie; galerie z podglądem pełnoekranowym.
- **Bez ściany cookies** – brak skryptów śledzących; mapa Google ładuje się dopiero po kliknięciu.
- **Dane strukturalne** – `LocalBusiness/Restaurant/LodgingBusiness`, `BlogPosting`, `BreadcrumbList`.

### Zachowanie indeksacji (SEO)

- **125/125 adresów** ze starej strony (sitemapy Yoast + archiwa kategorii) ma odpowiednik 1:1, z ukośnikiem na końcu – test: `node tools/check-urls.mjs`.
- **Title i meta description** przeniesione 1:1 z Yoast (identyczne dla 124/125 adresów; wyjątek: „Uncategorized”, teraz `noindex`).
- **Paginacja jak w WP**: `/category/blog/page/2/` itd.
- **Obrazy pod starymi adresami** `/wp-content/uploads/…` (Grafika Google) + PDF-y z programami wycieczek. Adresy z mod_pagespeed → 301 na oryginał.
- **Sitemapy pod tymi samymi adresami**: `/sitemap_index.xml`, `/sitemap.xml`, `/post-sitemap.xml`, `/page-sitemap.xml` (z obrazkami), `robots.txt`.
- **Przekierowania 301**: `/feed/` → `/rss.xml`, puste tagi → odpowiednie strony, `wp-admin`/`wp-login.php` → `/admin/`, `?p=ID` → `/`, `www`/`http` → `https://mlyn-gasiorowo.pl`. Pliki: `public/.htaccess` (Apache) i `public/_redirects` (Netlify / Cloudflare Pages).
- 0 uszkodzonych linków wewnętrznych (naprawione przy migracji).

## 3. Uruchomienie

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # wynik w dist/ (przed buildem generują się warianty WebP do public/_img/)
node tools/check-urls.mjs   # kontrola starych adresów i linków po buildzie
```

## 4. Wdrożenie – dwie opcje

**A. Netlify (zalecane, najprostszy CMS)**
1. Podłączyć repozytorium w Netlify (ustawienia w `netlify.toml`).
2. Włączyć *Identity* i *Git Gateway*, zaprosić redaktorów – logowanie na `/admin/`.
3. Formularz obsłużą Netlify Forms (w `src/site.config.ts` ustawić `formAction: '/podziekowanie/'`).
4. Przepiąć DNS domeny.

**B. Obecny hosting z Apache/PHP**
1. `npm run build`, wgrać zawartość `dist/` (zawiera `.htaccess` i `api/kontakt.php`).
2. Formularz działa przez `api/kontakt.php` (funkcja `mail()` hostingu).
3. CMS: backend `github` w `public/admin/config.yml` + build przez GitHub Actions/FTP.

### Po przełączeniu
- Google Search Console: zgłosić `sitemap_index.xml`, obserwować raport „Strony” i 404 przez 2–4 tygodnie.
- Zostawić stary serwer z kopią do czasu potwierdzenia, że nie ma błędów.

## 5. Struktura

```
src/content/posts/   105 wpisów (Markdown, nazwa pliku = adres URL)
src/content/pages/   16 stron (frontmatter: SEO, hero, galeria; strona główna: kafelki, liczby)
src/pages/           szablony: index, [slug], blog, aktualnosci, kontakt, category/, tag/, sitemapy, RSS
src/site.config.ts   dane kontaktowe, menu, adres formularza
public/wp-content/   zachowane media ze starej strony
public/admin/        Decap CMS
tools/               migrate.py (WP → Markdown), fix-missing-images.py, images.mjs (WebP), check-urls.mjs
```

## 6. Do potwierdzenia z właścicielem
- Wybór hostingu (Netlify vs. obecny serwer) i dostęp do repozytorium dla CMS.
- Analityka – obecnie brak (można dodać bezcookiesową, np. Plausible/Umami).
- Treści sezonowe (np. „Trendy weselne 2024”) – do aktualizacji lub zostawienia.
- Stare wpisy z 2015–2021 miały zepsute obrazki – usunięto puste odwołania; warto dodać nowe zdjęcia.
