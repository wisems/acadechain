// In-Memory Speicher fuer die echten Zeugnisdaten.
// Diese Daten liegen NICHT in der Blockchain (dort steht nur der Hash), sondern separat
// hier im Arbeitsspeicher des Servers - das schuetzt personenbezogene Daten (DSGVO).
const crypto = require('crypto');
const { sha256 } = require('./utils/hash');

// Map: credentialId -> vollstaendiger Zeugnisdatensatz inkl. Status
const credentials = new Map();

/**
 * Berechnet den SHA-256 Hash der fachlichen Zeugnisdaten.
 * Es werden bewusst nur die inhaltlichen Felder gehasht (ohne Status/Metadaten),
 * damit der Hash unveraendert bleibt, solange sich die Zeugnisaussage nicht aendert.
 */
function computeCredentialHash({ credentialId, studentName, studentId, degree, institution, graduationDate, grade }) {
  return sha256({ credentialId, studentName, studentId, degree, institution, graduationDate, grade });
}

/**
 * Legt ein neues Zeugnis im Speicher an und gibt den vollstaendigen Datensatz zurueck.
 */
function createCredential({ studentName, studentId, degree, institution, graduationDate, grade }) {
  const credentialId = crypto.randomUUID();
  const hash = computeCredentialHash({ credentialId, studentName, studentId, degree, institution, graduationDate, grade });

  const credential = {
    credentialId,
    studentName,
    studentId,
    degree,
    institution,
    graduationDate,
    grade,
    hash,
    status: 'issued', // 'issued' oder 'revoked'
    issuedAt: new Date().toISOString(),
    revokedAt: null,
    revocationReason: null
  };

  credentials.set(credentialId, credential);
  return credential;
}

// Liefert ein einzelnes Zeugnis anhand seiner ID (oder undefined, falls nicht vorhanden).
function getCredential(credentialId) {
  return credentials.get(credentialId);
}

// Liefert alle Zeugnisse eines Studenten anhand der studentId.
function getCredentialsByStudent(studentId) {
  return Array.from(credentials.values()).filter((c) => c.studentId === studentId);
}

// Markiert ein Zeugnis als widerrufen.
function revokeCredential(credentialId, reason) {
  const credential = credentials.get(credentialId);
  if (!credential) {
    return null;
  }
  credential.status = 'revoked';
  credential.revokedAt = new Date().toISOString();
  credential.revocationReason = reason || null;
  return credential;
}

module.exports = {
  computeCredentialHash,
  createCredential,
  getCredential,
  getCredentialsByStudent,
  revokeCredential
};
