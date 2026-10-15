# Validierung

Stand: gemeinsamer Installationsprovider, integriertes Popup und Installation unter Einstellungen.

- Vollständiger Unit-/Client-Lauf auf dem finalen Stand: alle 443 Tests erfolgreich.
- Beide PWA-Testdateien: 18 Tests erfolgreich einschließlich der zwei Regressionstests.
- TypeScript, ESLint und vollständiger Formatcheck erfolgreich.
- Neutraler Produktionsbuild und alle 18 Edge-Tests erfolgreich. Nach der abschließenden Verbesserung der Popup-Überschrift die drei PWA-/Offline-Edge-Tests nochmals geprüft.
- Der Installations-Edge-Test simuliert `beforeinstallprompt` und `appinstalled`, kontrolliert die ausdrückliche Auslösung, Schließen, Installation in Einstellungen und Desktop-/Mobilansicht.
- Echtes Manifest, Service Worker und Offline-Start bleiben durch die vorhandenen Edge-Tests geprüft. Das native OS-/Browser-Installationsfenster wird nicht geöffnet oder bestätigt.
- Desktop (1440 px) und Smartphone (390 px) visuell geprüft; Einladung und Aktionen bleiben innerhalb des Viewports, kein horizontaler Überlauf.
- Erster Edge-Lauf: 17 bestehende Tests erfolgreich, neuer Test zeigte das Unterdrücken eines späteren Installationsangebots durch Schließen der Offline-Meldung. Korrigiert und mit Client-Regressionstest abgesichert.

Keine zusätzlichen Speicherschlüssel, keine privaten Daten im Testbuild, kein Deployment.
