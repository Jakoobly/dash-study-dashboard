# Studiendatenformat Version 1

Der Datei-Umschlag ergänzt das bestehende `StudyData`-Modell um das Pflichtfeld `version: 1`. Die Typen stehen in `src/types/study.ts` und `src/types/studyDataDocument.ts`; `createStudyDataDocument` erstellt eine unabhängige Kopie. Andere Versionen benötigen später eine ausdrücklich implementierte Migration. Aktuell gibt es keine automatische Migration.

| Feld          | Inhalt                                  |
| ------------- | --------------------------------------- |
| `version`     | Zahl `1`                                |
| `studyConfig` | Vollständige Studienkonfiguration       |
| `modules`     | Array von Leistungen, auch leer erlaubt |

`studyConfig` enthält die Pflichtfelder `studentName`, `degreeName`, `degreeType`, `university`, `totalEcts`, `regularSemesters`, `plannedSemesters`, `currentSemester`, `targetGrade` und `ectsStructure`. Regelstudienzeit und persönliche Planung bleiben getrennt. `ectsStructure` enthält weiterhin alle fünf Hauptkategorien `compulsory`, `elective`, `freeElective`, `project`, `thesis`. Nicht vorhandene Hauptbereiche erhalten `0`; neue Hauptkategorien sind nicht zulässig.

`compulsoryStructure` ist optional und kann vollständig entfallen. Falls angegeben, ist es ein Objekt mit frei wählbaren, nicht leeren Bereichsnamen als Schlüsseln und nicht negativen endlichen ECTS-Zielen als Werten. Die Summe muss dem Pflichtbereichsziel entsprechen. Ein leeres Objekt ist daher nur bei einem Pflichtziel von 0 ECTS gültig. `null`, Arrays und fehlende oder ungültige ECTS-Werte sind nicht zulässig. Beispielsweise kann ein Pflichtziel von 12 ECTS durch `"compulsoryStructure": { "Grundlagen": 6, "Vertiefung": 6 }` aufgeteilt werden.

Bestehende Version-1-Dateien mit den früheren Schlüsseln `economics`, `computerScience`, `informationSystems`, `dataScience`, `socialSciences` bleiben unverändert gültig. Nur deren Anzeige verwendet weiterhin die früheren deutschen Labels; neue Schlüssel werden direkt angezeigt. Es gibt weder eine implizite Standardstruktur noch automatische Datenkorrekturen. Ältere App-Versionen mit festem Schema können Dateien mit eigenen oder fehlenden Unterbereichen nicht importieren; dafür den aktuellen App-Stand verwenden.

Jede Leistung verwendet unverändert `StudyModule`: Pflichtfelder `id`, `name`, `ects`, `category`, `status`, `grading`; optional `code`, `grade`, `semester`, `compulsoryArea`, `examType`. IDs sind eindeutig. ECTS sind positive endliche Zahlen, bekannte Semester positive ganze Zahlen. Tatsächliche Noten liegen von 1,0 bis 5,0. Unbenotete Leistungen haben keine Note; fehlende Noten sind bei ausdrücklich benoteten Leistungen erlaubt. Die Leistungsliste darf unvollständig sein, ohne fiktive Leistungen zu ergänzen.

`compulsoryArea` ist bei Angabe ein nicht leerer Text. Wenn `compulsoryStructure` vorhanden ist, muss die Zuordnung exakt einen darin definierten eigenen Schlüssel benennen; geerbte Objekteigenschaften zählen nicht als Bereich. Ohne Unterstruktur ist die Textzuordnung weiterhin erlaubt, wird aber nicht gegen Bereichsziele geprüft. Unterbereiche beschreiben die optionale Darstellung der Pflichtstruktur; Noten- und Forecast-Berechnungen sowie Vollständigkeitsprüfung verwenden weiterhin die Hauptkategorien.

JSON-Zahlen verwenden einen Dezimalpunkt; die Oberfläche formatiert sie mit Komma. Optionale unbekannte Werte werden ausgelassen, nicht als `null` gespeichert. Der Umschlag enthält keine React-Zustände, Filter, Diagrammwerte, Simulationsergebnisse oder manuelle Forecast-Annahmen. Diese Szenarioeinstellungen haben weiterhin ihren eigenen lokalen Speicher.

`parseStudyDataDocument` und `validateStudyDataDocument` prüfen Syntax, Version, alle Pflichtfelder, gültige Werte und eindeutige IDs. Unbekannte Felder werden ausdrücklich zurückgewiesen statt still entfernt. Die Bereichsziele müssen zusammen den Studienumfang ergeben; Pflichtunterbereiche zusammen das Pflichtbereichsziel. Zielgrößen dürfen null ECTS haben, tatsächliche Leistungen brauchen positive ECTS. Eine Leistungsliste darf unvollständig sein und bekannte Semester dürfen über die persönliche Planung hinausgehen. Ungültige Dateien liefern verständliche Fehlermeldungen und verändern keine Daten.

Import, Export und Reset stehen unter Einstellungen zur Verfügung. Der Import zeigt nach erfolgreicher Validierung eine Vorschau und ersetzt den aktuellen Stand erst nach ausdrücklicher Übernahme. Exporte lassen sich über denselben Import wiederherstellen. Studiendaten und manuelle Szenarioannahmen verwenden getrennte Browser-Speicher; das Studiendatenbackup enthält ausschließlich die drei beschriebenen Wurzelfelder. Siehe [README.md](../README.md) für Nutzung und lokale Standards.
