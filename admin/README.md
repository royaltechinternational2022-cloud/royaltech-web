# RoyalTech Arbeidsrom — royaltech.no/admin

Internt dashboard for RoyalTech og SwiftSync Digital: kunder, oppgaver fra Trello (med delegering og kommentarer),
prosjekter, økonomi, sosiale medier, leads, ideer og ansatte.

**Teknologi:** PHP 8.2 + MySQL (Hostinger), ingen rammeverk og ingen Composer-avhengigheter. Kjøres direkte fra
`public_html/admin`. SQLite brukes kun lokalt og i tester.

## Struktur

| Sti | Innhold |
|---|---|
| `index.php` | Frontkontroller, ruting, sikkerhetsheadere |
| `src/lib/core.php` | Konfigurasjon, database, migrasjoner, format (NOK, norsk dato, Europe/Oslo) |
| `src/lib/auth.php` | Innlogging, økter, CSRF, roller/tillatelser, revisjonslogg |
| `src/lib/trello.php` | Trello REST-klient, synk, oppgaver, delegering (idempotent), kommentarer |
| `src/lib/domain.php` | Økonomiregler, fakturastatus, kundeimport, leads → kunde, idé → prosjekt |
| `src/lib/entities.php` | Moduldefinisjoner og felles liste/skjema/validering |
| `src/pages/*.php` | Sider |
| `migrations/*.sql` | Databaseskjema (MySQL-dialekt, oversettes automatisk til SQLite lokalt) |
| `bin/*.php` | CLI: `migrate`, `create-admin`, `trello-check`, `seed-demo` (kun utenfor produksjon) |
| `tests/run.php` | Testsuite (112 tester) med falsk Trello-API |

## Konfigurasjon

Hemmeligheter leses fra miljøvariabler eller fra `royaltech-admin.env` **i mappen over `public_html`**
(`~/domains/royaltech.no/royaltech-admin.env`). Se `.env.example` i repo-roten. Tokenet sendes kun fra serveren i
`Authorization`-headeren og havner aldri i nettleseren, URL-er eller logger.

| Variabel | Beskrivelse |
|---|---|
| `APP_ENV` | `production` (standard) |
| `APP_BASE` | `/admin` |
| `DB_DRIVER`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS` | Hostinger MySQL |
| `SETUP_TOKEN` | Engangsnøkkel for `/admin/oppsett` |
| `TRELLO_API_KEY`, `TRELLO_API_TOKEN` | API-nøkkel og token med `read,write` |
| `TRELLO_BOARD_ID` | `pCYI0os4` (RoyalTech - WorkFlow) |
| `TRELLO_START_LIST_ID` | Listen delegerte kort opprettes i |

## Regler som er bygget inn

- **Roller:** Administrator (alt + brukeradministrasjon), Koordinator (kunder, prosjekter, oppgaver, sosiale medier,
  leads, ideer, delegering), Medarbeider (egne Trello-kort, prosjekter vedkommende leder/deltar i, ideer).
  **Økonomi** er en egen tillatelse (Ingen / Se / Se og endre). Alt sjekkes på serveren, også API-et.
- **Inntektsregel:** inntekt registreres når betalingen er mottatt. «Marker betalt» på en faktura oppretter én koblet
  inntekt (`income.invoice_id` er unik); angring fjerner den. Manuell inntekt mot et fakturanummer som finnes i systemet avvises.
- **Fakturastatus:** Betalt når betalingsdato er satt, ellers Forfalt hvis forfallsdato er passert, ellers Åpen.
- **Resultat** = registrerte inntekter − registrerte utgifter i måneden. **Aktive kunder** teller kun status «Aktiv».
- **Kundestatus:** grønn prikk = Aktiv, rød = Avsluttet, gul = Til avklaring. Import: «I porteføljen» → Aktiv.
- **Trello er kilden** for status, ansvarlige, frister og kommentarer. Kolonner mappes til Åpen/Pågår/Til kontroll/Fullført
  (forslag ut fra navn, kan overstyres under Innstillinger). Kort uten kobling vises som «Uten kunde».
- **Delegering:** hvert skjema har en unik ID. Server validerer at person og startliste tilhører tavlen, oppretter ett kort
  (POST /cards), verifiserer kort-ID/medlemskap i svaret og lagrer koblingen. Dobbeltklikk/gjentak gir aldri to kort. Ved
  timeout/5xx settes status «usikker», og systemet leter etter kortets referanse i Trello før noe sendes på nytt.
- **«Tildelt»** vises når Trello bekrefter medlemskapet. **«Varsel bekreftet»** vises bare for kortet administrator har
  registrert som bekreftet i en faktisk test (Innstillinger → Varseltest).
- **Revisjonslogg** for delegering, koblinger, tilgangsendringer, brukere og alle økonomiendringer.

## Lokal utvikling

```bash
cp .env.example admin/.env      # sett APP_ENV=development, DB_DRIVER=sqlite, DB_PATH=admin/storage/dev.sqlite, TRELLO_FAKE=1
php admin/bin/seed-demo.php      # testdata fra prototypen (merket som testdata)
php -S 127.0.0.1:8091 admin/dev-router.php   # http://127.0.0.1:8091/admin/
php admin/tests/run.php          # tester
```

`TRELLO_FAKE=1` kobler til en falsk Trello (kun utenfor produksjon) så delegering og kommentarer kan prøves uten ekte tilgang.
