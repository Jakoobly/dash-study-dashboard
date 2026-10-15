# Installation von Studyly anbieten

Status: Implementiert und geprüft am 15.10.2026; nach dem Struktur-Editor vom Nutzer beauftragt.
Basis: `c36a87b`, bestehender Branch `main`, GitHub `origin/main` synchron.
Commit und Push beauftragt, kein Deployment.

Ein kleiner React-Provider hält das vom Browser angebotene Installationsereignis,
Installationsstatus, Fehler und die für diese Sitzung geschlossene Einladung.
`PwaStatus` integriert die Einladung in die bestehende Statuskarte unten rechts;
unter Einstellungen bleibt die Aktion erreichbar. Ohne Browserangebot wird eine
Anleitung statt eines wirkungslosen Buttons angezeigt.

Akzeptanz: Der native Dialog öffnet nur nach Klick. Ein Ereignis wird höchstens einmal
verwendet, parallele Klicks werden blockiert. Abbruch, Fehler und `appinstalled` werden
behandelt. In einer eigenständig gestarteten App keine Installationsaufforderung.
„Später“ schließt das Angebot für die Sitzung, die Aktion unter Einstellungen bleibt.
Updates und Offline-Hinweise behalten ihren bestehenden Ablauf. Keine zusätzlichen
Speicherschlüssel, externen Dienste oder Abhängigkeiten. Browser entscheidet über
Installierbarkeit und Zeitpunkt; im Entwicklungsserver keine PWA aktivieren.

Prüfung: Client-Tests für Ereignisse, Benutzeraktion, Abbruch, Fehler, Doppelaufrufe,
Standalone und Cleanup. Edge prüft die UI mit einem ausdrücklich simulierten
Installationsereignis; echte PWA-Registrierung/Offline-Tests bleiben erhalten.
Der native Installationsdialog wird nicht automatisiert bestätigt oder als geprüft ausgegeben.
