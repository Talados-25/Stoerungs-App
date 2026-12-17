# Changelog

Alle wichtigen Änderungen an diesem Projekt. Format nach [Keep a Changelog](https://keepachangelog.com/de/1.1.0/),
Versionen nach [Semantic Versioning](https://semver.org/lang/de/).

## [Unreleased]

## [1.7.0] – 2026-12-17

### Hinzugefügt
- Automatische Übertragung an den Cloud-Prüfer: Mit einem GitHub-Token (nur „Actions: Read and write“) überträgt die App Dienstliste und Alarmstufen selbst, sobald Einstellungen oder ein Detail-Fenster geschlossen werden. Das Token liegt im iPhone-Schlüsselbund.
- Workflow „Dienstliste aktualisieren“: prüft die übertragene Liste (bekannte Dienste, gültige Alarmstufen, nur erlaubte Felder) und speichert sie in `worker/services.json`.

## [1.6.0] – 2026-12-17

### Hinzugefügt
- Alarmstufe je Dienst im Detail-Fenster: **Aus** (keine Push-Nachricht), **Normal** (wie bisher) oder **Kritisch** (ntfy-Priorität 5 – klingelt als „Kritischer Hinweis“ auch bei Stummschalter und Fokus). In der Liste markiert mit 🚨 bzw. 🔕.
- „Cloud-Konfig teilen“ überträgt die Alarmstufen; `worker/services.json` versteht dafür Einträge wie `{ "id": "datev", "alarm": "kritisch" }`.

### Geändert
- Entwarnungen („wieder OK“) kommen immer mit normaler Priorität, auch bei kritischen Diensten.
- Eigene Meldungen der App (falls eingeschaltet) bleiben bei Alarmstufe „Aus“ still.
- App-Build lässt sich von Hand für ein bestehendes Release starten und auf einen anderen Mac-Typ ausweichen (bei Engpässen bei GitHub).

### Behoben
- Fehlalarm bei YouTube: Sehr große Antwort-Header (UND_ERR_HEADERS_OVERFLOW) wurden als „nicht erreichbar“ gewertet. Der Cloud-Prüfer erlaubt jetzt größere Header, und ein Header-Überlauf zählt als „erreichbar“.

## [1.5.0] – 2026-11-17

### Hinzugefügt
- Detail-Fenster beim Antippen eines Dienstes: aktueller Status mit „Live-Puls“, 30-Tage-Streifen (Tipp auf einen Balken zeigt den Tag), Zähler „seit X Tagen störungsfrei“, Verlauf mit Beginn/Ende/Dauer und Knopf zur Statusseite.
- Offizieller Störungsverlauf für Statuspage-Dienste (GitHub, Discord, Cloudflare, Claude …), Google Workspace, Slack und DATEV (letzte 3 Tage); übrige Dienste: von der App beobachteter Verlauf.
- Dienste ohne eigene Statusseite (YouTube, Spotify, WhatsApp …) verlinken auf Allestörungen.
- Zahl der gestörten Dienste am App-Symbol (abschaltbar in den Einstellungen).

### Geändert
- Dienste mit Störung stehen oben in der Liste (Störung → Teilstörung → Wartung → unbekannt → OK); innerhalb einer Stufe bleibt die gewählte Reihenfolge erhalten.

## [1.4.0] – 2026-11-16

### Hinzugefügt
- DATEV-Rechenzentrum über die offizielle Status-Schnittstelle (Störungen und laufende Wartungen).
- DocuWare Cloud (Region Europa) über das offizielle Statusportal.
- ODAV als Erreichbarkeits-Check der Website (keine öffentliche Statusseite vorhanden).
- Benachrichtigung „neue Meldung“, wenn bei einem bereits gestörten Dienst eine weitere Störung hinzukommt.

### Geändert
- Wechsel von Störung zu laufender Wartung wird als „Störung beendet, Wartung läuft“ gemeldet statt „wieder OK“.
- Cloud-Prüfer überwacht zusätzlich DATEV, DocuWare und ODAV.
- Reserve-Zeitplan des Cloud-Prüfers auf einmal pro Stunde reduziert; den 5-Minuten-Takt übernimmt cron-job.org.

## [1.3.0] – 2026-11-14

### Hinzugefügt
- Tippen auf eine ntfy-Nachricht (oder den Knopf „Störungsmelder öffnen“) öffnet direkt die App (`stoerungsmelder://`).
- Schalter „Benachrichtigungen der App“ in den Einstellungen – standardmäßig aus, damit jede Meldung nur einmal (über ntfy) kommt.
- Anzeige „Hintergrund-Prüfung durch iOS“: wann und wie oft iOS die App im Hintergrund geweckt hat.

### Geändert
- Cloud-Prüfer veröffentlicht bei ntfy als JSON (Umlaute/Emojis ohne Header-Kodierung, Aktionsknopf).
- Die App fragt nur noch nach der Mitteilungs-Erlaubnis, wenn ihre eigenen Benachrichtigungen eingeschaltet werden.

## [1.2.0] – 2026-11-14

### Hinzugefügt
- Neues App-Symbol mit Varianten für den hellen, dunklen und getönten Home-Bildschirm (iOS 18+).

### Geändert
- Einstellungen öffnen sich über das Zahnrad oben rechts; die Knöpfe unten entfallen.
- „Cloud-Konfig teilen“ befindet sich jetzt in den Einstellungen (Abschnitt „Cloud-Prüfer“).

## [1.1.0] – 2026-11-14

### Hinzugefügt
- Darkmode: folgt automatisch der iPhone-Einstellung, wählbar unter Einstellungen → Darstellung (Automatisch / Hell / Dunkel).
- AltStore-Quelle: Jedes Release enthält eine `source.json`; Updates lassen sich direkt in AltStore installieren.

### Geändert
- Knopf „Dienste auswählen“ heißt jetzt „Einstellungen“ (Darstellung + Dienste).
- Reserve-Zeitplan auf ungerade 5-Minuten-Takte; Anleitung für zuverlässigen 5-Minuten-Takt über cron-job.org.

### Behoben
- Erreichbarkeits-Check folgt keinen Weiterleitungen mehr (z. B. zur Microsoft-Anmeldung), Fehlerursache wird genauer protokolliert.
- GitHub Actions auf Node-24-Versionen aktualisiert.
- Zustand wird auch bei „Re-run“ gespeichert (vorher doppelte Meldungen möglich).
- Doppeltes Warn-Emoji in ntfy-Nachrichten entfernt.

## [1.0.0] – 2026-11-13

### Hinzugefügt
- Expo-App (iOS über Expo Go): Status-Übersicht, Dienst-Auswahl, eigene Dienste per URL.
- Lokale Benachrichtigungen bei Störung und Entwarnung, Prüfung alle 2 Minuten bei geöffneter App.
- Prüfquellen: Statuspage.io (GitHub, Discord, Reddit, Cloudflare, Dropbox, Zoom, Atlassian, Notion, Claude),
  Slack, Google Workspace, Azure (RSS), Erreichbarkeits-Checks (YouTube, Outlook, Teams u. a.).
- Cloud-Prüfer über GitHub Actions mit Push-Nachrichten per ntfy, optional M365 Service Health (Graph API).
- Hintergrund-Prüfung für eigene Builds (nicht in Expo Go verfügbar).
- IPA-Build über GitHub Actions (macOS) zum Installieren per AltStore/Sideloadly, IPA wird an Releases angehängt.

[Unreleased]: https://github.com/Talados-25/Stoerungs-App/compare/v1.7.0...HEAD
[1.7.0]: https://github.com/Talados-25/Stoerungs-App/compare/v1.6...v1.7.0
[1.6.0]: https://github.com/Talados-25/Stoerungs-App/compare/v1.5.0...v1.6
[1.5.0]: https://github.com/Talados-25/Stoerungs-App/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/Talados-25/Stoerungs-App/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/Talados-25/Stoerungs-App/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/Talados-25/Stoerungs-App/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/Talados-25/Stoerungs-App/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/Talados-25/Stoerungs-App/releases/tag/v1.0.0
