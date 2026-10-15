# Studiendatenformat Version 1

Der Datei-Umschlag ergänzt das bestehende `StudyData`-Modell um das Pflichtfeld `version: 1`. Die Typen stehen in `src/types/study.ts` und `src/types/studyDataDocument.ts`; `createStudyDataDocument` erstellt eine unabhängige Kopie. Andere Versionen benötigen später eine ausdrücklich implementierte Migration. Aktuell gibt es keine automatische Migration.

| Feld          | Inhalt                                  |
| ------------- | --------------------------------------- |
| `version`     | Zahl `1`                                |
| `studyConfig` | Vollständige Studienkonfiguration       |
| `modules`     | Array von Leistungen, auch leer erlaubt |

`studyConfig` enthält die Pflichtfelder `studentName`, `degreeName`, `degreeType`, `university`, `totalEcts`, `regularSemesters`, `plannedSemesters`, `currentSemester`, `targetGrade` und `ectsStructure`. Regelstudienzeit und persönliche Planung bleiben getrennt. `ectsStructure` ist ein Objekt mit frei benannten, nicht leeren Hauptbereichen und nicht negativen endlichen ECTS-Zielen. Die Summe muss `totalEcts` ergeben; bei positivem Studienziel ist daher mindestens ein Hauptbereich erforderlich. Nicht benötigte Bereiche dürfen entfallen oder ein Ziel von 0 erhalten. Jede Leistung muss mit `category` exakt einen eigenen Schlüssel dieser Konfiguration benennen. Unbekannte oder nur geerbte Eigenschaften zählen nicht als Hauptbereich.

Die früheren fünf Hauptbereichsschlüssel `compulsory`, `elective`, `freeElective`, `project`, `thesis` bleiben gültig und behalten ihre bisherigen deutschen Anzeigenamen. Eigene Schlüssel wie `Fachmodule`, `Laborpraktika` oder `Masterarbeit` werden direkt angezeigt. Bereichsnamen dienen zugleich als Zuordnungsschlüssel; beim Umbenennen müssen die zugehörigen `category`-Felder angepasst werden. Modul-IDs sind davon unabhängig und bleiben stabil.

`compulsoryStructure` ist optional und kann vollständig entfallen. Falls angegeben, ist es ein Objekt mit frei wählbaren, nicht leeren Bereichsnamen als Schlüsseln und nicht negativen endlichen ECTS-Zielen als Werten. Die Summe muss dem Ziel des zugeordneten Hauptbereichs entsprechen. Dafür optional `compulsoryCategory` als nicht leeren, in `ectsStructure` definierten Schlüssel angeben. Ohne diese Angabe gilt zur Kompatibilität der Schlüssel `compulsory`, der bei vorhandener Unterstruktur existieren muss. Ein leeres Unterbereichsobjekt ist nur bei einem zugehörigen Hauptbereichsziel von 0 ECTS gültig. `null`, Arrays und ungültige ECTS-Werte sind nicht zulässig. Beispielsweise kann `"compulsoryCategory": "Fachmodule"` zusammen mit `"compulsoryStructure": { "Grundlagen": 6, "Vertiefung": 6 }` den Hauptbereich `Fachmodule` mit 12 ECTS unterteilen. Ohne Unterstruktur ist `compulsoryCategory` optional; bei Angabe muss es trotzdem einen definierten Hauptbereich benennen.

Bestehende Version-1-Dateien mit den früheren Unterbereichsschlüsseln `economics`, `computerScience`, `informationSystems`, `dataScience`, `socialSciences` bleiben unverändert gültig. Nur deren Anzeige verwendet weiterhin die früheren deutschen Labels; neue Schlüssel werden direkt angezeigt. Es gibt weder eine implizite Standardstruktur noch automatische Datenkorrekturen. Ältere App-Versionen mit festem Schema können Dateien mit eigenen Hauptbereichen, eigenen oder fehlenden Unterbereichen oder `compulsoryCategory` nicht importieren; dafür den aktuellen App-Stand verwenden.

Jede Leistung verwendet unverändert `StudyModule`: Pflichtfelder `id`, `name`, `ects`, `category`, `status`, `grading`; optional `code`, `grade`, `semester`, `compulsoryArea`, `examType`. IDs sind eindeutig. ECTS sind positive endliche Zahlen, bekannte Semester positive ganze Zahlen. Tatsächliche Noten liegen von 1,0 bis 5,0. Unbenotete Leistungen haben keine Note; fehlende Noten sind bei ausdrücklich benoteten Leistungen erlaubt. Die Leistungsliste darf unvollständig sein, ohne fiktive Leistungen zu ergänzen.

`compulsoryArea` ist bei Angabe ein nicht leerer Text. Wenn `compulsoryStructure` vorhanden ist, muss die Zuordnung exakt einen darin definierten eigenen Schlüssel benennen; geerbte Objekteigenschaften zählen nicht als Bereich. Ohne Unterstruktur ist die Textzuordnung weiterhin erlaubt, wird aber nicht gegen Bereichsziele geprüft. Unterbereiche beschreiben die optionale Darstellung der Pflichtstruktur; Noten- und Forecast-Berechnungen sowie Vollständigkeitsprüfung verwenden weiterhin die Hauptkategorien.

JSON-Zahlen verwenden einen Dezimalpunkt; die Oberfläche formatiert sie mit Komma. Optionale unbekannte Werte werden ausgelassen, nicht als `null` gespeichert. Der Umschlag enthält keine React-Zustände, Filter, Diagrammwerte, Simulationsergebnisse oder manuelle Forecast-Annahmen. Diese Szenarioeinstellungen haben weiterhin ihren eigenen lokalen Speicher.

`parseStudyDataDocument` und `validateStudyDataDocument` prüfen Syntax, Version, alle Pflichtfelder, gültige Werte und eindeutige IDs. Unbekannte Felder außerhalb der frei benennbaren Bereichsobjekte werden ausdrücklich zurückgewiesen statt still entfernt. Die Bereichsziele müssen zusammen den Studienumfang ergeben; Unterbereiche zusammen das zugeordnete Hauptbereichsziel. Zielgrößen dürfen null ECTS haben, tatsächliche Leistungen brauchen positive ECTS. Eine Leistungsliste darf unvollständig sein und bekannte Semester dürfen über die persönliche Planung hinausgehen. Ungültige Dateien liefern verständliche Fehlermeldungen und verändern keine Daten.

Optionales Feld `studyConfig.semesterSchedule`:

```json
{
  "mode": "automatic",
  "fallbackSemester": 2,
  "periods": [
    { "semester": 2, "startDate": "2026-04-01", "endDate": "2026-09-30" },
    { "semester": 3, "startDate": "2026-10-01", "endDate": "2027-03-31" }
  ]
}
```

Modus ist `manual` oder `automatic`. Ohne Feld gilt die bisherige manuelle Einstellung. `fallbackSemester` und jede Semesterzahl sind positive sichere Ganzzahlen. Daten sind echte Kalendertage im Format `YYYY-MM-DD`; Start und Ende zählen inklusive. Zeiträume dürfen sich nicht überschneiden, jede Semesterzahl darf nur einmal vorkommen und spätere Zeiträume müssen höhere Semesterzahlen haben. Automatik benötigt mindestens einen Zeitraum; im manuellen Modus darf die Liste leer sein. Unbekannte Felder werden auch innerhalb der Planung zurückgewiesen.

In Lücken, vor oder nach den Zeiträumen gilt der manuelle Rückfallwert. `currentSemester` enthält beim Speichern/Export den aktuell verwendeten Wert; der unabhängige Rückfallwert bleibt erhalten. Import und Tageswechsel berechnen das aktuelle Semester zentral neu. Lokale Datumsgrenzen, Semesterferien und bewusst gelassene Unterbrechungen beachten. Die optionale Erweiterung bleibt Version 1; ältere App-Versionen ohne dieses Feld können entsprechende neue Backups nicht importieren.

Import, Export und Reset stehen unter Einstellungen zur Verfügung. Der Import zeigt nach erfolgreicher Validierung eine Vorschau und ersetzt den aktuellen Stand erst nach ausdrücklicher Übernahme. Exporte lassen sich über denselben Import wiederherstellen. Studiendaten und manuelle Szenarioannahmen verwenden getrennte Browser-Speicher; das Studiendatenbackup enthält ausschließlich die drei beschriebenen Wurzelfelder. Siehe [STARTUP.md](../STARTUP.md#eigene-daten) für Nutzung und lokale Standards.
