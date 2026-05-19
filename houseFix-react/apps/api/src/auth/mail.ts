import nodemailer from 'nodemailer';
import { env } from '../env.js';

type Mailer = {
  sendTwoFactorCode: (to: string, code: string) => Promise<void>;
  sendPasswordReset: (to: string, link: string) => Promise<void>;
};

function consoleMailer(): Mailer {
  return {
    async sendTwoFactorCode(to, code) {
      console.log(`\n📧 [mock-email] 2FA code for ${to}: ${code}\n`);
    },
    async sendPasswordReset(to, link) {
      console.log(`\n📧 [mock-email] password reset for ${to}: ${link}\n`);
    },
  };
}

function smtpMailer(): Mailer {
  const transport = nodemailer.createTransport({
    host: env.MAIL_HOST,
    port: env.MAIL_PORT,
    secure: env.MAIL_PORT === 465,
    auth: { user: env.MAIL_USER, pass: env.MAIL_PASS },
  });
  return {
    async sendTwoFactorCode(to, code) {
      await transport.sendMail({
        from: env.MAIL_FROM,
        to,
        subject: 'houseFix · Código de verificación',
        html: `<p>Tu código de acceso es:</p><h1 style="font-family:monospace;letter-spacing:0.2em">${code}</h1><p>Vence en 10 minutos.</p>`,
      });
    },
    async sendPasswordReset(to, link) {
      await transport.sendMail({
        from: env.MAIL_FROM,
        to,
        subject: 'houseFix · Restablecer contraseña',
        html: `<p>Solicitaste restablecer tu contraseña.</p><p><a href="${link}">Haz clic aquí para continuar</a></p><p>El enlace vence en 1 hora.</p>`,
      });
    },
  };
}

export const mailer: Mailer = env.MAIL_HOST ? smtpMailer() : consoleMailer();
