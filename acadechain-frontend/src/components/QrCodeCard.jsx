import { useRef } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import { QRCodeCanvas } from 'qrcode.react';

/**
 * Zeigt einen QR-Code fuer einen gegebenen Wert (i.d.R. die Verifizierungs-URL
 * einer Zertifikat-ID) an und bietet einen Button zum Herunterladen als PNG-Datei.
 */
function QrCodeCard({ value, filename = 'acadechain-qrcode.png', size = 180, label }) {
  const canvasRef = useRef(null);

  // Wandelt den aktuellen Inhalt des QR-Code-Canvas in eine PNG-Datei um
  // und stoesst im Browser den Download an.
  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const pngUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Stack spacing={1} sx={{ alignItems: 'center' }}>
      {label && (
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
      )}
      <Box
        sx={{
          p: 1.5,
          backgroundColor: '#fff',
          borderRadius: 2,
          display: 'inline-flex'
        }}
      >
        <QRCodeCanvas ref={canvasRef} value={value} size={size} includeMargin />
      </Box>
      <Button
        size="small"
        startIcon={<DownloadIcon />}
        onClick={handleDownload}
        variant="outlined"
      >
        QR-Code als PNG herunterladen
      </Button>
    </Stack>
  );
}

export default QrCodeCard;
