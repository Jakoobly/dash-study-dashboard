# Vorgemerkte Weiterentwicklung

Nutzerwünsche vom 13.10.2026. Der Umsetzungsstand ist je Punkt markiert; offene Punkte sind keine bereits verfügbaren Funktionen. Aktuelle Funktionen und Bedienung stehen in [STARTUP.md](../STARTUP.md).

## Alle fachlichen JSON-Einstellungen im UI pflegen

Ziel: Sämtliche personalisierbaren Angaben des Studienstands über die Oberfläche bearbeiten können. Abgleich mit [STUDY_DATA_FORMAT.md](STUDY_DATA_FORMAT.md), dem Profileditor und dem Leistungseditor vom 13.10.2026:

- [x] **Gesamtumfang (`totalEcts`) bearbeiten.** Gesamt-ECTS unter Einstellungen → Studienstruktur festlegen und mit der Summe der Hauptbereichsziele abgleichen.
- [x] **Hauptbereiche (`ectsStructure`) vollständig verwalten.** Eigene Bereiche hinzufügen, umbenennen und entfernen sowie ihre ECTS-Ziele bearbeiten; auch Ziele von 0 ECTS und das Weglassen nicht benötigter Bereiche unterstützen.
- [x] **Optionale Unterstruktur (`compulsoryStructure`) vollständig verwalten.** Unterteilung anlegen oder vollständig entfernen; eigene Unterbereiche hinzufügen, umbenennen und entfernen sowie ihre ECTS-Ziele bearbeiten. Die Summe muss dem Ziel ihres Hauptbereichs entsprechen.
- [x] **Elternbereich (`compulsoryCategory`) auswählen oder die optionale Angabe entfernen.** Unterstruktur einem definierten Hauptbereich zuordnen und die bestehende kompatible Standardzuordnung zu `compulsory` berücksichtigen.
- [x] **Bereichsänderungen mit bestehenden Leistungen abgleichen.** Beim Umbenennen `category`, `compulsoryArea` und gegebenenfalls `compulsoryCategory` mitführen. Beim Entfernen betroffene Leistungen bewusst neu zuordnen oder zulässige optionale Zuordnungen lösen. Modul-IDs und Leistungen erhalten; Konflikte vor Übernahme anzeigen.

Bereits im UI vorhanden: `studentName`, `degreeName`, `degreeType`, `university`, `regularSemesters`, `plannedSemesters`, `currentSemester`, `targetGrade` sowie die Leistungsfelder `name`, `code`, `ects`, `grade`, `semester`, `category`, `status`, `grading`, `compulsoryArea` und `examType`. Modul-IDs entstehen automatisch und bleiben stabil; `version` bezeichnet das technisch verwaltete JSON-Format.

Alle neuen Editoren sollen dieselbe validierte StudyData-Quelle, Browser-Persistenz und das manuelle JSON-Dateispeichern verwenden. Bestehende lokale Daten und Backups erhalten.

## Automatische Semesterermittlung

- [x] **Aktuelles Semester anhand hinterlegter Zeiträume automatisch bestimmen.** Im Profil optional zwischen manueller und automatischer Einstellung wählen und für jedes Fachsemester Start- und Enddatum erfassen. Das heutige lokale Datum beim Öffnen und bei Tageswechsel mit den Zeiträumen abgleichen; Analysen aus derselben aktuellen Semesterangabe ableiten. Ganze Semester einschließlich Semesterferien berücksichtigen, Datumsreihenfolge und Überschneidungen validieren. Verhalten bei Lücken, außerhalb der hinterlegten Zeiträume, Urlaubssemestern und Studienunterbrechungen bei der Umsetzung festlegen; manuelle Festlegung erhalten. Datumsgrenzen, Jahreswechsel und Zeitzonen testen. Zeiträume und Modus in Speicherung, JSON-Import und Export konsistent aufnehmen.

## Weitere Wünsche

- [x] **PWA-Installationsbutton ergänzen.** Den Wunsch nach einem PWA-„Download-Button“ als verständliche Aktion zum Installieren der Web-App ausarbeiten. Verfügbare Installationsmöglichkeiten des Browsers berücksichtigen und bei Bedarf eine passende Anleitung anzeigen. Platzierung und Beschriftung bei der Umsetzung festlegen.

- [x] **App-Name und Bilder/Icons anpassen oder neu gestalten.** Nutzerentscheidung vom 15.10.2026: gemeinsamer Name **Dash** für Dashboard, mit einem eigens gezeichneten D-Logo aus vier Dashboard-Flächen. Sidebar, Favicon, PWA-Icons, Produkttitel und Manifest sind angepasst. Bestehende Browser-Speicherschlüssel und die Manifest-ID bleiben für vorhandene Daten und Installationen erhalten. PNGs lassen sich mit `npm run icons:generate` aus der SVG-Quelle reproduzieren.
