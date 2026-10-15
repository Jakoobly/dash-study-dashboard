# Arbeitsanweisungen für Studyly

Diese Datei gilt für das gesamte Repository. Änderungen am bestehenden lokalen Dashboard gezielt umsetzen; Architektur und Fachregeln nicht nebenbei neu gestalten.

## Dokumentation und Zuständigkeiten

- [README.md](README.md) ist der kurze Einstieg: Projektübersicht, minimaler Schnellstart und Links zur weiterführenden Dokumentation. Keine ausführlichen Einrichtungsanleitungen oder Agentenregeln dort sammeln.
- [STARTUP.md](STARTUP.md) ist die Anleitung für Menschen: Voraussetzungen, Installation, lokaler Start, Personalisierung, Datenspeicherung, Backups, PWA, Datenschutz und Entwicklungsprüfungen. Agenten lesen sie ebenfalls, wenn sie das Projekt aufsetzen oder diese Abläufe ändern. Vollständige Schrittfolgen dort pflegen, statt sie in dieser Datei zu duplizieren.
- `AGENTS.md` enthält die verbindlichen Regeln für Agenten: Scope, Architektur, Fachlogik, Codekonventionen, Testpflicht, Qualitätswissen und den Arbeitsablauf einschließlich Commit und Push. Fachliche Invarianten und sicherheitsrelevante Grenzen bleiben hier auch dann erhalten, wenn ihre Bedeutung in der Nutzungsanleitung erklärt wird.
- [docs/STUDY_DATA_FORMAT.md](docs/STUDY_DATA_FORMAT.md) definiert das JSON-Format; `STARTUP.md` verweist für die vollständigen Feldregeln darauf. [CODE_QUALITY.md](CODE_QUALITY.md) enthält konkrete Findings.
- [docs/TODO.md](docs/TODO.md) hält vorgemerkte Nutzerwünsche für spätere Erweiterungen fest. TODO-Einträge sind keine bereits implementierten Funktionen und allein kein Auftrag zur sofortigen Umsetzung.

**Prüf- und Pflegepflicht für `STARTUP.md`:** Bei Änderungen an Setup, Abhängigkeiten, npm-Scripts, Datenquellen, Datenformat, Bedienabläufen, Speicherung, Backup, Build oder PWA die betroffenen Anleitungen im selben Änderungsschritt prüfen und aktualisieren. Befehle mit `package.json`, Pfade und Aussagen mit dem aktuellen Code abgleichen. Neue oder geänderte Features mit Auswirkungen auf die Nutzung dort erst nach ihrer Implementierung dokumentieren. README nur bei Änderungen an Übersicht, Schnellstart oder Verweisen anpassen; Agentenregeln weiterhin hier pflegen. Vor Abschluss prüfen, dass Links funktionieren und keine widersprüchlichen Anleitungen zurückbleiben.

Das ergänzende Qualitätswissen liegt in [CODE_QUALITY.md](CODE_QUALITY.md). Diese Datei vor Features, Fixes und Refactorings lesen und während der Arbeit pflegen; die verbindlichen Regeln dazu stehen im Abschnitt „Qualitätswissen und Findings“.

## Projekt und Scope

Studyly ist ein lokales Study Analytics Dashboard. Die vier Analyseansichten sind Overview, Module, Semester und Forecast; Einstellungen bündelt die lokale Datenverwaltung. Alle Ansichten verwenden dieselbe reaktive StudyData-Quelle. Eingecheckte TypeScript-Dateien liefern neutrale Beispiele; eine ignorierte lokale JSON-Datei kann eigene Standards bereitstellen.

Aktuell enthalten: Navigation, Leistungssuche, Semester-/Status-/Kategoriefilter, Tabellensortierung, UI-Leistungsverwaltung, bearbeitbares Studienprofil mit Semesterplanung, Semesteranalyse, Forecast-Modelle, lokal gespeichertes aktuelles Notenszenario, Bereichsübersicht und Zielnotenrechner sowie validierter JSON-Import, Export, manuelles JSON-Dateischreiben und Browser-Persistenz. Fehlende echte Bereichsleistungen nicht mit Demo-Daten auffüllen. Die Umsetzung ersetzt keine offizielle Prüfungsordnung.

Nicht Bestandteil des aktuellen Scopes: Backend, Datenbank, Supabase, Anmeldung, mehrere Nutzer/Studiengänge, AI, HohCampus API, Cloud-Synchronisation, CSV-Import sowie mehrere benannte Szenarien. Diese Funktionen nur bei einem ausdrücklichen Erweiterungsauftrag einführen.

Nutzerziel vom 11.10.2026: Das Dashboard soll für andere Studierende mit eigenen Studienstrukturen und Leistungen anpassbar sein. Haupt- und Unterbereiche frei konfigurieren, keine persönliche Studienstruktur als allgemein gültig voraussetzen. Nutzerauftrag vom 12.10.2026: Leistungen auf der Modulseite hinzufügen, bearbeiten und mit Bestätigung löschen; dieselbe validierte StudyData-Quelle und stabile Modul-IDs verwenden. Zusätzlich Studiendaten auf ausdrücklichen Klick in eine vom Nutzer ausgewählte JSON-Datei speichern. Im Profil Anzeigename, Studiengang, Abschluss, Hochschule, Regelstudienzeit, geplante Dauer, aktuelles Semester und Zielnote bearbeiten; Nutzerauftrag vom 15.10.2026: Auch Gesamt-ECTS, Haupt-/Unterbereiche, ihre Ziele und der Elternbereich sind unter Einstellungen im UI bearbeitbar; anschließend PWA-Installation ergänzen.

## Stack und Einstiegspunkte

- React 19, TypeScript 5.9, Vite 7, Tailwind CSS 4 über `@tailwindcss/vite`, Recharts 3, Lucide React, Vitest 4 und Playwright. Maßgeblich sind `package.json` und `package-lock.json`.
- `src/main.tsx`: React-Einstieg, `StrictMode`, globales Stylesheet.
- `src/App.tsx`: gemeinsamer Forecast-State, globale Suche, Profil-/Menüstatus und URL-Hash-Navigation (`overview`, `modules`, `semesters`, `forecast`, `settings`). Keine Router- oder State-Bibliothek vorhanden.
- `vite.config.ts`: React-/Tailwind-/PWA-Plugins, Vitest-Dateiauswahl und Aufteilung der Produktionsbundles. Dev-/Preview-Scripts binden an `127.0.0.1`.

| Pfad                                               | Verantwortung                                                                                 |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `src/context/StudyDataContext.tsx`                 | Gemeinsamer StudyData-State, Standarddaten und kontrollierter Datenwechsel                    |
| `src/context/PwaInstallContext.tsx`                | Gemeinsames Browserangebot, Installationsaktion und Sitzungsstatus                            |
| `src/data/modules.example.ts`                      | Neutrale Beispiel-Leistungen für die Standarddatenquelle                                      |
| `src/data/studyConfig.example.ts`                  | Neutrales Beispielprofil für die Standarddatenquelle                                          |
| `src/types/study.ts`                               | Datenmodell, Union-Typen, Status-/Kategorielabels, erlaubte Forecast-Noten                    |
| `src/utils/`                                       | Reine Berechnungen, Zahlenformatierung, Validierung und Speicherung                           |
| `src/utils/studyStructureCalculations.ts`          | Dynamische Leistungszahlen, Bereichsumfänge und Datenabdeckung                                |
| `src/hooks/useStudyAnalytics.ts`                   | Gemeinsame abgeleitete Dashboard-Kennzahlen                                                   |
| `src/hooks/useForecast.ts`                         | Annahmen, Zielnote, automatische Speicherung, Prognose und Szenariovergleich                  |
| `src/utils/forecastStorage.ts`                     | Validierter Browser-Speicher für das aktuelle Szenario                                        |
| `src/utils/semesterGradeCalculations.ts`           | ECTS-gewichtete Semesternoten als gemeinsame Basis für Recent Performance                     |
| `src/pages/`                                       | Zusammensetzung der vier Hauptansichten                                                       |
| `src/components/cards/`                            | `Panel`, `StatCard`, `ProgressBar`                                                            |
| `src/components/charts/StudyCharts.tsx`            | Wiederverwendbare Recharts-Diagramme                                                          |
| `src/components/forecast/`                         | `ForecastTable`, `TargetCalculator`                                                           |
| `src/components/tables/`                           | `StatusBadge`                                                                                 |
| `src/components/layout/`                           | Sidebar, Header, Studienprofil-Dialog                                                         |
| `src/styles.css`                                   | Tailwind-Themetokens, gemeinsame CSS-Klassen und responsive Regeln                            |
| `public/`                                          | Favicon und PWA-Icons in `icons/icon-192.png` und `icons/icon-512.png`                        |
| `src/components/layout/PwaStatus.tsx`              | Installationsangebot, Offline-Bereitschaft, Update-Auswahl und Fehlerhinweise                 |
| `src/components/settings/StudyStructureEditor.tsx` | Validierter Editor für Gesamtumfang, Haupt- und Unterbereiche                                 |
| `tests/unit/`                                      | Unit-, SSR- und Client-Tests, nach Komponenten, Hooks, Seiten, Context und Utilities geordnet |
| `tests/fixtures/`                                  | Gemeinsame synthetische Testdaten, unabhängig vom Produktionscode                             |
| `tests/e2e/`, `playwright.config.ts`               | Isolierte Edge-Tests des Produktionsstands                                                    |
| `CODE_QUALITY.md`                                  | Konkrete Findings, wiederkehrende Fehlerbilder, Gegenmaßnahmen und offene Prüflücken          |

## Datenmodell und Datenpflege

Die vorhandenen Typen aus `src/types/study.ts` wiederverwenden:

- `StudyModule`: Pflichtfelder `id`, `name`, `ects`, `category`, `status`, `grading`; optional `code`, `grade`, `examType`, `semester`, `compulsoryArea`.
- `GradingType`: `graded`, `ungraded`, `unknown`. Fehlende Note bei einer benoteten Leistung ist nicht dasselbe wie eine dauerhaft unbenotete Leistung.
- `ModuleStatus`: `planned`, `current`, `passed`, `failed`.
- `ModuleCategory` ist ein frei benannter, nicht leerer String, der exakt einen eigenen Schlüssel von `studyConfig.ectsStructure` benennt. Die bisherigen Schlüssel `compulsory`, `elective`, `freeElective`, `project`, `thesis` bleiben gültig, sind aber weder vorgeschrieben noch vollständig aufzuzählen. Sichtbare Bereichsnamen über `getCategoryLabel` aus `src/utils/studyLabels.ts` beziehen; `legacyCategoryLabels` dient ausschließlich der kompatiblen Anzeige alter Schlüssel. Statuslabels weiterhin über `statusLabels` beziehen.
- `StudyConfig`: Profilangaben, `totalEcts`, `regularSemesters`, `plannedSemesters`, `currentSemester`, `targetGrade`, `ectsStructure` und optional `compulsoryStructure`/`compulsoryCategory`. Regelstudienzeit und persönlich geplante Studiendauer sind frei konfigurierbar; Semesterfortschritt und ECTS-Planwert pro Semester verwenden die geplante Dauer. Beide Zeitangaben im Profil getrennt anzeigen. Hauptbereichsziele zentral als `Record<string, number>` in `ectsStructure` pflegen: frei benannte Bereiche mit nicht negativen endlichen ECTS-Zielen, zusammen `totalEcts`. Nicht benötigte Bereiche dürfen entfallen oder 0 ECTS haben. Filter und Anzeigen aus der aktuellen Struktur ableiten, keine feste Bereichsliste oder persönliche Umfangsregel verwenden.
- Unterbereiche sind optional und frei benennbar: `compulsoryStructure` ist bei Angabe ein `Record<string, number>` mit nicht leeren Namen und nicht negativen endlichen ECTS-Zielen. Sie ergeben zusammen das Ziel des über `compulsoryCategory` zugeordneten Hauptbereichs; ohne Elternangabe gilt zur Kompatibilität `compulsory`. Die Elternkategorie muss ein eigener definierter Schlüssel in `ectsStructure` sein. Ohne Unterstruktur keinen leeren Block anzeigen und keine Standardunterteilung ergänzen. `compulsoryArea` ist optionaler nicht leerer Text; bei vorhandener Struktur muss er exakt einen eigenen Schlüssel benennen, ohne Struktur ist die Textzuordnung erlaubt. Alte Unterbereichsschlüssel behalten über `legacyCompulsoryAreaLabels` nur ihre bisherigen Anzeigenamen. Dynamische Schlüssel mit `Object.hasOwn` statt geerbten Eigenschaften prüfen. Unterbereiche verändern keine GPA-, Forecast- oder Abschlussfreigaberegeln. Private lokale Daten und ältere Backups müssen erhalten bleiben.
- Beim Kategorienfilter darf der technische Wert für „Alle Kategorien“ mit keinem gültigen eigenen Bereich kollidieren; der leere String ist dafür reserviert und als Bereichsname ungültig. Nach Datenwechsel einen nicht mehr vorhandenen Bereich nicht weiter als aktiven Filter verwenden. Beim Umbenennen eines Bereichs auch seine Modulzuordnungen und gegebenenfalls `compulsoryCategory` anpassen; Modul-IDs erhalten.
- Semester sind abgeleitete Datensätze aus `calculateSemesterStats`, keine separat gepflegte Datenquelle. Sie enthalten Semester-/kumulierte Note, bestandene/kumulierte ECTS und Modulzahlen. Die Reihe umfasst mindestens die geplante Studiendauer und das aktuelle Semester; spätere tatsächliche Modulsemester bleiben enthalten.
- `ForecastGrades` ist `Record<string, number>` mit Modul-ID als Schlüssel. `TargetResult` beschreibt die Zustände des Zielrechners.

Echte Leistungen und die freigegebenen Profilfelder über validierte UI-Editoren, JSON-Import oder die ignorierte `src/data/study-data.local.json` pflegen; Bereichsdefinitionen und ECTS-Ziele über den validierten Struktur-Editor oder JSON. Profiländerungen erhalten Module, IDs, Semesterzuordnungen und Bereichsstrukturen. Semesterangaben sind positive ganze Zahlen; das aktuelle Semester darf die geplante Dauer überschreiten. Das Dokument verwendet Version 1 gemäß `docs/STUDY_DATA_FORMAT.md`. Die Standarddatenquelle importiert die öffentlichen `.example.ts`-Vorlagen direkt; keine zusätzlichen Weiterleitungsdateien `modules.ts` oder `studyConfig.ts` anlegen. Jede Zeile ist genau eine Leistung; keine festen Gesamtzahlen oder künstlichen 6-ECTS-Zeilen. IDs müssen eindeutig und stabil sein; positive endliche ECTS und, soweit bekannt, positive ganzzahlige Semester verwenden. Unbekannte Semester bleiben leer. `grading` explizit setzen; unbenotete Leistungen erhalten keine Note. Status ist unabhängig von `grade`; abgeschlossene unbenotete Leistungen sind möglich.

Unbenotete Praktika und noch ausstehende Noten ausdrücklich unterscheiden. Abschlussprojekt und Bachelorarbeit bleiben getrennte Leistungen mit ihren jeweils konfigurierten ECTS und tatsächlichen Semesterzuordnungen. Fehlende Leistungen und nicht bestätigte Module nicht erfinden.

`currentSemester` ist eine explizite Konfiguration und wird nicht aus dem höchsten Modulsemester geraten. Optional bestimmt `semesterSchedule` mit Modus, manuellem Rückfallwert und persönlichen Datumszeiträumen das aktuelle Semester zentral im StudyData-Layer. Grenztage sind inklusive; in Lücken und außerhalb der Zeiträume gilt der manuelle Rückfallwert. Lokale Kalendertage statt UTC-Tage verwenden; Module und ihre Semester unverändert erhalten. Persönliche Daten niemals in öffentliche Vorlagen, Komponenten, Testfixtures oder Logs kopieren. Vor Commits prüfen, dass `src/data/study-data.local.json` und exportierte Backups ignoriert sind. Ein Build mit lokaler Standarddatei enthält deren Daten: solche Builds nicht öffentlich hosten. Vor einer Veröffentlichung auch die bestehende Git-Historie prüfen; sie wird nur nach ausdrücklicher Freigabe bereinigt.

**Keine Dashboard-Kennzahlen hardcoden:** GPA, ECTS, Fortschritt, Modulzahlen, Semesterdurchschnitte, Trends, Prognosen und Zielrechner-Ergebnisse müssen aus Daten/Konfiguration abgeleitet werden. Beispielwerte aus Designvorlagen sind keine Datenquelle. Eine Änderung an Studiendaten darf keine manuelle Anpassung derselben Kennzahl auf mehreren Seiten erfordern.

## Berechnungsregeln

Die folgenden Regeln beschreiben die aktuelle Implementierung, keine verbindliche Hochschulregel:

- GPA: `Summe(Note × ECTS) / Summe(ECTS der gültig benoteten Leistungen)`. `isValidGrade` akzeptiert endliche Noten von 1,0 bis 5,0; `getGradedModules` verlangt `grading: 'graded'` und positive endliche ECTS. Ohne solche Leistungen liefert der Schnitt `null`.
- Gültige tatsächliche Noten ausdrücklich benoteter Leistungen zählen einschließlich 5,0 und unabhängig vom Status. `ungraded`/`unknown` niemals verrechnen, selbst wenn versehentlich eine Note gesetzt wurde. Keine stillen Ausschlüsse für Fehlversuche, Kategorien oder Abschlussarbeiten ergänzen.
- `calculateSemesterGpa` und `calculateCategoryGpa` filtern die Moduldaten und verwenden dieselbe Gewichtungslogik. Kumulierte Noten berücksichtigen die Module bis einschließlich des jeweiligen Semesters.
- ECTS werden nach explizitem Status gezählt. Nur `passed` zählt als abgeschlossen; eine fehlende Note verhindert den ECTS-Erwerb nicht. `current`, `planned` und `failed` liefern keinen abgeschlossenen Fortschritt.
- „ECTS nach Status“ verwendet den gesamten Studienumfang als Bezugswert und ergänzt fehlende erfasste ECTS als Anzeigeanteil „Noch nicht erfasst“, ohne eine Leistung oder einen neuen Modulstatus anzulegen. Die ganzzahligen Anzeigeprozente werden nach größten Nachkommaresten auf die gerundete Gesamtsumme abgestimmt (100 % bei gültigem Ziel ohne Übererfassung). Rohanteile und ECTS nicht verändern; überzählige ECTS ausdrücklich anzeigen statt auf 100 % normalisieren.
- Verbleibende ECTS: `max(0, totalEcts − completedEcts)`. Fortschritt: `completedEcts / totalEcts × 100`, auf maximal 100 % begrenzt; bei einem nicht positiven Gesamtziel 0 %.
- Der Gesamtschnitt ist ECTS-gewichtet. `averageSemesterGrade` ist der arithmetische Mittelwert der benoteten Semesterschnitte. `averageSemesterEcts` zählt abgeschlossene ECTS mit bekannter Semesterzuordnung bis zum aktuellen Semester und teilt durch `currentSemester`, einschließlich unbenoteter Leistungen. Diese Bezugsgrößen bei Änderungen ausdrücklich beachten.
- Intern nicht runden. Rundung erfolgt ausschließlich bei der Anzeige.

### Forecast und Zielrechner

- `getOpenModules` liefert offene `current`/`planned`-Leistungen; `getForecastModules` wählt daraus ausschließlich `grading: 'graded'` ohne gültige tatsächliche Note. Unbenotete Leistungen bleiben ohne Dropdown mit „Nur ECTS“ sichtbar. Ungeklärte Benotungen nicht automatisch als benotet behandeln. Fehlgeschlagene Wiederholungsprüfungen werden nicht automatisch simuliert.
- Prognose: gültige tatsächliche benotete Module plus Kopien der offenen Module mit angenommenen Noten. Echte Noten niemals überschreiben oder Module doppelt zählen. Forecast-Noten sind die Optionen aus `gradeOptions` (1,0 bis 4,0); ungültige Annahmen werden nicht verrechnet.
- `useForecast` hält Annahmen und Zielnote gemeinsam in React-State. Der Hook wird in `App.tsx` aufgerufen, damit Seitenwechsel Szenarien erhalten. Das aktuelle Szenario wird automatisch unter `studyly.forecast.v1` im Browser-`localStorage` gespeichert und beim Öffnen validiert wiederhergestellt. Nur aktuell offene benotete Modul-IDs berücksichtigen; neue Module erhalten Standards. Zielnoten müssen endlich und zwischen 1,0 und 4,0 liegen, Annahmen aus `gradeOptions` stammen. Ungültige Zielnoten überschreiben keinen gespeicherten Stand. Speicherfehler abfangen und im Forecast anzeigen. Zurücksetzen speichert die Ausgangsannahmen und die aktuelle konfigurierte Standardzielnote. Keine Mutationen von `modules`, keine echten Leistungsdaten im Forecast-Speicher. Studiendaten werden separat zentral gespeichert. Speicher ist an Browser und Adresse einschließlich Port gebunden.
- Die anfänglichen 1,3-/1,7-Annahmen sind illustrative Defaults. Best Case setzt dieselben offenen Module auf 1,0, Worst Case auf 4,0; Realistisch verwendet die Auswahl. Keine willkürlichen Diagrammwerte.
- Nutzerentscheidung vom 11.10.2026: Zusätzlichen historischen Trend und kumulierten Notenschnitt mit ECTS-Achse aus Forecast entfernen. Der Modellvergleich umfasst nur manuelles Szenario, aktuellen Schnitt, letzte Semester und Monte-Carlo-Median. Fehlende Werte bleiben `null`, keine frei gewichtete Mischung. Notenverlauf in Overview und ECTS-Verlauf auf der Semesterseite bleiben erhalten.
- Forecast-Datenbasis über `getForecastDataQuality` aus gültigen tatsächlichen benoteten Leistungen ableiten: unter 6 sehr gering, 6–9 gering, 10–14 brauchbar, 15–20 gut, ab 21 sehr gut. Diese Anzahlbewertung niemals als statistische Konfidenz oder Prognoseverlässlichkeit ausgeben.
- Recent Performance verwendet alle gültigen benoteten Leistungen aus den letzten zwei Semestern mit Noten vor `currentSemester`, gemeinsam nach ECTS gewichtet. Nutzerentscheidung: Ausstehende Noten schließen ein vergangenes Semester nicht aus. Bei weniger Semesterbasis alle verfügbaren verwenden, ohne Basis `null`.
- Monte Carlo: 10.000 unabhängige Ziehungen je offener benoteter Leistung aus gültigen historischen Modulnoten, gleichverteilt über Einträge. Tatsächliche ECTS gewichten; unbenotete/ungeklärte Leistungen auslassen. Ab 6 vorhandenen Noten, bei 6–9 warnen. Zufallsfunktion injizierbar halten, Quantile linear interpolieren. Profilziel `studyConfig.targetGrade` verwenden und von der manuellen Szenario-Zielnote unterscheiden. Modellanteile nicht als reale Abschlusswahrscheinlichkeit ausgeben.
- Einzelmodul-Einfluss: Unterschied zum tatsächlichen GPA, wenn nur dieses Modul hinzugefügt wird. Diese Einflüsse sind nicht addierbar; die Gesamtänderung separat berechnen.
- Zielrechner: `(target × (gradedEcts + futureGradedEcts) − currentGpa × gradedEcts) / futureGradedEcts`. Benotete tatsächliche ECTS und simulierte offene ECTS verwenden, nicht pauschal alle noch für den Abschluss fehlenden ECTS.
- Unbenotete bestandene Leistungen sind keine benoteten ECTS. Für eine vollständige Abschlussprognose müssen alle vorgesehenen benoteten Leistungen in der Datenquelle stehen.
- Bereichsziele, erfasste ECTS und abgeschlossene ECTS unterscheiden. Bei fehlenden Bereichsleistungen oder ungeklärter Benotung nur einen Forecast der erfassten Noten zeigen und die vollständige Zielrechnung zurückhalten. Keine fiktive Restnote zur Auffüllung des Gesamtziels verwenden.
- Sonderfälle erhalten: ungültige Eingaben, keine bisherigen Noten, keine verbleibenden benoteten ECTS, unerreichbares Ziel unter 1,0, mit 4,0 abgesichertes Ziel und bereits erreichtes Ziel. `null` nicht als tatsächliche Note 0 anzeigen.

## Code- und Komponenten-Konventionen

- Änderungen lokal halten. Vor neuen Komponenten, Hooks oder Utilities prüfen, ob eine passende Abstraktion existiert. Keine großen Refactorings oder zusätzlichen Dependencies ohne konkreten Nutzen für den Auftrag.
- Fachliche Berechnungen als reine, nicht mutierende Funktionen in passende Dateien unter `src/utils/` legen. Gemeinsame Kennzahlen über `useStudyAnalytics`, Forecast-State über `useForecast` beziehen. Keine parallelen Formeln pro Seite. Suche, Filter, Sortierung und einfache Darstellungsauswahl dürfen in den zugehörigen UI-Komponenten bleiben.
- Alle Laufzeitdaten über `useStudyData` aus `StudyDataProvider` beziehen. Direkte Imports aus `modules.example.ts`/`studyConfig.example.ts` gehören ausschließlich in die Standarddatenquelle und gezielte Datentests. Keine beim Modulimport berechneten Forecast-Arrays. Datenwechsel aktualisieren auch Monte Carlo, Profil und Semester; Annahmen auf aktuelle offene IDs abgleichen und das neue Profilziel übernehmen. Provider muss alle Verbraucher umschließen.
- Import-/Speicherdaten an der Eingangsgrenze ausschließlich über `parseStudyDataDocument` oder `validateStudyDataDocument` prüfen. Version 1 benötigt vollständige Konfiguration, eindeutige IDs und bekannte Felder. Keine stillen Korrekturen; unvollständige Leistungserfassung ist erlaubt. Unbenotete/ungeklärte Leistungen mit Note zurückweisen. Schema und Regeln stehen in `docs/STUDY_DATA_FORMAT.md`.
- Studiendaten zentral im StudyData-Layer unter `studyly.study-data.v1` speichern. Beim Start gültigen Speicherstand vor Standarddaten verwenden. Bei ungültigem Stand Standards anzeigen, den alten Speicher aber nicht automatisch überschreiben. Speicherstatus sichtbar machen; bei Schreibfehler bleiben Änderungen im Arbeitsspeicher nutzbar. Komponenten dürfen keine eigenen Studiendaten-Speicherzugriffe haben.
- Direktes JSON-Dateischreiben ausschließlich nach Nutzerklick und expliziter Dateiauswahl über die File System Access API. Keine Pfade automatisch beschreiben, kein Autosave in Dateien und keine persistenten Datei-Handles. Sitzungshandle zentral im StudyData-Layer halten, vor Folgeschreiben den letzten Dateiinhalt vergleichen, externe Änderungen nicht überschreiben und Fehler sichtbar melden. Dateischreiben ist unabhängig vom Browser-Speicher; der Download-Export bleibt als Fallback erhalten.
- Datenreset verlangt eine ausdrückliche zweite Bestätigung. Nur Studiendaten- und Forecast-Schlüssel löschen, niemals `localStorage.clear()` in Produktionscode. Standards und Szenarioannahmen gemeinsam zurücksetzen, auch wenn Modul-IDs identisch bleiben. Die interne Reset-Revision gehört nicht ins JSON-Backup. Fehlgeschlagenes Löschen sichtbar melden und geladene Daten erhalten.
- Funktionale React-Komponenten verwenden. Komponenten/Seiten in PascalCase, Hooks mit `use`-Präfix, Utility-/Datendateien in camelCase. Vorhandene benannte Exporte und den Default-Export von `App` respektieren.
- TypeScript strikt halten: `strict`, ungenutzte Variablen/Parameter und Switch-Fallthrough werden geprüft. `any` vermeiden; vorhandene Interfaces, Union-Typen und gegebenenfalls `ReturnType` wiederverwenden. Typimporte mit `import type`. Fehlende Werte explizit behandeln, keine unbegründeten Assertions.
- Formatierung über Prettier und `.prettierrc.json`: zwei Leerzeichen, einfache Anführungszeichen in TypeScript, Semikolons und Richtbreite 100 Zeichen. Verschachtelte Daten lesbar mehrzeilig schreiben; `objectWrap: preserve` erhält bewusst gesetzte Objektumbrüche. `npm run format` formatiert, `npm run format:check` prüft. Relative Imports erhalten; keine Alias- oder Framework-Migration als Nebenänderung. Private Dateien und generierte Artefakte gemäß `.prettierignore` nicht durch pauschale Formatierung bearbeiten.
- Alle automatisierten Tests unter `tests/` ablegen: `unit/` spiegelt die Bereiche des Quellcodes, `e2e/` enthält Browser-Specs, `fixtures/` gemeinsame synthetische Daten. Produktionscode importiert niemals Testfixtures. Bei Dateiumzügen relative Imports, dynamische Imports, Mock-Pfade und deren Exportnamen gemeinsam prüfen; Test-Runner und TypeScript müssen die neuen Pfade einschließen.
- Wiederverwendbare UI-Bausteine nutzen, insbesondere `Panel`, `StatCard`, `ProgressBar`, `StatusBadge` und `ForecastTable`. Bestehende Such-/Sortier-/Filterfunktionen erhalten; fehlende Noten werden beim Sortieren zuletzt angezeigt.

## UI, Design und Charts

- UI-Texte Deutsch; Navigationstitel `Overview`, `Module` und `Forecast` bleiben bestehen. Wenn Sonderleistungen mitgezählt werden, „Leistungen“/„Abgeschlossene Leistungen“ verwenden. Interne Namen dürfen Englisch sein.
- Palette: Hintergrund `#F4F5F6`, Karten `#FFFFFF`, Primärakzent `#5A738E`, Zweitakzent `#D0B8A8`, Haupttext derzeit `#24374D`. Bestehende gedämpfte Blau-/Sandtöne sowie dezente grüne Statusfarben wiederverwenden.
- Styling liegt überwiegend in gemeinsamen CSS-Klassen in `src/styles.css`, ergänzt um Tailwind-`@theme`-Tokens. Kein vorhandenes CSS pauschal in Utilities oder ein neues Designsystem umschreiben.
- Ruhige Sans-Serif-Typografie, konsistente Abstände, abgerundete Karten, dezente Borders/Schatten. Keine knalligen Farben, starken Gradients oder unnötigen Animationen. Lucide für Icons verwenden.
- Desktop hat Priorität; responsive Grids, mobile Sidebar, Tabellen-Scrolling und vorhandene Breakpoints erhalten. Tastaturbedienung, Fokuszustände, `aria`-Beschriftungen, aktive Navigation, Dialogverhalten und Empty States berücksichtigen.
- Zahlen über `src/utils/format.ts` ausgeben: `formatGrade`, `formatNumber`, `formatPercent`, `formatDelta`, `formatSemester`. Noten mit zwei Dezimalstellen und Komma, fehlende Noten als „–“. Die Forecast-Auswahloptionen zeigen bewusst eine Dezimalstelle.
- Recharts-Komponenten in `StudyCharts.tsx` nutzen/ergänzen. Diagramme erhalten Daten per Props; keine unabhängige Berechnungslogik im Chart. `ResponsiveContainer` braucht einen Container mit definierter Höhe.
- Kleinere deutsche Noten sind besser. Trendtexte und Hinweise müssen das korrekt vermitteln. Notenverlauf = kumulierter GPA, Semesterbalken = Semester-GPA, ECTS-Verlauf = kumulierte bestandene ECTS. Unbenotete Semester haben keinen Notenbalken.
- Achsen, Legenden, Einheiten und Tooltips verständlich und deutsch formatieren. Notencharts bilden auch die gültige Note 5,0 ab. Keine fehlenden Werte als Nullnote darstellen. Alle geplanten Semester auf den Achsen berücksichtigen; der Notenverlauf endet beim letzten benoteten Semester. Semester aus Konfiguration und Daten ableiten; keine feste Anzahl Semesterkarten voraussetzen.
- Dezente Raster, Ziel-Referenzlinie, vorhandene Farbzuordnung und `isAnimationActive={false}` respektieren. Szenarien immer auf gleicher Modul-/ECTS-Basis vergleichen.

## Tests und Validierung

Einrichtung, lokale Entwicklung und die vollständige Befehlsübersicht stehen in [STARTUP.md](STARTUP.md). Die folgenden Prüfkommandos im Root ausführen; unter Windows PowerShell bei blockierter `npm.ps1` die entsprechenden `npm.cmd`-Befehle verwenden. Keine Änderung der Ausführungsrichtlinie erforderlich.

| Zweck                                            | Befehl                 |
| ------------------------------------------------ | ---------------------- |
| TypeScript                                       | `npm run typecheck`    |
| ESLint                                           | `npm run lint`         |
| Automatische Lint-Korrekturen                    | `npm run lint:fix`     |
| Code formatieren                                 | `npm run format`       |
| Formatierung prüfen                              | `npm run format:check` |
| Unit Tests einmalig                              | `npm test`             |
| Test-Watch-Modus                                 | `npm run test:watch`   |
| Produktionsbuild einschließlich TypeScript       | `npm run build`        |
| PWA-/Browser-Tests inklusive neutralem Testbuild | `npm run test:e2e`     |

ESLint verwendet `eslint.config.js`: empfohlene JavaScript-/TypeScript-Regeln, Typimporte und die React-Regeln für Hook-Aufrufe und vollständige Abhängigkeiten. Quellcode, Tests und Konfigurationen werden geprüft; generierte Artefakte und private Daten bleiben ausgeschlossen. Compiler-spezifische React-Regeln sind nicht aktiviert. `npm run lint` muss ohne Fehler oder Warnungen durchlaufen. Automatische Korrekturen anschließend prüfen; Regeln nicht pauschal abschalten, um Befunde zu verdecken. `dist/` und `node_modules/` sind generiert und werden nicht manuell bearbeitet.

Vitest-Tests liegen in `tests/unit/utils/calculations.test.ts`: Gewichtung, gültige/fehlende Noten, Semester-/Kategorie-GPA, ECTS/Status einschließlich vollständiger Prozentverteilung, Forecast ohne Datenmutation, Szenarien und Zielrechner-Grenzfälle. `tests/unit/pages/ModulesPage.test.tsx` prüft die gerenderte ECTS-Verteilung mit synthetischen Daten über React-SSR. Geänderte Fachlogik mit gezielten Normal- und Randfalltests absichern. Bestehende Tests nicht löschen oder deaktivieren, um Fehler zu verdecken.

`tests/unit/utils/forecastStorage.test.ts` prüft Speicherung, Validierung, Zurücksetzen, Datenänderungen und Speicherfehler. `tests/unit/hooks/useForecast.test.tsx` prüft die Wiederherstellung beim Rendern und den Einfluss gespeicherter Annahmen auf die Prognose. Dafür synthetische Leistungsdaten und einen isolierten Speicher verwenden; keine echten Browserdaten in Tests lesen oder überschreiben.

**Testpflicht für neue Funktionalität:** Jede neue atomare, eigenständig prüfbare Funktion sowie neue oder geänderte Logik in Utilities, Hooks, Komponenten und Nutzerabläufen braucht neue automatisierte Testfälle im selben Änderungsschritt. Das bloße Ausführen bestehender Tests genügt nicht. Tests prüfen das erwartete Verhalten mit aussagekräftigen Eingaben und Ergebnissen sowie relevanten Rand- und Fehlerfällen; sie dürfen nicht nur die Implementierung nachbauen. Für Bugfixes einen Regressionstest ergänzen, der den ursprünglichen Fehler nachweist. Je nach Verantwortung Unit- oder Integrationstests verwenden und die betroffenen Tests vor Abschluss erfolgreich ausführen.

Produktive Daten werden auf eindeutige IDs, Bereichsgrenzen und bestätigte Sonderleistungen geprüft, nicht auf einen festgeschriebenen GPA oder eine feste Gesamtleistungszahl. Eine unvollständige Liste darf weniger als die konfigurierten ECTS enthalten. Synthetische Testfixtures prüfen Rechenfälle ohne persönliche Noten zu duplizieren. SSR-Renderprüfungen brauchen keinen Browser. Client-Tests nutzen gezielt `// @vitest-environment jsdom`, React `act` und `createRoot`; sie prüfen Effects, Eingaben und Speicherabläufe, ersetzen aber keine visuelle Prüfung in einem echten Browser.

PWA nur im Produktionsbuild aktivieren, nicht im Entwicklungsserver. HTML, CSS, JavaScript und lokale Icons gemeinsam precachen; keine externen Laufzeit-Caches hinzufügen. Updates über `PwaStatus` ausdrücklich aktivieren lassen und veraltete Caches bereinigen. Browser-Tests verwenden `dist-e2e/` (Build-Modus `test`, ohne private Standards), installiertes Edge, exklusive Testadresse auf Port 4175 und eigene nicht persistente Kontexte; niemals vorhandene Nutzerprofile oder Browserdaten zurücksetzen. Vitest führt nur `tests/unit/**/*.test.{ts,tsx}` aus, Playwright separat `tests/e2e/`. TypeScript und ESLint prüfen Quellcode und alle Testbereiche.

Nach Codeänderungen Prettier-Check, ESLint, relevante Tests und TypeScript ausführen, bei größeren bzw. buildrelevanten Änderungen zusätzlich den Build. UI-Änderungen, sofern ein Browser verfügbar ist, auf Desktop und schmalem Viewport prüfen. Fehlgeschlagene Checks beheben oder konkrete verbleibende Probleme nennen; eine nicht ausgeführte Sichtprüfung nicht als erfolgreich melden. Für reine Dokumentationsänderungen genügt ein Inhalts-, Pfad- und Script-Abgleich.

## Qualitätswissen und Findings

- **Prüfpflicht:** Vor neuen Features, Bugfixes, Refactorings sowie Änderungen an Datenmodell, Berechnungen oder UI `CODE_QUALITY.md` lesen. Relevante Einträge am aktuellen Code und an den vorhandenen Tests prüfen und ihre Gegenmaßnahmen in Umsetzung und Testplanung berücksichtigen. Auch behobene oder abgesicherte Fehlerbilder beachten, damit sie nicht erneut auftreten.
- **Pflegepflicht:** Sobald ein konkreter Fehler, ein wiederkehrendes Fehlermuster, eine relevante Qualitäts- oder Testlücke oder eine hilfreiche technische Erkenntnis auffällt, den Befund im selben Arbeitsgang in `CODE_QUALITY.md` dokumentieren. Das gilt auch für bereits während der Aufgabe behobene Probleme. Bereits vorhandene Befunde aktualisieren statt doppelte Einträge anzulegen.
- **Nachvollziehbarkeit:** Jeder Eintrag erhält eine stabile `CQ-...`-ID, Datum, Status, betroffene Stellen, Beobachtung mit Beleg oder Reproduktionsschritten, Auswirkung, Gegenmaßnahme und passende Prüfungen. Konkrete Dateipfade und Testfälle nennen; keine vollständigen Logs oder persönlichen Leistungsdaten kopieren.
- **Evidenz und Status:** Beobachtete Fehler von Vermutungen unterscheiden. Unbestätigte Befunde als `Verdacht` kennzeichnen und den noch nötigen Nachweis nennen. `Behoben` nur nach tatsächlicher Korrektur und passender erfolgreicher Prüfung verwenden; vorhandene Tests allein sind kein Nachweis eines gerade ausgeführten Checks. Veraltete Erkenntnisse berichtigen oder mit Begründung als `Überholt` markieren.
- **Abschlussprüfung:** Vor Abschluss einer Änderung prüfen, ob neue Erkenntnisse fehlen und ob betroffene Findings samt Status, Gegenmaßnahmen und Prüfnachweisen noch aktuell sind. Bei neuen oder weiterhin relevanten offenen Findings deren IDs im Abschluss nennen. Ohne neue Erkenntnis keine künstlichen Einträge erzeugen.
- Findings außerhalb des aktuellen Auftrags dokumentieren und als offen führen. Das Qualitätsprotokoll ist kein Auftrag für zusätzliche Umbauten; Änderungen bleiben im autorisierten Scope. `AGENTS.md` enthält Arbeitsregeln, `CODE_QUALITY.md` die konkreten Befunde und Erfahrungen.

## Versionierung

- `package.json` ist die maßgebliche Quelle der App-Version. Bei Versionsänderungen `package-lock.json` im selben Commit synchron aktualisieren, einschließlich der Version an der Wurzel und des eigenen Paketeintrags. Sichtbare Versionsanzeigen aus `package.json` beziehen; keine unabhängig gepflegten Versionsstrings ergänzen.
- Semantic Versioning verwenden: `patch` für kompatible Fehlerkorrekturen, `minor` für kompatible neue Funktionen und `major` für inkompatible Änderungen. Mehrere Commits dürfen einen gemeinsamen Release bilden; nicht jeden Commit einzeln versionieren.
- Bei einem Release-Auftrag oder ausdrücklichen Versionsauftrag die passende App-Version aktualisieren. Bei sonstigen funktionalen Änderungen prüfen, ob für den nächsten Release eine Versionsanhebung sinnvoll ist, und die Empfehlung im Abschluss nennen. Reine Dokumentations- oder Formatierungsänderungen erfordern keine neue Version.
- Die JSON-Datenformatversion separat von der App-Version behandeln. Sie nur bei einer entsprechenden Schemaänderung mit geregelter Kompatibilität beziehungsweise ausdrücklich implementierter Migration ändern; neue UI-Funktionen allein erfordern keine neue Datenformatversion. Bestehende lokale Daten und Backups erhalten.

## Arbeitsablauf und sichtbares Task-Tracking

**Verbindliche Reihenfolge für Änderungen und Features: Planung → Implementierung → Tests/Validierung → Commit → GitHub-Push.** Den Umfang und die passenden Prüfungen vor der Umsetzung festlegen. Neue Tests gehören gemäß Testpflicht zur Implementierung; vor dem Commit müssen die erforderlichen Checks erfolgreich sein. Für reine Dokumentationsänderungen genügt der oben beschriebene Inhalts-, Pfad- und Script-Abgleich.

Commits verwenden **Conventional Commits** im Format `type(scope): kurze Beschreibung`; der Scope ist optional. Passende Typen sind beispielsweise `feat`, `fix`, `refactor`, `test`, `docs` und `chore`, etwa `feat(forecast): persist grade assumptions` oder `docs: clarify contribution workflow`. Zusammengehörige Änderungen gezielt committen; fremde Nutzeränderungen, private Daten und generierte Dateien nicht aufnehmen.

Abgeschlossene, geprüfte Änderungen anschließend auf den bestehenden Branch zum konfigurierten GitHub-Remote pushen. Die bestehende Nutzerfreigabe für reguläre Commits und Pushes gilt weiter; dafür nicht erneut nachfragen. Eine ausdrückliche Anweisung wie „nicht pushen“, ein Pausenwunsch oder ein abweichender Zielbranch hat Vorrang. Keine Historie umschreiben und keinen Force-Push ohne gesonderte ausdrückliche Freigabe. Bei fehlgeschlagenen Checks oder blockiertem Push den konkreten offenen Schritt melden und keinen erfolgreichen Abschluss behaupten.

1. Betroffene Dateien, vorhandene Abstraktionen, README und `CODE_QUALITY.md` lesen; bei Einrichtung oder betroffenen Nutzungsabläufen auch die relevanten Abschnitte in `STARTUP.md` und gegebenenfalls die Datenformat-Dokumentation lesen. Relevante Findings prüfen und Nutzeränderungen erhalten.
2. Bei mindestens zwei klar getrennten Arbeitsschritten **vor Beginn der Implementierung eine kurze sichtbare To-do-Liste im Chat** erstellen. Für eine triviale Einzeländerung keine Liste.
3. Normalerweise nur einen Punkt aktiv bearbeiten. Vor einem größeren Arbeitsschritt dessen Namen sichtbar nennen, beispielsweise `Aktuell: Forecast-Berechnung anpassen`.
4. Sobald ein Punkt tatsächlich vollständig erledigt ist, die Liste sofort mit `[x]` aktualisieren. Keine vorzeitigen Abschlussmarkierungen. Bei Scope-Änderungen die Liste sichtbar anpassen.
5. Änderungen gezielt umsetzen, passende Checks durchführen und Fehler behandeln. Task-Updates an sinnvollen Arbeitsschritten ausrichten, nicht an jedem Terminalbefehl oder jeder Dateiänderung.
6. Neue Erkenntnisse und betroffene Findings in `CODE_QUALITY.md` nach den Pflegepflichten aktualisieren. `STARTUP.md` gemäß Prüf- und Pflegepflicht abgleichen; bei Datenformatänderungen zusätzlich `docs/STUDY_DATA_FORMAT.md`, bei geänderten Arbeits- oder Fachregeln diese Datei aktualisieren. README als kurzen Einstieg erhalten und nur Übersicht, Schnellstart oder Verweise anpassen.
7. Nach erfolgreicher Validierung den Diff und die aufzunehmenden Dateien prüfen, mit Conventional Commits committen und regulär nach GitHub pushen, sofern keine abweichende Nutzeranweisung vorliegt. Push-Ergebnis und Synchronisation mit dem Remote prüfen.
8. Abschließend kurz Änderungen, Validierung sowie Commit- und Push-Stand bestätigen; bei mehrstufigen Aufgaben erledigte Tasks und ausdrücklich noch offene Punkte nennen.

Beispiel für die sichtbare Liste:

```markdown
- [x] Bestehende Berechnung analysieren
- [ ] Utility und gezielte Tests anpassen
- [ ] Relevante Checks ausführen
```

## Fachliche Rückfragen und Erweiterungen

Technische Entscheidungen innerhalb der bestehenden Architektur selbstständig treffen. Ohne ausdrücklichen Änderungsauftrag keine grundlegende Stack-/Architektur-/Designumstellung, neuen externen Dienst oder dauerhafte Datenhaltung einführen; keine echten Studiendaten überschreiben.

Unbekannte Prüfungsregeln **vor einer davon abhängigen Umsetzung klären**: Behandlung von Fehlversuchen/Wiederholungen, besondere Gewichtung der Bachelorarbeit, unbenotete ECTS, ausgeschlossene Module oder abweichende Rundung. Die derzeitige allgemeine ECTS-Gewichtung nicht als bestätigte Prüfungsordnung ausgeben. Bereits ausdrücklich autorisierte Änderungen brauchen keine erneute allgemeine Freigabe.

Bei einem späteren Erweiterungsauftrag die bestehenden Grenzen zwischen Daten, reinen Berechnungen, State und Darstellung nutzen. Neue Datenquellen/Persistenz gezielt ergänzen; keine vorsorglichen Repository-, Service-, Auth- oder Datenbankschichten für hypothetische Features bauen. Diese Anweisungen bei tatsächlichen Architekturänderungen aktualisieren, statt veraltete Regeln anzusammeln.
