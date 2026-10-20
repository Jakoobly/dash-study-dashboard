# Dash · Study Dashboard

Ein lokales Dashboard für Studienfortschritt, Leistungen, Semester und Notenprognosen. Dash bietet Overview, Module, Semester und Forecast sowie Einstellungen für JSON-Import, Backup und Reset. Leistungen lassen sich direkt hinzufügen, bearbeiten und löschen; Profilangaben, Semesterplanung und eine optionale datumsabhängige Semesterermittlung sind im Profil bearbeitbar, eigene Studienbereiche und sämtliche ECTS-Ziele unter Einstellungen. Studiendaten und das aktuelle Notenszenario werden im Browser gespeichert; Studiendaten lassen sich außerdem manuell in eine ausgewählte JSON-Datei schreiben. Die App bietet eine PWA-Installation an, ist offline nutzbar und benötigt kein Backend, keine Datenbank und keine Anmeldung.

## Schnellstart

Voraussetzung: Node.js 22.22.2+ oder 24.15+ mit npm. Im geklonten Projektordner ausführen:

```sh
npm ci
npm run dev
```

Die ausgegebene Adresse öffnen, normalerweise `http://127.0.0.1:5173`. Unter Windows bei blockiertem `npm.ps1` stattdessen `npm.cmd` verwenden.

Der erste Start zeigt neutrale Beispiele. Eigene Daten unter **Einstellungen → Studiendaten importieren** laden oder eine private lokale Standarddatei anlegen. Die vollständige Anleitung steht in [STARTUP.md](STARTUP.md): Einrichtung, Personalisierung, Speicherung, Backups, PWA und Entwicklungsprüfungen.

**Private Daten:** Ein Build mit `src/data/study-data.local.json` enthält deren Inhalte. Für öffentliche Builds einen sauberen Checkout ohne diese Datei verwenden; vor einer Veröffentlichung auch die bestehende Git-Historie prüfen.

## Dokumentation

- [STARTUP.md](STARTUP.md): Anleitung für Menschen und Projektaufbau mit KI-Unterstützung.
- [STUDY_DATA_FORMAT.md](docs/STUDY_DATA_FORMAT.md): JSON-Format und Validierungsregeln.
- [TODO.md](docs/TODO.md): vorgemerkte Weiterentwicklung.
- [AGENTS.md](AGENTS.md): verbindliche Arbeitsanweisungen für KI-Agenten.
- [CODE_QUALITY.md](CODE_QUALITY.md): technische Findings und Gegenmaßnahmen.

Stack: React, TypeScript, Vite, Tailwind CSS und Recharts; Tests mit Vitest und Playwright.

## Lizenz

Dash steht unter der [MIT-Lizenz](LICENSE).
