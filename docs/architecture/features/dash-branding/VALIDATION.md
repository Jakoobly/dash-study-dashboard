# Validierung

- `npm run icons:generate`: neue PNGs mit 192 und 512 Pixeln erfolgreich aus der SVG-Quelle erzeugt.
- `npm test`: alle 490 Unit-/Client-Tests erfolgreich.
- TypeScript, ESLint und vollständiger Prettier-Check erfolgreich. Der erste Formatcheck meldete nur den neuen Markentest; nach Prettier erneut erfolgreich.
- Neutraler Produktionsbuild und alle 20 Edge-Tests erfolgreich.
- Neuer Markentest prüft HTML-Titel, zugänglichen Markennamen und Logo in der Sidebar, SVG-Quelle, Manifestnamen und unveränderte Installations-ID. Bestehende Studiendaten und Notenszenarien werden unter den bisherigen Schlüsseln übernommen.
- Bestehende PWA-Tests prüfen die beiden PNG-Abmessungen, Registrierung und echten Offline-Reload.
- Logo-PNG, Desktopansicht bei 1440 px und mobile Sidebar bei 390 px visuell geprüft: konsistente Blau-/Sandfarben, lesbares Zeichen und kein horizontaler Überlauf.
- Private lokale Datei und Backups bleiben ignoriert. Keine neue Dependency, kein Deployment.
