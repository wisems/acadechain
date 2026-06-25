// Express-Router fuer alle Zeugnis-/Blockchain-Endpunkte von AcadeChain.
const express = require('express');
const router = express.Router();

const blockchain = require('../blockchain');
const credentialStore = require('../credentialStore');
const checkRole = require('../middleware/checkRole');

/**
 * POST /api/issue
 * Rolle: Hochschule
 * Stellt ein neues Zeugnis aus: Die echten Daten werden im In-Memory-Speicher abgelegt,
 * in der Blockchain wird ausschliesslich der SHA-256 Hash der Daten gespeichert.
 */
router.post('/issue', checkRole('hochschule'), (req, res) => {
  const { studentName, studentId, degree, institution, graduationDate, grade } = req.body;

  if (!studentName || !studentId || !degree || !institution || !graduationDate || !grade) {
    return res.status(400).json({
      error: 'Bitte alle Pflichtfelder angeben: studentName, studentId, degree, institution, graduationDate, grade.'
    });
  }

  // Echten Zeugnisdatensatz im In-Memory-Speicher anlegen (inkl. Hash-Berechnung).
  const credential = credentialStore.createCredential({
    studentName,
    studentId,
    degree,
    institution,
    graduationDate,
    grade
  });

  // Nur die ID und der Hash werden als Block in die simulierte Blockchain geschrieben.
  const block = blockchain.addBlock({
    credentialId: credential.credentialId,
    hash: credential.hash,
    action: 'ISSUE'
  });

  res.status(201).json({
    message: 'Zeugnis erfolgreich ausgestellt und in der Blockchain verankert.',
    credentialId: credential.credentialId,
    hash: credential.hash,
    block: {
      index: block.index,
      timestamp: block.timestamp,
      hash: block.hash,
      previousHash: block.previousHash
    }
  });
});

/**
 * GET /api/verify/:id
 * Rolle: Arbeitgeber
 * Prueft, ob ein Zeugnis existiert, ob sein Hash mit dem in der Blockchain gespeicherten
 * Hash uebereinstimmt und ob es zwischenzeitlich widerrufen wurde.
 */
router.get('/verify/:id', checkRole('arbeitgeber'), (req, res) => {
  const credentialId = req.params.id;
  const credential = credentialStore.getCredential(credentialId);

  if (!credential) {
    return res.status(404).json({
      valid: false,
      error: 'Kein Zeugnis mit dieser ID gefunden.'
    });
  }

  // Hash der aktuell gespeicherten Daten neu berechnen, um Manipulationen zu erkennen.
  const recomputedHash = credentialStore.computeCredentialHash(credential);
  const hashMatches = recomputedHash === credential.hash;

  // Alle Blockchain-Bloecke zu dieser Zeugnis-ID suchen (ISSUE und ggf. REVOKE).
  const relatedBlocks = blockchain.findBlocksByCredentialId(credentialId);
  const issueBlock = relatedBlocks.find((b) => b.data.action === 'ISSUE');
  const onChainHashMatches = !!issueBlock && issueBlock.data.hash === credential.hash;

  const chainIntegrityValid = blockchain.isChainValid();
  const isRevoked = credential.status === 'revoked';

  const isValid = hashMatches && onChainHashMatches && chainIntegrityValid && !isRevoked;

  res.json({
    valid: isValid,
    status: credential.status,
    hashMatches,
    onChainHashMatches,
    chainIntegrityValid,
    credential: {
      credentialId: credential.credentialId,
      studentName: credential.studentName,
      studentId: credential.studentId,
      degree: credential.degree,
      institution: credential.institution,
      graduationDate: credential.graduationDate,
      grade: credential.grade,
      hash: credential.hash,
      issuedAt: credential.issuedAt,
      revokedAt: credential.revokedAt,
      revocationReason: credential.revocationReason
    }
  });
});

/**
 * POST /api/revoke
 * Rolle: Hochschule
 * Widerruft ein bestehendes Zeugnis (z.B. bei Betrug oder fehlerhafter Ausstellung).
 * Es wird ein neuer Block mit der Widerruf-Aktion an die Blockchain angehaengt.
 */
router.post('/revoke', checkRole('hochschule'), (req, res) => {
  const { credentialId, reason } = req.body;

  if (!credentialId) {
    return res.status(400).json({ error: 'Bitte credentialId angeben.' });
  }

  const credential = credentialStore.getCredential(credentialId);
  if (!credential) {
    return res.status(404).json({ error: 'Kein Zeugnis mit dieser ID gefunden.' });
  }

  if (credential.status === 'revoked') {
    return res.status(400).json({ error: 'Dieses Zeugnis wurde bereits widerrufen.' });
  }

  const updatedCredential = credentialStore.revokeCredential(credentialId, reason);

  const block = blockchain.addBlock({
    credentialId: updatedCredential.credentialId,
    hash: updatedCredential.hash,
    action: 'REVOKE',
    reason: updatedCredential.revocationReason
  });

  res.json({
    message: 'Zeugnis wurde erfolgreich widerrufen.',
    credentialId: updatedCredential.credentialId,
    status: updatedCredential.status,
    block: {
      index: block.index,
      timestamp: block.timestamp,
      hash: block.hash,
      previousHash: block.previousHash
    }
  });
});

/**
 * GET /api/credentials?studentId=...
 * Ruft alle Zeugnisse eines bestimmten Studenten ab.
 */
router.get('/credentials', (req, res) => {
  const { studentId } = req.query;

  if (!studentId) {
    return res.status(400).json({ error: 'Bitte den Query-Parameter studentId angeben.' });
  }

  const studentCredentials = credentialStore.getCredentialsByStudent(studentId);

  res.json({
    studentId,
    count: studentCredentials.length,
    credentials: studentCredentials
  });
});

/**
 * GET /api/chain
 * Demo-Zweck: Gibt die gesamte simulierte Blockchain inklusive Integritaetspruefung zurueck.
 */
router.get('/chain', (req, res) => {
  res.json({
    length: blockchain.chain.length,
    isValid: blockchain.isChainValid(),
    chain: blockchain.chain
  });
});

module.exports = router;
