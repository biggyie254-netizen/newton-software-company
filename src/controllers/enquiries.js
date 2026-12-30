const pool = require("../config/database");
const { sendEnquiryNotification } = require("../services/email");

async function submitEnquiry(request, response, next) {
  const lead = request.validatedEnquiry;

  try {
    const result = await pool.query(
      `INSERT INTO leads (
        full_name,
        email,
        phone,
        company_name,
        requested_service,
        project_description,
        budget_range,
        preferred_consultation_date,
        preferred_contact_method,
        privacy_consent,
        privacy_consent_timestamp
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, TRUE, CURRENT_TIMESTAMP)
      RETURNING id, submitted_at`,
      [
        lead.fullName,
        lead.email,
        lead.phone,
        lead.companyName,
        lead.service,
        lead.projectDescription,
        lead.budgetRange,
        lead.preferredConsultationDate,
        lead.preferredContactMethod
      ]
    );

    let emailStatus = { sent: false, reason: "Email notification was not attempted." };

    try {
      emailStatus = await sendEnquiryNotification(lead);
    } catch (error) {
      console.error("Enquiry notification email failed:", error.message);
      emailStatus = { sent: false, reason: "Email delivery failed." };
    }

    response.status(201).json({
      message:
        "Thank you. Your project request was submitted for review. The preferred consultation date is a request, not a confirmed appointment.",
      reference: result.rows[0].id,
      notification: emailStatus
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { submitEnquiry };
