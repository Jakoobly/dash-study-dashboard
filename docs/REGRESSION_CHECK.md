# Abschließende Regression-Prüfung

## Semesterautomatik und Dash-Auftritt am 15.10.2026

Die offenen TODOs sind umgesetzt: Das Profil bestimmt das aktuelle Semester optional aus validierten persönlichen Datumszeiträumen mit unabhängigem manuellem Rückfallwert. Lokaler Tageswechsel und Rückkehr zum Tab aktualisieren die gemeinsame Datenquelle; Leistungen und Forecast-Annahmen bleiben erhalten. Der gemeinsame App-Auftritt heißt nun Dash und verwendet einen eigenen SVG-Entwurf mit daraus erzeugten PWA-Icons. Technische Speicherschlüssel und Manifest-ID bleiben erhalten.

Erfolgreich: 490 Unit-/Client-Tests, 20 Edge-Tests, TypeScript, ESLint, vollständiger Formatcheck und neutraler Produktionsbuild. Neue Browserabläufe prüfen Zeiträume, Abgrenzung und Tageswechsel, Reload und Backup sowie Dash-Titel, Sidebar, Manifest und Übernahme alter Browserdaten. Desktop-/Mobilaufnahmen und Logo visuell geprüft. Details: [Semesterautomatik](architecture/features/automatic-semesters/VALIDATION.md), [Dash-Auftritt](architecture/features/dash-branding/VALIDATION.md). Private Daten bleiben unverändert und ignoriert; keine neue Dependency und kein Deployment.

## Einheitliche Import-Buttons am 13.10.2026

„Daten übernehmen“ verwendet für die Dateiauswahl jetzt einen echten Button mit denselben `secondary-button`-/`data-actions`-Klassen wie „Backup und Neustart“. Der native Dateiinput ist verborgen; der gewählte Dateiname wird separat mit Umbruch angezeigt. Übernehmen und Abbrechen sind ausdrücklich `type="button"`; beide leeren die Dateinamenanzeige. Validierung und ausdrückliche Datenübernahme bleiben erhalten.

Erfolgreich: alle sechs Import-Client-Tests einschließlich zweier neuer Fälle sowie die 15 bestehenden Edge-Tests. Der neue Edge-Test bestand nach Korrektur seiner Ereignisabfrage zweimal: Dateiauswahl per Enter und Leertaste, gleiche berechnete Button-Stile wie beim Export, Vorschau/Abbruch und langer Dateiname ohne Überlauf bei 1440 und 390 Pixeln. Der erste Lauf wartete vergeblich auf das Filechooser-Ereignis; die Abfrage wird nun vor Fokussierung und Fokusprüfung eingerichtet. Initiale Desktopansicht sowie Vorschau auf Desktop und schmalem Viewport visuell geprüft. TypeScript, ESLint, Formatcheck und neutraler Produktions-/PWA-Build erfolgreich. Private lokale Daten und Backups bleiben unverändert und ignoriert; neues Finding CQ-029 dokumentiert die native Dateiauswahl.

## Bearbeitbares Studienprofil und Semesterplanung am 12.10.2026

Das Profil bietet ein Formular für Anzeigename, Studiengang, Abschluss, Hochschule, Regelstudienzeit, geplante Studiendauer, aktuelles Semester und Zielnote. Die acht Felder verwenden die bestehende StudyData-Validierung und gemeinsame Zahlenprüfung. Semester sind positive ganze Zahlen; die Profilzielnote liegt zwischen 1,0 und 4,0. Ein aktuelles Semester oberhalb der Planung bleibt zulässig. Leistungen, Modul-IDs, Semesterzuordnungen, Gesamt-ECTS und Bereichsstrukturen bleiben erhalten. Ein zwischenzeitlicher Datenwechsel sperrt den alten Entwurf. Speichern aktualisiert Analysen, Header, Browser-Persistenz und Profilziel im Forecast; offene Annahmen bleiben erhalten. JSON-Dateischreiben bleibt eine separate ausdrückliche Aktion.

Erfolgreich: 405 Unit-/Client-Tests in 44 Dateien, einschließlich 30 neuer Fälle für Entwürfe, Eingabezeichen, Feldfehler, Fokus, Abbrechen, Datenwechsel, aktualisierte Analysen, Forecast, Wiederherstellung und Speicherfehler. Alle 15 Edge-Tests erfolgreich, darunter zwei neue Profilabläufe mit nativem Dialog/Escape, erster Speichern-Aktion, Reload und tatsächlichem Download-Export. Der Browser misst alle acht Felder bei 1440 und 390 Pixeln: identische Breite und 40 px Höhe, Desktop-Paare auf gemeinsamer Y-Position, kein horizontaler Dialogüberlauf. Beide Profilaufnahmen visuell geprüft; TypeScript, ESLint, Formatcheck, Produktionsbuild und neutraler PWA-Testbuild erfolgreich. Private lokale Daten bleiben unverändert und ignoriert. Qualitätswissen CQ-002, CQ-024 und CQ-026 um die Profilfälle ergänzt; keine zusätzlichen Abhängigkeiten oder Änderung am JSON-Format.

## Einheitliche schriftliche Prüfungsform am 12.10.2026

„Prüfung“ und „Klausur“ erscheinen in Tabelle, Editor und Vorschlägen einheitlich als „Schriftliche Prüfung“. Die Zuordnung erfolgt vor der Vorschlags-Deduplizierung und berücksichtigt Schreibungsvarianten, damit geladene alte Werte keine zusätzlichen Synonyme erzeugen. Mündliche Prüfungen und freie spezifische Texte bleiben erhalten. Importierte Daten werden nicht automatisch verändert; erst ein ausdrückliches Speichern im Editor übernimmt die aktuelle Bezeichnung.

Erfolgreich: 80 gezielte Label-, Utility-, SSR- und Client-Tests einschließlich 13 neuer Fälle, alle 13 Edge-Tests, TypeScript, ESLint, Formatcheck und neutraler Produktionsbuild. Der Browser prüft die sichtbare Bezeichnung, den unveränderten importierten Originalwert und die Vorschlagsliste ohne „Prüfung“ oder „Klausur“. Desktop-/Mobilaufnahmen visuell geprüft. Private lokale Daten bleiben unverändert; Finding CQ-028 dokumentiert den Abgleich von Standards und vorhandenen Werten.

## Formularvalidierung und einheitliches Desktop-Layout am 12.10.2026

Semesterfelder lassen nur Ziffern zu; ECTS und tatsächliche Noten erlauben Dezimalpunkt/-komma. Ungültige Zeichen werden beim Tippen und Einfügen ohne Umdeutung zurückgewiesen. Feldfehler stammen aus derselben StudyData-Validierung wie beim Import, erscheinen nach Verlassen oder Speicherversuch und sind über ARIA verbunden. Der erste ungültige Eingabewert wird beim Speichern fokussiert. Stabile Hinweisbereiche verhindern, dass der Speichern-Button während eines Blur-Ereignisses verschoben wird und der erste Klick verloren geht. Prüfungsformvorschläge kombinieren übliche Formen und aktuelle Leistungsdaten; freie Werte bleiben erlaubt.

Desktop hat Priorität: Name/Code, ECTS/Semester, Haupt-/Unterbereich, Prüfungsform/Status und Benotung/Note stehen paarweise in zwei gleich breiten Spalten. Alle zehn Eingaben/Dropdowns sind 40 px hoch. Ein eigener Browser-Test misst die Maße und die gemeinsame Y-Position der Desktop-Paare. Schmale Viewports behalten eine Spalte. Erfolgreich: 362 Unit-/Client-Tests, davon 26 neue Fälle; nach den UI-Korrekturen die 53 betroffenen Tests nochmals geprüft. Alle 13 Edge-Tests, TypeScript, ESLint und Produktionsbuild erfolgreich. Desktop-Ansichten mit und ohne Fehlerhinweise sowie der schmale Viewport visuell geprüft. Neue Findings: CQ-026 und CQ-027.

Die native Vorschlagsliste wird über ihre tatsächliche `input.list`-Bindung und die enthaltenen Vorschläge geprüft; vorgeschlagene und freie Texte werden über das reale Eingabefeld übernommen. Die Browser-/OS-Popup-Auswahl selbst wird nicht automatisiert. Bestehende Berechnungsregeln, JSON-Format, private lokale Daten und Dateispeichern bleiben erhalten; keine zusätzlichen Abhängigkeiten.

## Leistungseditor und manuelles JSON-Dateispeichern am 12.10.2026

Die Modulseite bietet Hinzufügen, Bearbeiten und bestätigtes Löschen aller vorhandenen Leistungsfelder. Neue IDs werden automatisch erzeugt und bleiben beim Bearbeiten erhalten. Gemeinsame Validierung, Analysen, Browser-Persistenz und Forecast-Abgleich bleiben die bestehenden Grundlagen. Unter Einstellungen kann der aktuelle Stand per Klick in eine explizit ausgewählte JSON-Datei geschrieben werden. Ein Sitzungshandle erlaubt weitere manuelle Schreibvorgänge; externe Dateiänderungen werden zurückgewiesen. Es wurden keine Abhängigkeiten oder Server ergänzt. Private lokale Daten wurden nicht bearbeitet und bleiben ignoriert.

Erfolgreich: 336 Unit-/Client-Tests in 41 Dateien, davon 43 neue Fälle; nach den Fokuskorrekturen zusätzlich die 18 betroffenen Modulansichts-Tests. TypeScript, ESLint ohne Fehler/Warnungen, Formatcheck, Produktionsbuild und neutraler PWA-Testbuild erfolgreich. Alle zwölf Edge-Tests einschließlich zweier neuer Abläufe erfolgreich: CRUD, Eingabefehler, stabile IDs, Forecast, Reload und tatsächlicher Download-Export sowie manuelles Dateischreiben mit Konfliktschutz. Der native Dialogfokus, Fokusrückgabe, Lösch-Fallback und Escape wurden im Browser geprüft. Editor, scrollbare Dialogaktionen und Modulansicht bei 1440 und 390 Pixeln visuell geprüft; kein horizontaler Seitenüberlauf. Findings: CQ-024 und CQ-025; CQ-014 aktualisiert.

Der Datei-Browsertest ersetzt ausschließlich den OS-Dateiauswahldialog durch einen Handle auf eine echte isolierte OPFS-Datei. Lesen, Schreiben und Stream-Abschluss erfolgen mit den nativen Browsermethoden. Die Auswahl einer echten Nutzerdatei und die Betriebssystem-Berechtigungsdialoge wurden nicht manuell bedient. Die Inhaltsprüfung vor Folgeschreiben ist keine Sperre gegen exakt gleichzeitige externe Änderungen. Nach Neuladen ist die Dateiauswahl erneut nötig; Browser-Persistenz bleibt unabhängig davon.

## Datenquellen, Teststruktur und Prettier am 11.10.2026

Die Standarddatenquelle importiert `modules.example.ts` und `studyConfig.example.ts` direkt; die beiden reinen Weiterleitungsdateien entfallen. Browserdaten, lokale private Standards und neutrale Beispiele behalten ihre bisherige Reihenfolge. Die private lokale JSON-Datei wurde weder verändert noch in die Formatierung aufgenommen.

Alle 33 bisherigen Unit-/Client-Testdateien liegen nach Bereichen geordnet unter `tests/unit/`. Die beiden Browser-Specs liegen unter `tests/e2e/`, synthetische Testdaten unter `tests/fixtures/`. Relative und dynamische Imports, Mock-Pfade/Exports, Vitest-/Playwright-Konfiguration, TypeScript und ESLint wurden angepasst. Kein bestehender Testfall wurde entfernt; ein zusätzlicher Integrationstest prüft die direkt geladene, vor Mutation geschützte Standarddatenquelle.

Prettier formatiert den Code gemäß `.prettierrc.json`; verschachtelte Beispieldaten, TSX, CSS und Konfigurationen sind nun lesbar eingerückt. Erfolgreich: vollständiger Formatcheck, ESLint, TypeScript, 218 Unit-/Client-Tests in 33 Dateien, Produktionsbuild und sieben Edge-Tests aus dem neuen Browser-Testbereich. Die neue Struktur prüft weiterhin Import, Export, Persistenz, Reset, Offline-Start und alle Ansichten bei 1440 und 390 Pixeln. Das normalisierte generierte JavaScript der 54 ausschließlich formatierten TypeScript-/TSX-Produktionsdateien bleibt gleich; aufgeteilte JSX-Textknoten ergeben denselben Text. Findings: CQ-018 und CQ-019.

## Forecast-Vereinfachung am 11.10.2026

Auf Nutzerwunsch entfallen der historische Trend einschließlich Vergleichszeile und der kumulierte GPA-Chart mit ECTS-Achse. Der vorhandene Notenverlauf in Overview und der ECTS-Verlauf auf der Semesterseite bleiben erhalten. Die gemeinsam benötigte Semesterbasis wurde unverändert nach `semesterGradeCalculations.ts` verschoben; ihre drei Tests bleiben bestehen. Ausschließlich zu entfernten Analysen gehörende Implementierungen und Tests wurden entfernt; vier neue Testfälle prüfen den vereinfachten Forecast und den Modellvergleich.

Erfolgreich: ESLint ohne Fehler/Warnungen, TypeScript, 217 Unit-/Client-Tests in 33 Dateien, Produktionsbuild und sieben Edge-Tests auf einem neu gebauten neutralen Stand. Browser-Assertions bestätigen die fehlenden Panels und vier Vergleichszeilen. Forecast-Screenshots bei 1440 und 390 Pixeln visuell geprüft; keine leeren Chartbereiche oder horizontaler Seitenüberlauf. Auch Import, Export, Persistenz, Reset und Offline-Start bestehen weiterhin. Gemeinsame Berechnungsabhängigkeiten sind in CQ-017 dokumentiert.

## Ursprünglicher Abschluss am 10.10.2026

Geprüft am 10.10.2026. Die Browser-Tests verwenden ausschließlich synthetische Leistungen in eigenen nicht persistenten Edge-Kontexten. Vorhandene Nutzer-Browserdaten werden nicht gelesen oder zurückgesetzt.

## Erfolgreiche Checks

| Prüfung                                        | Ergebnis                                                                              |
| ---------------------------------------------- | ------------------------------------------------------------------------------------- |
| `npm run typecheck`                            | Erfolgreich, einschließlich Browser-Testquellen und Konfiguration                     |
| `npm test`                                     | 35 Dateien, 228 Unit-/Client-Tests bestanden                                          |
| `npm run build`                                | Erfolgreicher Produktionsbuild mit Manifest und Service Worker                        |
| `npm run test:e2e`                             | Neu gebauter neutraler Produktionsstand; 7 Edge-Tests bestanden                       |
| `npm audit --json`                             | 0 bekannte Sicherheitslücken, einschließlich Entwicklungsabhängigkeiten               |
| Saubere Arbeitskopie ohne lokale Standarddatei | TypeScript und Produktions-PWA-Build erfolgreich, nur Beispieldaten enthalten         |
| PWA-Artefakte                                  | Manifest, PNG-Dimensionen und alle JS-/CSS-Bundles im Precache geprüft                |
| Desktop / Mobil                                | Alle fünf Ansichten bei 1440 und 390 px gesichtet; kein horizontales Seitenüberlaufen |
| Git-Diff                                       | Keine Formatfehler; persönliche lokale Datei und generierte Artefakte nicht getrackt  |

Beim ursprünglichen Abschluss der Feature-Prüfung war noch kein Lint-Script eingerichtet. Anschließend wurde ESLint ergänzt: `npm run lint` läuft ohne Fehler oder Warnungen durch. Vier synthetische Fehlerbeispiele bestätigen die Erkennung von `any`, ungenutzten Variablen, ungültigen Hook-Aufrufen und fehlenden Hook-Abhängigkeiten; generierte und private Pfade bleiben ausgeschlossen. TypeScript, alle 228 Unit-/Client-Tests und der Build bestanden nach Installation; nach Anpassung von drei Typimporten bestanden TypeScript und die neun betroffenen Tests erneut. Browser-Tests wurden für diese reine Werkzeug-/Typimportänderung nicht erneut ausgeführt. Der saubere Arbeitskopie-Build nutzt die bereits installierten Abhängigkeiten; ein zusätzlicher vollständiger Paketdownload auf einem fremden Rechner wurde nicht simuliert.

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
