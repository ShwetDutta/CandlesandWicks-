export const WELCOME_EMAIL_SUBJECT = "You're on the early-access list";
export const WELCOME_EMAIL_PREHEADER = "Here's what happens next.";

export const WELCOME_SOCIALS = {
  xUrl: 'https://x.com/_candlesandwick',
  instagramHandle: '@_candlesandwicks_',
  instagramUrl: 'https://www.instagram.com/_candlesandwicks_',
  linkedinUrl: 'https://www.linkedin.com/company/candles-and-wicks/',
} as const;

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface WelcomeEmailInput {
  firstName: string;
  baseUrl?: string;
  linkedinUrl?: string;
  unsubscribeUrl?: string;
}

export interface WelcomeEmailOutput {
  subject: string;
  htmlContent: string;
  textContent: string;
}

/**
 * Renders both table-based inline-CSS HTML and plain-text welcome emails.
 * Escapes recipient FIRSTNAME to avoid HTML injection.
 */
export function renderWelcomeEmail({
  firstName,
  baseUrl = 'https://candlesandwicks.si',
  linkedinUrl = WELCOME_SOCIALS.linkedinUrl,
  unsubscribeUrl = '{{ unsubscribe }}',
}: WelcomeEmailInput): WelcomeEmailOutput {
  const cleanName = firstName.trim() || 'there';
  const safeName = escapeHtml(cleanName);
  const cleanBaseUrl = baseUrl.replace(/\/+$/, '');
  const logoSrc = `${cleanBaseUrl}/email-logo.png`;
  const safeLinkedin = escapeHtml(linkedinUrl);
  const safeUnsubscribe = escapeHtml(unsubscribeUrl);

  // CONFIRM WITH FOUNDERS: early-access signups are admitted before general opening.
  const whatHappensNextLine =
    "What happens next: we'll email you when the community opens. Until then, we share how we think here:";

  const textContent = [
    `Hi ${cleanName},`,
    '',
    "You're on the early-access list for the Candles & Wicks community. Thank you.",
    '',
    "What we're building: a structured learning journey in how markets work. Macro explained, how rule-based approaches are researched and tested, and the psychology of sticking to a plan, with direct discussion with the founders and other members.",
    '',
    whatHappensNextLine,
    `X: ${WELCOME_SOCIALS.xUrl}`,
    `Instagram: ${WELCOME_SOCIALS.instagramHandle} (${WELCOME_SOCIALS.instagramUrl})`,
    `LinkedIn: ${linkedinUrl}`,
    '',
    "What this isn't: a signals group. We don't give trade calls, entry or exit levels, or promised returns.",
    '',
    'One thing: reply to this email with a question about markets you wish someone explained properly. We read the replies.',
    '',
    'The Candles & Wicks team',
    '',
    'Educational only. Not financial advice. Trading involves risk of loss.',
    `You received this because you requested early access at candlesandwicks.si. Unsubscribe: ${unsubscribeUrl}`,
  ].join('\n');

  const htmlContent = `<!doctype html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="dark" />
  <meta name="supported-color-schemes" content="dark" />
  <title>${escapeHtml(WELCOME_EMAIL_SUBJECT)}</title>
  <!--[if mso]>
  <style type="text/css">
    body, table, td { font-family: Georgia, Arial, sans-serif !important; }
  </style>
  <![endif]-->
</head>
<body style="margin:0;padding:0;background-color:#0A0D11;color:#E6EAEE;-webkit-font-smoothing:antialiased;">
  <!-- Hidden Preheader -->
  <div style="display:none;font-size:1px;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;mso-hide:all;">
    ${escapeHtml(WELCOME_EMAIL_PREHEADER)}&#847;&#847;&#847;&#847;&#847;&#847;
  </div>

  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#0A0D11;width:100%;border-collapse:collapse;">
    <tr>
      <td align="center" style="padding:36px 16px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="width:100%;max-width:600px;background-color:#12161A;border:1px solid #242A32;border-radius:6px;border-collapse:separate;">
          <!-- Header / Logo -->
          <tr>
            <td style="padding:32px 32px 20px 32px;border-bottom:1px solid #20262E;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td align="left" style="vertical-align:middle;">
                    <img src="${escapeHtml(logoSrc)}" width="160" height="160" alt="Candles &amp; Wicks" style="display:block;border:0;outline:none;text-decoration:none;width:160px;height:160px;border-radius:16px;" />
                  </td>
                </tr>
                <tr>
                  <td style="padding-top:18px;">
                    <p style="margin:0 0 8px 0;font-family:'Courier New',monospace;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#2CF5A8;">
                      EARLY ACCESS
                    </p>
                    <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:30px;line-height:1.18;font-weight:400;color:#EAECEF;">
                      You&#39;re on the early-access list.
                    </h1>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:28px 32px 24px 32px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:16px;line-height:1.65;color:#E6EAEE;">
              <p style="margin:0 0 18px 0;color:#EAECEF;">
                Hi ${safeName},
              </p>

              <p style="margin:0 0 18px 0;color:#E6EAEE;">
                You&#39;re on the early-access list for the Candles &amp; Wicks community. Thank you.
              </p>

              <p style="margin:0 0 18px 0;color:#C9CED6;">
                <strong style="color:#EAECEF;font-weight:600;">What we&#39;re building:</strong> a structured learning journey in how markets work. Macro explained, how rule-based approaches are researched and tested, and the psychology of sticking to a plan, with direct discussion with the founders and other members.
              </p>

              <!-- CONFIRM WITH FOUNDERS: early-access signups are admitted before general opening. -->
              <p style="margin:0 0 12px 0;color:#C9CED6;">
                <strong style="color:#EAECEF;font-weight:600;">What happens next:</strong> we&#39;ll email you when the community opens. Until then, we share how we think here:
              </p>

              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 20px 0;background-color:#0E1114;border:1px solid #20262E;border-radius:4px;">
                <tr>
                  <td style="padding:14px 18px;font-size:14px;line-height:1.8;color:#C9CED6;">
                    <div>X: <a href="${escapeHtml(WELCOME_SOCIALS.xUrl)}" style="color:#2CF5A8;text-decoration:underline;">${escapeHtml(WELCOME_SOCIALS.xUrl)}</a></div>
                    <div>Instagram: <a href="${escapeHtml(WELCOME_SOCIALS.instagramUrl)}" style="color:#2CF5A8;text-decoration:underline;">${escapeHtml(WELCOME_SOCIALS.instagramHandle)}</a></div>
                    <div>LinkedIn: <a href="${safeLinkedin}" style="color:#2CF5A8;text-decoration:underline;">${safeLinkedin}</a></div>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 18px 0;color:#C9CED6;">
                <strong style="color:#EAECEF;font-weight:600;">What this isn&#39;t:</strong> a signals group. We don&#39;t give trade calls, entry or exit levels, or promised returns.
              </p>

              <p style="margin:0 0 22px 0;padding-left:14px;border-left:2px solid #2CF5A8;color:#EAECEF;">
                <strong style="font-weight:600;">One thing:</strong> reply to this email with a question about markets you wish someone explained properly. We read the replies.
              </p>

              <p style="margin:0;color:#EAECEF;">
                The Candles &amp; Wicks team
              </p>
            </td>
          </tr>

          <!-- Footer Disclaimer & Unsubscribe -->
          <tr>
            <td style="padding:20px 32px 28px 32px;border-top:1px solid #20262E;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:12px;line-height:1.6;color:#98A2AD;">
              <p style="margin:0 0 10px 0;color:#98A2AD;">
                Educational only. Not financial advice. Trading involves risk of loss.
              </p>
              <p style="margin:0;color:#7C8691;">
                You received this because you requested early access at candlesandwicks.si.
                Unsubscribe: <a href="${safeUnsubscribe}" style="color:#AEB7C0;text-decoration:underline;">Unsubscribe here</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return {
    subject: WELCOME_EMAIL_SUBJECT,
    htmlContent,
    textContent,
  };
}
