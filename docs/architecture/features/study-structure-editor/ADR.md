# Studienstruktur über die Oberfläche bearbeiten

Status: Implementiert und geprüft am 15.10.2026. Commit und Push vom Nutzer beauftragt.

Basis: GitHub `origin/main`, `76a3c0ec9dcb694995c939cd3e99adbaff53becc`, frisch abgerufen;
Arbeit auf bestehendem `main`. Kein MR oder Deployment beauftragt.

Unter Einstellungen werden Gesamt-ECTS, Hauptbereiche und optionale Unterbereiche samt
Elternbereich bearbeitet. Ein lokaler Entwurf wird erst nach vollständiger Validierung
über `replaceData` übernommen. Reine Utilities erzeugen den Entwurf und den neuen Datenstand.
Keine neuen Abhängigkeiten, kein neues Speicherformat und keine geänderten Berechnungsregeln.

Akzeptanz: ECTS-Summen müssen passen, Namen eindeutig und nicht leer sein. Umbenennen
erhält Modul-IDs und aktualisiert sämtliche Zuordnungen einschließlich des Elternbereichs.
Belegte Bereiche können nicht entfernt werden; Leistungen lassen sich vorher im bestehenden
Moduleditor umordnen. Deaktivieren der Unterstruktur erhält freie Textzuordnungen.
Abbrechen und ungültige Entwürfe ändern keine Daten. Ein zwischenzeitlicher Datenwechsel
sperrt den alten Entwurf. Browser-Speicherfehler bleiben sichtbar, Datei-Backup bleibt explizit.

Prüfung: Utility-Grenzfälle (Summen, Duplikate, Sondernamen, Umbenennung, Löschschutz),
Client-Interaktionen (Speichern/Abbrechen/Fehler/Datenwechsel), Edge-Ablauf mit Reload,
Export und Desktop-/Mobilansicht; TypeScript, ESLint, Prettier und neutraler Produktionsbuild.
