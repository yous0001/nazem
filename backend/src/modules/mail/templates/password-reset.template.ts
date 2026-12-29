export function buildPasswordResetEmail(params: {
  name: string;
  resetUrl: string;
  expiresInMinutes: number;
}): { subject: string; text: string; html: string } {
  const safeName = params.name.trim() || 'there';
  const subject = 'Reset your Nazem password — إعادة تعيين كلمة المرور';

  const text = [
    `Hi ${safeName},`,
    '',
    'We received a request to reset your Nazem (نظم) password.',
    `Reset link (expires in ${params.expiresInMinutes} minutes):`,
    params.resetUrl,
    '',
    'If you did not request this, you can safely ignore this email.',
  ].join('\n');

  const html = `
<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#09090b;color:#f4f4f5;font-family:Inter,system-ui,-apple-system,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#18181b;border:1px solid #27272a;border-radius:16px;overflow:hidden;">
      <tr>
        <td style="padding:28px 28px 16px;">
          <div style="font-size:20px;font-weight:700;color:#ffffff;letter-spacing:-0.02em;">Nazem <span style="color:#38bdf8;">نظم</span></div>
          <h1 style="margin:18px 0 8px;font-size:20px;font-weight:600;color:#fafafa;">Reset your password</h1>
          <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#a1a1aa;">
            Hi ${escapeHtml(safeName)}, we received a request to reset your password. Click the button below to choose a new one. This link expires in ${params.expiresInMinutes} minutes.
          </p>
          <a href="${escapeHtml(params.resetUrl)}" style="display:inline-block;padding:12px 22px;border-radius:10px;background:linear-gradient(135deg,#0284c7,#06b6d4);color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;">
            Reset password
          </a>
          <p style="margin:22px 0 0;font-size:12px;line-height:1.6;color:#71717a;">
            If the button does not work, copy and paste this link:<br />
            <a href="${escapeHtml(params.resetUrl)}" style="color:#38bdf8;word-break:break-all;">${escapeHtml(params.resetUrl)}</a>
          </p>
          <hr style="margin:24px 0;border:0;border-top:1px solid #27272a;" />
          <p dir="rtl" style="margin:0;font-size:13px;line-height:1.7;color:#a1a1aa;">
            مرحباً ${escapeHtml(safeName)}، تلقينا طلباً لإعادة تعيين كلمة المرور لحسابك في نظم. إذا لم تقم بهذا الطلب، يمكنك تجاهل هذه الرسالة بأمان.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`.trim();

  return { subject, text, html };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
