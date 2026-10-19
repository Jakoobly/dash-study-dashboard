# Dash einrichten und nutzen

Diese Anleitung richtet sich an Menschen, die Dash einrichten, personalisieren, nutzen oder weiterentwickeln möchten. Sie dient auch als Anleitung, wenn du das Projekt mit KI-Unterstützung aufsetzt. Die kurze Projektübersicht steht in [README.md](README.md); verbindliche Arbeitsregeln für KI-Agenten stehen in [AGENTS.md](AGENTS.md).

Dash läuft lokal ohne Backend, Datenbank oder Anmeldung. Die vier Analyseansichten heißen Overview, Module, Semester und Forecast; Einstellungen bündelt Import, Backup und Reset.

- [Projekt herunterladen und starten](#projekt-herunterladen-und-starten)
- [Eigene Daten und Studienstruktur](#eigene-daten)
- [Datenformat](#datenformat-version-1)
- [Lokale Speicherung](#lokale-speicherung)
- [Backup und Zurücksetzen](#backup-und-zurücksetzen)
- [Forecast](#forecast)
- [Berechnungsregeln](#berechnungsregeln)
- [PWA und Offline-Nutzung](#pwa-installieren-und-offline-nutzen)
- [Datenschutz und Veröffentlichung](#github-vorlage-und-datenschutz)
- [Entwicklung und Prüfungen](#entwicklung-und-prüfungen)

## Projekt herunterladen und starten

Voraussetzungen: Git sowie Node.js 22.22.2+ oder 24.15+ mit npm. Diese Node-Mindestversionen werden von den Client-Tests mit jsdom benötigt. Das bestehende Repository ist privat; zum Klonen benötigst du Zugriff darauf.

1. Repository klonen oder eine vorhandene Kopie öffnen:

   ```sh
   git clone https://github.com/Jakoobly/uni-dashboard.git
   cd uni-dashboard
   ```

2. Den Projektordner in VS Code öffnen, beispielsweise über **Datei → Ordner öffnen**. Alle folgenden Befehle im Terminal dieses Ordners ausführen.
3. Abhängigkeiten anhand des eingecheckten Lockfiles installieren und den Entwicklungsserver starten:

   ```sh
   npm ci
   npm run dev
   ```

Öffne die ausgegebene Adresse, normalerweise `http://127.0.0.1:5173`. In VS Code lässt sich die Adresse über „Simple Browser: Show“ öffnen. Den Server mit `Strg+C` im Terminal beenden; später genügt erneut `npm run dev`. Nach Änderungen am Lockfile, etwa durch `git pull`, die Abhängigkeiten erneut mit `npm ci` installieren. `npm install` ist für beabsichtigte Dependency-Änderungen vorgesehen. Für PWA-Installation und Offline-Prüfung verwende einen unterstützten externen Browser.

Falls PowerShell `npm.ps1` blockiert, verwende `npm.cmd ci` und `npm.cmd run dev`; entsprechend gilt das für die weiteren npm-Befehle. Eine Änderung der Ausführungsrichtlinie ist nicht nötig.

## Eigene Daten

Beim Öffnen oder Neuladen begrüßt dich Dash für fünf Sekunden mit dem Anzeigenamen aus dem geladenen Studienprofil. Über **Begrüßung schließen** kannst du die Meldung vorzeitig ausblenden. Bei Seitenwechseln innerhalb des Dashboards erscheint sie nicht erneut. Die Meldung wird direkt im Dashboard angezeigt und benötigt keine Browser-Benachrichtigungsfreigabe.

Ein neuer Checkout enthält neutrale, absichtlich unvollständige Beispiele in [modules.example.ts](src/data/modules.example.ts) und [studyConfig.example.ts](src/data/studyConfig.example.ts). Sie sind keine echte Leistungsliste. Fehlende ECTS werden sichtbar ausgewiesen; die App erfindet dafür keine Leistungen.

Die Standarddatenquelle lädt diese Beispiele direkt. Zusätzliche Weiterleitungsdateien `modules.ts` und `studyConfig.ts` sind nicht erforderlich. Deine eigenen lokalen Standards gehören in `study-data.local.json`; ein gespeicherter Browserstand hat weiterhin Vorrang.

### An den eigenen Studiengang anpassen

Profil, Gesamt-ECTS, Regelstudienzeit, persönliche Semesterplanung und Zielnote sind konfigurierbar. **Die Hauptbereiche sind frei wählbar:** In `ectsStructure` stehen ihre Namen als Schlüssel und ihre nicht negativen ECTS-Ziele als Werte. Du brauchst weder genau fünf Bereiche noch ein Abschlussprojekt oder eine Bachelorarbeit. Beispielsweise kann ein Studium mit 120 ECTS so gegliedert sein:

```json
"ectsStructure": {
  "Fachmodule": 60,
  "Laborpraktika": 30,
  "Masterarbeit": 30
}
```

Die Summe muss `totalEcts` ergeben. Jede Leistung erhält unter `category` exakt einen der konfigurierten Schlüssel, beispielsweise `"category": "Laborpraktika"`. Filter, Tabellen, Datenabdeckung und Zielrechnung verwenden diese Konfiguration. Nicht benötigte Bereiche können entfallen; ein Ziel von `0` ist ebenfalls erlaubt. Die bisherigen Schlüssel `compulsory`, `elective`, `freeElective`, `project`, `thesis` bleiben gültig und behalten ihre deutschen Anzeigenamen. Eigene Schlüssel werden direkt angezeigt. Zum Umbenennen eines Bereichs auch die `category`-Zuordnungen seiner Leistungen anpassen; deren stabile Modul-IDs bleiben erhalten.

Modulname, Code, ECTS, tatsächliche Note, Prüfungsform, Semester und Bereich sind individuell festlegbar. Status (`planned`, `current`, `passed`, `failed`) und Benotungsart (`graded`, `ungraded`, `unknown`) behalten definierte Zustände, damit Fortschritt und Noten eindeutig berechnet werden. Besondere Prüfungsregeln sind weiterhin separat zu klären. Leistungen lassen sich auf der Seite **Module** hinzufügen, bearbeiten und löschen. Profilangaben und Semesterplanung sind im Studienprofil bearbeitbar; Gesamt-ECTS und die Definition der Haupt-/Unterbereiche bearbeitest du unter **Einstellungen → Studienstruktur**. JSON bleibt als Alternative verfügbar.

**`compulsoryStructure` ist optional.** Wenn du keine Unterteilung des Pflichtbereichs benötigst, das Feld ganz weglassen. Die öffentlichen Beispiele verwenden keine Pflichtunterbereiche. Du kannst eigene Unterbereiche mit ihren Namen als Schlüssel ergänzen, beispielsweise bei einem Pflichtziel von 96 ECTS:

```json
"compulsoryStructure": {
  "Mathematische Grundlagen": 24,
  "Fachliche Grundlagen": 48,
  "Vertiefung": 24
}
```

Die Namen dürfen nicht leer sein; die nicht negativen ECTS-Ziele müssen zusammen das Ziel des zugeordneten Hauptbereichs ergeben. Bestehende Dateien verwenden dafür weiterhin `ectsStructure.compulsory`. Für einen selbst benannten Hauptbereich optional `"compulsoryCategory": "Fachmodule"` ergänzen; dieser Schlüssel muss in `ectsStructure` vorhanden sein. Die Namen `compulsoryStructure`, `compulsoryCategory` und `compulsoryArea` bleiben aus Kompatibilitätsgründen bestehen, die Zuordnung kann aber auf einen frei benannten Bereich zeigen. Eine Leistung kann optional `"compulsoryArea": "Mathematische Grundlagen"` erhalten. Bei vorhandener Unterstruktur muss dieser Name exakt einem ihrer Schlüssel entsprechen. Ohne Unterstruktur bleibt eine solche Textzuordnung zulässig, es gibt dafür aber keine Bereichsziele. Die Unterteilung verändert weder Notengewichtung noch Forecast oder Abschlussfreigabe; dafür werden weiterhin die Hauptbereiche verwendet.

Bestehende Version-1-Dateien bleiben gültig. Die bisherigen Schlüssel `economics`, `computerScience`, `informationSystems`, `dataScience` und `socialSciences` behalten zur Kompatibilität ihre deutschen Anzeigenamen; eigene Schlüssel werden direkt als Namen angezeigt. Es erfolgt keine automatische Ergänzung oder Umbenennung deiner Daten. JSON-Import oder die private lokale Standarddatei können den gesamten Studienstand personalisieren; Profilangaben, Semesterplanung, Leistungen und die gesamte Studienstruktur sind zusätzlich im UI bearbeitbar.

### Studienstruktur bearbeiten

1. Unter **Einstellungen → Studienstruktur** auf **Studienstruktur bearbeiten** klicken.
2. Gesamt-ECTS und die Namen/ECTS-Ziele der Hauptbereiche anpassen. **Hauptbereich hinzufügen** ergänzt einen Bereich; 0 ECTS sind erlaubt. Namen müssen eindeutig und nicht leer sein, die Ziele zusammen die Gesamt-ECTS ergeben.
3. Optional **Unterbereiche verwenden** aktivieren, einen Elternbereich auswählen und Unterbereiche mit ihren Zielen ergänzen. Deren Summe muss dem Elternziel entsprechen. Bestehende freie Unterbereichszuordnungen müssen bei aktivierter Unterstruktur einen gleichnamigen Eintrag haben.
4. **Studienstruktur speichern** prüft den gesamten Stand und übernimmt ihn gemeinsam für alle Ansichten. Umbenennungen aktualisieren Leistungszuordnungen und Elternbereich automatisch; Leistungs-IDs, Noten und Semester bleiben erhalten. Alte technische Bereichsnamen werden im Editor unverändert angezeigt; bekannte alte Schlüssel behalten außerhalb des Editors ihre kompatiblen Anzeigenamen.
5. Zum Entfernen eines belegten Bereichs zuerst dessen Leistungen auf der Modulseite umordnen. Einen gewählten Elternbereich zuerst wechseln. Beim Deaktivieren der Unterstruktur bleiben bestehende Textzuordnungen erhalten.
6. **Abbrechen** verwirft den Entwurf. Nach einem zwischenzeitlichen Datenwechsel die Bearbeitung abbrechen und neu öffnen. Speicherung im Browser und explizites JSON-Backup funktionieren wie bei Profil und Leistungen.

### Profil und Semesterplanung bearbeiten

1. Über den Profilbutton oben rechts das Studienprofil öffnen und **Profil bearbeiten** wählen.
2. Anzeigename, Studiengang, Abschluss, Hochschule, Regelstudienzeit, geplante Studiendauer, aktuelles Semester und Zielnote anpassen. Alle acht Felder sind erforderlich. Die drei Semesterfelder erlauben nur Ziffern und müssen positive ganze Zahlen ergeben. Die Zielnote erlaubt Dezimalpunkt oder -komma und liegt zwischen 1,0 und 4,0. Ungültige Zeichen werden ohne Umdeutung zurückgewiesen; Feldfehler erscheinen nach Verlassen oder Speicherversuch.
3. **Profil speichern** übernimmt gültige Angaben in denselben Studienstand wie Leistungen und JSON-Import. Analysen und Header aktualisieren sich sofort; die Änderungen werden im Browser gespeichert. Bei Fehlern erhält das erste ungültige Feld den Fokus. **Abbrechen**, Schließen oder Escape verwerfen den Entwurf.
4. Für ein Datei-Backup anschließend unter **Einstellungen → JSON-Datei speichern** den aktuellen Stand in die ausgewählte Datei schreiben oder **Studiendaten exportieren** verwenden. Das Speichern des Profils allein verändert keine JSON-Datei.

Regelstudienzeit und persönlich geplante Dauer bleiben getrennte Angaben. Semesterfortschritt und ECTS-Planwert verwenden die geplante Dauer. Das aktuelle Semester wird manuell festgelegt oder optional aus persönlichen Zeiträumen ermittelt und darf darüber liegen, etwa bei einer Verlängerung; tatsächliche Modulsemester werden nicht verschoben. Der Gesamtumfang wird im Profil nur angezeigt; Bereichsdefinitionen und sämtliche ECTS-Ziele werden unter **Einstellungen → Studienstruktur** bearbeitet. Leistungen und Bereichsstrukturen bleiben beim Speichern erhalten.

Die Profilzielnote wird beim Speichern auch für das aktuelle Forecast-Szenario übernommen; vorhandene Annahmen für offene benotete Leistungen bleiben erhalten. Eine davon abweichende Szenario-Zielnote kannst du danach wieder im Forecast wählen. Speicherfehler erscheinen in der Profilansicht; der geänderte Stand bleibt im Arbeitsspeicher nutzbar und lässt sich als JSON sichern. Das Formular verwendet auf Desktop zwei gleich breite Spalten und auf schmalen Bildschirmen eine Spalte.

### Aktuelles Semester automatisch ermitteln

Im Profil unter **Profil bearbeiten → Semesterermittlung** den Modus **Automatisch nach Zeiträumen** wählen. Der bisherige Wert heißt dann **Manuelles Rückfallsemester**. Über **Zeitraum hinzufügen** pro Fachsemester Semesterzahl, Beginn und Ende eintragen. Alle Zeiträume müssen vollständig sein; Start- und Endtag zählen jeweils dazu. Semesterferien gehören in den Zeitraum. Verschiedene Semester dürfen sich auch an Grenztagen nicht überschneiden; spätere Zeiträume benötigen höhere Semesterzahlen. Semester können übersprungen werden, müssen aber eindeutig sein.

Am heutigen **lokalen Kalendertag des Geräts** gilt das passende Fachsemester. In Lücken, vor dem ersten und nach dem letzten Zeitraum gilt der manuelle Rückfallwert. Für Urlaubssemester oder Unterbrechungen eine Lücke lassen und den Rückfallwert bewusst festlegen; die App zählt keine zusätzlichen Semester hinzu. Ein Wechsel zurück zu **Manuell** verwendet sofort den manuellen Wert und erhält die hinterlegten Zeiträume.

Öffnen, lokaler Tageswechsel und Rückkehr zum Tab aktualisieren alle Ansichten gemeinsam; eine minütliche Prüfung berücksichtigt auch Änderungen der Gerätezeit oder Zeitzone. Module und ihre Semester werden nicht verschoben. Eigene Forecast-Annahmen und die Szenariozielnote bleiben beim bloßen automatischen Tageswechsel erhalten. Ein zwischenzeitlich veränderter Datenstand sperrt offene Entwürfe wie bisher.

Modus, Rückfallwert und Zeiträume werden im Browser sowie im JSON-Backup gespeichert. Alte Dateien ohne Zeitplanung bleiben manuell. Dateischreiben erfolgt weiterhin nur auf Klick; automatisch geänderte Semesterzahlen schreiben keine private JSON-Datei. Beim Import einer automatischen Planung wird das Semester für den aktuellen lokalen Tag neu bestimmt.

### Leistungen im Dashboard pflegen

Das Formular ist auf Desktop für zwei gleich breite Spalten ausgelegt. Zusammengehörige Angaben stehen nebeneinander; alle Eingaben und Dropdowns haben dieselbe Höhe. Auf schmalen Bildschirmen werden die Felder untereinander angezeigt. Fehler- und Hinweisbereiche halten die Ausrichtung stabil.

**Prüfungsform-Vorschläge:** Das Feld bietet übliche Formen wie schriftliche Prüfung, mündliche Prüfung oder Hausarbeit sowie bereits in deinen aktuellen Daten verwendete Prüfungsformen an. „Prüfung“ und „Klausur“ werden einheitlich als **Schriftliche Prüfung** angezeigt und beim Speichern über den Editor so übernommen; dadurch gibt es nur einen Vorschlag dafür. Importierte Daten und vorhandene Backups werden nicht automatisch umgeschrieben. Einen Vorschlag auswählen oder eine eigene Bezeichnung eingeben; die Auswahl ist keine abschließende Liste. Leere Prüfungsformen bleiben erlaubt. Die native Vorschlagsliste wird vom Browser dargestellt und lässt sich etwa durch Eingeben eines Wortanfangs öffnen.

1. **Module → Leistung hinzufügen** öffnet das Formular. Zum Bearbeiten das Stiftsymbol in der jeweiligen Tabellenzeile wählen.
2. Name, positive ECTS, Hauptbereich, Status und Benotung angeben. Neue Leistungen starten mit **Benotung offen**. Code, Prüfungsform, Semester, Unterbereich und tatsächliche Note sind optional. Das Semesterfeld nimmt ausschließlich Ziffern an; ECTS und Noten erlauben Ziffern mit Dezimalpunkt oder -komma. Buchstaben, Vorzeichen, Exponenten und gemischte Dezimaltrennzeichen werden auch beim Einfügen zurückgewiesen; der bisherige Feldwert bleibt erhalten. Semester müssen positive ganze Zahlen sein und dürfen über die geplante Studiendauer hinausgehen.
3. Hauptbereiche stammen aus deiner Konfiguration. Bei vorhandener Unterstruktur einen konfigurierten Unterbereich auswählen; ohne Struktur ist eine freie optionale Textzuordnung möglich. Bereiche und ihre Ziele werden unter **Einstellungen → Studienstruktur** bearbeitet.
4. Beim Verlassen eines Felds erscheinen konkrete Hinweise zu fehlendem Namen, nicht positiven ECTS, ungültigem Semester oder einer Note außerhalb von 1,0 bis 5,0. **Leistung speichern** prüft dieselben Datenregeln wie der JSON-Import und fokussiert das erste ungültige Feld. Korrigierte Feldfehler verschwinden direkt; ungültige Angaben verändern den bisherigen Studienstand nicht. Erfolgreiche Änderungen aktualisieren Analysen und Forecast sofort und werden im Browser gespeichert. IDs entstehen automatisch und bleiben beim Bearbeiten erhalten.
5. Zum Löschen das Papierkorbsymbol wählen und **Endgültig löschen** bestätigen. **Abbrechen**, Schließen oder Escape verwerfen die Formularänderungen. Gelöschte Leistungen lassen sich über ein vorher exportiertes Backup wiederherstellen; ein Import ersetzt den gesamten Studienstand.

Nur **Benotet** erlaubt eine tatsächliche Note von 1,0 bis 5,0. Beim Wechsel auf **Unbenotet** oder **Benotung offen** wird die bisherige Note entfernt; der Status bleibt unabhängig davon. Eine abgeschlossene unbenotete Leistung liefert ECTS, ohne in den Notenschnitt einzugehen. Unbekannte Semester und ausstehende Noten leer lassen. Zusätzliche Leistungen dürfen Bereichsziele überschreiten; die bestehende Abdeckungsanzeige meldet Übererfassung.

Offene Forecast-Annahmen bleiben bei unveränderten IDs erhalten. Neue offene benotete Leistungen erhalten Standardannahmen; gelöschte, abgeschlossene oder nicht mehr benotete Leistungen entfallen aus den Annahmen. Bei einer Datenänderung wird die Szenario-Zielnote wie bei einem Import aus dem Studienprofil übernommen. Speicherfehler werden direkt auf der Modulseite angezeigt; Änderungen bleiben dann im Arbeitsspeicher nutzbar und können als JSON gesichert werden.

### Variante A: JSON importieren

1. Ein JSON-Dokument in Version 1 erstellen oder ein vorhandenes Dash-Backup verwenden.
2. Unter **Einstellungen → Studiendaten importieren → JSON-Datei auswählen** die Datei auswählen. Der Dateiname erscheint unter dem Button; die Auswahl übernimmt noch keine Daten.
3. Validierung und Vorschau prüfen. Erst **Diese Studiendaten übernehmen** ersetzt den aktuellen Stand.

Abbrechen, Lesefehler und ungültige Dateien verändern keine Daten. Nach Übernahme aktualisieren sich Profil, GPA, ECTS, Semester und alle Forecast-Modelle gemeinsam. Der neue Stand wird im Browser gespeichert.

### Variante B: Eigene Kopie der Vorlagen anpassen

Die beiden `.example.ts`-Dateien zeigen Profil- und Leistungsfelder. Für eigene lokale Standards dieselbe Struktur in **`src/data/study-data.local.json`** mit den drei Wurzelfeldern `version`, `studyConfig` und `modules` übernehmen. Einen passenden Ausgangspunkt erhältst du auch, indem du die Beispieldaten im Dashboard exportierst und diese JSON-Datei unter dem genannten lokalen Pfad ablegst. Anschließend Name, Studienziele und Leistungen dort anpassen; JSON-Zahlen verwenden einen Dezimalpunkt.

Die lokale Datei wird beim nächsten Start beziehungsweise Build validiert geladen. Fehlerhafte lokale Standards werden ausdrücklich gemeldet und nicht still korrigiert. Öffentliche Beispiele nur mit neutralen Werten pflegen; persönliche Leistungen gehören in die ignorierte Datei oder in einen Import.

Die Startreihenfolge ist:

1. Gültige Studiendaten aus dem Browser-Speicher.
2. Eigene lokale Standarddatei, falls vorhanden.
3. Öffentliche Beispieldaten.

Ein bereits gespeicherter Browserstand hat Vorrang vor Dateiänderungen. Zum Übernehmen eines neuen Standes die Datei importieren. Nach einem bestätigten Reset werden die aktuellen Standards geladen.

## Datenformat Version 1

Ein Backup enthält ausschließlich:

| Feld          | Bedeutung                                                                                                   |
| ------------- | ----------------------------------------------------------------------------------------------------------- |
| `version`     | Zahl `1`                                                                                                    |
| `studyConfig` | Vollständiges Profil, ECTS-Struktur, Regelstudienzeit, persönliche Planung, aktuelles Semester und Zielnote |
| `modules`     | Leistungen mit stabilen eindeutigen IDs                                                                     |

Eine Leistung braucht `id`, `name`, positive `ects`, `category`, `status` und `grading`. Optional sind `code`, `grade`, `semester`, `compulsoryArea` und `examType`. Unbekannte optionale Werte auslassen, nicht als `null` speichern. Unbekannte Felder und nicht unterstützte Versionen werden zurückgewiesen. Eine unvollständige Leistungsliste ist erlaubt.

**Fehlende Note ist nicht gleich unbenotet.** `graded` bezeichnet eine benotete Leistung, auch solange die Note fehlt; `ungraded` eine dauerhaft unbenotete Leistung; `unknown` eine noch ungeklärte Benotung. Unbenotete und ungeklärte Leistungen dürfen kein `grade`-Feld haben. Bekannte Semester sind positive ganze Zahlen und können über die geplante Studiendauer hinausgehen.

Die vollständigen Feld- und Validierungsregeln stehen in [STUDY_DATA_FORMAT.md](docs/STUDY_DATA_FORMAT.md); die TypeScript-Typen in [study.ts](src/types/study.ts).

## Lokale Speicherung

Alle Studiendaten werden lokal auf diesem Gerät gespeichert. Die App verwendet zwei getrennte `localStorage`-Schlüssel:

| Schlüssel               | Inhalt                                                |
| ----------------------- | ----------------------------------------------------- |
| `studyly.study-data.v1` | Validiertes Studienprofil und Leistungen              |
| `studyly.forecast.v1`   | Aktuelle manuelle Notenannahmen und Szenario-Zielnote |

Änderungen am Szenario werden automatisch gespeichert. Nach einem Datenwechsel bleiben Annahmen für weiterhin offene benotete IDs erhalten; neue IDs erhalten illustrative Defaults, entfernte oder abgeschlossene IDs entfallen. Das Ziel wird aus dem neuen Profil übernommen.

Speicher gilt je Browser und Adresse einschließlich Port. `localhost`, `127.0.0.1`, Entwicklungs- und Preview-Port sowie die VS-Code-Vorschau können getrennte Speicher haben. Das Löschen von Browserdaten entfernt gespeicherte Stände; private Sitzungen können sie beim Schließen verwerfen. Es gibt keine Synchronisation zwischen Geräten.

Speicherfehler werden angezeigt; Berechnungen bleiben im Arbeitsspeicher nutzbar. Ungültige gespeicherte Studiendaten führen zu einem Standard-Fallback, ohne den alten Speicher automatisch zu überschreiben. Eine ungültige manuelle Zielnote überschreibt kein gültiges gespeichertes Szenario.

## Backup und Zurücksetzen

### Direkt in eine JSON-Datei speichern

1. **Einstellungen → JSON-Datei speichern** wählen. In einem unterstützten Browser wie Edge oder Chrome erscheint der Speicherdialog. Die VS-Code-Vorschau unterstützt diese Funktion möglicherweise nicht; dort den bisherigen Download-Export verwenden oder die App im externen Browser öffnen.
2. Eine neue oder vorhandene Zieldatei auswählen und die Schreibfreigabe erteilen. Für deine Projektstandards kannst du ausdrücklich **`src/data/study-data.local.json`** auswählen. Beim ersten Speichern kann die ausgewählte Datei durch den aktuellen Dashboard-Stand ersetzt werden; die Dateiauswahl importiert ihren bisherigen Inhalt nicht. Falls du deren Stand übernehmen möchtest, sie **vorher importieren**.
3. Nach weiteren Änderungen erneut **JSON-Datei speichern** klicken. Die Zieldatei bleibt während der App-Sitzung auch bei Seitenwechseln ausgewählt. Die Anzeige nennt den Dateinamen und weist auf noch nicht gespeicherten Stand hin. Es gibt kein automatisches Dateischreiben.
4. Über **Andere JSON-Datei wählen** eine andere Zieldatei festlegen. Nach Neuladen oder erneutem Öffnen muss die Datei wieder ausgewählt werden; Datei-Handles und Schreibrechte werden nicht dauerhaft in der App gespeichert.

Vor einem weiteren Schreibvorgang vergleicht die App den Dateiinhalt mit dem zuletzt von ihr gespeicherten Stand. Zwischenzeitliche Änderungen etwa in VS Code führen zu einer Fehlermeldung statt einer Überschreibung. Zuerst den extern geänderten Stand importieren und die Zieldatei bewusst erneut auswählen, oder die Dashboard-Änderungen in einer anderen Datei sichern. Diese Prüfung ist keine Dateisperre gegen exakt gleichzeitige Änderungen durch andere Programme.

Ein Schreibfehler verändert die geladenen Studiendaten nicht. Browser-Persistenz und Dateispeichern sind getrennt: Nur ein erfolgreicher Klick aktualisiert die JSON-Datei, und ein gespeicherter Browserstand hat beim nächsten Start weiterhin Vorrang. Änderungen an der lokalen Standarddatei können im Entwicklungsserver ein Neuladen auslösen. Die Datei enthält dasselbe Version-1-Dokument wie der Download-Export, ohne manuelle Forecast-Annahmen. In Browsern ohne direkten Dateizugriff bleibt der Download verfügbar. Es gibt keinen zusätzlichen Server und keine Cloud-Synchronisation.

### Backup herunterladen und Daten zurücksetzen

**Einstellungen → Studiendaten exportieren** startet den Download einer JSON-Datei mit Datum im Namen, beispielsweise `study-dashboard-2026-10-10.json`. Export und erneuter Import erhalten semantisch denselben Studienstand. Backups enthalten keine manuellen Forecast-Annahmen, Filter oder Simulationsergebnisse; das Szenario bleibt separat im Browser gespeichert. Backups regelmäßig außerhalb des Repositorys aufbewahren.

**Daten zurücksetzen** verlangt eine zweite Bestätigung und entfernt nur die beiden Dash-Speicherstände. Anschließend werden Standarddaten und Standardannahmen geladen. Andere Browserdaten bleiben erhalten. Der Studiendatenspeicher bleibt bis zur nächsten Übernahme leer; das Standard-Szenario wird wieder automatisch gespeichert. Die lokale Standarddatei wird nicht gelöscht. Bei einem Speicherfehler bleibt der geladene Stand erhalten und die App meldet, dass der Reset nicht vollständig gelungen ist.

## Forecast

| Modell / Analyse   | Datenbasis und Bedeutung                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------------------------- |
| Manuelles Szenario | Tatsächliche Noten plus gewählte Annahmen für offene benotete Leistungen                                 |
| Aktueller GPA      | ECTS-gewichtete gültige tatsächliche Noten                                                               |
| Letzte Semester    | Gemeinsamer ECTS-gewichteter Schnitt der letzten zwei vergangenen Semester mit Noten                     |
| Monte Carlo        | 10.000 unabhängige Ziehungen aus der historischen Modulnotenverteilung, gewichtet mit tatsächlichen ECTS |
| Notensensitivität  | GPA-Änderung durch Hinzufügen genau einer ausgewählten offenen benoteten Leistung                        |

Der Modellvergleich zeigt manuelles Szenario, aktuellen Schnitt, letzte Semester und Monte-Carlo-Median. Die Modelle haben unterschiedliche Bezugsgrößen und werden nicht zu einem Score vermischt. Der Notenverlauf bleibt in Overview, der ECTS-Verlauf auf der Semesterseite. Monte Carlo zeigt Mittelwert, Median, Quantile und den Modellanteil mit Schnitt höchstens der Profilzielnote; dieser Anteil ist keine zugesicherte Wahrscheinlichkeit deiner tatsächlichen Abschlussnote. Unter sechs vorhandenen Noten findet keine Simulation statt; bei sechs bis neun erscheint ein Hinweis auf die geringe Basis.

Die qualitative Datenbasis zählt gültige tatsächliche Noten: unter 6 sehr gering, 6–9 gering, 10–14 brauchbar, 15–20 gut, ab 21 sehr gut. Sie ist kein statistisches Konfidenzniveau. Die anfänglichen 1,3-/1,7-Annahmen sind illustrative Defaults. Best Case verwendet 1,0, Worst Case 4,0, Realistisch die gewählten Annahmen auf derselben Leistungsbasis.

## Berechnungsregeln

- GPA: `Summe(Note × ECTS) / Summe(benotete ECTS)`. Gültige tatsächliche Noten liegen zwischen 1,0 und 5,0 und zählen unabhängig vom Status. Ohne Noten bleibt der GPA leer; intern wird nicht gerundet.
- Benotung und Status sind getrennt: Unbenotete bestandene Leistungen liefern ECTS, aber keinen GPA-Einfluss. Nur Status `passed` zählt als abgeschlossener ECTS-Fortschritt.
- Forecast simuliert ausschließlich offene `current`-/`planned`-Leistungen mit `grading: 'graded'` ohne gültige tatsächliche Note. Annahmen stammen aus den erlaubten Optionen 1,0–4,0; echte Noten bleiben unverändert.
- Zielrechner: `(Zielnote × (benotete ECTS + offene benotete ECTS) − GPA × benotete ECTS) / offene benotete ECTS`. Unbenotete Rest-ECTS gehören nicht in diesen Nenner.
- Eine vollständige Abschluss-/Zielrechnung braucht vollständige Bereichsabdeckung und geklärte Benotungen. Sonst zeigt die App eine Prognose der erfassten Noten und benennt fehlende Daten.
- ECTS nach Status verwendet den gesamten Studienumfang; fehlende Erfassung erscheint separat. Ganze Anzeigeprozente werden gemeinsam auf 100 % abgestimmt. Übererfassung wird ausdrücklich ausgewiesen.
- `plannedSemesters` steuert persönliche Planung, Fortschritt und Planwerte; `regularSemesters` bleibt eine getrennte Profilangabe. Spätere tatsächliche Semester werden nicht abgeschnitten.
- Semester-GPA ist ECTS-gewichtet; „Ø Semesterschnitt“ ist der arithmetische Mittelwert der benoteten Semesterschnitte. Der ECTS-Verlauf zählt bestandene Leistungen. Unbekannte Semester werden für zeitliche Notenanalysen nicht geraten.
- Einzelmodul-Einflüsse sind nicht addierbar. Abschlussprojekt und Bachelorarbeit behalten ihre tatsächlichen ECTS; es gibt keine Annahme, dass jede Leistung sechs ECTS umfasst.

Diese allgemeinen Berechnungen ersetzen keine offizielle Prüfungsordnung. Besondere Regeln für Fehlversuche, Wiederholungen, Ausschlüsse und abweichende Gewichtung werden nicht automatisch angenommen.

## PWA installieren und offline nutzen

```sh
npm run build
npm run preview
```

Öffne die Preview-Adresse, normalerweise `http://127.0.0.1:4173`, in einem unterstützten Browser wie Edge oder Chrome. Über dessen Installationsmenü lässt sich Dash als App mit eigenem Fenster installieren. Verknüpfungen hängen vom Browser und Betriebssystem ab. Die PWA ist im Produktionsstand aktiv; der Entwicklungsserver registriert keinen Service Worker. Für andere Rechner ist HTTPS erforderlich.

Sobald der Browser die Installation anbietet, erscheint unten rechts eine Einladung mit **Installieren** und **Später**. Falls gleichzeitig die Offline-Bereitschaft angezeigt wird, heißt die Schließen-Aktion **Schließen**. Erst ein Klick auf **Installieren** öffnet den nativen Browserdialog. **Später** schließt die Einladung für diese Sitzung; unter **Einstellungen → Dash als App** bleibt **App installieren** erreichbar. Nach Abbruch ist ein neues Browserangebot nötig; das bereits verwendete Ereignis kann nicht wiederholt werden.

Die Verfügbarkeit des direkten Dialogs hängt vom Browser und seinen Installationskriterien ab. Das Popup muss deshalb nicht sofort beim Seitenaufruf erscheinen. Ohne direktes Angebot zeigen die Einstellungen eine Anleitung zum Browsermenü. In einer eigenständig gestarteten App und nach dem Installationsereignis wird keine Einladung angezeigt. Eine bereits installierte App kann nicht in jedem normalen Browsertab zuverlässig erkannt werden. Installationsfehler werden angezeigt; Offline- und Update-Hinweise bleiben in derselben Statuskarte. Updates haben dort Vorrang vor dem Installationsbutton.

**Firefox:** Der direkte **Installieren**-Button im Dashboard funktioniert dort nicht, weil Firefox das dafür verwendete `beforeinstallprompt`-Ereignis nicht unterstützt. Deshalb kann nur **Dash ist jetzt offline verfügbar** mit **Schließen** erscheinen. Dieser Hinweis bestätigt den Offline-Cache, keine Installation. Siehe [MDN zur Browserunterstützung](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeinstallprompt_event).

Unter Windows bietet Firefox eine eigene **Web-App-Schaltfläche in der Adressleiste** an: ab Firefox 143, bei der Microsoft-Store-Ausgabe ab Firefox 150. Darüber lässt sich Dash in einem eigenen Fenster öffnen und an die Taskleiste anheften. Das ist ein vom Browser verwalteter Installationsweg; Dash kann ihn nicht über seinen eigenen Button auslösen. Einzelheiten und Voraussetzungen stehen in der [Mozilla-Anleitung für Firefox-Web-Apps](https://support.mozilla.org/de/kb/verwendung-von-web-apps-in-firefox-unter-windows). Alternativ dieselbe Preview-Adresse in Edge oder Chrome öffnen. Vor einem Browserwechsel Studiendaten als JSON exportieren und im anderen Browser importieren; Browser-Speicher wird nicht automatisch übertragen.

Nach dem ersten vollständigen Online-Aufruf erscheint **Dash ist jetzt offline verfügbar**. Danach startet die gecachte Kernanwendung auch ohne Verbindung. Ein Erstaufruf ohne zuvor aufgebauten Cache funktioniert nicht. Der lokale Server wird für den ersten Aufruf und zum Laden neuer Builds benötigt; Preview ist kein dauerhaft betriebener Hosting-Dienst.

Neue Builds erhalten einen Hinweis mit **Jetzt aktualisieren** und **Später**. Die App prüft auch stündlich und nach Rückkehr der Verbindung auf Updates. Bei Aktivierung werden veraltete Caches bereinigt; Studiendaten bleiben im separaten Browser-Speicher. Öffentliche Server sollten `sw.js` und `index.html` mit Revalidierung statt dauerhaftem Cache ausliefern.

Manifest und Service Worker entstehen beim Build. Icons liegen in `public/icons/icon-192.png` und `public/icons/icon-512.png`, abgeleitet vom eigenen Dash-Logo in `public/favicon.svg`: eine D-Silhouette mit vier Dashboard-Flächen. Die Sidebar verwendet dieselbe SVG-Quelle. Nach Änderungen an der SVG mit `npm run icons:generate` beide PNG-Größen neu erzeugen; dafür wird wie bei den Browser-Tests installiertes Microsoft Edge verwendet. Theme-Farbe: `#5A738E`, Hintergrund: `#F4F5F6`. Es gibt keine Electron-/Tauri-Runtime.

Der Produktname lautet seit dem 15.10.2026 **Dash**. Die Browser-Speicherschlüssel `studyly.study-data.v1` und `studyly.forecast.v1` sowie die bestehende Manifest-ID bleiben aus Kompatibilitätsgründen erhalten. Ein erneuter Import allein wegen der Umbenennung ist nicht nötig. Bereits installierte App-Namen und Icons aktualisieren sich abhängig vom Browser und Betriebssystem.

## GitHub-Vorlage und Datenschutz

Das bestehende Repository bleibt derzeit **privat**. Ein neuer Checkout startet mit Beispieldaten; persönliche lokale Standards und `study-dashboard-*.json`-Backups sind Git-ignoriert. Frühere Commits enthalten weiterhin persönliche Daten. **Vor einer Veröffentlichung muss die Historie separat geprüft und nach ausdrücklicher Freigabe bereinigt werden.** `.gitignore` entfernt keine alten Commits.

**Ein Build mit `src/data/study-data.local.json` enthält deren Daten. Solche Builds nicht öffentlich hochladen.** Öffentliche Builds in einem sauberen Checkout ohne private Datei erstellen; eigene Daten anschließend über die lokale Importfunktion laden.

Dash sendet keine Studiendaten an externe Dienste. Es gibt keine Cloud, Analyse-Uploads, Anmeldung, AI oder Hochschul-API. Schrift, Icons und Anwendungscode werden lokal ausgeliefert. Installation der Entwicklungsabhängigkeiten benötigt einen Paketdownload; ein gehosteter App-Aufruf und Updates laden Code vom jeweiligen Server. Browser-Speicher ist keine verschlüsselte Datensicherung; JSON-Backups entsprechend privat aufbewahren.

## Entwicklung und Prüfungen

React 19, striktes TypeScript, Vite 7, Tailwind CSS 4, Recharts 3 und Lucide React. Daten fließen aus dem gemeinsamen `StudyDataProvider` zu reinen Berechnungen, Hooks und Ansichten. Keine zusätzliche Routing- oder State-Bibliothek ist erforderlich.

| Zweck                                 | Befehl                   |
| ------------------------------------- | ------------------------ |
| TypeScript                            | `npm run typecheck`      |
| ESLint                                | `npm run lint`           |
| Automatische Lint-Korrekturen         | `npm run lint:fix`       |
| Code formatieren                      | `npm run format`         |
| Formatierung prüfen                   | `npm run format:check`   |
| Unit-/Client-Tests                    | `npm test`               |
| Test-Watch-Modus                      | `npm run test:watch`     |
| Produktionsbuild                      | `npm run build`          |
| Gebauten Stand ansehen                | `npm run preview`        |
| Neutralen Browser-Testbuild erstellen | `npm run build:e2e`      |
| Browser-Tests inklusive Testbuild     | `npm run test:e2e`       |
| PWA-Icons aus SVG neu erzeugen        | `npm run icons:generate` |

ESLint prüft Quellcode, Tests und Konfigurationen mit empfohlenen JavaScript-/TypeScript-Regeln, Typimporten und React-Hook-Regeln. Die Flat Config in `eslint.config.js` folgt dem [typescript-eslint-Setup](https://typescript-eslint.io/getting-started/). Fehler und Warnungen lassen `npm run lint` fehlschlagen; `lint:fix` wendet verfügbare automatische Korrekturen an. Generierte Dateien und private Daten werden nicht geprüft. TypeScript und Tests bleiben zusätzliche eigenständige Prüfungen.

Prettier formatiert TypeScript, TSX, CSS und Konfigurationen einheitlich mit zwei Leerzeichen und einer Richtbreite von 100 Zeichen. Die Einstellungen stehen in `.prettierrc.json`; bewusst mehrzeilig geschriebene Objekte bleiben durch [`objectWrap: preserve`](https://prettier.io/docs/options#object-wrap) mehrzeilig. Private Daten, Backups, Build-/Testergebnisse und das generierte Lockfile sind in `.prettierignore` ausgeschlossen. Für Formatierung beim Speichern in VS Code die empfohlene Erweiterung **Prettier – Code formatter** (`esbenp.prettier-vscode`) installieren, falls sie fehlt; die Workspace-Einstellungen aktivieren sie bereits.

Vitest prüft Rechenlogik, Validierung und React-Abläufe; jsdom-Tests führen Effects und Speicherinteraktionen aus. Playwright prüft Manifest, Icons, tatsächlichen Offline-Start, alle Ansichten, Forecast-Modelle sowie Import, Export, Persistenz und Reset in isolierten Browser-Kontexten. `npm run test:e2e` benötigt installiertes Microsoft Edge, verwendet exklusiv Port 4175 und beendet seinen Testserver anschließend. Es baut neutrale Standards ohne private Daten nach `dist-e2e/`; Browserprojekte sind in `playwright.config.ts` konfiguriert. Die Ergebnisse der abschließenden Prüfung stehen in [REGRESSION_CHECK.md](docs/REGRESSION_CHECK.md).

```text
src/
├── components/   # Karten, Charts, Layout, Forecast und Datenverwaltung
├── context/      # Gemeinsame reaktive StudyData-Quelle
├── data/         # Öffentliche Vorlagen; private lokale JSON-Datei ignoriert
├── hooks/        # Abgeleitete Kennzahlen und Szenario-State
├── pages/        # Overview, Module, Semester, Forecast und Einstellungen
├── types/        # Studienmodell und versioniertes Datenformat
├── utils/        # Reine Berechnungen, Validierung und Speicherung
├── App.tsx       # Hash-Navigation, Suche und gemeinsames Szenario
├── main.tsx      # React-Einstieg und PWA-Status
└── styles.css    # Design-Tokens, Layout und responsive Darstellung
tests/
├── unit/        # Komponenten, Context, Hooks, Seiten und Utilities
├── e2e/         # Tests im echten Browser
└── fixtures/    # Gemeinsame synthetische Testdaten
public/          # Favicon und PWA-Icons
```

Wenn du mit einem KI-Agenten arbeitest, verweise für Einrichtung und Nutzung auf diese Anleitung und für dessen Arbeitsablauf auf [AGENTS.md](AGENTS.md). Technische Befunde und Gegenmaßnahmen stehen in [CODE_QUALITY.md](CODE_QUALITY.md). Die ursprüngliche Architekturanalyse und Erweiterungsplanung liegt in [FORECAST_ARCHITECTURE.md](docs/FORECAST_ARCHITECTURE.md); die dortigen Planungs- und Prüfergebnisse sind historische Dokumentation.
