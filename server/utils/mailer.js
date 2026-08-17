import nodemailer from "nodemailer";

function getTransporter() {
  // Gmail App Password: spaces stripped
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.replace(/\s+/g, "");

  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass },
  });
}

export function isMailConfigured() {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
}

export async function sendMail({ to, subject, text, html }) {
  const transporter = getTransporter();
  const from =
    process.env.MAIL_FROM ||
    `Musab Fashion <${process.env.SMTP_USER || "hello@musabfashion.com"}>`;

  if (!transporter) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Email is not configured on the server.");
    }
    console.log(`[mail:dev] To: ${to}\nSubject: ${subject}\n${text}`);
    return { delivered: false, devLogged: true };
  }

  await transporter.sendMail({ from, to, subject, text, html });
  return { delivered: true };
}

export async function sendPasswordResetCode(email, code) {
  const subject = "Your Musab Fashion password reset code";
  const text = `Your Musab Fashion verification code is ${code}. It expires in 10 minutes. If you did not request this, you can ignore this email.`;
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#3d2a22;">
      <h2 style="margin:0 0 12px;">Reset your password</h2>
      <p style="margin:0 0 16px;">Use this verification code for Musab Fashion:</p>
      <p style="font-size:28px;letter-spacing:8px;font-weight:700;margin:0 0 16px;">${code}</p>
      <p style="margin:0;color:#6d5346;">This code expires in 10 minutes.</p>
    </div>
  `;

  return sendMail({ to: email, subject, text, html });
}
