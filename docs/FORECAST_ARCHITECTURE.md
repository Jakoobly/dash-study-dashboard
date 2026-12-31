# Forecast-Architektur und Erweiterungsplan

Analyse für die schrittweise Erweiterung vom 10.10.2026. Dieser Stand beschreibt die vorhandene Architektur vor den neuen Analysemodellen, Import/Export und PWA; geplante Funktionen sind keine bereits implementierten Features.

Änderung vom 11.10.2026: Historischer Trend und kumulativer GPA-Chart mit ECTS-Achse wurden auf Nutzerwunsch wieder aus Forecast entfernt, einschließlich des Trendwerts im Modellvergleich. Die gemeinsame Semesterbasis für Recent Performance liegt jetzt in `src/utils/semesterGradeCalculations.ts`. Die folgenden Erweiterungspunkte dokumentieren den ursprünglichen Plan; die aktuelle Übersicht steht in [README.md](../README.md), Nutzung und Prüfkommandos in [STARTUP.md](../STARTUP.md), verbindliche Agentenregeln in [AGENTS.md](../AGENTS.md).

## Vorhandene Bausteine

| Baustein                                  | Verantwortung und Wiederverwendung                                                                                                                                      |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/utils/gradeCalculations.ts`          | Gültige tatsächlich benotete Leistungen, ECTS-gewichteter GPA, Semester- und Kategorie-GPA. Auch echte 5,0 zählt; dauerhaft unbenotete und ungeklärte Leistungen nicht. |
| `src/utils/ectsCalculations.ts`           | ECTS-Summen, erworbene ECTS nach Status, Restumfang, Fortschritt und vollständige Statusverteilung. Unterschiedliche ECTS-Größen werden bereits unterstützt.            |
| `src/utils/semesterCalculations.ts`       | Semesterreihen einschließlich geplanter und späterer tatsächlicher Semester; Semester-GPA und kumulierter GPA/ECTS.                                                     |
| `src/utils/studyStructureCalculations.ts` | Dynamische Leistungszahlen und Bereichsabdeckung. Vollständigkeit erfordert passende ECTS in jedem Bereich.                                                             |
| `src/utils/forecastCalculations.ts`       | Offene benotete Leistungen, manuelle Prognose, Einzelmodul-Einfluss, Zielrechner und drei Szenarien auf gleicher ECTS-Basis.                                            |
| `src/utils/forecastStorage.ts`            | Versionierte Speicherung von Annahmen und Zielnote; Validierung, Standardwerte und abgefangene Speicherfehler. Noch kein Import oder Speicher für echte Studiendaten.   |
| `src/hooks/useForecast.ts`                | Gemeinsamer manueller Forecast-State, Prognose, Zielnote und Speicherung. Einmal in `App.tsx` aufgerufen.                                                               |
| `src/hooks/useStudyAnalytics.ts`          | Abgeleitete Kennzahlen für alle Seiten.                                                                                                                                 |
| `src/components/charts/StudyCharts.tsx`   | Recharts für kumulierten Semester-GPA, Semestervergleich, ECTS-Verlauf, Status-Donuts und Szenarien.                                                                    |
| `src/pages/ForecastPage.tsx`              | Zusammensetzung von Karten, Tabelle, Szenarien und Zielrechner.                                                                                                         |

## Fachliche Grenzen erhalten

- Eine Leistung ist ein Datensatz; ihre tatsächlichen ECTS bestimmen die Gewichtung. Abschlussprojekt und Bachelorarbeit benötigen keine Sonderformel und keine Aufteilung in künstliche Standardmodule.
- Fehlende Note ist nicht dauerhaft unbenotet. `grading` bestimmt die Notenberücksichtigung, `status` den ECTS-Erwerb. Keine neuen Prüfungsordnungsregeln implizit einführen.
- Manuelle Annahmen simulieren nur offene ausdrücklich benotete Leistungen ohne gültige echte Note. Echte Noten werden nicht verändert oder doppelt gezählt.
- Bei fehlenden Bereichsleistungen oder ungeklärter Benotung bleibt die Abschlussrechnung unvollständig. Neue Modelle müssen diese Datenlücke ebenfalls sichtbar halten.
- Persönliche Planungsdauer und Regelstudienzeit bleiben getrennt. Deutsche Notenformatierung, aktuelle Palette und responsive Layouts wiederverwenden.
- Historical Trend ist eine beschreibende Trendanalyse; Datenbasisstufen sind keine statistische Sicherheit. Monte Carlo simuliert unter ausdrücklich genannten historischen Annahmen.

## Logik in Komponenten

Die wesentlichen Berechnungen sind bereits reine Utilities. `ForecastTable` ruft die gemeinsame Einflussberechnung auf; Filter, Sortierung, Texte und Präsentation bleiben in Komponenten. `SemestersPage` enthält einen kleinen Vergleich des ersten und letzten benoteten Semesters. Dafür ist aktuell kein großer Umbau nötig. Neue Regression, Datenbasisbewertung, Recent Performance, Monte Carlo und Sensitivität gehören in Utilities, nicht in JSX.

## Datenzugriffe vor Import zentralisieren

`useStudyAnalytics` und `useForecast` importieren `modules.ts` und `studyConfig.ts` direkt. `Header` und `ProfileDialog` importieren die Konfiguration zusätzlich. Offene Forecast-Module und Standardannahmen werden derzeit auf Modulebene berechnet. Das passt zu statischen Dateien, würde aber bei Laufzeitimporten veraltete Daten erzeugen: siehe CQ-007 in `CODE_QUALITY.md`.

Feature 9 führt deshalb einen leichten React-Context mit Hook ein. Alle Kennzahlen, Profilanzeigen und Forecast-Modelle müssen dieselbe aktuelle Datenquelle erhalten. Erst danach folgen Import und Persistenz echter Studiendaten. Szenariospeicher und Studiendatenspeicher bleiben in ihrer Verantwortung unterscheidbar; Annahmen müssen mit geänderten Modul-IDs abgeglichen werden.

## Geplante Erweiterungspunkte

1. Historical Trend: `src/utils/regressionCalculations.ts`, eigener Forecast-Panel/Chart und Tests. Semester-GPA wiederverwenden; mindestens zwei verschiedene Semester für eine Regression. Prognosewerte auf 1,0–4,0 begrenzen, tatsächliche Noten erhalten.
2. Datenbasis: Utility und qualitative Anzeige mit den vorgegebenen Leistungszahl-Grenzen.
3. Recent Performance: ECTS-gewichteter GPA der letzten relevanten abgeschlossenen Semester. Definition „abgeschlossen“ vor Umsetzung klären, wenn aus Datenmodell und Auftrag nicht eindeutig.
4. Monte Carlo: empirische Ziehung je offener benoteter Leistung mit deren ECTS; injizierbarer Zufall, Quantile, Zielwahrscheinlichkeit und Regeln zur Datenbasis. Keine externe ML-Bibliothek.
5. Sensitivität und Modellvergleich: vorhandene GPA-/Einflussformeln nutzen, Bedeutungen und Bezugsdaten klar beschriften.
6. Kumulativer Chart: vorhandener Notenverlauf ist ähnlich, hat aber Semester statt kumulierte benotete ECTS als X-Achse. Eine passende Ergänzung darf denselben kumulativen GPA nicht anders berechnen.
7. StudyData-Context, versioniertes JSON, Validierung, bestätigter Import, Export, lokale Persistenz, bestätigter Reset und Datenverwaltung jeweils getrennt umsetzen.
8. Öffentliche Templates: persönliche lokale Dateien erhalten, aber aus zukünftigen Veröffentlichungen ausschließen. Bereits vorhandene persönliche Daten in der Git-Historie werden durch `.gitignore` oder neue Templates nicht entfernt; siehe CQ-008. Keine History ohne Autorisierung umschreiben.
9. PWA: bestehendes Vite-Build, Manifest und Icons, App-Shell-Offline-Cache und verständliches Update-Verhalten. Kein Backend oder Desktop-Wrapper.

README und `AGENTS.md` bei tatsächlichen Änderungen aktualisieren. Die neuen Funktionen sind durch den Erweiterungsauftrag autorisiert; sie werden erst nach ihrer Implementierung als vorhanden dokumentiert.

## Checks und Git-Gates

Vor jeder Feature-Veröffentlichung: relevante neue Tests, `npm.cmd run typecheck`, `npm.cmd test`, `npm.cmd run build`, Diff und Git-Status prüfen. Ein Linter ist nicht eingerichtet. Je Feature ein konkreter Commit auf dem bestehenden Branch `main`, anschließend regulärer Push nach `Jakoobly/dash-study-dashboard`. Keine leeren Commits, kein Force-Push, kein Umschreiben bestehender Commits. Erst nach bestätigtem Push zum nächsten Feature wechseln.

Die vorhandenen Tests sichern Berechnungen, Speicher und SSR-Rendering ab. CQ-006 beschreibt die noch fehlende Client-Prüfung des kompletten Speicherablaufs; bei neuen Forecast-Interaktionen diese Prüflücke berücksichtigen. Testdaten bleiben synthetisch. Neue persönliche Dateien, Exporte, Tokens und lokale Browserdaten nicht committen.
