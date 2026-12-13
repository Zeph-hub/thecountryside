import nodemailer from "nodemailer";
// Optional: set SMTP_URL (e.g. smtps://user:password@mail.yourdomain.com:465) to get an email for every enquiry.
const url = process.env.SMTP_URL;
const tx = process.env.MAIL_TEST ? nodemailer.createTransport({ jsonTransport: true }) : url ? nodemailer.createTransport(url) : null;
export const mailEnabled = () => !!tx;
export async function notify(to, e) {
  if (!tx || !to) return false;
  const rows = Object.entries(e).filter(([k, v]) => v && !["id", "status", "mailed"].includes(k)).map(([k, v]) => `${k}: ${v}`).join("\n");
  const info = await tx.sendMail({ from: process.env.MAIL_FROM || to, to, replyTo: e.email, subject: `New ${e.kind || "enquiry"} from ${e.name}`, text: rows });
  if (process.env.MAIL_TEST) console.log("MAIL", info.message);
  return true;
}
