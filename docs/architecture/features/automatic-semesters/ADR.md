# Aktuelles Semester aus persönlichen Zeiträumen bestimmen

Status: Implementiert und geprüft am 15.10.2026; Commit und Push vom Nutzer beauftragt.
Basis: `f908ee3`, frisch abgerufenes `origin/main`; bestehender Branch `main`, Commit/Push beauftragt.

Optionales `semesterSchedule` im Studienprofil: Modus `manual`/`automatic`, explizites
`fallbackSemester` und Zeiträume mit Semesterzahl, `startDate`, `endDate` als lokale
Kalendertage `YYYY-MM-DD`. Bestehende Version-1-Dateien ohne dieses Feld bleiben manuell.
Die Erweiterung ist optional und rückwärts lesbar; ältere App-Versionen akzeptieren neue
Backups mit diesem Feld nicht. Kein automatisches Umschreiben privater Dateien.

Start- und Endtag zählen einschließlich. Zeiträume müssen echte Kalendertage enthalten,
in Semesterreihenfolge liegen und dürfen sich nicht überschneiden. Semesterzahlen sind
positiv und eindeutig. Zeiten für Semesterferien gehören in den jeweiligen Zeitraum.
Lücken, Urlaubssemester und Studienunterbrechungen erzeugen keinen Fortschritt: dort,
vor dem ersten und nach dem letzten Zeitraum gilt der manuelle Rückfallwert. Kein Raten
aus Modulsemestern oder Hochschulkalendern.

Der StudyData-Layer löst den effektiven Wert zentral auf; alle vorhandenen Verbraucher,
JSON-Export und explizites Dateispeichern verwenden denselben Stand. Browser-Persistenz
erhält Zeiträume und Rückfallwert. Lokaler Tageswechsel sowie Fokus/Rückkehr aktualisieren
den Wert. Das Profil bearbeitet weiterhin den Rückfallwert und kann die Automatik abschalten.
Ein Tageswechsel darf einen offenen veralteten Editor nicht still überschreiben lassen.

Prüfung: Datumsgrenzen, Schaltjahre, Jahreswechsel, Zeitzonen, Überschneidung, Lücken,
Tageswechsel, Hintergrund/Rückkehr, Speicherung/Import/Export, manuell/automatisch,
Speicherfehler, Profilinteraktionen und Edge-Ablauf einschließlich Reload und Backup.
