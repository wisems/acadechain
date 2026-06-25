import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  Paper,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { zeugnisseDesStudenten, getFehlermeldung } from '../api/client';
import QrCodeCard from './QrCodeCard';

/**
 * Ansicht fuer die Rolle "Studierende/r": Suche nach der eigenen Studenten-ID
 * und Anzeige aller eigenen Zeugnisse inklusive QR-Code je Zeugnis.
 */
function StudierendeTab() {
  const [studentId, setStudentId] = useState('');
  const [zeugnisse, setZeugnisse] = useState(null);
  const [ladeZustand, setLadeZustand] = useState(false);
  const [fehler, setFehler] = useState('');

  const handleSuche = async (event) => {
    event.preventDefault();
    setFehler('');

    if (!studentId.trim()) {
      setFehler('Bitte eine Studenten-ID eingeben.');
      return;
    }

    setLadeZustand(true);
    try {
      const antwort = await zeugnisseDesStudenten(studentId.trim());
      setZeugnisse(antwort.data.credentials);
    } catch (error) {
      setZeugnisse(null);
      setFehler(getFehlermeldung(error));
    } finally {
      setLadeZustand(false);
    }
  };

  return (
    <Box>
      <Paper sx={{ p: 3, mb: 3 }} component="form" onSubmit={handleSuche}>
        <Typography variant="h6" gutterBottom>
          Meine Zeugnisse
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            label="Studenten-ID"
            fullWidth
            value={studentId}
            onChange={(event) => setStudentId(event.target.value)}
          />
          <Button
            type="submit"
            variant="contained"
            startIcon={ladeZustand ? <CircularProgress size={18} color="inherit" /> : <SearchIcon />}
            disabled={ladeZustand}
            sx={{ minWidth: 160 }}
          >
            Suchen
          </Button>
        </Stack>
        {fehler && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {fehler}
          </Alert>
        )}
      </Paper>

      {zeugnisse && zeugnisse.length === 0 && (
        <Alert severity="info">Fuer diese Studenten-ID wurden keine Zeugnisse gefunden.</Alert>
      )}

      {zeugnisse && zeugnisse.length > 0 && (
        <Grid container spacing={3}>
          {zeugnisse.map((zeugnis) => {
            const istGueltig = zeugnis.status === 'issued';
            const verifizierungsUrl = `http://localhost:3000?verify=${zeugnis.credentialId}`;

            return (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={zeugnis.credentialId}>
                <Card variant="outlined" sx={{ height: '100%' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Typography variant="h6" sx={{ mb: 1 }}>
                        {zeugnis.degree}
                      </Typography>
                      <Chip
                        label={istGueltig ? 'Gültig' : 'Widerrufen'}
                        color={istGueltig ? 'success' : 'error'}
                        size="small"
                      />
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      Note: {zeugnis.grade}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Hochschule: {zeugnis.institution}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Abschlussdatum: {zeugnis.graduationDate}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: 'block', mt: 1, wordBreak: 'break-all', fontFamily: 'monospace' }}
                    >
                      Zertifikat-ID: {zeugnis.credentialId}
                    </Typography>

                    <Divider sx={{ my: 2 }} />

                    <QrCodeCard
                      value={verifizierungsUrl}
                      filename={`acadechain-${zeugnis.credentialId}.png`}
                      size={140}
                    />
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Box>
  );
}

export default StudierendeTab;
