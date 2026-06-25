import { createTheme } from '@mui/material/styles';

// Erstellt das MUI-Theme abhaengig vom gewaehlten Modus (hell/dunkel).
export function getTheme(mode) {
  return createTheme({
    palette: {
      mode,
      primary: {
        main: '#3f51b5'
      },
      secondary: {
        main: '#00bfa5'
      }
    },
    shape: {
      borderRadius: 10
    },
    typography: {
      fontFamily: '"Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    }
  });
}
