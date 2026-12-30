function requireAdmin(request, response, next) {
  if (!request.session?.adminId) {
    if (request.accepts("html")) {
      return response.redirect("/admin/login");
    }

    return response.status(401).json({ error: "Authentication required." });
  }

  return next();
}

module.exports = { requireAdmin };
