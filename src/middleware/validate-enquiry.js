const SERVICE_OPTIONS = new Set([
  "Website design and development",
  "Web application development",
  "Custom software development",
  "Business process automation",
  "CRM and customer management systems",
  "Inventory and business management systems",
  "Digital solutions and integrations",
  "Other / need guidance"
]);

const CONTACT_OPTIONS = new Set(["Email", "Phone", "WhatsApp"]);

function cleanText(value) {
  return typeof value === "string"
    ? value.trim().replace(/[<>]/g, "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    : "";
}

function validateEnquiry(request, response, next) {
  const body = request.body || {};
  const fullName = cleanText(body.fullName);
  const email = cleanText(body.email).toLowerCase();
  const phone = cleanText(body.phone);
  const companyName = cleanText(body.companyName);
  const service = cleanText(body.service);
  const projectDescription = cleanText(body.projectDescription);
  const budgetRange = cleanText(body.budgetRange);
  const preferredConsultationDate = cleanText(body.preferredConsultationDate);
  const preferredContactMethod = cleanText(body.preferredContactMethod);

  const errors = {};

  if (!fullName || fullName.length > 120) errors.fullName = "Enter a full name up to 120 characters.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    errors.email = "Enter a valid email address.";
  }
  if (!phone || phone.length > 30) errors.phone = "Enter a phone or WhatsApp number.";
  if (companyName.length > 160) errors.companyName = "Company name must be 160 characters or fewer.";
  if (!SERVICE_OPTIONS.has(service)) errors.service = "Select a valid service.";
  if (!projectDescription || projectDescription.length > 5000) {
    errors.projectDescription = "Describe the project in 5,000 characters or fewer.";
  }
  if (budgetRange.length > 80) errors.budgetRange = "Budget range is too long.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(preferredConsultationDate)) {
    errors.preferredConsultationDate = "Select a preferred consultation date.";
  }
  if (!CONTACT_OPTIONS.has(preferredContactMethod)) {
    errors.preferredContactMethod = "Select a valid preferred contact method.";
  }
  if (body.privacyConsent !== "true" && body.privacyConsent !== true) {
    errors.privacyConsent = "Consent to the privacy notice is required.";
  }
  if (body.website) errors.spam = "Submission rejected.";

  if (Object.keys(errors).length > 0) {
    return response.status(400).json({ error: "Please correct the highlighted fields.", details: errors });
  }

  request.validatedEnquiry = {
    fullName,
    email,
    phone,
    companyName: companyName || null,
    service,
    projectDescription,
    budgetRange: budgetRange || null,
    preferredConsultationDate,
    preferredContactMethod
  };

  return next();
}

module.exports = { validateEnquiry };
