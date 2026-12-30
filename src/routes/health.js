const express = require("express");
const pool = require("../config/database");

const router = express.Router();

router.get("/health", async (request, response, next) => {
  try {
    await pool.query("SELECT 1");
    response.json({ status: "healthy" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
