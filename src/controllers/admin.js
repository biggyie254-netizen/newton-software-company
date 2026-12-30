const bcrypt = require("bcryptjs");
const pool = require("../config/database");
const { ensureCsrfToken } = require("../middleware/csrf");

function loginPage(request, response) {
  if (request.session.adminId) {
    return response.redirect("/admin");
  }

  const csrfToken = ensureCsrfToken(request);
  return response.send(renderLogin(csrfToken));
}

async function login(request, response, next) {
  const email = String(request.body.email || "").trim().toLowerCase();
  const password = String(request.body.password || "");

  try {
    const result = await pool.query(
      "SELECT id, password_hash FROM admin_users WHERE email = $1",
      [email]
    );
    const admin = result.rows[0];
    const validPassword =
      admin && (await bcrypt.compare(password, admin.password_hash));

    if (!validPassword) {
      return response.status(401).send(renderLogin(ensureCsrfToken(request), "Invalid email or password."));
    }

    request.session.regenerate((error) => {
      if (error) return next(error);
      request.session.adminId = admin.id;
      request.session.adminEmail = email;
      request.session.csrfToken = ensureCsrfToken(request);
      return request.session.save((saveError) => {
        if (saveError) return next(saveError);
        return response.redirect("/admin");
      });
    });
  } catch (error) {
    return next(error);
  }
}

function logout(request, response, next) {
  request.session.destroy((error) => {
    if (error) return next(error);
    response.clearCookie("newton.sid");
    return response.redirect("/admin/login");
  });
}

async function dashboard(request, response, next) {
  const search = String(request.query.search || "").trim().slice(0, 100);
  const status = String(request.query.status || "").trim();
  const allowedStatuses = ["New", "Contacted", "In Discussion", "Proposal Sent", "Won", "Lost"];
  const statusFilter = allowedStatuses.includes(status) ? status : "";

  try {
    const parameters = [];
    const conditions = [];

    if (search) {
      parameters.push(`%${search}%`);
      conditions.push(`(full_name ILIKE $${parameters.length} OR email ILIKE $${parameters.length} OR company_name ILIKE $${parameters.length})`);
    }

    if (statusFilter) {
      parameters.push(statusFilter);
      conditions.push(`status = $${parameters.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const [leads, statistics] = await Promise.all([
      pool.query(
        `SELECT id, full_name, email, company_name, requested_service, status, submitted_at
         FROM leads ${where}
         ORDER BY submitted_at DESC
         LIMIT 200`,
        parameters
      ),
      pool.query(
        `SELECT status, COUNT(*)::int AS count
         FROM leads
         GROUP BY status
         UNION ALL
         SELECT 'Total' AS status, COUNT(*)::int AS count
         FROM leads`
      )
    ]);

    response.send(renderDashboard({
      leads: leads.rows,
      statistics: statistics.rows,
      search,
      status: statusFilter,
      csrfToken: ensureCsrfToken(request)
    }));
  } catch (error) {
    next(error);
  }
}

async function leadDetail(request, response, next) {
  try {
    const result = await pool.query("SELECT * FROM leads WHERE id = $1", [request.params.id]);
    if (!result.rows[0]) return response.status(404).send("Lead not found.");
    response.send(renderLead(result.rows[0], ensureCsrfToken(request)));
  } catch (error) {
    next(error);
  }
}

async function updateLead(request, response, next) {
  const allowedStatuses = ["New", "Contacted", "In Discussion", "Proposal Sent", "Won", "Lost"];
  const status = String(request.body.status || "");
  const notes = String(request.body.internalNotes || "").slice(0, 10000);

  if (!allowedStatuses.includes(status)) {
    return response.status(400).json({ error: "Invalid lead status." });
  }

  try {
    await pool.query(
      `UPDATE leads
       SET status = $1, internal_notes = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id = $3`,
      [status, notes, request.params.id]
    );
    return response.redirect(`/admin/leads/${request.params.id}`);
  } catch (error) {
    return next(error);
  }
}

async function deleteLead(request, response, next) {
  try {
    await pool.query("DELETE FROM leads WHERE id = $1", [request.params.id]);
    return response.redirect("/admin");
  } catch (error) {
    return next(error);
  }
}

function csrfToken(request, response) {
  response.json({ csrfToken: ensureCsrfToken(request) });
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function basePage(title, content) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)} | Newton Admin</title><link rel="stylesheet" href="/css/style.css"></head><body><main class="admin-shell">${content}</main></body></html>`;
}

function renderLogin(csrfToken, message = "") {
  return basePage("Admin login", `<section class="admin-login"><h1>Admin login</h1>${message ? `<p class="form-error">${escapeHtml(message)}</p>` : ""}<form method="post" action="/admin/login"><input type="hidden" name="csrfToken" value="${csrfToken}"><label>Email address<input name="email" type="email" autocomplete="username" required></label><label>Password<input name="password" type="password" autocomplete="current-password" required></label><button class="button" type="submit">Log in</button></form></section>`);
}

function renderDashboard({ leads, statistics, search, status, csrfToken }) {
  const statusOptions = ["", "New", "Contacted", "In Discussion", "Proposal Sent", "Won", "Lost"];
  const stats = statistics.map((item) => `<div><span>${escapeHtml(item.status)}</span><strong>${item.count}</strong></div>`).join("");
  const rows = leads.map((lead) => `<tr><td><a href="/admin/leads/${encodeURIComponent(lead.id)}">${escapeHtml(lead.full_name)}</a></td><td>${escapeHtml(lead.email)}</td><td>${escapeHtml(lead.company_name || "—")}</td><td>${escapeHtml(lead.requested_service)}</td><td>${escapeHtml(lead.status)}</td><td>${new Date(lead.submitted_at).toLocaleString()}</td></tr>`).join("");
  const options = statusOptions.map((item) => `<option value="${escapeHtml(item)}"${item === status ? " selected" : ""}>${item || "All statuses"}</option>`).join("");

  return basePage("Leads", `<header class="admin-header"><div><p class="eyebrow">Private dashboard</p><h1>Enquiries</h1></div><form method="post" action="/admin/logout"><input type="hidden" name="csrfToken" value="${csrfToken}"><button class="button button-secondary" type="submit">Log out</button></form></header><section class="admin-stats">${stats}</section><form class="admin-filter" method="get" action="/admin"><label>Search<input name="search" value="${escapeHtml(search)}" placeholder="Name, email, or company"></label><label>Status<select name="status">${options}</select></label><button class="button" type="submit">Filter</button></form><div class="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Company</th><th>Service</th><th>Status</th><th>Submitted</th></tr></thead><tbody>${rows || '<tr><td colspan="6">No enquiries match these filters.</td></tr>'}</tbody></table></div>`);
}

function renderLead(lead, csrfToken) {
  const statusOptions = ["New", "Contacted", "In Discussion", "Proposal Sent", "Won", "Lost"];
  const options = statusOptions.map((item) => `<option${item === lead.status ? " selected" : ""}>${item}</option>`).join("");
  const details = [
    ["Name", lead.full_name], ["Email", lead.email], ["Phone", lead.phone],
    ["Company", lead.company_name || "—"], ["Service", lead.requested_service],
    ["Budget", lead.budget_range || "Not provided"], ["Preferred date", lead.preferred_consultation_date],
    ["Preferred contact", lead.preferred_contact_method], ["Submitted", lead.submitted_at]
  ].map(([label, value]) => `<dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd>`).join("");

  return basePage("Lead details", `<a class="text-link" href="/admin">← Back to enquiries</a><h1>${escapeHtml(lead.full_name)}</h1><dl class="lead-details">${details}</dl><h2>Project description</h2><p>${escapeHtml(lead.project_description)}</p><form method="post" action="/admin/leads/${encodeURIComponent(lead.id)}?_method=PATCH"><input type="hidden" name="csrfToken" value="${csrfToken}"><input type="hidden" name="_method" value="PATCH"><label>Status<select name="status">${options}</select></label><label>Internal notes<textarea name="internalNotes" rows="8">${escapeHtml(lead.internal_notes || "")}</textarea></label><button class="button" type="submit">Save changes</button></form><form method="post" action="/admin/leads/${encodeURIComponent(lead.id)}?_method=DELETE" onsubmit="return confirm('Delete this enquiry permanently?')"><input type="hidden" name="csrfToken" value="${csrfToken}"><input type="hidden" name="_method" value="DELETE"><button class="button button-danger" type="submit">Delete enquiry</button></form>`);
}

module.exports = { loginPage, login, logout, dashboard, leadDetail, updateLead, deleteLead, csrfToken };
