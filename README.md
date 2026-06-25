# AcadeChain

Blockchain-basierte Zeugnisverifizierungsplattform (Demo-Projekt).

- [`acadechain-backend/`](acadechain-backend) — Express-API mit simulierter In-Memory-Blockchain (SHA-256)
- [`acadechain-frontend/`](acadechain-frontend) — React + Material UI Oberflaeche (Hochschule, Studierende, Arbeitgeber)

## Hinweis zum Hosting

GitHub Pages liefert nur statische Dateien aus. Das Backend (`acadechain-backend`) ist ein
In-Memory-Node-Server und kann dort nicht laufen. Auf GitHub Pages ist daher nur das
**Frontend** als UI-Demo erreichbar; API-Aufrufe schlagen ohne lokal laufendes Backend fehl.

Fuer den vollen Funktionsumfang lokal starten:

```bash
# Terminal 1
cd acadechain-backend && npm install && npm start

# Terminal 2
cd acadechain-frontend && npm install && npm run dev
```

Dann `http://localhost:3000` oeffnen.
