import axios from 'axios';

// Zentrale Axios-Instanz fuer alle Aufrufe an das AcadeChain-Backend.
const apiClient = axios.create({
  baseURL: 'http://localhost:5000/api'
});

// Liest eine deutsche Fehlermeldung aus einer fehlgeschlagenen API-Antwort aus.
// Faellt auf eine generische Meldung zurueck, falls keine spezifische vorhanden ist.
export function getFehlermeldung(error) {
  if (error.response && error.response.data && error.response.data.error) {
    return error.response.data.error;
  }
  if (error.request) {
    return 'Der Server konnte nicht erreicht werden. Laeuft das Backend auf Port 5000?';
  }
  return 'Es ist ein unerwarteter Fehler aufgetreten.';
}

// Stellt ein neues Zeugnis aus (nur fuer die Rolle "Hochschule").
export function zeugnisAusstellen(daten) {
  return apiClient.post('/issue', daten, {
    headers: { 'x-role': 'hochschule' }
  });
}

// Widerruft ein bestehendes Zeugnis (nur fuer die Rolle "Hochschule").
export function zeugnisWiderrufen(credentialId, reason) {
  return apiClient.post(
    '/revoke',
    { credentialId, reason },
    { headers: { 'x-role': 'hochschule' } }
  );
}

// Verifiziert ein Zeugnis anhand seiner Zertifikat-ID (nur fuer die Rolle "Arbeitgeber").
export function zeugnisVerifizieren(credentialId) {
  return apiClient.get(`/verify/${encodeURIComponent(credentialId)}`, {
    headers: { 'x-role': 'arbeitgeber' }
  });
}

// Ruft alle Zeugnisse eines Studenten ab.
export function zeugnisseDesStudenten(studentId) {
  return apiClient.get('/credentials', {
    params: { studentId }
  });
}

export default apiClient;
