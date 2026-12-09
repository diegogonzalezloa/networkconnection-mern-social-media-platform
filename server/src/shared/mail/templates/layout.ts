// Imports
import { escapeHtml } from '../escape-html.ts';

// Consts
const BRAND = 'NetworkConnection';
const FONT = "'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

// Types
interface LayoutOptions {
  title: string;
  preHeader: string; // preview text shown in the inbox list
  rowsHtml: string; // must be already scaped/safe
}

export const emailFont = FONT;

export const renderLayout = ({
  title,
  preHeader,
  rowsHtml,
}: LayoutOptions): string =>
  `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>${escapeHtml(title)}</title>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
  <style>
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
    body { margin: 0; padding: 0; width: 100% !important; height: 100% !important; background-color: #f4f5f7; }

    @media only screen and (max-width: 600px) {
      .email-container { width: 100% !important; }
      .fluid-padding { padding-left: 24px !important; padding-right: 24px !important; }
    }
  </style>
</head>
<body style="margin:0; padding:0; background-color:#f4f5f7;">
  <!-- Preheader (hidden preview text) -->
  <div style="display:none; max-height:0; overflow:hidden; mso-hide:all;">
    ${escapeHtml(preHeader)}${'&nbsp;&zwnj;'.repeat(60)}
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f5f7;">
    <tr>
      <td align="center" style="padding:40px 16px;">

        <table role="presentation" class="email-container" width="600" cellpadding="0" cellspacing="0" style="width:600px; max-width:600px; background-color:#ffffff; border-radius:8px; overflow:hidden;">

          <!-- Header / Brand -->
          <tr>
            <td align="center" style="background-color:#111827; padding:28px 24px;">
              <span style="font-family:${FONT}; font-size:20px; font-weight:700; color:#ffffff; letter-spacing:0.3px;">
                ${BRAND}
              </span>
            </td>
          </tr>

          ${rowsHtml}

          <!-- Footer -->
          <tr>
            <td align="center" style="background-color:#f9fafb; padding:24px 32px; border-top:1px solid #e5e7eb;">
              <p style="margin:0 0 4px 0; font-family:${FONT}; font-size:12px; color:#9ca3af;">
                &copy; ${new Date().getFullYear()} ${BRAND}. All rights reserved.
              </p>
              <p style="margin:0; font-family:${FONT}; font-size:12px; color:#9ca3af;">
                This is an automated message, please do not reply directly to this email.
              </p>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>
</body>
</html>`;
