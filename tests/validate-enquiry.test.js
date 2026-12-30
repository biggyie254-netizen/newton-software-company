const test = require("node:test");
const assert = require("node:assert/strict");
const { validateEnquiry } = require("../src/middleware/validate-enquiry");

function createRequest(body) {
  return { body };
}

function createResponse() {
  return {
    statusCode: 200,
    payload: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    }
  };
}

test("rejects incomplete enquiry submissions", () => {
  const request = createRequest({});
  const response = createResponse();
  let nextCalled = false;

  validateEnquiry(request, response, () => {
    nextCalled = true;
  });

  assert.equal(response.statusCode, 400);
  assert.equal(nextCalled, false);
  assert.equal(response.payload.error, "Please correct the highlighted fields.");
});

test("accepts and normalizes a valid enquiry", () => {
  const request = createRequest({
    fullName: "  Test Client ",
    email: "TEST@example.com ",
    phone: "+254700000000",
    companyName: "",
    service: "Website design and development",
    projectDescription: "A responsive company website.",
    budgetRange: "To be discussed",
    preferredConsultationDate: "2030-01-15",
    preferredContactMethod: "Email",
    privacyConsent: "true"
  });
  const response = createResponse();
  let nextCalled = false;

  validateEnquiry(request, response, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(request.validatedEnquiry.fullName, "Test Client");
  assert.equal(request.validatedEnquiry.email, "test@example.com");
  assert.equal(request.validatedEnquiry.companyName, null);
});
