// Einstiegspunkt des AcadeChain-Backends.
// Startet den Express-Server und bindet die Zeugnis-/Blockchain-Routen ein.
const express = require('express');
const cors = require('cors');

const credentialRoutes = require('./src/routes/credentials');

const app = express();
const PORT = process.env.PORT || 5000;

// CORS nur fuer das lokale Frontend auf localhost:3000 erlauben.
app.use(
  cors({
    origin: 'http://localhost:3000'
  })
);

// JSON-Bodies fuer eingehende Requests parsen.
app.use(express.json());

// Alle Endpunkte unter dem Praefix /api zur Verfuegung stellen.
app.use('/api', credentialRoutes);

// Einfacher Health-Check, um zu pruefen, ob der Server laeuft.
app.get('/', (req, res) => {
  res.json({ message: 'AcadeChain Backend laeuft.' });
});

app.listen(PORT, () => {
  console.log(`AcadeChain Backend laeuft auf http://localhost:${PORT}`);
});
