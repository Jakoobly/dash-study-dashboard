# Gemeinsamer Auftritt als Dash

Status: Implementiert und geprüft am 15.10.2026 nach Nutzerentscheidung: neuer Name „Dash“ für Dashboard und ein neuer eigener Logoentwurf.
Basis: `88eab3e`, bestehender Branch `main`, GitHub synchron; Commit und Push beauftragt.

Dash wird der gemeinsame Produktname; keine zusätzliche Nutzerpersonalisierung des App-Namens.
Ein eigens gezeichneter SVG-Entwurf verbindet eine D-Silhouette mit vier Dashboard-Flächen.
Blau, Sand und der bisherige helle Hintergrund bleiben erhalten. Dieselbe SVG-Quelle dient
der Sidebar und dem Favicon. Die PWA-PNGs werden reproduzierbar daraus erzeugt.

Sichtbare Produkttexte, HTML-Titel, Manifest und aktuelle Nutzungsdokumentation werden
umgestellt. Manifest-ID, Scope, Startadresse, Dateipfade und bestehende Browser-Speicherschlüssel
bleiben erhalten, damit installierte Identität und gespeicherte Studiendaten kompatibel bleiben.
Historische Feature-Nachweise behalten ihren damaligen Namen. Der Entwurf wird direkt
aus eigenen SVG-Grundformen aufgebaut, ohne externe Bildreferenzen.

Prüfung: bestehende Unit-/Client-Tests mit neuen Produkttexten, neuer Edge-Markentest für
Titel, Sidebar, SVG, Manifest und Erhaltung alter Speicherschlüssel; PNG-Abmessungen und
Offline-Nutzung weiterhin durch PWA-Tests. Sichtprüfung von Logo sowie Desktop-/Mobilansicht.
