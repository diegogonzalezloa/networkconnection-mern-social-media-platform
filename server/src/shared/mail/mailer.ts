// imports
import nodemailer, { type Transporter, type SendMailOptions } from 'nodemailer';
import SMTPPool from 'nodemailer/lib/smtp-pool';
import { env } from '../../config/env.ts';

/** SMTP pool options */
const options: SMTPPool.Options = {
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: env.mail.user,
    clientId: env.mail.clientId,
    clientSecret: env.mail.clientSecret,
    refreshToken: env.mail.refreshToken,
  },
  pool: true,
  maxConnections: 3,
  maxMessages: 100,
  connectionTimeout: 10_000,
  greetingTimeout: 10_000,
  socketTimeout: 30_000,
  disableFileAccess: true,
  disableUrlAccess: true,
  transactionLog: false, // never `debug: true`
};

/**
 * Transporter: object that handles the connection to email service and sends
 * messages on the application behalf.
 */
export const transporter: Transporter<
  SMTPPool.SentMessageInfo,
  SMTPPool.Options
> = nodemailer.createTransport(options, {
  from: `"NetworkConnection" <${env.mail.user}>`,
});

export async function verifyMailer() {
  await transporter.verify();
}

export async function sendMail(mailContent: SendMailOptions) {
  await transporter.sendMail(mailContent);
}

export function closeMailer() {
  transporter.close();
}
