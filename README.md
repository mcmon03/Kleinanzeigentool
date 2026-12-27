# Kleinanzeigentool

Private mobile Web-App zum Vorbereiten von Kleinanzeigen.

## Funktionen
- Fotos vom iPhone auswählen und lokal speichern
- Artikel, Zustand, Preis, Versand und Abholort erfassen
- KI-Bilderkennung und Anzeigenentwurf
- Mehrere KI-Modelle als automatische Fallback-Kette
- Gemini mit Google-Suche für aktuelle vergleichbare Online-Angebote
- Lokale Artikelspeicherung in IndexedDB

## KI einrichten
In der App den Tab **KI-Einstellungen** öffnen und die API-Schlüssel eintragen.

Empfohlene Reihenfolge:
1. Google Gemini API-Key (AI Studio): primäre Bilderkennung und Websuche.
2. Groq API-Key (optional): Fallback für Bilderkennung und Anzeigentext.

Standardmodelle:
- `gemini-3.8-flash`
- `gemini-3.5-flash-lite` als Gemini-Fallback
- `qwen/qwen3.8-27b` auf Groq als letzter Fallback

Wenn ein Modell nicht verfügbar ist oder ein Kontingent-/Rate-Limit-Fehler auftritt, versucht die App das nächste konfigurierte Modell. Im Groq-Fallback wird kein Live-Marktpreis ausgegeben, weil dort in dieser Integration keine Websuche angeschlossen ist.

## Sicherheit und Datenschutz
- API-Schlüssel werden lokal in `localStorage` auf diesem Browsergerät gespeichert und nicht in dieses GitHub-Repository geschrieben.
- **Wichtig:** Das ist keine sichere Geheimnisverwaltung. Eine Browser-App kann auf lokale Schlüssel zugreifen; bei kompromittiertem iPhone oder verändertem JavaScript können Schlüssel ausgelesen werden. Verwende separate API-Schlüssel, kontrolliere Limits und widerrufe sie bei Verdacht auf Missbrauch.
- Fotos und Artikeldaten bleiben lokal, bis eine KI-Analyse gestartet wird. Dann werden die ausgewählten Bilder und Angaben direkt an den jeweiligen KI-Anbieter übertragen.
- Kostenlose Tarife und Quoten können sich ändern. Die App garantiert keine unbegrenzte kostenlose Nutzung.
- Automatisches Einstellen oder Antworten auf Kleinanzeigen ist nicht enthalten.

## Veröffentlichung
GitHub Pages veröffentlicht die App automatisch über `.github/workflows/pages.yml`.
