const test = require("node:test");
const assert = require("node:assert/strict");
const { ensureCsrfToken, csrfProtect } = require("../src/middleware/csrf");

test("generates a persistent CSRF token", () => {
  const request = { session: {} };
  const first = ensureCsrfToken(request);
  const second = ensureCsrfToken(request);

  assert.equal(first, second);
  assert.match(first, /^[a-f0-9]{64}$/);
});

test("rejects missing CSRF tokens", () => {
  const request = {
    session: { csrfToken: "a".repeat(64) },
    body: {},
    get: () => ""
  };
  const response = {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    }
  };
  let nextCalled = false;

  csrfProtect(request, response, () => {
    nextCalled = true;
  });

  assert.equal(response.statusCode, 403);
  assert.equal(nextCalled, false);
});
