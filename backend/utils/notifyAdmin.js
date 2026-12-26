const User = require('../models/User');
const { sendEmail } = require('./emailService');

const escapeHtml = (value = '') => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const notifyAdmin = async ({ subject, body, label = '' }) => {
  try {
    const admins = await User.find({ role: { $in: ['superadmin', 'admin'] }, isActive: true }).select('email');
    const to = admins.map((a) => a.email).filter(Boolean);
    if (!to.length) return { skipped: true };
    return await sendEmail({
      to,
      subject: `[ECPR${label ? ` · ${label}` : ''}] ${subject}`,
      html: `<div style="font-family:Arial,sans-serif;color:#252B36;line-height:1.6"><h2 style="color:#14213D">ECPR Notification</h2><p>${escapeHtml(body)}</p><hr/><small>Automatic notification from the ECPR website.</small></div>`,
    });
  } catch (error) {
    console.error('Admin notification failed:', error.message);
    return { error: true };
  }
};

module.exports = { notifyAdmin };
