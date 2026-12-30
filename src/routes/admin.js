const express = require("express");
const rateLimit = require("express-rate-limit");
const {
  loginPage,
  login,
  logout,
  dashboard,
  leadDetail,
  updateLead,
  deleteLead,
  csrfToken
} = require("../controllers/admin");
const { requireAdmin } = require("../middleware/require-admin");
const { csrfProtect } = require("../middleware/csrf");

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many login attempts. Try again later." }
});

router.get("/login", loginPage);
router.post("/login", loginLimiter, csrfProtect, login);
router.post("/logout", requireAdmin, csrfProtect, logout);
router.get("/", requireAdmin, dashboard);
router.get("/leads/:id", requireAdmin, leadDetail);
router.patch("/leads/:id", requireAdmin, csrfProtect, updateLead);
router.delete("/leads/:id", requireAdmin, csrfProtect, deleteLead);
router.get("/api/csrf", requireAdmin, csrfToken);

module.exports = router;
