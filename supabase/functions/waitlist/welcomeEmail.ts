export const WELCOME_EMAIL_SUBJECT = "You're on the early-access list";
export const WELCOME_EMAIL_PREHEADER = "Here's what happens next.";

export const WELCOME_SOCIALS = {
  xUrl: 'https://x.com/_candlesandwick',
  instagramHandle: '@_candlesandwicks_',
  instagramUrl: 'https://www.instagram.com/_candlesandwicks_',
  linkedinUrl: 'https://www.linkedin.com/company/candles-and-wicks/',
} as const;

export const ADMISSION_CLARIFICATION =
  "Joining the waitlist means you're registering to become part of the Candles & Wicks community. Registration does not provide immediate access while the community is closed; we'll notify you by email when the community opens and share the next steps.";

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
  siteUrl?: string;
  unsubscribeUrl: string;
  cancelWaitlistUrl: string;
}

export interface WelcomeEmailOutput {
  subject: string;
  html: string;
  text: string;
}

export function renderWelcomeEmail({
  firstName,
  siteUrl = 'https://candlesandwicks.si',
  unsubscribeUrl,
  cancelWaitlistUrl,
}: WelcomeEmailInput): WelcomeEmailOutput {
  const cleanName = firstName.trim() || 'there';
  const safeName = escapeHtml(cleanName);
  const cleanBaseUrl = siteUrl.replace(/\/+$/, '');
  const logoSrc = `${cleanBaseUrl}/email-logo.png`;
  const safeUnsubscribe = escapeHtml(unsubscribeUrl);
  const safeCancel = escapeHtml(cancelWaitlistUrl);

  const text = [
    `Hi ${cleanName},`,
    '',
    "You're on the list.",
    '',
    'Thank you for requesting early access to the Candles & Wicks community. Your request is in.',
    '',
    "What we're building.",
    'A structured learning journey in how markets work: macro explained, how rule-based approaches are researched and tested, and the psychology of sticking to a plan.',
    'With community discussion and opportunities to learn alongside other members.',
    '',
    'What happens next.',
    "We'll email you when the community opens. Nothing else is needed from you.",
    "Any additional marketing updates will only be sent if you've explicitly opted in.",
    '',
    'Until then, this is where we share how we think:',
    `X: ${WELCOME_SOCIALS.xUrl}`,
    `Instagram: ${WELCOME_SOCIALS.instagramUrl}`,
    `LinkedIn: ${WELCOME_SOCIALS.linkedinUrl}`,
    '',
    "What this isn't.",
    "A signals group. We don't give trade calls, entry or exit levels, or promised returns.",
    '',
    'One request.',
    'Reply to this email with a question about markets you wish someone explained properly. We read the replies.',
    '',
    'The Candles & Wicks team',
    '',
    '---',
    'Educational only. Not financial advice. Trading involves risk of loss.',
    ADMISSION_CLARIFICATION,
    'You received this transactional confirmation because you requested early access at candlesandwicks.si.',
    `Unsubscribe from marketing updates (keeps you on the waitlist): ${unsubscribeUrl}`,
    `Cancel your waitlist registration: ${cancelWaitlistUrl}`,
  ].join('\n');

  const html = `<!doctype html>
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
  <div style="display:none;font-size:1px;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;mso-hide:all;">
    ${escapeHtml(WELCOME_EMAIL_PREHEADER)}&#847;&#847;&#847;&#847;&#847;&#847;
  </div>

  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#0A0D11;width:100%;border-collapse:collapse;">
    <tr>
      <td align="center" style="padding:36px 16px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="width:100%;max-width:600px;background-color:#12161A;border:1px solid #242A32;border-radius:6px;border-collapse:separate;">
          <tr>
            <td style="padding:32px 28px 20px 28px;border-bottom:1px solid #20262E;">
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

          <tr>
            <td style="padding:28px 28px 24px 28px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:16px;line-height:1.65;color:#E6EAEE;">
              <p style="margin:0 0 18px 0;color:#EAECEF;">
                Hi ${safeName},
              </p>

              <p style="margin:0 0 8px 0;font-family:Georgia,'Times New Roman',serif;font-size:20px;line-height:1.3;color:#EAECEF;">
                You&#39;re on the list.
              </p>
              <p style="margin:0 0 22px 0;color:#C9CED6;">
                Thank you for requesting early access to the Candles &amp; Wicks community. Your request is in.
              </p>

              <p style="margin:0 0 6px 0;color:#EAECEF;font-weight:600;">
                What we&#39;re building.
              </p>
              <p style="margin:0 0 10px 0;color:#C9CED6;">
                A structured learning journey in how markets work: macro explained, how rule-based approaches are researched and tested, and the psychology of sticking to a plan.
              </p>
              <p style="margin:0 0 22px 0;color:#C9CED6;">
                With community discussion and opportunities to learn alongside other members.
              </p>

              <p style="margin:0 0 6px 0;color:#EAECEF;font-weight:600;">
                What happens next.
              </p>
              <p style="margin:0 0 10px 0;color:#C9CED6;">
                We&#39;ll email you when the community opens. Nothing else is needed from you.
              </p>
              <p style="margin:0 0 18px 0;color:#C9CED6;">
                Any additional marketing updates will only be sent if you&#39;ve explicitly opted in.
              </p>

              <p style="margin:0 0 10px 0;color:#EAECEF;font-weight:600;">
                Until then, this is where we share how we think:
              </p>
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 22px 0;background-color:#0E1114;border:1px solid #20262E;border-radius:4px;">
                <tr>
                  <td style="padding:14px 18px;font-size:14px;line-height:1.8;color:#C9CED6;">
                    <div>X: <a href="${escapeHtml(WELCOME_SOCIALS.xUrl)}" style="color:#2CF5A8;text-decoration:underline;">${escapeHtml(WELCOME_SOCIALS.xUrl)}</a></div>
                    <div>Instagram: <a href="${escapeHtml(WELCOME_SOCIALS.instagramUrl)}" style="color:#2CF5A8;text-decoration:underline;">${escapeHtml(WELCOME_SOCIALS.instagramUrl)}</a></div>
                    <div>LinkedIn: <a href="${escapeHtml(WELCOME_SOCIALS.linkedinUrl)}" style="color:#2CF5A8;text-decoration:underline;">${escapeHtml(WELCOME_SOCIALS.linkedinUrl)}</a></div>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 6px 0;color:#EAECEF;font-weight:600;">
                What this isn&#39;t.
              </p>
              <p style="margin:0 0 22px 0;color:#C9CED6;">
                A signals group. We don&#39;t give trade calls, entry or exit levels, or promised returns.
              </p>

              <div style="margin:0 0 22px 0;padding:12px 16px;border-left:2px solid #2CF5A8;background-color:#0E1114;">
                <p style="margin:0 0 4px 0;color:#EAECEF;font-weight:600;">
                  One request.
                </p>
                <p style="margin:0;color:#C9CED6;">
                  Reply to this email with a question about markets you wish someone explained properly. We read the replies.
                </p>
              </div>

              <p style="margin:0;color:#EAECEF;">
                The Candles &amp; Wicks team
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:20px 28px 28px 28px;border-top:1px solid #20262E;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:12px;line-height:1.65;color:#98A2AD;">
              <p style="margin:0 0 8px 0;color:#98A2AD;">
                Educational only. Not financial advice. Trading involves risk of loss.
              </p>
              <p style="margin:0 0 8px 0;color:#7C8691;">
                ${escapeHtml(ADMISSION_CLARIFICATION)}
              </p>
              <p style="margin:0 0 10px 0;color:#7C8691;">
                You received this transactional confirmation because you requested early access at candlesandwicks.si.
              </p>
              <p style="margin:0;color:#7C8691;">
                <a href="${safeUnsubscribe}" style="color:#AEB7C0;text-decoration:underline;">Unsubscribe from marketing updates</a> (keeps you on the waitlist) &middot;
                <a href="${safeCancel}" style="color:#AEB7C0;text-decoration:underline;">Cancel your waitlist registration</a>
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
    html,
    text,
  };
}

export const CANCELLATION_EMAIL_SUBJECT = "We're sorry to see you go | Candles & Wicks";
export const CANCELLATION_EMAIL_PREHEADER =
  'Your waitlist registration has been cancelled. You can opt in again anytime.';

export interface CancellationEmailInput {
  firstName: string;
  siteUrl?: string;
  rejoinUrl: string;
}

export function renderCancellationEmail({
  firstName,
  siteUrl = 'https://candlesandwicks.si',
  rejoinUrl,
}: CancellationEmailInput): WelcomeEmailOutput {
  const cleanName = firstName.trim() || 'there';
  const safeName = escapeHtml(cleanName);
  const cleanBaseUrl = siteUrl.replace(/\/+$/, '');
  const logoSrc = `${cleanBaseUrl}/email-logo.png`;
  const safeRejoin = escapeHtml(rejoinUrl);

  const text = [
    `Hi ${cleanName},`,
    '',
    "We're sorry to see you go.",
    '',
    'Your Candles & Wicks early-access waitlist registration has been cancelled, and all optional marketing updates have been turned off.',
    '',
    'No further waitlist or marketing emails will be sent to you.',
    '',
    'Changed your mind? You can opt in again anytime using the link below:',
    rejoinUrl,
    '',
    'If you cancelled by mistake or have any feedback, just reply to this email or write to contact@candlesandwicks.si.',
    '',
    'The Candles & Wicks team',
    '',
    '---',
    'Educational only. Not financial advice. Trading involves risk of loss.',
  ].join('\n');

  const html = `<!doctype html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="dark" />
  <meta name="supported-color-schemes" content="dark" />
  <title>${escapeHtml(CANCELLATION_EMAIL_SUBJECT)}</title>
  <!--[if mso]>
  <style type="text/css">
    body, table, td { font-family: Georgia, Arial, sans-serif !important; }
  </style>
  <![endif]-->
</head>
<body style="margin:0;padding:0;background-color:#0A0D11;color:#E6EAEE;-webkit-font-smoothing:antialiased;">
  <div style="display:none;font-size:1px;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;mso-hide:all;">
    ${escapeHtml(CANCELLATION_EMAIL_PREHEADER)}&#847;&#847;&#847;&#847;&#847;&#847;
  </div>

  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#0A0D11;width:100%;border-collapse:collapse;">
    <tr>
      <td align="center" style="padding:36px 16px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="width:100%;max-width:600px;background-color:#12161A;border:1px solid #242A32;border-radius:6px;border-collapse:separate;">
          <tr>
            <td style="padding:32px 28px 20px 28px;border-bottom:1px solid #20262E;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td align="left" style="vertical-align:middle;">
                    <img src="${escapeHtml(logoSrc)}" width="160" height="160" alt="Candles &amp; Wicks" style="display:block;border:0;outline:none;text-decoration:none;width:160px;height:160px;border-radius:16px;" />
                  </td>
                </tr>
                <tr>
                  <td style="padding-top:18px;">
                    <p style="margin:0 0 8px 0;font-family:'Courier New',monospace;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#2CF5A8;">
                      WAITLIST REGISTRATION
                    </p>
                    <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:30px;line-height:1.18;font-weight:400;color:#EAECEF;">
                      We&#39;re sorry to see you go.
                    </h1>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:28px 28px 24px 28px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:16px;line-height:1.65;color:#E6EAEE;">
              <p style="margin:0 0 18px 0;color:#EAECEF;">
                Hi ${safeName},
              </p>

              <p style="margin:0 0 16px 0;color:#C9CED6;">
                Your Candles &amp; Wicks early-access waitlist registration has been cancelled, and all optional marketing updates have been turned off.
              </p>

              <p style="margin:0 0 24px 0;color:#C9CED6;">
                No further waitlist or marketing emails will be sent to you.
              </p>

              <p style="margin:0 0 14px 0;color:#EAECEF;font-weight:600;">
                Changed your mind?
              </p>
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px 0;">
                <tr>
                  <td align="center" style="border-radius:999px;background-color:#2CF5A8;">
                    <a href="${safeRejoin}" style="display:inline-block;padding:14px 28px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:15px;font-weight:600;color:#04130D;text-decoration:none;border-radius:999px;">
                      Opt in again
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 22px 0;font-size:14px;color:#98A2AD;">
                If you cancelled by mistake or want to share why you left, reply to this email or write to <a href="mailto:contact@candlesandwicks.si" style="color:#2CF5A8;text-decoration:underline;">contact@candlesandwicks.si</a>.
              </p>

              <p style="margin:0;color:#EAECEF;">
                The Candles &amp; Wicks team
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:20px 28px 28px 28px;border-top:1px solid #20262E;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:12px;line-height:1.65;color:#98A2AD;">
              <p style="margin:0;color:#98A2AD;">
                Educational only. Not financial advice. Trading involves risk of loss.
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
    subject: CANCELLATION_EMAIL_SUBJECT,
    html,
    text,
  };
}
