# Martod — Portfolio

Statische Portfolio-Seite. Inhalt kommt aus dem Vault, die Seite wird daraus gebaut.

- **Projekt:** `C:\Users\Today\.portfolioV1`
- **Vault:** `C:\Users\Today\Vaults\.portfolioV1`
- **Sprachen:** Deutsch unter `/`, Englisch unter `/en/`
- **Seiten:** Start, Galerie, Über mich, Kontakt, Datenschutz

## Befehle

```powershell
npm install        # einmalig
npm run dev        # Vault beobachten + Dev-Server auf http://localhost:5173
npm run content    # Seiten neu aus dem Vault bauen (ohne Server)
npm run build      # Produktionsbuild nach dist/
npm run preview    # dist/ lokal ansehen
```

`npm run dev` baut zuerst den Content, startet dann den Watcher und Vite. Speichern im Vault → Seite lädt neu.

## Aufbau

```
scripts/
  build-content.mjs        Vault lesen, Medien kopieren, HTML schreiben
  dev.mjs                  Watcher + Vite parallel
  content/vault.mjs        Frontmatter, DE/EN-Split, Slots
  content/gallery.mjs      Bilder in Galerie/ einsammeln
  content/media.mjs        Bilder nach WebP (zwei Größen) + Originale für Download
  content/render.mjs       HTML der Seiten
src/
  styles/                  tokens, base, layout, components
  js/main.js               Navigation, Reveal, Lightbox, Copy
  fonts/                   Inter + Bebas Neue (self-hosted)
public/media/              generierte WebP-Dateien
public/downloads/          Originaldateien für den Galerie-Download
```

Generiert und deshalb **committed**: alle `.html`, `public/media/`, `public/downloads/`.
Nicht committed: `node_modules/`, `dist/`, `.generated.json`.

## Inhalt ändern

Alles im Vault. Kurzfassung:

- Seite = eine Note mit `seite: start|galerie|ueber|kontakt|datenschutz`
- Shell = `Seiten/Einstellungen.md` (`name`, `discord`, `kosten`, `schwerpunkte_*`)
- Galerie = Bild in `Galerie/` legen. Reihenfolge = Dateiname. Fertig.
- Sprache = `## DE` und `## EN` in derselben Note (EN fällt auf DE zurück)
- Textbausteine = `### schluessel`
- Bilder im Text = `![[dateiname.png]]`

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
- EN fällt auf DE zurück, wenn ein Slot im `## EN`-Block fehlt.
