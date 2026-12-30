const { randomBytes, timingSafeEqual } = require("node:crypto");

function ensureCsrfToken(request) {
  if (!request.session.csrfToken) {
    request.session.csrfToken = randomBytes(32).toString("hex");
  }

  return request.session.csrfToken;
}

function csrfProtect(request, response, next) {
  const submittedToken =
    request.get("x-csrf-token") ||
    (request.body && request.body.csrfToken) ||
    "";
  const sessionToken = request.session.csrfToken || "";

  if (
    !submittedToken ||
    !sessionToken ||
    submittedToken.length !== sessionToken.length ||
    !timingSafeEqual(Buffer.from(submittedToken), Buffer.from(sessionToken))
  ) {
    return response.status(403).json({ error: "Invalid CSRF token." });
  }

  return next();
}

module.exports = { ensureCsrfToken, csrfProtect };
