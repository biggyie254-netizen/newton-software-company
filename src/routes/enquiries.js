const express = require("express");
const { submitEnquiry } = require("../controllers/enquiries");
const { validateEnquiry } = require("../middleware/validate-enquiry");

const router = express.Router();

router.post("/", validateEnquiry, submitEnquiry);

module.exports = router;
