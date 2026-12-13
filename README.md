# Portfolio

Statische Portfolio-Seite. Inhalt kommt aus Obsidian, die Seite wird daraus gebaut.

- **Projekt:** `C:\Users\Today\.portfolioV1`
- **Vault:** `C:\Users\Today\Vaults\.portfolioV1`
- **Sprachen:** Deutsch unter `/`, Englisch unter `/en/`

## Befehle

```powershell
npm install        # einmalig
npm run dev        # Vault beobachten + Dev-Server auf http://localhost:5173
npm run content    # Seiten neu aus dem Vault bauen (ohne Server)
npm run build      # Produktionsbuild nach dist/
npm run preview    # dist/ lokal ansehen
```

`npm run dev` baut zuerst den Content, startet dann den Watcher und Vite. Speichern in Obsidian → Seite lädt neu.

## Aufbau

```
scripts/
  build-content.mjs        Vault lesen, Medien kopieren, HTML schreiben
  dev.mjs                  Watcher + Vite parallel
  content/vault.mjs        Frontmatter, DE/EN-Split, Slots
  content/media.mjs        Bilder nach WebP, zwei Größen
  content/render.mjs       HTML der Seiten
src/
  styles/                  tokens, base, layout, components
  js/main.js               Navigation, Slider, Lightbox, Filter, Video
  fonts/                   Inter (self-hosted)
public/media/              generierte WebP-Dateien
```

Generiert und deshalb **committed**: alle `.html` im Wurzelverzeichnis, `public/media/`, `.generated.json`.
Nicht committed: `node_modules/`, `dist/`.

## Inhalt ändern

Alles im Vault. Kurzfassung:

- Seite = eine Note mit `seite: start|arbeiten|ueber|kontakt|impressum|datenschutz`
- Arbeit = eine Note in `Arbeiten/` mit `typ:` und ohne `entwurf: true`
- Sprache = `## DE` und `## EN` in derselben Note
- Textbausteine = `### schluessel`
- Bilder = `![[dateiname.png]]`, Dateien liegen in `Anhänge/`

Details stehen in `Welcome.md` im Vault.

## Deploy

GitHub Actions (`.github/workflows/deploy.yml`): Push auf `main` → Pages.

Im Repo unter **Settings → Pages → Source: GitHub Actions** einmal umstellen. Der Basispfad wird automatisch gesetzt (`/repo-name/` bei Projektseiten, `/` bei `<user>.github.io`).

## Hosting woanders

`npm run build` erzeugt `dist/`. Der Ordner ist überall statisch auslieferbar. Bei einem Unterpfad:

```powershell
$env:BASE_PATH='/unterpfad/'; npm run build
```

## Hinweise

- `sharp` und `esbuild` brauchen Install-Skripte. Falls npm sie blockiert: `npm approve-scripts sharp esbuild && npm rebuild`.
- Vault-Pfad überschreiben: `$env:PORTFOLIO_VAULT='D:\anderer\vault'`
- Entwürfe ansehen: `$env:PORTFOLIO_DRAFTS='1'; npm run dev`
