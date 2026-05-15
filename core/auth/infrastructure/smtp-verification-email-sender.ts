import nodemailer from "nodemailer";

import type { VerificationEmailSender } from "@/core/auth/application/ports/verification-email-sender";

function getRequiredEnv(name: string): string | null {
  const value = process.env[name]?.trim();
  return value ? value : null;
}

function resolveTransportConfig() {
  const host = getRequiredEnv("AUTH_SMTP_HOST");
  const portRaw = getRequiredEnv("AUTH_SMTP_PORT");
  const user = getRequiredEnv("AUTH_SMTP_USER");
  const pass = getRequiredEnv("AUTH_SMTP_PASSWORD");
  const from = getRequiredEnv("AUTH_EMAIL_FROM");

  if (!host || !portRaw || !user || !pass || !from) {
    return null;
  }

  const port = Number.parseInt(portRaw, 10);

  if (!Number.isFinite(port) || port <= 0) {
    throw new Error("AUTH_SMTP_PORT must be a valid positive integer.");
  }

  return {
    host,
    port,
    secure: process.env.AUTH_SMTP_SECURE === "true" || port === 465,
    auth: {
      user,
      pass,
    },
    from,
  };
}

class SmtpVerificationEmailSender implements VerificationEmailSender {
  constructor(
    private readonly transportConfig: NonNullable<ReturnType<typeof resolveTransportConfig>>,
  ) {}

  async sendVerificationCode(payload: { email: string; code: string; expiresAt: string }): Promise<void> {
    const transporter = nodemailer.createTransport({
      host: this.transportConfig.host,
      port: this.transportConfig.port,
      secure: this.transportConfig.secure,
      auth: this.transportConfig.auth,
    });

    await transporter.sendMail({
      from: this.transportConfig.from,
      to: payload.email,
      subject: "Your AI Chatbot verification code",
      text: [
        "Use the verification code below to complete sign-in:",
        "",
        payload.code,
        "",
        `This code expires at ${payload.expiresAt}.`,
        "If you did not request this code, you can ignore this email.",
      ].join("\n"),
      html: [
        "<p>Use the verification code below to complete sign-in:</p>",
        `<p style=\"font-size: 28px; font-weight: 700; letter-spacing: 0.2em;\">${payload.code}</p>`,
        `<p>This code expires at <strong>${payload.expiresAt}</strong>.</p>`,
        "<p>If you did not request this code, you can ignore this email.</p>",
      ].join(""),
    });
  }
}

export function getVerificationEmailSender(): VerificationEmailSender | null {
  const transportConfig = resolveTransportConfig();

  if (!transportConfig) {
    return null;
  }

  return new SmtpVerificationEmailSender(transportConfig);
}