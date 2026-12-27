# Kleinanzeigentool

Mobile Web-App zum Vorbereiten privater Kleinanzeigen.

## Funktionen
- Fotos vom iPhone auswählen und lokal speichern
- Artikel, Zustand, Preis, Versand und Abholort erfassen
- Titel und Beschreibung erstellen und bearbeiten
- Entwürfe im lokalen Browser-Speicher (IndexedDB) speichern
- Vorbereitete KI-Anbindung für Bilderkennung und Recherche vergleichbarer Online-Angebotspreise

## KI-Backend einrichten (einmalig)
Die KI läuft aus Sicherheitsgründen nicht direkt im Browser. Der API-Schlüssel gehört ausschließlich in Cloudflare Workers Secrets und darf niemals in `index.html`, GitHub Pages oder eine öffentliche Datei geschrieben werden.

1. Kostenloses Cloudflare-Konto anlegen und einen Workers-Account aktivieren.
2. In GitHub unter **Settings → Secrets and variables → Actions** drei Repository-Secrets anlegen:
   - `CLOUDFLARE_API_TOKEN` – Cloudflare API Token mit Berechtigung zum Bearbeiten/Deployen von Workers
   - `CLOUDFLARE_ACCOUNT_ID` – Cloudflare Account ID
   - `OPENAI_API_KEY` – API-Schlüssel von der OpenAI API Platform
3. Danach den Workflow **Deploy AI backend to Cloudflare Workers** unter GitHub → Actions manuell starten (oder eine Änderung an `worker.js` pushen).
4. Nach erfolgreichem Deploy lautet die Worker-Adresse normalerweise `https://kleinanzeigentool-api.<dein-workers-subdomain>.workers.dev`.
5. Diese Adresse in der App im Feld **Backend-Adresse** eintragen. Sie wird nur lokal auf diesem Gerät gespeichert.

Der Worker akzeptiert ausschließlich Requests von der GitHub-Pages-App unter `https://mcmon03.github.io`. Für zusätzlichen Schutz sollte in Cloudflare ein Rate-Limit für `/analyze` eingerichtet werden, da CORS allein keinen Missbrauch durch direkte HTTP-Aufrufe verhindert.

## Kosten und Daten
- Die KI-Analyse nutzt die OpenAI API. Diese wird separat vom ChatGPT-Abo abgerechnet. Bildanalyse, Textgenerierung und Websuche verursachen nutzungsabhängige API-Kosten.
- Bei jeder KI-Analyse werden die ausgewählten Fotos und Zusatzangaben an den Worker und von dort an OpenAI gesendet.
- Die Preisrecherche findet vergleichbare Online-Angebotspreise. Das sind nicht automatisch tatsächlich erzielte Verkaufspreise. Ergebnisse bitte prüfen.
- Ohne KI-Analyse bleiben Artikel und Fotos lokal im Browser auf dem Gerät. Browserdaten nicht löschen, solange keine Sicherung exportiert wurde.

## Noch nicht enthalten
- Automatisches Einstellen oder Antworten auf Kleinanzeigen
- Verlässliche Daten zu tatsächlich abgeschlossenen Verkäufen

## GitHub Pages
Die App wird automatisch durch den Workflow unter `.github/workflows/pages.yml` veröffentlicht.
