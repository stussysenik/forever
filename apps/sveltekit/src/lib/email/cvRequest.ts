// Branded email template for the /cv "request my CV" flow.
//
// WHY a dedicated module: HTML email is its own little world — no external CSS,
// no web fonts you can rely on, table-based layout for client compatibility, and
// EVERY style must be inline. Keeping it out of the route handler means the
// endpoint stays about transport/validation and this stays about presentation.
//
// The palette mirrors the site's "minimal" theme (src/app.css): near-white bg,
// white card, hairline border, near-black text, blue accent (#2563EB), the ◆
// marker, and the "Made with 💙 in Bed-Stuy by STÜSSY SENIK" footer — so the mail reads as
// an extension of stussysenik.com, not a generic transactional notice.

/** Escape user-controlled text before it lands in HTML (name/email come from a
 *  public form — never interpolate them raw). */
function esc(s: string): string {
	return s
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

// Design-system tokens (hex equivalents of the oklch values in app.css), inlined
// because email clients can't read CSS variables.
const C = {
	bg: '#FAFAF9',
	surface: '#FFFFFF',
	text: '#1A1A1A',
	textMuted: '#737373',
	textSubtle: '#A3A3A3',
	border: '#E5E5E5',
	accent: '#2563EB',
	accentSubtle: '#DBEAFE'
};

const SANS =
	"-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Roboto,Helvetica,Arial,sans-serif";
const MONO = "'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

export interface CvRequestInput {
	name: string;
	email: string;
}

export interface RenderedEmail {
	subject: string;
	html: string;
	text: string;
}

/**
 * Render the owner-facing "someone wants your CV" notification.
 * Reply-To is set to the requester upstream, so the accent button is a mailto
 * fallback for clients that bury the reply affordance.
 */
export function renderCvRequestEmail({ name, email }: CvRequestInput): RenderedEmail {
	const safeName = esc(name);
	const safeEmail = esc(email);

	const subject = `CV request from ${name}`;

	const text =
		`${name} (${email}) requested your full CV + résumé from stussysenik.com/cv.\n\n` +
		`Reply to this email to send it straight to them.`;

	const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><title>${subject}</title></head>
<body style="margin:0;padding:0;background:${C.bg};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg};">
    <tr><td align="center" style="padding:40px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:${C.surface};border:1px solid ${C.border};border-radius:10px;overflow:hidden;">
        <!-- header -->
        <tr><td style="padding:24px 28px 0 28px;">
          <span style="color:${C.accent};font-size:11px;vertical-align:middle;">&#9670;</span>
          <span style="font-family:${MONO};font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:${C.textMuted};vertical-align:middle;padding-left:8px;">CV Request</span>
        </td></tr>
        <!-- body -->
        <tr><td style="padding:16px 28px 4px 28px;">
          <p style="margin:0;font-family:${SANS};font-size:18px;line-height:1.45;color:${C.text};font-weight:600;">
            ${safeName} wants your full CV + résumé.
          </p>
          <p style="margin:10px 0 0 0;font-family:${SANS};font-size:14px;line-height:1.55;color:${C.textMuted};">
            Requested from
            <span style="font-family:${MONO};color:${C.text};">stussysenik.com/cv</span>.
            Reply to send it straight to them.
          </p>
        </td></tr>
        <!-- contact chip -->
        <tr><td style="padding:18px 28px 0 28px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg};border:1px solid ${C.border};border-radius:8px;">
            <tr><td style="padding:12px 14px;">
              <div style="font-family:${MONO};font-size:10px;letter-spacing:0.14em;text-transform:uppercase;color:${C.textSubtle};">From</div>
              <div style="font-family:${SANS};font-size:14px;color:${C.text};padding-top:3px;">${safeName}</div>
              <div style="font-family:${MONO};font-size:13px;color:${C.accent};padding-top:2px;">
                <a href="mailto:${safeEmail}" style="color:${C.accent};text-decoration:none;">${safeEmail}</a>
              </div>
            </td></tr>
          </table>
        </td></tr>
        <!-- cta -->
        <tr><td style="padding:20px 28px 4px 28px;">
          <a href="mailto:${safeEmail}?subject=Re:%20Your%20CV%20request"
             style="display:inline-block;font-family:${MONO};font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:${C.surface};background:${C.accent};border-radius:6px;padding:10px 18px;text-decoration:none;">
            Reply to ${safeName} &rarr;
          </a>
        </td></tr>
        <!-- footer -->
        <tr><td style="padding:24px 28px 26px 28px;">
          <div style="border-top:1px solid ${C.border};padding-top:14px;font-family:${MONO};font-size:11px;color:${C.textSubtle};">
            Made with <span style="color:${C.accent};">&#128153;</span> in Bed-Stuy by ST&Uuml;SSY SENIK
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

	return { subject, html, text };
}
