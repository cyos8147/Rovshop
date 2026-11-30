import "server-only";
import nodemailer from "nodemailer";

// Sends email through any SMTP account. With Gmail: SMTP_HOST=smtp.gmail.com,
// SMTP_PORT=465, SMTP_USER=the Gmail address, SMTP_PASS=an "App password"
// (Google Account → Security → 2-Step Verification → App passwords).
// Without these, features that need email say so instead.

export function isMailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

export async function sendMail(to: string, subject: string, text: string, html: string) {
  const port = Number(process.env.SMTP_PORT || 465);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transport.sendMail({
    from: process.env.MAIL_FROM || `OSCAR Gaming Images <${process.env.SMTP_USER}>`,
    to,
    subject,
    text,
    html,
  });
}
