require("dotenv").config();

const nodemailer = require("nodemailer");

async function testEmail() {
  const required = ["EMAIL_HOST", "EMAIL_USER", "EMAIL_PASSWORD", "EMAIL_FROM", "NOTIFY_EMAIL"];
  const missing = required.filter((name) => !process.env[name]);

  if (missing.length > 0) {
    throw new Error(`Missing email configuration: ${missing.join(", ")}`);
  }

  const transport = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === "true",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    }
  });

  await transport.verify();
  await transport.sendMail({
    from: process.env.EMAIL_FROM,
    to: process.env.NOTIFY_EMAIL,
    subject: "Newton Software Company email test",
    text: "This is a test notification. SMTP configuration is working."
  });

  console.log(`Test email sent to ${process.env.NOTIFY_EMAIL}.`);
}

testEmail().catch((error) => {
  console.error("Email test failed:", error.message);
  process.exitCode = 1;
});
