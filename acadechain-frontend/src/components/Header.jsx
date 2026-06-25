import { AppBar, Box, IconButton, Toolbar, Typography, Tooltip } from '@mui/material';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';

/**
 * Kopfbereich der Anwendung mit Logo-Schriftzug, Slogan und dem Umschalter
 * fuer den Dark-/Light-Mode.
 */
function Header({ darkMode, onToggleDarkMode }) {
  return (
    <AppBar position="static" elevation={2}>
      <Toolbar>
        <VerifiedUserIcon sx={{ mr: 1.5, fontSize: 32 }} />
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h5" component="div" sx={{ fontWeight: 700, lineHeight: 1.1 }}>
            AcadeChain
          </Typography>
          <Typography variant="caption" sx={{ opacity: 0.85 }}>
            Blockchain-basierte Zeugnisverwaltung
          </Typography>
        </Box>
        <Tooltip title={darkMode ? 'Zum hellen Modus wechseln' : 'Zum dunklen Modus wechseln'}>
          <IconButton color="inherit" onClick={onToggleDarkMode}>
            {darkMode ? <Brightness7Icon /> : <Brightness4Icon />}
          </IconButton>
        </Tooltip>
      </Toolbar>
    </AppBar>
  );
}

export default Header;
