import { useMemo, useState } from 'react';
import { CssBaseline, Box, Container, Tab, Tabs, ThemeProvider } from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import PersonIcon from '@mui/icons-material/Person';
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';

import Header from './components/Header';
import HochschuleTab from './components/HochschuleTab';
import StudierendeTab from './components/StudierendeTab';
import ArbeitgeberTab from './components/ArbeitgeberTab';
import { getTheme } from './theme/theme';

// Liest den optionalen Query-Parameter "verify" aus der aktuellen URL aus.
// Wird verwendet, um nach dem Scannen eines QR-Codes direkt die Arbeitgeber-Ansicht
// mit automatischer Verifizierung zu oeffnen.
function leseVerifyParameter() {
  const params = new URLSearchParams(window.location.search);
  return params.get('verify');
}

function App() {
  const [darkMode, setDarkMode] = useState(
    () => window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
  );

  const verifyIdAusUrl = useMemo(() => leseVerifyParameter(), []);
  const [aktiverTab, setAktiverTab] = useState(verifyIdAusUrl ? 2 : 0);

  const theme = useMemo(() => getTheme(darkMode ? 'dark' : 'light'), [darkMode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Header darkMode={darkMode} onToggleDarkMode={() => setDarkMode((bisher) => !bisher)} />

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs
            value={aktiverTab}
            onChange={(event, neuerWert) => setAktiverTab(neuerWert)}
            variant="fullWidth"
          >
            <Tab icon={<SchoolIcon />} iconPosition="start" label="Hochschule" />
            <Tab icon={<PersonIcon />} iconPosition="start" label="Studierende" />
            <Tab icon={<BusinessCenterIcon />} iconPosition="start" label="Arbeitgeber" />
          </Tabs>
        </Box>

        {aktiverTab === 0 && <HochschuleTab />}
        {aktiverTab === 1 && <StudierendeTab />}
        {aktiverTab === 2 && <ArbeitgeberTab initialVerifyId={verifyIdAusUrl} />}
      </Container>
    </ThemeProvider>
  );
}

export default App;
