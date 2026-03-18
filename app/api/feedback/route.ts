import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

type FeedbackPayload = {
  subject?: string;
  senderEmail?: string;
  message?: string;
  pageUrl?: string;
};

function getRequiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as FeedbackPayload;

    const subject = (payload.subject || "DSA Tracker feedback").trim();
    const message = (payload.message || "").trim();
    const senderEmail = (payload.senderEmail || "").trim();
    const pageUrl = (payload.pageUrl || "Unknown").trim();

    if (!message) {
      return NextResponse.json({ error: "Feedback message is required." }, { status: 400 });
    }

    if (senderEmail && !isValidEmail(senderEmail)) {
      return NextResponse.json({ error: "Please provide a valid email address." }, { status: 400 });
    }

    const host = getRequiredEnv("SMTP_HOST");
    const port = Number(process.env.SMTP_PORT || "587");
    const user = getRequiredEnv("SMTP_USER");
    const pass = getRequiredEnv("SMTP_PASS");
    const to = getRequiredEnv("FEEDBACK_TO_EMAIL");
    const from = process.env.FEEDBACK_FROM_EMAIL || user;

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass,
      },
    });

    const bodyLines = [
      message,
      "",
      `Page URL: ${pageUrl || "Unknown"}`,
      `Sender email: ${senderEmail || "Not provided"}`,
      `Sent at: ${new Date().toISOString()}`,
    ];

    await transporter.sendMail({
      from,
      to,
      subject,
      text: bodyLines.join("\n"),
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to send feedback.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
