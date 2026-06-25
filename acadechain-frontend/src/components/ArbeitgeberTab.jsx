import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { zeugnisVerifizieren, getFehlermeldung } from '../api/client';

// Versucht, aus einem gescannten QR-Code-Inhalt die Zertifikat-ID zu extrahieren.
// Unterstuetzt sowohl die volle Verifizierungs-URL (http://localhost:3000?verify=ID)
// als auch eine reine ID als Inhalt.
function extrahiereZertifikatId(gescannterText) {
  try {
    const url = new URL(gescannterText);
    const idAusUrl = url.searchParams.get('verify');
    if (idAusUrl) {
      return idAusUrl;
    }
  } catch {
    // Kein gueltiges URL-Format, der Inhalt wird direkt als ID verwendet.
  }
  return gescannterText;
}

/**
 * Ansicht fuer die Rolle "Arbeitgeber": Verifizierung eines Zeugnisses
 * per manueller Eingabe der Zertifikat-ID oder per QR-Code-Scan ueber die Kamera.
 */
function ArbeitgeberTab({ initialVerifyId }) {
  const [credentialId, setCredentialId] = useState(initialVerifyId || '');
  const [ergebnis, setErgebnis] = useState(null);
  const [fehler, setFehler] = useState('');
  const [ladeZustand, setLadeZustand] = useState(false);
  const [scannerOffen, setScannerOffen] = useState(false);

  const scannerRef = useRef(null);

  const verifiziere = async (id) => {
    const bereinigteId = (id || '').trim();
    if (!bereinigteId) {
      setFehler('Bitte eine Zertifikat-ID eingeben oder einen QR-Code scannen.');
      return;
    }

    setLadeZustand(true);
    setFehler('');
    setErgebnis(null);
    try {
      const antwort = await zeugnisVerifizieren(bereinigteId);
      setErgebnis(antwort.data);
    } catch (error) {
      setErgebnis(null);
      setFehler(getFehlermeldung(error));
    } finally {
      setLadeZustand(false);
    }
  };

  // Beim ersten Laden automatisch verifizieren, falls die Seite mit
  // ?verify=ZERTIFIKAT_ID aufgerufen wurde (z.B. durch das Scannen eines QR-Codes
  // mit der Kamera-App des Smartphones).
  useEffect(() => {
    if (initialVerifyId) {
      verifiziere(initialVerifyId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialVerifyId]);

  // Initialisiert bzw. raeumt den Kamera-QR-Scanner auf, sobald der Dialog
  // geoeffnet bzw. geschlossen wird.
  useEffect(() => {
    if (!scannerOffen) {
      return;
    }

    const scanner = new Html5QrcodeScanner(
      'acadechain-qr-reader',
      { fps: 10, qrbox: 250 },
      false
    );
    scannerRef.current = scanner;

    scanner.render(
      (decodedText) => {
        const erkannteId = extrahiereZertifikatId(decodedText);
        setCredentialId(erkannteId);
        setScannerOffen(false);
        verifiziere(erkannteId);
      },
      () => {
        // Wird bei jedem erfolglosen Scan-Versuch aufgerufen - bewusst ignoriert,
        // da dies im Normalbetrieb (kein QR-Code im Bild) staendig passiert.
      }
    );

    return () => {
      scannerRef.current?.clear().catch(() => {});
      scannerRef.current = null;
    };
  }, [scannerOffen]);

  const handleSubmit = (event) => {
    event.preventDefault();
    verifiziere(credentialId);
  };

  const istErfolgreich = ergebnis?.valid === true;
  const wurdeWiderrufen = ergebnis && ergebnis.status === 'revoked';

  return (
    <Box>
      <Paper sx={{ p: 3, mb: 3 }} component="form" onSubmit={handleSubmit}>
        <Typography variant="h6" gutterBottom>
          Zeugnis verifizieren
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            label="Zertifikat-ID"
            fullWidth
            value={credentialId}
            onChange={(event) => setCredentialId(event.target.value)}
          />
          <Button
            type="submit"
            variant="contained"
            disabled={ladeZustand}
            startIcon={ladeZustand ? <CircularProgress size={18} color="inherit" /> : <SearchIcon />}
            sx={{ minWidth: 160 }}
          >
            Verifizieren
          </Button>
          <Button
            type="button"
            variant="outlined"
            onClick={() => setScannerOffen(true)}
            startIcon={<QrCodeScannerIcon />}
            sx={{ minWidth: 200 }}
          >
            QR-Code scannen
          </Button>
        </Stack>
      </Paper>

      {fehler && <Alert severity="error" sx={{ mb: 3 }}>{fehler}</Alert>}

      {ergebnis && (
        <Paper sx={{ p: 4 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
            {istErfolgreich ? (
              <CheckCircleIcon sx={{ fontSize: 96, color: 'success.main' }} />
            ) : (
              <CancelIcon sx={{ fontSize: 96, color: 'error.main' }} />
            )}
            <Typography
              variant="h3"
              sx={{ fontWeight: 800, color: istErfolgreich ? 'success.main' : 'error.main', mt: 1 }}
            >
              {istErfolgreich ? 'ECHT' : 'UNGÜLTIG'}
            </Typography>
            {!istErfolgreich && wurdeWiderrufen && (
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                Dieses Zeugnis wurde am {ergebnis.credential?.revokedAt} widerrufen
                {ergebnis.credential?.revocationReason ? ` (Grund: ${ergebnis.credential.revocationReason})` : ''}.
              </Typography>
            )}
            {!istErfolgreich && !wurdeWiderrufen && (
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                Die Daten konnten nicht als unveraendert gegenueber der Blockchain bestaetigt werden.
              </Typography>
            )}
          </Box>

          {ergebnis.credential && (
            <>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="body2" color="text.secondary">Name</Typography>
                  <Typography variant="body1">{ergebnis.credential.studentName}</Typography>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="body2" color="text.secondary">Studenten-ID</Typography>
                  <Typography variant="body1">{ergebnis.credential.studentId}</Typography>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="body2" color="text.secondary">Abschluss</Typography>
                  <Typography variant="body1">{ergebnis.credential.degree}</Typography>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="body2" color="text.secondary">Note</Typography>
                  <Typography variant="body1">{ergebnis.credential.grade}</Typography>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="body2" color="text.secondary">Hochschule</Typography>
                  <Typography variant="body1">{ergebnis.credential.institution}</Typography>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="body2" color="text.secondary">Abschlussdatum</Typography>
                  <Typography variant="body1">{ergebnis.credential.graduationDate}</Typography>
                </Grid>
                <Grid size={12}>
                  <Typography variant="body2" color="text.secondary">Hash (SHA-256)</Typography>
                  <Typography variant="body2" sx={{ wordBreak: 'break-all', fontFamily: 'monospace' }}>
                    {ergebnis.credential.hash}
                  </Typography>
                </Grid>
              </Grid>
            </>
          )}
        </Paper>
      )}

      <Dialog open={scannerOffen} onClose={() => setScannerOffen(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          QR-Code scannen
          <IconButton onClick={() => setScannerOffen(false)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <div id="acadechain-qr-reader" />
        </DialogContent>
      </Dialog>
    </Box>
  );
}

export default ArbeitgeberTab;
