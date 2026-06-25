// Einfache Rollenpruefung zur Simulation der Nutzerrollen "hochschule" und "arbeitgeber".
// In dieser Demo wird die Rolle ueber den HTTP-Header "x-role" uebergeben.
// In einer echten Anwendung wuerde dies durch ein vollwertiges Auth-/JWT-System ersetzt werden.

/**
 * Erzeugt eine Express-Middleware, die nur Anfragen mit der erwarteten Rolle durchlaesst.
 * @param {string} requiredRole - Die erwartete Rolle, z.B. 'hochschule' oder 'arbeitgeber'
 */
function checkRole(requiredRole) {
  return (req, res, next) => {
    const role = (req.header('x-role') || '').toLowerCase();

    if (role !== requiredRole) {
      return res.status(403).json({
        error: `Zugriff verweigert. Diese Aktion erfordert die Rolle "${requiredRole}" (Header "x-role").`
      });
    }

    next();
  };
}

module.exports = checkRole;
