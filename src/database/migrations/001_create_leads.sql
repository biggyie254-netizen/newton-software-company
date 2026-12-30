CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  company_name VARCHAR(160),
  requested_service VARCHAR(100) NOT NULL,
  project_description TEXT NOT NULL,
  budget_range VARCHAR(80),
  preferred_consultation_date DATE NOT NULL,
  preferred_contact_method VARCHAR(20) NOT NULL,
  privacy_consent BOOLEAN NOT NULL DEFAULT FALSE,
  privacy_consent_timestamp TIMESTAMPTZ NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'New',
  internal_notes TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT leads_privacy_consent CHECK (privacy_consent = TRUE),
  CONSTRAINT leads_status CHECK (
    status IN ('New', 'Contacted', 'In Discussion', 'Proposal Sent', 'Won', 'Lost')
  ),
  CONSTRAINT leads_contact_method CHECK (
    preferred_contact_method IN ('Email', 'Phone', 'WhatsApp')
  )
);

CREATE INDEX IF NOT EXISTS leads_submitted_at_idx ON leads (submitted_at DESC);
CREATE INDEX IF NOT EXISTS leads_status_idx ON leads (status);
CREATE INDEX IF NOT EXISTS leads_email_idx ON leads (email);
