// Imports
import { escapeHtml } from '../escape-html.ts';
import { emailFont, renderLayout } from './layout.ts';

export interface MailContent {
  subject: string;
  html: string;
  text: string;
}

interface VerifyEmailData {
  displayName: string;
  verificationToken: string;
  expiryMinutes: number;
  clientUrl: string;
}

/** Builds the link with proper URL encoding of the token. */
export function buildVerifyUrl(clientUrl: string, token: string): string {
  const url = new URL(clientUrl + '/auth/verification');
  url.searchParams.set('token', token);
  return url.toString();
}

export function verifyEmailTemplate({
  displayName,
  verificationToken,
  expiryMinutes,
  clientUrl,
}: VerifyEmailData): MailContent {
  const verifyUrl = buildVerifyUrl(clientUrl, verificationToken);

  // Escape once, reuse everywhere
  const safeName = escapeHtml(displayName);
  const safeUrl = escapeHtml(verifyUrl);
  const safeToken = escapeHtml(verificationToken);
  const safeMinutes = escapeHtml(String(expiryMinutes));

  const rowsHtml = `
          <!-- Body -->
          <tr>
            <td class="fluid-padding" style="padding:40px 48px 24px 48px; font-family:${emailFont};">
              <h1 style="margin:0 0 16px 0; font-size:22px; line-height:28px; color:#111827; font-weight:700;">
                Verify your email address
              </h1>
              <p style="margin:0 0 16px 0; font-size:15px; line-height:24px; color:#4b5563;">
                Hi ${safeName},
              </p>
              <p style="margin:0 0 24px 0; font-size:15px; line-height:24px; color:#4b5563;">
                Thanks for signing up. Please confirm this is your email address by clicking the button below. This link will expire in <strong>${safeMinutes} minutes</strong>.
              </p>
            </td>
          </tr>

          <!-- CTA Button -->
          <tr>
            <td class="fluid-padding" align="center" style="padding:0 48px 32px 48px;">
              <table role="presentation" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="border-radius:6px; background-color:#2563eb;">
                    <a href="${safeUrl}"
                       target="_blank"
                       style="display:inline-block; padding:14px 32px; font-family:${emailFont}; font-size:15px; font-weight:600; color:#ffffff; text-decoration:none; border-radius:6px;">
                      Verify Email Address
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Fallback token / link -->
          <tr>
            <td class="fluid-padding" style="padding:0 48px 32px 48px; font-family:${emailFont};">
              <p style="margin:0 0 8px 0; font-size:13px; line-height:20px; color:#6b7280;">
                Button not working? Copy and paste this link into your browser:
              </p>
              <p style="margin:0 0 20px 0; font-size:13px; line-height:20px; color:#2563eb; word-break:break-all;">
                <a href="${safeUrl}" style="color:#2563eb; text-decoration:underline;">${safeUrl}</a>
              </p>

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb; border:1px solid #e5e7eb; border-radius:6px;">
                <tr>
                  <td style="padding:14px 16px;">
                    <p style="margin:0 0 4px 0; font-size:11px; font-weight:600; text-transform:uppercase; letter-spacing:0.4px; color:#9ca3af;">
                      Verification token
                    </p>
                    <p style="margin:0; font-family:'Courier New', Courier, monospace; font-size:13px; color:#111827; word-break:break-all;">
                      ${safeToken}
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Security note -->
          <tr>
            <td class="fluid-padding" style="padding:0 48px 40px 48px; font-family:${emailFont};">
              <p style="margin:0; font-size:13px; line-height:20px; color:#9ca3af;">
                If you didn't create an account, you can safely ignore this email — no changes will be made without verification.
              </p>
            </td>
          </tr>`;

  return {
    subject: 'Verify your email address',
    html: renderLayout({
      title: 'Verify your email',
      preHeader:
        'Confirm your email address to finish setting up your NetworkConnection account.',
      rowsHtml,
    }),
    text: [
      `Hi ${displayName},`,
      '',
      'Thanks for signing up. Confirm your email address using this link:',
      verifyUrl,
      '',
      `This link will expire in ${expiryMinutes} minutes.`,
      '',
      "If you didn't create an account, you can safely ignore this email.",
    ].join('\n'),
  };
}
