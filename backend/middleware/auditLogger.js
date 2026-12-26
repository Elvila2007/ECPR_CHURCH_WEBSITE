const AuditLog = require('../models/AuditLog');

const auditLogger = (resource) => (req, res, next) => {
  res.on('finish', () => {
    if (res.statusCode >= 200 && res.statusCode < 300 && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      AuditLog.create({
        actor: req.user?.fullName || req.user?.email || 'system',
        actorId: req.user?._id || null,
        action: req.method,
        resource,
        resourceId: req.params.id || '',
        details: String(req.body?.title || req.body?.name || req.body?.subject || '').slice(0, 160),
        ip: req.ip || '',
      }).catch(() => {});
    }
  });
  next();
};

module.exports = { auditLogger };
