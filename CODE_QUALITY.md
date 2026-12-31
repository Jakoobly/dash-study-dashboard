# Codequalität und Findings

Dieses Protokoll hält konkrete Fehlerbilder, technische Erkenntnisse und offene Prüflücken im Studyly-Dashboard fest. Vor Features, Fixes und Refactorings die relevanten Einträge lesen und am aktuellen Code prüfen. Die verbindlichen Pflegepflichten stehen in [AGENTS.md](AGENTS.md#qualitätswissen-und-findings).

Ein vorhandener Testbeleg bedeutet, dass ein Testfall existiert. Er ist keine Aussage, dass dieser Test in der aktuellen Aufgabe ausgeführt wurde. Die initialen Einträge wurden am 10.10.2026 anhand des Codes und der vorhandenen Tests erfasst; ihre Grundlagen stammen auch aus den bisherigen Änderungen.

## Einträge pflegen

Stabile IDs fortlaufend vergeben. Bestehende Einträge bei neuen Erkenntnissen ergänzen; behobene Fehlerbilder als Lernwissen erhalten. Keine doppelten Befunde, spekulativen Probleme als Tatsachen oder personenbezogenen Leistungsdaten eintragen.

Status:

- **Offen:** konkreter Fehler oder belegte Qualitäts-/Prüflücke, noch nicht behoben.
- **Verdacht:** plausible Beobachtung, deren Ursache oder Auswirkung noch bestätigt werden muss.
- **Behoben:** korrigiert und durch eine passende erfolgreich ausgeführte Prüfung nachgewiesen.
- **Abgesichert:** bekannte Stolperfalle, für die im aktuellen Code Gegenmaßnahmen und Testfälle vorhanden sind; kein behaupteter aktueller Fehler.
- **Überholt:** trifft nicht mehr zu; Grund und gegebenenfalls Nachfolgeeintrag festhalten.

Neue Einträge verwenden dieses Format:

```markdown
### CQ-NNN – Kurzer Titel

- Erfasst / aktualisiert: JJJJ-MM-TT / JJJJ-MM-TT
- Status: Offen | Verdacht | Behoben | Abgesichert | Überholt
- Betroffene Stellen: Dateipfade und Funktionen
- Beobachtung / Beleg: konkreter Befund, Reproduktion oder noch fehlender Nachweis
- Auswirkung: Folge für Verhalten, Wartbarkeit oder Testbarkeit
- Gegenmaßnahme / nächster Schritt: konkrete Korrektur oder Regel zur Vermeidung
- Prüfung: relevante Testfälle bzw. tatsächlich ausgeführte Prüfung und Ergebnis
```

## Findings

### CQ-034 – Firefox bietet keinen Installationsdialog über den Dashboard-Button

- Erfasst / aktualisiert: 2026-10-15 / 2026-10-15
- Status: Abgesichert
- Betroffene Stellen: `src/context/PwaInstallContext.tsx`, `src/components/layout/PwaStatus.tsx`, `src/components/settings/PwaInstallation.tsx`, `STARTUP.md`.
- Beobachtung / Beleg: Nutzer-Screenshot aus Firefox zeigt nur Offline-Bereitschaft und „Schließen“. Firefox unterstützt das für den direkten Installationsbutton verwendete `beforeinstallprompt` nicht; siehe [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeinstallprompt_event). Firefox unter Windows hat einen separaten browserseitigen Web-App-Weg; siehe [Mozilla](https://support.mozilla.org/de/kb/verwendung-von-web-apps-in-firefox-unter-windows).
- Auswirkung: Erfolgreicher Offline-Cache führt in Firefox nicht zu einem Installationsbutton im Dashboard. Offline-Bereitschaft und Installation dürfen nicht gleichgesetzt werden.
- Gegenmaßnahme / nächster Schritt: Direkten Button nur bei vorhandenem Browserangebot anzeigen, ohne Angebot die bestehende Anleitung verwenden. Browsergrenze und Firefox-Windows-Alternative in `STARTUP.md` ausdrücklich dokumentieren; keine browserübergreifend garantierte Installationsaufforderung versprechen.
- Prüfung: Dokumentation mit dem bestehenden Ereignislistener und den Anzeigebedingungen abgeglichen; Quellen am 15.10.2026 geprüft. Kein eigener Firefox-Installationslauf durchgeführt. Reine Dokumentationsänderung, kein geändertes Laufzeitverhalten.

### CQ-033 – Produktumbenennung darf gespeicherte Daten und Installationsidentität nicht trennen

- Erfasst / aktualisiert: 2026-10-15 / 2026-10-15
- Status: Abgesichert
- Betroffene Stellen: `src/context/StudyDataContext.tsx`, `src/utils/studyDataStorage.ts`, `src/utils/forecastStorage.ts`, `vite.config.ts`, `scripts/generate-icons.mjs`.
- Beobachtung / Beleg: Die bisherigen Speicherschlüssel enthalten den alten Produktnamen. Ein pauschales Umbenennen würde bestehende Studiendaten und Szenarien nicht mehr finden; eine andere Manifest-ID könnte als zusätzliche App behandelt werden. Der neue sichtbare Name benötigt diese technischen Änderungen nicht.
- Auswirkung: Scheinbar verlorene Daten oder parallele Installationen nach einer rein visuellen Umstellung.
- Gegenmaßnahme / nächster Schritt: Sichtbare Bezeichnungen auf Dash umstellen, technische Speicherschlüssel und Manifest-ID erhalten. Sidebar und Favicon verwenden eine SVG-Quelle; beide PNG-Größen reproduzierbar daraus erzeugen.
- Prüfung: Neuer Edge-Markentest übernimmt Daten und Szenarien unter den alten Schlüsseln und prüft Titel, Sidebar, SVG und Manifest-ID. Alle 490 Unit-/Client-Tests und 20 Edge-Tests einschließlich PNG-Abmessungen und Offline-Start erfolgreich. Logo sowie Desktop-/Mobilansichten visuell geprüft.

### CQ-032 – Automatische Semester brauchen lokalen Tag und einen unabhängigen Rückfallwert

- Erfasst / aktualisiert: 2026-10-15 / 2026-10-15
- Status: Abgesichert
- Betroffene Stellen: `src/utils/semesterSchedule.ts`, `src/hooks/useLocalDate.ts`, `src/context/StudyDataContext.tsx`, `src/hooks/useForecast.ts`.
- Beobachtung / Beleg: Ein UTC-Datum kann vom lokalen Kalendertag abweichen. Ein automatisch gespeicherter Semesterwert darf zudem den manuellen Rückfallwert nicht verdrängen, sonst würde eine spätere Lücke den zuletzt automatisch ermittelten Wert verwenden. Der bestehende Forecast-Abgleich setzt bei jedem Datenwechsel die Szenariozielnote zurück.
- Auswirkung: Zu früher oder später Semesterwechsel, verlorene manuelle Einstellung oder unerwartet zurückgesetztes Notenszenario.
- Gegenmaßnahme / nächster Schritt: Lokale Datumskomponenten, inklusive Datumsgrenzen und getrennten Rückfallwert verwenden; Zeiträume an der Eingangsgrenze prüfen. Zentral beim Öffnen, Tageswechsel und Rückkehr zum Tab neu auflösen. Ein bloßer automatischer Semesterwechsel erhält die eigenen Forecast-Annahmen und die Szenariozielnote. Kein automatisches Dateischreiben; alte Dateien bleiben manuell.
- Prüfung: Utility-Tests für Zeiträume, echte Kalendertage, drei Gerätezeitzonen, Schaltjahre und Jahreswechsel; Client-Tests für Mitternacht, Rückkehr, Speicherung, Speicherfehler und erhaltenes Forecast-Szenario. Vollständiger Profilablauf einschließlich ungültiger Zeiträume, Wechsel zu Manuell, Reload und JSON-Backup in Edge erfolgreich; alle 19 Edge-Tests erfolgreich. Desktop-/Mobilansichten visuell geprüft.

### CQ-031 – Offline-Hinweis schließen darf spätere Installation nicht unterdrücken

- Erfasst / aktualisiert: 2026-10-15 / 2026-10-15
- Status: Behoben
- Betroffene Stellen: `src/components/layout/PwaStatus.tsx`, `src/context/PwaInstallContext.tsx`.
- Beobachtung / Beleg: Der erste Browserlauf des Installationsfeatures schloss die Offline-Meldung, bevor das Installationsangebot eintraf. Ein gemeinsamer unbedingter Dismiss-Aufruf markierte damit auch das noch nicht angezeigte Installationsangebot als geschlossen; das Popup blieb aus.
- Auswirkung: Die Einladung würde bei dieser üblichen Ereignisreihenfolge nicht erscheinen.
- Gegenmaßnahme / nächster Schritt: Nur ein bereits sichtbares Installationsangebot oder dessen Fehlermeldung als geschlossen markieren. Ein Ereignis nur einmal verwenden, parallele Aufrufe sperren und nach Unmount keine ausstehenden Ergebnisse übernehmen. Installation und Offline-Status werden getrennt gehalten; Updates haben in der gemeinsamen Karte Vorrang.
- Prüfung: 11 neue Client-Tests für Ereignisreihenfolge, spätere Einladung, Schließen und Einstellungen, expliziten Klick, Abbruch, Fehler, parallele Aufrufe, Standalone, Installationsereignis und Cleanup erfolgreich. Zusammen mit den sieben bestehenden PWA-Status-Tests alle 18 erfolgreich. Browserlauf und Sichtprüfung werden im Feature-Nachweis dokumentiert; der native Installationsdialog wird dabei nicht automatisiert bestätigt.

### CQ-030 – Bereichsänderungen müssen Zuordnungen atomar erhalten

- Erfasst / aktualisiert: 2026-10-15 / 2026-10-15
- Status: Abgesichert
- Betroffene Stellen: `src/utils/structureEditor.ts`, `src/components/settings/StudyStructureEditor.tsx`.
- Beobachtung / Beleg: Haupt- und Unterbereichsnamen dienen als JSON-Schlüssel und Leistungszuordnungen. Eine Umbenennung allein im Konfigurationsobjekt hinterließe ungültige Leistungen; doppelte Namen würden bei Objektbildung Ziele überschreiben. Das gilt auch beim Tauschen zweier Namen. Ein älterer Formularstand darf zwischenzeitlich importierte Daten nicht überschreiben.
- Auswirkung: Datenverlust oder widersprüchliche Bereiche, Filter und Analysen.
- Gegenmaßnahme / nächster Schritt: Entwurf mit stabiler ursprünglicher Schlüsselzuordnung; Duplikate vor Objektbildung prüfen, Umbenennungen in einem Schritt auf alle Zuordnungen anwenden und das vollständige Ergebnis gemeinsam validieren. Belegte Bereiche vor Entfernen umordnen. Datenwechsel sperrt den alten Entwurf. Sondernamen über `Map`/`Object.fromEntries` behandeln. Deaktivierte Unterstruktur behält freie Texte.
- Prüfung: 25 neue Utility-/Client-Tests erfolgreich: Umbenennen und Tauschen, Sondernamen, Summen, Löschschutz, optionale Eltern, Abbrechen, Datenwechsel und Speicherfehler. Alle 17 Edge-Tests erfolgreich; der neue Test prüft Ziele, Unterstruktur, Reload, Export und Filter. Desktop-/Mobilaufnahmen visuell geprüft. Der erste Edge-Lauf scheiterte am Testselektor für die Navigation (Link statt Button); der Selektor wurde korrigiert. TypeScript, ESLint, vollständiger Formatcheck und neutraler Produktionsbuild erfolgreich.

### CQ-029 – Native Dateiauswahl passt nicht automatisch zum Button-Stil

- Erfasst / aktualisiert: 2026-10-13 / 2026-10-13
- Status: Behoben
- Betroffene Stellen: `src/components/settings/StudyDataImport.tsx`, `src/styles.css`.
- Beobachtung / Beleg: „Daten übernehmen“ verwendete ein Textlabel mit sichtbarem `input[type="file"]`; „Backup und Neustart“ verwendet echte Buttons mit `secondary-button` und `data-actions`. Die native Dateiauswahl hatte dadurch eine andere Darstellung und einen zweiten browserabhängigen Auswahltext.
- Auswirkung: Die Aktionen wirken uneinheitlich; das Dateifeld wird vom Browser anders als die übrigen Buttons dargestellt.
- Gegenmaßnahme / nächster Schritt: Einen echten `type="button"` mit denselben bestehenden Klassen verwenden und darüber das verborgene Dateifeld öffnen. Gewählten Dateinamen separat anzeigen und lange Namen umbrechen. Dateiauswahl und validierte Übernahme weiterhin trennen; bei Abbrechen oder Übernahme die Dateinamenanzeige leeren. Das Dateifeld selbst zurücksetzen, damit dieselbe Datei erneut gewählt werden kann.
- Prüfung: Alle sechs Import-Client-Tests erfolgreich, darunter zwei neue Fälle für Button-Auslösung, ausbleibende Datenänderung vor Auswahl und Dateinamenanzeige einschließlich Abbrechen/Übernahme. Die 15 bestehenden Edge-Tests bestanden; der neue Edge-Test bestand nach Korrektur seiner Ereignisabfrage zweimal. Er prüft reale Filechooser-Ereignisse durch Enter/Leertaste, gleiche Button-Darstellung wie beim Export und lange Dateinamen ohne Seitenüberlauf bei 1440 und 390 Pixeln. Desktop- und schmale Aufnahmen visuell geprüft. Beim ersten Lauf wartete der neue Test vergeblich auf das Filechooser-Ereignis; die Abfrage wird jetzt vor Fokussierung und Fokusprüfung eingerichtet. Ergebnisse stehen in [REGRESSION_CHECK.md](docs/REGRESSION_CHECK.md).

### CQ-028 – Synonyme vor dem Zusammenführen von Prüfungsform-Vorschlägen vereinheitlichen

- Erfasst / aktualisiert: 2026-10-12 / 2026-10-12
- Status: Behoben
- Betroffene Stellen: `src/utils/studyLabels.ts`, `src/utils/moduleEditor.ts`, `src/pages/ModulesPage.tsx`.
- Beobachtung / Beleg: Die Vorschlagsliste kombiniert Standardwerte und vorhandene Leistungsdaten. Das bloße Ergänzen von „Schriftliche Prüfung“ ließ „Klausur“ als weiteren Standard stehen; auch bereits geladene Werte „Prüfung“ oder „Klausur“ könnten wieder als zusätzliche Vorschläge erscheinen. Nutzerentscheidung: Beide Bezeichnungen unter „Schriftliche Prüfung“ zusammenfassen.
- Auswirkung: Eine reine Groß-/Kleinschreibungs-Deduplizierung entfernt keine synonymen Bezeichnungen. Tabelle, Formular und Vorschläge können sonst unterschiedliche Namen verwenden.
- Gegenmaßnahme / nächster Schritt: Nur die vollständigen Werte „Prüfung“/„Klausur“ einschließlich Schreibungsvarianten zentral abbilden. Vorschläge vor Deduplizierung vereinheitlichen; spezifische Formen wie „Mündliche Prüfung“ und freie zusammengesetzte Texte erhalten. Alte JSON-Daten weiterhin unverändert importieren/exportieren; die einheitliche Bezeichnung erst beim ausdrücklichen Speichern über den Editor übernehmen.
- Prüfung: 80 gezielte Label-, Formular-, SSR- und Client-Tests erfolgreich, einschließlich 13 neuer Fälle. Sie prüfen Synonyme, eigene Formen, deduplizierte Vorschläge, Tabellen-/Editoranzeige und unveränderte Quelldaten bis zum Speichern. Alle 13 Edge-Tests erfolgreich, einschließlich Anzeigename, unverändert importiertem Originalwert und Abwesenheit beider alten Vorschläge. Desktop-/Mobilaufnahmen visuell geprüft; TypeScript, ESLint, Formatcheck und neutraler Produktionsbuild erfolgreich.

### CQ-027 – Formularfelder im Grid dürfen durch Hilfetexte nicht gestreckt werden

- Erfasst / aktualisiert: 2026-10-12 / 2026-10-12
- Status: Behoben
- Betroffene Stellen: `src/components/modules/ModuleEditorDialog.tsx`, `src/styles.css`, `tests/e2e/module-editor.spec.ts`.
- Beobachtung / Beleg: Der Nutzer-Screenshot der Desktop-Eingabe zeigt das Codefeld höher und tiefer als die danebenliegende Prüfungsform. Das Grid enthielt sowohl alleinstehende Grid-Labels als auch Feld-Wrapper mit zusätzlichem Hinweistext. Ohne `align-items: start` wird das alleinstehende Label auf die größere Zeilenhöhe gestreckt; sein internes Grid verteilt den Zusatzplatz auf Text und Eingabe. Das Namensfeld belegte zusätzlich beide Spalten.
- Auswirkung: Eingaben und Dropdowns erscheinen trotz gleichartiger Bedeutung unterschiedlich groß und nicht auf einer gemeinsamen Linie.
- Gegenmaßnahme / nächster Schritt: Grid-Zellen am oberen Rand ausrichten, eine gemeinsame Höhe von 40 px für Eingaben/Dropdowns festlegen und alle Felder in gleich breite Spalten ordnen: Name/Code, ECTS/Semester, Haupt-/Unterbereich, Prüfungsform/Status, Benotung/Note. Erläuterung zur Benotung über beide Spalten legen. Desktop priorisieren, bestehenden einspaltigen schmalen Viewport erhalten.
- Prüfung: Neuer Edge-Test erfolgreich: alle zehn Controls bei 1440 und 390 Pixeln gleich breit und jeweils 40 px hoch; Desktop-Paare auf identischer Y-Position. Desktop-Screenshots mit und ohne Feldfehler sowie schmaler Viewport visuell geprüft. Alle 13 Edge-Tests erfolgreich; nach Layoutänderung auch die 53 betroffenen Utility-/Client-Tests, TypeScript, ESLint und Produktionsbuild erfolgreich.

### CQ-026 – inputMode ersetzt keine Zeichenprüfung oder Feldvalidierung

- Erfasst / aktualisiert: 2026-10-12 / 2026-10-12
- Status: Behoben
- Betroffene Stellen: `src/components/modules/ModuleEditorDialog.tsx`, `src/components/layout/ProfileEditor.tsx`, `src/utils/formNumbers.ts`, `src/utils/moduleEditor.ts`, `tests/unit/pages/ModuleEditing.client.test.tsx`, `tests/e2e/module-editor.spec.ts`.
- Beobachtung / Beleg: Die Zahlenfelder verwendeten nur `inputMode="numeric"` bzw. `"decimal"` auf Textinputs. Dadurch konnten Buchstaben, Dezimal-Semester oder Exponenten eingegeben werden; Fachfehler wurden erst beim Speichern gesammelt angezeigt. `Number()` kann zudem Exponenten oder Hexadezimalschreibweisen als Zahlen interpretieren, obwohl das Semesterfeld nur Ziffern zulassen soll. `inputMode` steuert die Bildschirmtastatur, keine Eingabegültigkeit. Der erste Browserlauf mit Inline-Fehlern zeigte außerdem: Ein beim Blur neu eingefügter Hinweis verschiebt den Speichern-Button zwischen Pointer-Down und -Up; der erste Klick löst dann keinen Submit aus.
- Auswirkung: Nutzer erhalten verspätete Rückmeldung und können durch unerwartete Zahlenschreibweisen einen anderen Wert als beabsichtigt übernehmen. Blindes Entfernen falscher Zeichen beim Einfügen würde beispielsweise aus „3a4“ die Semesterzahl 34 machen.
- Gegenmaßnahme / nächster Schritt: Ganze Kandidaten auf erlaubte Zeichen prüfen und unzulässige Eingaben ohne Umdeutung zurückweisen. Feldfehler aus der gemeinsamen StudyData-Validierung ableiten, nach Verlassen oder Speicherversuch anzeigen, mit `aria-invalid`/`aria-describedby` verknüpfen und beim Speichern das erste fehlerhafte Feld fokussieren. Für Hinweise und Fehlermeldungen gemeinsame stabile Slots reservieren, damit der erste Speichern-Klick nicht durch Layoutänderung verloren geht. Dezimalkomma/-punkt, optionale leere Felder, tatsächliche Note 5,0 und Semester jenseits der Planung erhalten. Vorschläge für Prüfungsformen sind unverbindlich; eigene Bezeichnungen bleiben zulässig.
- Prüfung: Gesamter Lauf mit 362 Unit-/Client-Tests erfolgreich, einschließlich 26 neuer Fälle für Eingabezeichen, Einfügen, Grenzwerte, Feldfehler, Fokus, Vorschläge und eigene Prüfungsformen. Nach der Korrektur stabiler Hinweisbereiche und des Desktop-Layouts die 53 betroffenen Tests erneut erfolgreich. Alle 13 Edge-Tests erfolgreich: Tastatureingaben und eingefügte Kandidaten, erster Speichern-Klick, Feldfokus, gemeinsame Feldmaße, tatsächliche Browserbindung der Vorschläge und Speicherung frei eingegebener Prüfungsformen. Desktop-/Mobil-Screenshots visuell geprüft, TypeScript, ESLint und Produktionsbuild erfolgreich. Die native Vorschlags-Popup-Auswahl wird nicht per OS-/Browser-Menü automatisiert: Der ursprüngliche Test mit ArrowDown/Enter löste stattdessen einen Form-Submit aus. Der korrigierte Test prüft die native `input.list`-Bindung und vorgeschlagene/freie Werte, ohne ein bestimmtes Popup-Tastaturverhalten vorauszusetzen.

Die Profilbearbeitung verwendet dieselbe Zeichenprüfung und Zahlenkonvertierung aus `formNumbers.ts`; positive ganze Semesterzahlen und die Profilzielnote 1,0–4,0 werden weiterhin durch die gemeinsame StudyData-Validierung geprüft. Utility- und Client-Tests prüfen auch ungültige Zeichen, Dezimalkomma, Blur-Feedback und Fokus beim Speichern. Der Edge-Profiltest bestätigt, dass der erste Speichern-Klick bei ungültigem Semester den Fehler meldet und das betreffende Feld fokussiert; alle acht Profilfelder bleiben bei 1440 und 390 Pixeln gleich groß.

### CQ-025 – Dialogfokus erst nach showModal setzen

- Erfasst / aktualisiert: 2026-10-12 / 2026-10-12
- Status: Behoben
- Betroffene Stellen: `src/components/modules/ModuleEditorDialog.tsx`, `tests/e2e/module-editor.spec.ts`.
- Beobachtung / Beleg: Im ersten Edge-Lauf war das mit React-`autoFocus` markierte Namensfeld nach Öffnen des zunächst verdeckten Dialogs nicht fokussiert. React setzt den Fokus beim Mounten; das spätere native `showModal()` kann stattdessen das erste fokussierbare Element, hier den Schließen-Button, auswählen.
- Auswirkung: Tastatureingaben beginnen an einer unerwarteten Stelle; ein Löschdialog könnte ohne ausdrücklichen Fokus ein ungünstiges erstes Ziel erhalten.
- Gegenmaßnahme / nächster Schritt: Den gewünschten Anfangsfokus ausdrücklich nach `showModal()` setzen: Namensfeld beim Hinzufügen/Bearbeiten, „Abbrechen“ beim Löschen. Beim Unmount das vorherige verbundene Fokuselement wieder fokussieren; nach Löschen auf „Leistung hinzufügen“ zurückfallen. Fallback-Element beim Effect-Setup erfassen, statt einen potenziell geänderten Ref in der Bereinigung zu lesen. Native Modalität beibehalten; keine eigene Focus-Trap hinzufügen.
- Prüfung: Neuer Edge-Test nach der Korrektur erfolgreich: Anfangsfokus, Fokusrückgabe nach Speichern, „Abbrechen“ beim Löschen, Fallback nach tatsächlichem Löschen und natives Escape. Desktop- und Mobilaufnahmen einschließlich gescrollter Dialogaktionen visuell geprüft. Alle zwölf Browser-Tests erfolgreich; jsdom-Mocks allein weisen den nativen Fokusablauf nicht nach.

### CQ-024 – Dateispeichern braucht eigenen Status und Schutz vor externen Änderungen

- Erfasst / aktualisiert: 2026-10-12 / 2026-10-12
- Status: Abgesichert
- Betroffene Stellen: `src/hooks/useStudyDataFile.ts`, `src/utils/studyDataFile.ts`, `src/components/settings/StudyDataFileSave.tsx`, `src/components/modules/ModuleEditorDialog.tsx`, `src/components/layout/ProfileEditor.tsx`.
- Beobachtung / Beleg: Ein gespeicherter Browserstand sagt nichts über den aktuellen JSON-Dateistand aus. Nach erfolgreichem Dateischreiben kann dieselbe Datei extern verändert werden; auch ein erneuter Schreibabbruch bei unveränderten Studiendaten darf keine aktuelle Datei behaupten. Ein `AbortError` beim Schreiben ist außerdem kein abgebrochener Dateidialog. Parallel gestartete Speichervorgänge oder zwischen Dateiauswahl und Schreibabschluss geänderte Daten benötigen einen eindeutigen Stand.
- Auswirkung: Ohne eigenen Dateistatus könnten ungespeicherte Änderungen als gesichert erscheinen oder externe Bearbeitungen überschrieben werden. Ein Formular, das nach einem Datenwechsel speichert, könnte ebenfalls neuere Daten verlieren.
- Gegenmaßnahme / nächster Schritt: Sitzungshandle zentral halten, Dateischreiben nur auf Klick durchführen, letzten Dateiinhalt vor Folgeschreiben vergleichen und externe Änderungen zurückweisen. Parallele Schreibvorgänge blockieren, den tatsächlich geschriebenen Datenstand markieren, Stream bei Fehler abbrechen und Schreibfehler von Picker-Abbruch unterscheiden. Neuere Browseränderungen weiterhin als ungespeichert anzeigen; Editor bei zwischenzeitlichem Datenwechsel sperren. Keine dauerhaften Handles und keine Dateisperre gegen exakt gleichzeitige externe Änderungen behaupten.
- Prüfung: Neue Unit-/Client-Tests in `tests/unit/utils/studyDataFile.test.ts`, `tests/unit/components/settings/StudyDataFileSave.test.tsx` und `tests/unit/pages/ModuleEditing.client.test.tsx` erfolgreich. Sie prüfen Konflikte, Lesefehler, verweigerte Freigaben, Stream-Abbruch, Seitenwechsel, paralleles Speichern, Änderungen während des Schreibens, native Fehlerübersetzung und Editor-Datenwechsel. Gesamter Lauf mit 336 Tests, TypeScript und ESLint erfolgreich. Alle zwölf Edge-Tests erfolgreich; der Dateitest ersetzt nur den OS-Picker und schreibt mit echten getFile/createWritable-Operationen in eine isolierte Browserdatei (OPFS). Der native OS-Dateidialog wurde nicht automatisiert bedient. Modulansicht und Editor auf Desktop/Mobil visuell geprüft.

Auch der Profileditor erfasst den ursprünglichen StudyData-Stand beim Öffnen. Nach einem zwischenzeitlichen Datenwechsel bleibt Speichern gesperrt und ein Hinweis verlangt erneutes Öffnen. Ein neuer Client-Test prüft, dass der alte Entwurf keine neu importierten Profilwerte überschreibt. Profiländerungen nutzen außerdem denselben Dateistatus wie andere Datenänderungen und schreiben nur auf ausdrücklichen Klick eine JSON-Datei.

### CQ-022 – Frei benannte Hauptbereiche müssen in Datenformat, Anzeige und Berechnung zusammenpassen

- Erfasst / aktualisiert: 2026-10-11 / 2026-10-11
- Status: Behoben
- Betroffene Stellen: `src/types/study.ts`, `src/utils/studyDataValidation.ts`, `studyLabels.ts`, `studyStructureCalculations.ts`, `src/pages/ModulesPage.tsx`, `src/components/cards/StudyStructurePanel.tsx`.
- Beobachtung / Beleg: Vor der Änderung schrieben Typen, Validierung, Filteroptionen und Labels fünf Hauptbereiche vor. Nur die Pflichtunterbereiche waren frei. Das konnte andere Studiengänge etwa mit Laborpraktika und Masterarbeit nicht darstellen. Beim Öffnen der Hauptkategorien darf die bisherige Unterstruktur nicht ohne definierten Elternbereich und Summenabgleich übernommen werden.
- Auswirkung: Eigene Hauptbereiche würden zurückgewiesen oder ohne Namen und Filter erscheinen. Nicht konfigurierte Modulzuordnungen dürfen keine vollständige Abschlussrechnung vortäuschen.
- Gegenmaßnahme / nächster Schritt: Hauptbereichsobjekt dynamisch validieren, Modulzuordnungen auf eigene definierte Schlüssel prüfen und zentrale kompatible Anzeigenamen verwenden. Optional `compulsoryCategory` für die Unterstruktur zu einem eigenen Hauptbereich anbieten; ohne Angabe gilt das bisherige `compulsory`. Bestehende Daten, Notengewichtung und Speicherformate erhalten.
- Prüfung: Alle 293 Unit-/Client-Tests erfolgreich, einschließlich 45 neuer Fälle für eigene Bereiche, Labels, Summen, Modul- und Elternzuordnungen, Abdeckung, GPA/Forecast, Filter und Speicher-/Backup-Erhaltung. Alle zehn Edge-Tests erfolgreich; neuer Browser-Test prüft eigene Hauptbereiche, Unterstruktur, Filter, Zielrechnung und fehlende Leistungen nach erneutem Import. Desktop- und Mobil-Screenshots visuell geprüft, abschließend ohne verdeckenden PWA-Hinweis. TypeScript, ESLint, Formatcheck, Produktions- und neutraler PWA-Testbuild erfolgreich. Bestehende private lokale Standards separat validiert, ohne Inhalte auszugeben oder zu ändern.

### CQ-023 – Freie Bereichsnamen dürfen nicht mit Filterwerten kollidieren

- Erfasst / aktualisiert: 2026-10-11 / 2026-10-11
- Status: Behoben
- Betroffene Stellen: `src/pages/ModulesPage.tsx`, `tests/unit/pages/ModulesPage.client.test.tsx`.
- Beobachtung / Beleg: Der ursprüngliche Filter verwendete den Wert `all` und die Bedingung `category === 'all'` für alle Leistungen. Ein eigener Hauptbereich mit genau diesem Namen hätte dadurch dieselbe Bedeutung. Ein inzwischen entfernter Bereich kann nach Datenwechsel außerdem keine gültige Auswahl mehr sein.
- Auswirkung: Ein gültiger eigener Bereich wäre nicht gezielt filterbar; ein veralteter Filter könnte passende Leistungen ausblenden.
- Gegenmaßnahme / nächster Schritt: Leeren String für „Alle Kategorien“ verwenden; leere Bereichsnamen bleiben ungültig. Filteroptionen aus der aktuellen Konfiguration ableiten und nicht mehr konfigurierte Auswahlwerte als ungefiltert behandeln. Legacy-Labels und Zuordnungen mit `Object.hasOwn` gegen geerbte Eigenschaften absichern.
- Prüfung: Drei neue Client-Tests für `all`, Auswahl/Reset eigener Bereiche und entfernte Bereiche nach Datenwechsel erfolgreich. Elf neue Labeltests prüfen bestehende deutsche Anzeigenamen und eigene Namen einschließlich `constructor`, `toString` und `__proto__`; Validierungstests unterscheiden eigene definierte von geerbten Schlüsselwerten. Gesamter Lauf mit 293 Unit-/Client-Tests, zehn Browser-Tests, TypeScript und ESLint erfolgreich.

### CQ-021 – Browser-Tests brauchen passende Kontexte und mobile Navigation

- Erfasst / aktualisiert: 2026-10-11 / 2026-10-11
- Status: Behoben
- Betroffene Stellen: `tests/e2e/study-data.spec.ts`, Importtests für optionale Unterbereiche und eigene Hauptbereiche; `src/components/forecast/TargetCalculator.tsx`.
- Beobachtung / Beleg: Eine Fixturevariable namens `document` verdeckte im ersten TypeScript-Lauf das Browser-Global in `page.evaluate` (TS2339). Nach dem Wechsel auf 390 Pixel versuchte der Test außerdem einen Link in der geschlossenen Sidebar anzuklicken und lief in einen Timeout. Ein Screenshot unmittelbar nach dem Viewportwechsel zeigte die Sidebar noch während ihrer CSS-Transition. Beim Folgefeature erwartete der Browser-Test nach unvollständigem Import fälschlich keinen Zielwert-Container; die bestehende UI zeigt darin korrekt „–“ und den Hinweis auf die unvollständige Abschlussrechnung.
- Auswirkung: Tests können am Testablauf scheitern oder Übergangszustände als fertige Darstellung dokumentieren, obwohl Import und Berechnungen funktionieren.
- Gegenmaßnahme / nächster Schritt: Fixture als `studyDocument` benennen; Browser-Callbacks verwenden ihre Browser-Globals. Auf Mobilgeräten das Menü über „Navigation öffnen“ bedienen, keine erzwungenen Klicks auf unsichtbare Links. Screenshots mit `animations: 'disabled'` aufnehmen, wie in den bestehenden Ansichtsprüfungen. Fachlichen Zustand über Platzhalter und Meldung prüfen, keine unbegründete Abwesenheit des Darstellungscontainers voraussetzen.
- Prüfung: TypeScript im Produktions- und neutralen Testbuild sowie alle neun Edge-Tests erfolgreich nach Korrektur der Namenskollision und Navigation. Beide damaligen neuen Browser-Tests nach Abschalten der Transition erneut erfolgreich; Desktop- und finale Mobil-Screenshots visuell geprüft. Im Folgefeature alle zehn Edge-Tests erfolgreich mit der fachlichen Platzhalterprüfung. Finale Aufnahme für eigene Hauptbereiche nach Schließen des Offline-Hinweises erneut erfolgreich und visuell geprüft; geschlossene Sidebar und Unterbereiche sind vollständig sichtbar.

### CQ-020 – Feste Pflichtunterbereiche verhindern die Anpassung an andere Studiengänge

- Erfasst / aktualisiert: 2026-10-11 / 2026-10-11
- Status: Behoben
- Betroffene Stellen: `src/types/study.ts`, `src/utils/studyDataValidation.ts`, `src/components/cards/StudyStructurePanel.tsx`, `src/data/studyConfig.example.ts`.
- Beobachtung / Beleg: Das bisherige Datenmodell und der Import verlangten genau fünf studiengangsspezifische Unterbereiche. Weglassen oder eigene Namen wurden zurückgewiesen; die Anzeige setzte ein vorhandenes Objekt voraus. Noten- und Forecast-Berechnungen benötigen diese Unterteilung nicht.
- Auswirkung: Andere Studierende mussten unpassende Unterbereiche angeben. Beim Öffnen des Namensraums dürfen zudem geerbte Eigenschaften wie `constructor` nicht irrtümlich als konfigurierte Bereiche oder Anzeigenamen verwendet werden.
- Gegenmaßnahme / nächster Schritt: Unterstruktur optional und frei benennbar machen; vorhandene Version-1-Daten und deutsche Legacy-Labels erhalten. Eigene Schlüssel prüfen, ECTS-Summen validieren, ohne Unterstruktur keinen leeren Block anzeigen. Die ursprüngliche Änderung ließ Hauptkategorien noch fest; die Folgeänderung CQ-022 öffnet auch diese. Unterbereiche steuern weiterhin keine Abschlussfreigabe.
- Prüfung: Alle 248 Unit-/Client-Tests erfolgreich, einschließlich 30 neuer Fälle für optionale und eigene Unterbereiche, Summen, Namen, Zuordnungen, geerbte Eigenschaften, Anzeige und Speicher-/Backup-Erhaltung. Alle neun Edge-Tests erfolgreich, einschließlich zweier neuer Import-, Reload-, Export- und Mobilprüfungen; bestehende Legacy-Dateien bleiben im Import- und Backup-Test gültig. TypeScript, ESLint, Prettier-Check und Produktionsbuild erfolgreich. Private lokale Standards separat validiert; keine persönlichen Daten ausgegeben oder geändert.

### CQ-018 – Testumzüge brauchen Import-, Mock- und Datenfeldabgleich

- Erfasst / aktualisiert: 2026-10-11 / 2026-10-11
- Status: Behoben
- Betroffene Stellen: `tests/unit/`, `tests/fixtures/`, `StudyDataContext.tsx`, `vite.config.ts`, `playwright.config.ts`, `tsconfig.json`, `eslint.config.js`.
- Beobachtung / Beleg: Beim Zusammenführen der Tests zeigte der erste TypeScript-Lauf fünf veraltete Fixtureimporte und ein versehentlich mit dem Beispiel-Export umbenanntes Datenfeld. Mock-Exports heißen nun `exampleModules` und `exampleStudyConfig`, das echte `StudyData`-Feld bleibt hingegen `modules`.
- Auswirkung: Nur Testdateien zu verschieben genügt nicht; falsche Import- oder Mock-Pfade können die Testdatenbasis verändern. Zu breite Textersetzungen können dabei auch gültige Datenfelder treffen. Ein falsches Include-Muster kann Tests unbemerkt aus dem Lauf entfernen.
- Gegenmaßnahme / nächster Schritt: Testbereiche unter `tests/unit`, `tests/e2e` und `tests/fixtures` bündeln; alle relativen und dynamischen Imports, Mock-Ziele und Exportnamen prüfen. Vitest ausschließlich auf Unit-/Client-Tests begrenzen, Playwright separat konfigurieren und sämtliche Tests in TypeScript und ESLint einschließen. Datenfelder nicht zusammen mit Exportnamen umbenennen.
- Prüfung: TypeScript, ESLint, Prettier-Check, Produktionsbuild und alle sieben Edge-Tests aus dem neuen Testbereich erfolgreich; alle bisherigen 33 Unit-/Client-Testdateien vorhanden und ausgeführt, insgesamt 218 Tests einschließlich eines neuen Tests für die direkt geladene und vor Mutation geschützte Standarddatenquelle. Private lokale JSON-Datei bleibt bytegleich. Bei 54 formatierten TypeScript-/TSX-Produktionsdateien bleibt das normalisierte generierte JavaScript unverändert; zusätzliche JSX-Textknoten enthalten lediglich dieselben Leerzeichen. Der bewusst geänderte Standarddatenimport wird separat durch den neuen Test geprüft.

### CQ-019 – Formatierung erst nach erfolgreichem Prettier-Check als abgeschlossen melden

- Erfasst / aktualisiert: 2026-10-11 / 2026-10-11
- Status: Abgesichert
- Betroffene Stellen: `.prettierrc.json`, `tests/e2e/study-data.spec.ts`, `package.json`.
- Beobachtung / Beleg: Nach der ersten vollständigen Prettier-Formatierung beanstandete `format:check` noch die verketteten `setInputFiles`-Aufrufe. Mit `objectWrap: preserve` erzeugte der erste Durchlauf dort mehrzeilige Objekte, deren neue Form im zweiten Durchlauf eine kürzere Aufrufkette erlaubte. Ein weiterer API-Formatdurchlauf bestätigt danach identische Ausgabe.
- Auswirkung: Ein erfolgreicher `--write`-Aufruf allein garantiert bei einer erstmaligen umfassenden Umformatierung noch keinen bestandenen Formatcheck.
- Gegenmaßnahme / nächster Schritt: Nach `npm run format` immer `npm run format:check` ausführen. Verbleibende Dateien erneut formatieren und Stabilität prüfen; keine `prettier-ignore`-Kommentare zum Verdecken solcher Abweichungen hinzufügen.
- Prüfung: Betroffene Datei erneut formatiert; ein weiterer Formatdurchlauf liefert identische Ausgabe. Der vollständige `format:check` ist erfolgreich, ebenso ESLint, TypeScript, 218 Unit-/Client-Tests und sieben Browser-Tests.

### CQ-017 – Beim Entfernen von Analysen gemeinsame Berechnungsgrundlagen erhalten

- Erfasst / aktualisiert: 2026-10-11 / 2026-10-11
- Status: Abgesichert
- Betroffene Stellen: `src/utils/semesterGradeCalculations.ts`, `recentPerformanceCalculations.ts`, `modelComparisonCalculations.ts`, `ForecastPage.tsx`.
- Beobachtung / Beleg: Recent Performance verwendete `calculateSemesterGradeAverages` aus der bisherigen `regressionCalculations.ts`. Historischer Trend und kumulativer Forecast-Chart wurden auf Nutzerwunsch entfernt; die gemeinsame Semesterbasis wird weiterhin für „Letzte Semester“ benötigt.
- Auswirkung: Ein vollständiges Löschen der bisherigen Trenddatei ohne Übernahme der gemeinsam verwendeten Funktion würde eine verbleibende Analyse beschädigen. Entfernte Panels könnten außerdem über einen Eintrag im Modellvergleich weiterhin erscheinen.
- Gegenmaßnahme / nächster Schritt: Gemeinsame Semesterberechnung unverändert in eine passend benannte Datei verschieben, ihre drei fachlichen Tests erhalten und nur die ausschließlich entfernten Analysen samt Tests abbauen. Trendzeile aus dem Vergleich entfernen; Overview-Notenverlauf und Semester-ECTS-Verlauf erhalten.
- Prüfung: Alle 217 Unit-/Client-Tests, TypeScript, ESLint, Produktionsbuild und sieben Edge-Tests erfolgreich. Vier neue Testfälle prüfen die vereinfachte Forecast-Seite und den Vergleich ohne Trend; Browser-Assertions bestätigen fehlende Panels und vier Vergleichszeilen. Desktop- und Mobil-Screenshots visuell geprüft. Der Importtest prüft weiterhin aktualisierte Recent Performance; die erhaltenen Semesterbasis-Tests sichern ECTS-Gewichtung, fehlende Daten und tatsächliche 5,0 ab.

### CQ-013 – Service Worker brauchen echte Browser-Tests und getrennte Testläufe

- Erfasst / aktualisiert: 2026-10-10 / 2026-10-10
- Status: Abgesichert
- Betroffene Stellen: `vite.config.ts`, `playwright.config.ts`, `tests/e2e/pwa.spec.ts`, `PwaStatus.test.tsx`.
- Beobachtung / Beleg: jsdom unterstützt keinen echten Offline-App-Start über Service Worker. Vitests Standard-Dateiauswahl nahm anfangs auch Playwright-Specs auf und scheiterte an deren separatem Test-Runner.
- Auswirkung: Ohne getrennte Runner kann ein falscher Offline-Nachweis entstehen oder der Unit-Testlauf scheitern.
- Gegenmaßnahme / nächster Schritt: Vitest auf die vorhandenen `tests/unit/**/*.test.{ts,tsx}` beschränken. Playwright separat auf einem neutralen Produktionsbuild ausführen; Manifest, Icons, echten Offline-Reload und Szenariospeicherung prüfen. Eigene Browser-Kontexte und exklusiven Port verwenden.
- Prüfung: Alle 216 Unit-/Client-Tests erfolgreich, darunter sieben PWA-Tests für Auswahl, Hinweise, Fehler und Update-Prüfungen. Zwei echte Edge-Tests bestätigen Manifest, PNG-Abmessungen, Offline-Reload und erhaltene Annahmen. Zusätzlich alle erzeugten JS-/CSS-Dateien im Precache nachgewiesen; der neutrale Testbuild enthält kein persönliches Profil.

### CQ-001 – ECTS-Verteilung und Rundung müssen denselben Gesamtumfang abbilden

- Erfasst / aktualisiert: 2026-10-10 / 2026-10-10
- Status: Abgesichert
- Betroffene Stellen: [ectsCalculations.ts](src/utils/ectsCalculations.ts), `calculateEctsStatusDistribution`; [ModulesPage.tsx](src/pages/ModulesPage.tsx).
- Beobachtung / Beleg: Nur erfasste Statusanteile bei einem Bezugswert des gesamten Studienumfangs lassen eine Lücke. Zudem können einzeln gerundete Anteile zusammen 101 % ergeben; der Regressionstest reproduziert das mit drei Leistungen zu je einem ECTS und einem Ziel von sechs ECTS.
- Auswirkung: Die Anzeige wirkt unvollständig oder widersprüchlich.
- Gegenmaßnahme / nächster Schritt: Fehlende ECTS als „Noch nicht erfasst“ anzeigen, ohne Leistungsdatensätze zu erfinden. Ganze Prozentpunkte gemeinsam nach den größten Nachkommaresten verteilen. Übererfassung ausdrücklich anzeigen und den Bezugswert erhalten.
- Prüfung: [calculations.test.ts](tests/unit/utils/calculations.test.ts), Gruppe „ECTS-Verteilung nach Status“; [ModulesPage.test.tsx](tests/unit/pages/ModulesPage.test.tsx) prüft die sichtbare Summe von 100 % und unveränderte Leistungszahlen. Bei Änderungen an der Anzeige beide prüfen.

### CQ-002 – Persönliche Planung ist nicht die Regelstudienzeit

- Erfasst / aktualisiert: 2026-10-10 / 2026-10-12
- Status: Abgesichert
- Betroffene Stellen: [studyConfig.example.ts](src/data/studyConfig.example.ts), [useStudyAnalytics.ts](src/hooks/useStudyAnalytics.ts), [semesterCalculations.ts](src/utils/semesterCalculations.ts), [SemestersPage.tsx](src/pages/SemestersPage.tsx), [StudyCharts.tsx](src/components/charts/StudyCharts.tsx), [ProfileEditor.tsx](src/components/layout/ProfileEditor.tsx), [profileEditor.ts](src/utils/profileEditor.ts).
- Beobachtung / Beleg: Die Semesterkarte verwendete ursprünglich die Regelstudienzeit als persönlichen Planungswert. Ein längerer geplanter Verlauf braucht auch dann sichtbare Semester, wenn dort noch keine Leistungen eingetragen sind.
- Auswirkung: Semesterfortschritt, ECTS-Planwert, Karten, Filter und Diagrammachsen können unterschiedliche Zeiträume zeigen.
- Gegenmaßnahme / nächster Schritt: `plannedSemesters` für die persönliche Planung verwenden, `regularSemesters` separat als Profilangabe erhalten. Aktuelles Semester und spätere tatsächliche Modulsemester nicht abschneiden; zukünftige Noten nicht vortäuschen. Beim Bearbeiten im Profil alle drei Semesterangaben getrennt halten, Modulsemester erhalten und das aktuelle Semester auch über der geplanten Dauer erlauben. ECTS-Ziele und Bereichsstrukturen nicht aus einer veränderten Semesterzahl neu berechnen.
- Prüfung: [calculations.test.ts](tests/unit/utils/calculations.test.ts), Fälle für geplante Semester ohne Leistungen und tatsächliche Leistungen über der Planung hinaus. Neue Utility-/Client-Tests für getrennte Profilwerte, erhaltene ECTS-Strukturen/Module, aktualisierte durchschnittliche Semester-ECTS und aktuelle Semester oberhalb der Planung erfolgreich. Zwei neue Edge-Abläufe prüfen Änderung aller acht Profilfelder, acht geplante Semesterkarten, zwölf Karten bei aktuellem Semester 12 trotz kürzerem Plan, Forecast-Abgleich, unveränderte Leistungsdaten, Reload und tatsächlichen JSON-Download. Gesamter Lauf: 405 Unit-/Client-Tests und 15 Edge-Tests erfolgreich.

### CQ-003 – Fehlende Note, unbenotete Leistung und nicht erworbene ECTS unterscheiden

- Erfasst / aktualisiert: 2026-10-10 / 2026-10-10
- Status: Abgesichert
- Betroffene Stellen: [study.ts](src/types/study.ts), [gradeCalculations.ts](src/utils/gradeCalculations.ts), [ectsCalculations.ts](src/utils/ectsCalculations.ts), [forecastCalculations.ts](src/utils/forecastCalculations.ts).
- Beobachtung / Beleg: Eine dauerhaft unbenotete Leistung kann ECTS liefern, ohne den GPA zu beeinflussen. Eine fehlende Note bei `graded` ist dagegen offen. Selbst eine versehentlich gesetzte Note darf `ungraded` oder `unknown` nicht zur benoteten Leistung machen.
- Auswirkung: Vermischte Kriterien verfälschen GPA, Fortschritt und Zielrechner; fehlende Werte als 0 verfälschen Diagramme.
- Gegenmaßnahme / nächster Schritt: Benotung über `grading`, erworbene ECTS über `status: 'passed'` bestimmen. Nur offene ausdrücklich benotete Leistungen simulieren; fehlende Noten als fehlend behandeln.
- Prüfung: [calculations.test.ts](tests/unit/utils/calculations.test.ts), Fälle für unbenotete ECTS, versehentliche Noten bei unbenoteten Leistungen, Forecast-Auswahl und fehlende/ungültige Noten.

### CQ-004 – Browser-Speicher ist fallibel und gespeicherte Daten können veralten

- Erfasst / aktualisiert: 2026-10-10 / 2026-10-10
- Status: Abgesichert
- Betroffene Stellen: [forecastStorage.ts](src/utils/forecastStorage.ts), [useForecast.ts](src/hooks/useForecast.ts), [ForecastPage.tsx](src/pages/ForecastPage.tsx).
- Beobachtung / Beleg: Speicherzugriffe können werfen; JSON und gespeicherte Werte können ungültig sein. Alte Modul-IDs müssen nach Änderungen an der Leistungsliste nicht mehr offene benotete Leistungen bezeichnen. Eine vorübergehend leere Zielnote ist kein gültiger Speicherstand.
- Auswirkung: Ungeprüfte Wiederherstellung kann Berechnungen verfälschen, Einstellungen verlieren oder die Anwendung abbrechen lassen.
- Gegenmaßnahme / nächster Schritt: Formatversion und Werte validieren, nur aktuelle offene benotete IDs übernehmen, neue Annahmen ergänzen, ungültige Zielnoten nicht speichern und Speicherfehler im Forecast sichtbar behandeln. Keine echten Leistungsdaten überschreiben.
- Prüfung: [forecastStorage.test.ts](tests/unit/utils/forecastStorage.test.ts) deckt Wiederherstellung, ungültige Daten, Reset und Speicherfehler ab; [useForecast.test.tsx](tests/unit/hooks/useForecast.test.tsx) prüft die initiale Übernahme und Prognose. Die Browser-Prüflücke steht separat in CQ-006.

### CQ-005 – Fehlende Daten nicht durch feste Leistungszahlen oder Platzhalter kaschieren

- Erfasst / aktualisiert: 2026-10-10 / 2026-10-10
- Status: Abgesichert
- Betroffene Stellen: [studyStructureCalculations.ts](src/utils/studyStructureCalculations.ts), [DataCoverageNotice.tsx](src/components/cards/DataCoverageNotice.tsx), [useStudyAnalytics.ts](src/hooks/useStudyAnalytics.ts), [useForecast.ts](src/hooks/useForecast.ts).
- Beobachtung / Beleg: Designvorlagen enthalten Beispielzahlen, während die reale Leistungsliste unvollständig sein kann. Gesamt-ECTS allein bestätigen noch keine vollständige Bereichsstruktur oder geklärte Benotung.
- Auswirkung: Feste Modulzahlen und erfundene Restleistungen täuschen Vollständigkeit vor und können die Abschlussrechnung zu früh freigeben.
- Gegenmaßnahme / nächster Schritt: Leistungszahlen aus echten Datensätzen ableiten. Erfasste, abgeschlossene und vorgesehene ECTS unterscheiden; jeden Bereich und ungeklärte Benotungen berücksichtigen. Echte Daten in Tests auf Invarianten prüfen, synthetische Daten für feste Rechenergebnisse verwenden.
- Prüfung: [calculations.test.ts](tests/unit/utils/calculations.test.ts), Gruppen „Studienstruktur“ und „Öffentliche Standarddaten“. Bei neuen Bereichen oder Status prüfen, ob Abdeckungshinweis und Abschlussfreigabe weiter dieselben Voraussetzungen verwenden.

### CQ-006 – Automatische Speicherung braucht Client-Tests mit Effects

- Erfasst / aktualisiert: 2026-10-10 / 2026-10-10
- Status: Abgesichert
- Betroffene Stellen: [useForecast.test.tsx](tests/unit/hooks/useForecast.test.tsx), [useForecast.client.test.tsx](tests/unit/hooks/useForecast.client.test.tsx), [useForecast.ts](src/hooks/useForecast.ts), [ForecastPage.tsx](src/pages/ForecastPage.tsx).
- Beobachtung / Beleg: Die bisherigen Hook-Tests verwenden `renderToStaticMarkup`; dabei werden `useEffect` und Browserinteraktionen nicht ausgeführt. Vor den ergänzten Client-Tests war die Verbindung zwischen Nutzereingabe, Effect, Speicherstatus und erneutem Öffnen nicht geprüft.
- Auswirkung: Eine Regression in dieser Verbindung könnte trotz erfolgreicher Unit- und SSR-Tests unbemerkt bleiben. Das ist eine Testlücke, kein nachgewiesener Fehler der Speicherung.
- Gegenmaßnahme / nächster Schritt: Client-Tests mit jsdom, React `act` und `createRoot` ergänzen. Noten und Zielnote ändern, gespeicherten Stand nach erneutem Öffnen prüfen, Reset prüfen sowie gesperrten Speicher simulieren. SSR allein führt keine Effects aus.
- Prüfung: [useForecast.client.test.tsx](tests/unit/hooks/useForecast.client.test.tsx) prüft tatsächliche Effects, automatische Speicherung, erneutes Mounten, Reset, ungültige Zielnoten und gesperrten Speicher. Diese Client-Tests ersetzen keine visuelle Browserprüfung.

### CQ-007 – Statische Forecast-Ableitungen verhindern reaktive Laufzeitdaten

- Erfasst / aktualisiert: 2026-10-10 / 2026-10-10
- Status: Behoben
- Betroffene Stellen: [useForecast.ts](src/hooks/useForecast.ts), [useStudyAnalytics.ts](src/hooks/useStudyAnalytics.ts), [Header.tsx](src/components/layout/Header.tsx), [ProfileDialog.tsx](src/components/layout/ProfileDialog.tsx).
- Beobachtung / Beleg: Offene Module und Standardannahmen in `useForecast.ts` werden außerhalb des Hooks einmal beim Modulimport berechnet. Zusätzlich beziehen Hooks und Profilkomponenten ihre Daten unmittelbar aus statischen Dateien. Ein zukünftiger Laufzeitimport könnte diese Werte nicht gemeinsam reaktiv aktualisieren.
- Auswirkung: Neue Modul-IDs würden unter anderem durch die bisherige `setGrade`-Prüfung gegen alte Standardannahmen abgewiesen; Profil und Kennzahlen könnten unterschiedliche Datenstände anzeigen. Mit den aktuell statischen Dateien ist dies kein nachgewiesener Bedienfehler.
- Gegenmaßnahme / nächster Schritt: Gemeinsame StudyData-Datenquelle über Context verwenden; offene Leistungen und Annahmen bei Datenänderungen vor Darstellung und Autosave neu ableiten und abgleichen. Monte Carlo auf aktuelle Module und Profilziel memoizieren. Profilkomponenten verwenden dieselbe Quelle.
- Prüfung: [StudyDataContext.test.tsx](tests/unit/context/StudyDataContext.test.tsx) prüft Datenwechsel mit neuen, entfernten, abgeschlossenen und unbenoteten Modulen, geänderter Konfiguration, Semesterzahlen, GPA, ECTS, Profil und Monte Carlo sowie Speicherung der abgeglichenen Annahmen.

### CQ-008 – Öffentliche Templates entfernen keine persönlichen Daten aus der Git-Historie

- Erfasst / aktualisiert: 2026-10-10 / 2026-12-31
- Status: Behoben
- Betroffene Stellen: frühere `src/data/modules.ts` und `src/data/studyConfig.ts`, `.gitignore`, bestehende Git-Historie. Aktuelle Standarddaten: `.example.ts`-Vorlagen und ignorierte lokale JSON-Datei.
- Beobachtung / Beleg: Im ursprünglichen privaten Repository waren beide persönlichen Datenquellen bereits im initialen Commit enthalten. Ihr späteres Ersetzen durch Beispiele oder Ignorieren privater Dateien entfernt frühere Dateiversionen nicht aus der Historie.
- Auswirkung: Bei Zugriff auf das ursprüngliche Repository wären auch frühere Datenstände lesbar. Ein sauberer aktueller Checkout ist nicht gleich einer bereinigten Historie.
- Gegenmaßnahme / nächster Schritt: Feature 17 sichert eigene Standards in Git-ignoriertem JSON und verwendet neutrale öffentliche Vorlagen. Nach ausdrücklicher Freigabe vom 31.12.2026 wurde dieses Repository neu angelegt: Die Commits mit persönlichen Daten sind zu einem bereinigten ersten Commit zusammengefasst, spätere Commits blieben inhaltlich unverändert.
- Prüfung: 209 Tests, TypeScript und Build erfolgreich. `defaultStudyData.test.ts` prüft Standardauswahl und Validierung; zusätzliche Vite-Laufzeitprüfung bestätigt unveränderte Übernahme der privaten lokalen Standards. Ein Build mit privater Standarddatei enthält private Daten; für öffentliche Builds einen Checkout ohne diese Datei verwenden. Alle Commits der neuen Historie wurden nach den früheren Modulcodes, Profilangaben und Sonderfällen durchsucht; keine Treffer.

### CQ-009 – Sicherheitsmeldungen in der vorhandenen Testwerkzeugkette

- Erfasst / aktualisiert: 2026-10-10 / 2026-10-10
- Status: Behoben
- Betroffene Stellen: `package.json`, `package-lock.json`, frühere Vitest-3-Testwerkzeugkette.
- Beobachtung / Beleg: `npm audit --json` meldet nach Installation von jsdom drei Einträge für `vitest`, `@vitest/mocker` und `tinypool` (ein moderater, zwei kritische Einträge). Keine Meldung betrifft jsdom oder Produktionsabhängigkeiten. Details: GHSA-82fw-gwwq-j7x9, GHSA-5gmw-xhrv-c9v3 und GHSA-85c8-ppgw-ccpr.
- Auswirkung: Die lokale Entwicklungs-/Testwerkzeugkette enthält bekannte Sicherheitsprobleme; die neuen Client-Tests benötigen keinen öffentlich erreichbaren Testserver.
- Gegenmaßnahme / nächster Schritt: Auf Vitest 4.1.11 aktualisiert; deklarierte Unterstützung für Vite 7 und die vorhandene Node-Version vor Installation geprüft. Kein pauschales `npm audit fix --force`. Der Export-Test ersetzt nur Blob-URL-Methoden über eine URL-Unterklasse und erhält den echten Konstruktor, den jsdom und der neue Test-Runner benötigen.
- Prüfung: `npm audit --json` meldet nach der Aktualisierung null Sicherheitslücken einschließlich Entwicklungsabhängigkeiten. Alle 228 Unit-/Client-Tests und TypeScript erfolgreich. Ein zusätzlicher Test prüft ausdrücklich den erhaltenen URL-Konstruktor.

### CQ-010 – Zugängliche Profilbeschriftung war auf einen Namen festgelegt

- Erfasst / aktualisiert: 2026-10-10 / 2026-10-10
- Status: Behoben
- Betroffene Stellen: [Header.tsx](src/components/layout/Header.tsx).
- Beobachtung / Beleg: Der Profilbutton bezog sichtbaren Namen und Avatar aus der Konfiguration, hatte aber einen festen Namen im `aria-label`.
- Auswirkung: Nach einem Profilwechsel hätten Screenreader einen anderen Namen als die sichtbare Profilanzeige ausgegeben.
- Gegenmaßnahme / nächster Schritt: Zugängliche Beschriftung aus derselben aktuellen Studienkonfiguration ableiten.
- Prüfung: [StudyDataContext.test.tsx](tests/unit/context/StudyDataContext.test.tsx) prüft das `aria-label` nach einem Datenwechsel mit synthetischem Profil.

### CQ-011 – Asynchroner Dateiimport muss die Auswahlfolge beachten

- Erfasst / aktualisiert: 2026-10-10 / 2026-10-10
- Status: Abgesichert
- Betroffene Stellen: [StudyDataImport.tsx](src/components/settings/StudyDataImport.tsx).
- Beobachtung / Beleg: Datei-Lesevorgänge können in anderer Reihenfolge als die Dateiauswahl fertig werden. Der Test wählt zwei Dateien und beendet den ersten Lesevorgang zuletzt.
- Auswirkung: Ohne Abgleich könnte eine alte Datei die Vorschau oder Fehleranzeige einer neueren Auswahl überschreiben.
- Gegenmaßnahme / nächster Schritt: Leseanforderungen nummerieren; nur die aktuelle Auswahl darf State aktualisieren. Beim Unmount ausstehende Ergebnisse verwerfen. Eine gültige Vorschau braucht weiterhin ausdrückliche Übernahme.
- Prüfung: [StudyDataImport.test.tsx](tests/unit/components/settings/StudyDataImport.test.tsx) prüft verspätete Ergebnisse, Übernahme, Abbruch und Lesefehler mit synthetischen Daten.

### CQ-012 – Ein ungültiger gespeicherter Datenstand darf beim Fallback nicht verloren gehen

- Erfasst / aktualisiert: 2026-10-10 / 2026-10-10
- Status: Abgesichert
- Betroffene Stellen: [studyDataStorage.ts](src/utils/studyDataStorage.ts), [StudyDataContext.tsx](src/context/StudyDataContext.tsx).
- Beobachtung / Beleg: Gespeichertes JSON kann beschädigt sein oder zu einer nicht unterstützten Formatversion gehören. Ein sofortiger Autosave der geladenen Standards würde den bisherigen Speicherbestand ersetzen.
- Auswirkung: Ein grundsätzlich wiederherstellbarer Stand könnte durch den Fallback verloren gehen.
- Gegenmaßnahme / nächster Schritt: Gespeicherten Bestand validieren und Fehler anzeigen; bei Fehlern Standards im Arbeitsspeicher laden, ohne den alten Speicher zu ändern. Erst bewusste Datenübernahme oder Reset darf ihn ersetzen bzw. löschen. Ungültige neue Daten weder übernehmen noch speichern.
- Prüfung: [studyDataStorage.test.ts](tests/unit/utils/studyDataStorage.test.ts) und [StudyDataPersistence.test.tsx](tests/unit/context/StudyDataPersistence.test.tsx) prüfen Fallback, unveränderte Fehlerdaten, blockierten Speicher, erneutes Öffnen und den abgeglichenen Forecast.

### CQ-014 – Datenpflegehinweise müssen dem aktuellen Datenmodell folgen

- Erfasst / aktualisiert: 2026-10-10 / 2026-10-12
- Status: Behoben
- Betroffene Stellen: `src/pages/ModulesPage.tsx`, `tests/unit/pages/ModulesPage.test.tsx`.
- Beobachtung / Beleg: Nach Umstellung auf öffentliche Vorlagen und JSON-Import verwies der Tabellenfooter noch auf direkte Pflege in `modules.ts`.
- Auswirkung: Nutzer könnten persönliche Daten in eingecheckte Vorlagen schreiben oder ihre Änderungen wegen eines bestehenden Browserstands nicht sehen.
- Gegenmaßnahme / nächster Schritt: UI-Editoren für Leistungen und freigegebene Profilfelder anbieten; für JSON-Dateien auf Speichern oder Import unter Einstellungen verweisen. Bei Änderungen der Datenquelle auch sichtbare Pflegehinweise und `STARTUP.md` prüfen. Bereichsdefinitionen und ECTS-Ziele seit dem 15.10.2026 auch im validierten Struktur-Editor unter Einstellungen pflegen.
- Prüfung: Aktualisierter Regressionstest in `tests/unit/pages/ModulesPage.test.tsx` verlangt den Editor und den JSON-Einstellungshinweis und schließt die alte Dateianweisung aus. Neue Client-Tests sichern die tatsächlichen Bearbeitungsabläufe; gesamter Lauf mit 336 Unit-/Client-Tests erfolgreich.

### CQ-015 – Fortschrittsbalken müssen ihren ARIA-Wert genauso begrenzen wie ihre Breite

- Erfasst / aktualisiert: 2026-10-10 / 2026-10-10
- Status: Behoben
- Betroffene Stellen: `src/components/cards/StatCard.tsx`, `tests/unit/components/cards/StatCard.test.tsx`.
- Beobachtung / Beleg: Die sichtbare Balkenbreite war auf 0–100 % begrenzt, `aria-valuenow` verwendete aber den unbegrenzten Eingangswert. Eine längere tatsächliche Studiendauer als geplant kann einen Wert über 100 liefern.
- Auswirkung: Screenreader erhalten einen Wert außerhalb des angegebenen ARIA-Bereichs und abweichend von der sichtbaren Darstellung.
- Gegenmaßnahme / nächster Schritt: Einen gemeinsamen begrenzten Fortschrittswert verwenden; nicht endliche Eingaben auf 0 setzen. Ursprüngliche ECTS und berechnete Rohanteile bleiben unverändert.
- Prüfung: Fünf neue Testfälle für Überlauf, negative Werte, normale Dezimalwerte, NaN und Infinity erfolgreich.

### CQ-016 – Trendsymbole müssen kleinere Noten als Verbesserung einordnen

- Erfasst / aktualisiert: 2026-10-10 / 2026-10-10
- Status: Behoben
- Betroffene Stellen: `OverviewPage.tsx`, `SemestersPage.tsx`, `ForecastPage.tsx`, `GradeTrend.tsx`.
- Beobachtung / Beleg: Desktop-/Mobil-Screenshots mit synthetisch schlechter werdenden Noten zeigten grüne Trendsymbole. Forecast nutzte auch bei einer schlechteren angenommenen Note dasselbe grüne Abwärtssymbol.
- Auswirkung: Farben und Pfeile können den korrekt berechneten Zahlenwert als positive Entwicklung erscheinen lassen.
- Gegenmaßnahme / nächster Schritt: Gemeinsame `GradeTrend`-Darstellung mit negativer Differenz als Verbesserung, positiver als Verschlechterung und fehlenden oder unveränderten Werten neutral. Zugängliche Beschriftung erklärt die Bedeutung.
- Prüfung: Fünf neue Darstellungstests und Browser-Assertions für die drei Ansichten erfolgreich; alle 228 Unit-/Client-Tests und sieben Edge-Tests bestanden. Finale Desktop-/Mobil-Screenshots zeigen passende Farben und Richtung. Datenberechnungen bleiben unverändert.
