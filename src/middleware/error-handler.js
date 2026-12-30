function errorHandler(error, request, response, next) {
  if (response.headersSent) {
    return next(error);
  }

  console.error("Request failed:", error);

  if (process.env.NODE_ENV === "production") {
    return response.status(500).json({ error: "An unexpected error occurred." });
  }

  return response.status(500).json({ error: error.message });
}

module.exports = { errorHandler };
