import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Grid,
  Paper,
  TextField,
  Typography
} from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import BlockIcon from '@mui/icons-material/Block';
import { zeugnisAusstellen, zeugnisWiderrufen, getFehlermeldung } from '../api/client';
import QrCodeCard from './QrCodeCard';

const LEERES_FORMULAR = {
  studentName: '',
  studentId: '',
  degree: '',
  grade: '',
  institution: '',
  graduationDate: ''
};

/**
 * Ansicht fuer die Rolle "Hochschule": Ausstellen neuer Zeugnisse
 * sowie Widerrufen bereits ausgestellter Zeugnisse.
 */
function HochschuleTab() {
  const [formular, setFormular] = useState(LEERES_FORMULAR);
  const [ladeZustandAusstellen, setLadeZustandAusstellen] = useState(false);
  const [ausstellenFehler, setAusstellenFehler] = useState('');
  const [ausstellenErgebnis, setAusstellenErgebnis] = useState(null);

  const [widerrufId, setWiderrufId] = useState('');
  const [widerrufGrund, setWiderrufGrund] = useState('');
  const [ladeZustandWiderruf, setLadeZustandWiderruf] = useState(false);
  const [widerrufFehler, setWiderrufFehler] = useState('');
  const [widerrufErfolg, setWiderrufErfolg] = useState('');

  const handleFeldAenderung = (feld) => (event) => {
    setFormular((bisher) => ({ ...bisher, [feld]: event.target.value }));
  };

  const handleAusstellen = async (event) => {
    event.preventDefault();
    setAusstellenFehler('');
    setAusstellenErgebnis(null);

    const istUnvollstaendig = Object.values(formular).some((wert) => !wert.trim());
    if (istUnvollstaendig) {
      setAusstellenFehler('Bitte alle Felder ausfuellen.');
      return;
    }

    setLadeZustandAusstellen(true);
    try {
      const antwort = await zeugnisAusstellen(formular);
      setAusstellenErgebnis(antwort.data);
      setFormular(LEERES_FORMULAR);
    } catch (error) {
      setAusstellenFehler(getFehlermeldung(error));
    } finally {
      setLadeZustandAusstellen(false);
    }
  };

  const handleWiderruf = async (event) => {
    event.preventDefault();
    setWiderrufFehler('');
    setWiderrufErfolg('');

    if (!widerrufId.trim()) {
      setWiderrufFehler('Bitte die Zertifikat-ID angeben.');
      return;
    }

    setLadeZustandWiderruf(true);
    try {
      const antwort = await zeugnisWiderrufen(widerrufId.trim(), widerrufGrund.trim() || undefined);
      setWiderrufErfolg(antwort.data.message || 'Zeugnis wurde erfolgreich widerrufen.');
      setWiderrufId('');
      setWiderrufGrund('');
    } catch (error) {
      setWiderrufFehler(getFehlermeldung(error));
    } finally {
      setLadeZustandWiderruf(false);
    }
  };

  const verifizierungsUrl = ausstellenErgebnis
    ? `http://localhost:3000?verify=${ausstellenErgebnis.credentialId}`
    : '';

  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, md: 7 }}>
        <Paper sx={{ p: 3 }} component="form" onSubmit={handleAusstellen}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
            <SchoolIcon color="primary" />
            <Typography variant="h6">Zeugnis ausstellen</Typography>
          </Box>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Name"
                fullWidth
                value={formular.studentName}
                onChange={handleFeldAenderung('studentName')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Studenten-ID"
                fullWidth
                value={formular.studentId}
                onChange={handleFeldAenderung('studentId')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Abschluss"
                fullWidth
                value={formular.degree}
                onChange={handleFeldAenderung('degree')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Note"
                fullWidth
                value={formular.grade}
                onChange={handleFeldAenderung('grade')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Hochschule"
                fullWidth
                value={formular.institution}
                onChange={handleFeldAenderung('institution')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Abschlussdatum"
                type="date"
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
                value={formular.graduationDate}
                onChange={handleFeldAenderung('graduationDate')}
              />
            </Grid>
          </Grid>

          {ausstellenFehler && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {ausstellenFehler}
            </Alert>
          )}

          <Button
            type="submit"
            variant="contained"
            sx={{ mt: 3 }}
            disabled={ladeZustandAusstellen}
            startIcon={ladeZustandAusstellen ? <CircularProgress size={18} color="inherit" /> : null}
          >
            Zeugnis ausstellen
          </Button>
        </Paper>

        <Paper sx={{ p: 3, mt: 3 }} component="form" onSubmit={handleWiderruf}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
            <BlockIcon color="error" />
            <Typography variant="h6">Zeugnis widerrufen</Typography>
          </Box>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Zertifikat-ID"
                fullWidth
                value={widerrufId}
                onChange={(event) => setWiderrufId(event.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Grund (optional)"
                fullWidth
                value={widerrufGrund}
                onChange={(event) => setWiderrufGrund(event.target.value)}
              />
            </Grid>
          </Grid>

          {widerrufFehler && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {widerrufFehler}
            </Alert>
          )}
          {widerrufErfolg && (
            <Alert severity="success" sx={{ mt: 2 }}>
              {widerrufErfolg}
            </Alert>
          )}

          <Button
            type="submit"
            variant="outlined"
            color="error"
            sx={{ mt: 3 }}
            disabled={ladeZustandWiderruf}
            startIcon={ladeZustandWiderruf ? <CircularProgress size={18} color="inherit" /> : null}
          >
            Zeugnis widerrufen
          </Button>
        </Paper>
      </Grid>

      <Grid size={{ xs: 12, md: 5 }}>
        <Paper sx={{ p: 3, height: '100%' }}>
          <Typography variant="h6" gutterBottom>
            Ergebnis
          </Typography>
          <Divider sx={{ mb: 2 }} />
          {!ausstellenErgebnis && (
            <Typography color="text.secondary">
              Nach dem Ausstellen eines Zeugnisses erscheinen hier die Zertifikat-ID und der zugehoerige QR-Code.
            </Typography>
          )}
          {ausstellenErgebnis && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Alert severity="success">Zeugnis erfolgreich ausgestellt und in der Blockchain verankert.</Alert>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Zertifikat-ID
                </Typography>
                <Typography variant="body1" sx={{ wordBreak: 'break-all', fontFamily: 'monospace' }}>
                  {ausstellenErgebnis.credentialId}
                </Typography>
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Hash (SHA-256)
                </Typography>
                <Typography variant="body2" sx={{ wordBreak: 'break-all', fontFamily: 'monospace' }}>
                  {ausstellenErgebnis.hash}
                </Typography>
              </Box>
              <QrCodeCard
                value={verifizierungsUrl}
                filename={`acadechain-${ausstellenErgebnis.credentialId}.png`}
                label="QR-Code zur Verifizierung"
              />
            </Box>
          )}
        </Paper>
      </Grid>
    </Grid>
  );
}

export default HochschuleTab;
