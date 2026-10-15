# Validierung

- `npm test`: alle 487 Tests vor der Erweiterung der Zeitzonenfälle erfolgreich.
- Anschließend 62 gezielte Tests für Semesterplanung, echte Gerätezeitzonen, Profil und Forecast erfolgreich.
- TypeScript, ESLint und vollständiger Prettier-Check erfolgreich; finale Änderungen gezielt nachgeprüft.
- Neutraler Produktionsbuild und alle 19 Edge-Tests erfolgreich.
- Neuer Edge-Ablauf: fehlende und überlappende Zeiträume zurückweisen, Automatik speichern, Tageswechsel und Reload, JSON-Backup mit unabhängigem Rückfallwert, Wechsel zu Manuell.
- Visuelle Prüfung bei 1440 und 390 px anhand der Browseraufnahmen erfolgreich: gleich hohe Eingaben, Datumsfelder auf schmalen Viewports untereinander, kein horizontaler Dialogüberlauf.
- Erster Browserlauf: der Label-Selektor des Modusfelds fand das Feld nicht. Explizite zugängliche Beschriftung ergänzt; vollständiger Lauf danach erfolgreich.
- Kein privater Datenstand geändert oder in den Testbuild übernommen. Keine neue Dependency, kein Deployment.
