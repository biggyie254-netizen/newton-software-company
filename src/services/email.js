const nodemailer = require("nodemailer");

function getEmailConfig() {
  const required = ["EMAIL_HOST", "EMAIL_USER", "EMAIL_PASSWORD", "EMAIL_FROM"];
  const missing = required.filter((name) => !process.env[name]);

  if (missing.length > 0) {
    return { configured: false, missing };
  }

  return {
    configured: true,
    transport: nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: process.env.EMAIL_SECURE === "true",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    })
  };
}

function buildEnquiryNotification(lead) {
  const safe = (value) => String(value || "Not provided").replace(/\r?\n/g, " ");

  return {
    subject: `New project enquiry: ${safe(lead.fullName)}`,
    text: [
      "A new project enquiry was submitted.",
      "",
      `Name: ${safe(lead.fullName)}`,
      `Email: ${safe(lead.email)}`,
      `Phone: ${safe(lead.phone)}`,
      `Company: ${safe(lead.companyName)}`,
      `Service: ${safe(lead.service)}`,
      `Budget: ${safe(lead.budgetRange)}`,
      `Preferred consultation date: ${safe(lead.preferredConsultationDate)} (request only)`,
      `Preferred contact method: ${safe(lead.preferredContactMethod)}`,
      "",
      "Project description:",
      safe(lead.projectDescription)
    ].join("\n")
  };
}

async function sendEnquiryNotification(lead) {
  const config = getEmailConfig();

  if (!config.configured) {
    return {
      sent: false,
      reason: `Email is not configured. Missing: ${config.missing.join(", ")}`
    };
  }

  const recipient = process.env.NOTIFY_EMAIL || process.env.ADMIN_EMAIL;

  if (!recipient) {
    return { sent: false, reason: "NOTIFY_EMAIL or ADMIN_EMAIL is required." };
  }

  const message = buildEnquiryNotification(lead);

  await config.transport.sendMail({
    from: process.env.EMAIL_FROM,
    to: recipient,
    replyTo: lead.email,
    subject: message.subject,
    text: message.text
  });

  return { sent: true };
}

module.exports = { getEmailConfig, sendEnquiryNotification };
