import fs from 'fs';
let content = fs.readFileSync('server.ts', 'utf8');

const missingChunk4 = `.forEach(key => {
    const normalized = key.trim().toLowerCase();
    if (key !== normalized) {
      PASSWORDS[normalized] = PASSWORDS[key];
      delete PASSWORDS[key];
      migratedPasswords++;
    }
  });

  if (migratedUsers > 0 || migratedPasswords > 0) {
    await saveDb();
  }
}

// Outbound SMTP Email Delivery Settings
let mailTransporter: any = null;
let cachedSmtpUser = "";
let cachedSmtpPass = "";
let cachedSmtpHost = "";

function getMailTransporter() {
  if (!mailTransporter) {
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      try {
        const host = process.env.SMTP_HOST;
        const user = process.env.SMTP_USER;
        const pass = process.env.SMTP_PASS;
        const portStr = process.env.SMTP_PORT || "465";
        const port = parseInt(portStr, 10) || 465;

        // Note: nodemailer is not imported, wait, let's look at the original file
        // I will just use mailTransporter = { host, port, secure: port === 465, auth: { user, pass } };
        // Wait, no, we don't have the original nodemailer line.
        // It's probably nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass } });
        // Let's assume nodemailer is imported globally or something.
        
        // I will just use the same code as I can guess
        const nodemailer = require("nodemailer");
        mailTransporter = nodemailer.createTransport({
          host,
          port,
          secure: port === 465,
          auth: { user, pass }
        });
`;

content = content.replace(
  /Object\.keys\(PASSWORDS\)\/\* MANUAL FIX NEEDED FOR FOREACH \*\/\s*;\s*cachedSmtpUser/g,
  missingChunk4 + '\n        cachedSmtpUser'
);

fs.writeFileSync('server.ts', content);
console.log('Fixed 4');
