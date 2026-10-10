# Abschließende Regression-Prüfung

Geprüft am 10.10.2026. Die Browser-Tests verwenden ausschließlich synthetische Leistungen in eigenen nicht persistenten Edge-Kontexten. Vorhandene Nutzer-Browserdaten werden nicht gelesen oder zurückgesetzt.

## Erfolgreiche Checks

| Prüfung | Ergebnis |
| --- | --- |
| `npm run typecheck` | Erfolgreich, einschließlich Browser-Testquellen und Konfiguration |
| `npm test` | 35 Dateien, 228 Unit-/Client-Tests bestanden |
| `npm run build` | Erfolgreicher Produktionsbuild mit Manifest und Service Worker |
| `npm run test:e2e` | Neu gebauter neutraler Produktionsstand; 7 Edge-Tests bestanden |
| `npm audit --json` | 0 bekannte Sicherheitslücken, einschließlich Entwicklungsabhängigkeiten |
| Saubere Arbeitskopie ohne lokale Standarddatei | TypeScript und Produktions-PWA-Build erfolgreich, nur Beispieldaten enthalten |
| PWA-Artefakte | Manifest, PNG-Dimensionen und alle JS-/CSS-Bundles im Precache geprüft |
| Desktop / Mobil | Alle fünf Ansichten bei 1440 und 390 px gesichtet; kein horizontales Seitenüberlaufen |
| Git-Diff | Keine Formatfehler; persönliche lokale Datei und generierte Artefakte nicht getrackt |

Ein Lint-Script ist nicht eingerichtet und wurde daher nicht als bestandener Check gezählt. Der saubere Arbeitskopie-Build nutzt die bereits installierten Abhängigkeiten; ein zusätzlicher vollständiger Paketdownload in einem fremden Rechner wurde nicht simuliert.

## Fachliche und technische Abdeckung

- Unit-Tests prüfen GPA, abgeschlossene und benotete ECTS, unbenotete Leistungen, alle Leistungsbereiche, Bereichsabdeckung und Zielrechner-Grenzfälle. Leistungen mit 6, 12 und 18 ECTS behalten ihre tatsächliche Gewichtung.
- Deterministische Tests prüfen historische Regression, Recent Performance, Monte-Carlo-Ziehungen und Quantile, Zielanteil, Sensitivität, Modellvergleich und kumulativen GPA. Monte Carlo verwendet eine injizierbare Zufallsfunktion.
- Ein bestätigter Browser-Import aktualisiert Overview, Module, Semester, Forecast und Profil gemeinsam. Das vollständige synthetische Studienprofil aktiviert den Zielrechner und alle Forecast-Modelle.
- Geänderte Annahmen bleiben nach Neuladen erhalten; Datenwechsel entfernen veraltete IDs und übernehmen das neue Profilziel. Echte Noten bleiben unverändert.
- Export, abgebrochener und bestätigter Reset sowie Reimport des tatsächlichen Download-Backups erhalten den vorgesehenen Studienstand. Fremde Browser-Speicherschlüssel bleiben erhalten.
- Ungültiges JSON und unbekannte Versionen werden im Browser abgewiesen. Beschädigter gespeicherter Rohstand bleibt beim Standard-Fallback erhalten. Client-Tests decken zusätzlich blockierte Speicherzugriffe und verspätete Datei-Leseergebnisse ab.
- Die echte Service-Worker-Registrierung ermöglicht nach dem ersten Online-Besuch einen Offline-Reload einschließlich gespeicherter Annahmen. Manifest und Icons sind lokal erreichbar. Update-Auswahl, Registrierungs-/Update-Fehler und regelmäßige Update-Prüfung sind durch Client-Tests abgesichert.
- Browser-Navigation, mobile Sidebar und lokale Auslieferung ohne externe Datenrequests wurden geprüft. Installation als Betriebssystem-App und ein Wechsel zwischen zwei realen Deployments wurden nicht manuell durchgeführt.
- Direkte Datenimports befinden sich ausschließlich in der Standarddatenquelle und gezielten Tests. Gemeinsame Kennzahlen kommen aus dem StudyData-Layer und wiederverwendbaren Utilities; keine pauschale Sechs-ECTS-Annahme gefunden.

## Gefundene und behobene Probleme

- **CQ-009:** Alte Vitest-Werkzeugkette mit drei Sicherheitsmeldungen auf eine zu Node/Vite passende Vitest-4-Version aktualisiert. Ein URL-Testdouble erhält jetzt den normalen Konstruktor.
- **CQ-013:** Vitest und Playwright führen ihre jeweiligen Testdateien getrennt aus. Offline-Nutzung wird im echten Browser geprüft; Screenshots überspringen laufende Übergänge für eine stabile Sichtprüfung.
- **CQ-014:** Der veraltete Hinweis auf Datenpflege in `modules.ts` verweist jetzt auf den Import unter Einstellungen.
- **CQ-015:** Fortschrittsbalken verwenden denselben begrenzten Wert für sichtbare Breite und ARIA.
- **CQ-016:** Trends ordnen kleinere Noten als Verbesserung ein; Verschlechterung und fehlende Vergleiche haben passende Farben, Pfeile und zugängliche Beschriftungen.

## Bewusst offen

**CQ-008:** Das bestehende Repository bleibt privat. Persönliche Daten in früheren Commits wurden nicht aus der Historie entfernt; deren Bereinigung braucht vor einer Veröffentlichung einen separaten Auftrag und ausdrückliche Freigabe. Lokale Builds mit privater Standarddatei enthalten diese Daten und dürfen nicht öffentlich hochgeladen werden.

Besondere Prüfungsordnungsregeln, Cloud-Synchronisation, mehrere benannte Szenarien und ein Backup manueller Forecast-Annahmen sind kein Bestandteil dieser Erweiterung.
