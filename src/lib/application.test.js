import { test } from "node:test";
import assert from "node:assert/strict";
import {
  applicationReceipt,
  applicationText,
  applicationHtml,
  classifyServerError,
  emptyApplication,
  getAttribution,
  normalizePhone,
  nextDate,
  postJson,
  resolveHealthEndpoint,
  validateStep,
  validateSingleForm,
} from "./application.js";

test("Indian phone numbers accept country code and reject invalid prefixes", () => {
  assert.equal(normalizePhone("+91 98765 43210"), "9876543210");
  const values = {
    ...emptyApplication,
    cardImageUrl: "https://files.fggroup.in/contact-inquiry/test-card.jpg",
    name: "Test Visitor",
    phone: "+91 9876543210",
    email: "visitor@example.com",
    city: "Surat, Gujarat",
    role: "Gym owner",
  };
  assert.deepEqual(validateStep(0, values), {});
  assert.ok(validateStep(0, { ...values, cardImageUrl: "" }).cardImageUrl);
  assert.deepEqual(
    validateStep(0, { ...values, cardImageUrl: "" }, [], { allowManualFallback: true }),
    {},
  );
  assert.ok(validateStep(0, { ...values, phone: "1234567890" }).phone);
  assert.ok(validateStep(0, { ...values, email: "invalid" }).email);
});

test("single form validates card/manual details, dates and consent without Step 2 fields", () => {
  const base = {
    ...emptyApplication,
    cardImageUrl: "https://files.fggroup.in/contact-inquiry/test-card.jpg",
    name: "Test Visitor",
    phone: "+91 98765 43210",
    email: "visitor@example.com",
    city: "Surat, Gujarat",
    batch: "2099-12-20",
    alternate1: "2099-12-21",
    consent: true,
  };
  assert.deepEqual(validateSingleForm(base), {});
  assert.ok(validateSingleForm({ ...base, cardImageUrl: "" }).cardImageUrl);
  assert.deepEqual(
    validateSingleForm({ ...base, cardImageUrl: "" }, [], { allowManualFallback: true }),
    {},
  );
  assert.ok(validateSingleForm({ ...base, batch: "" }).batch);
  assert.ok(validateSingleForm({ ...base, consent: false }).consent);
});

test("brand plan requires a product and qualification information", () => {
  assert.ok(validateStep(1, emptyApplication).products);
  assert.ok(validateStep(1, emptyApplication).role);
  const values = {
    ...emptyApplication,
    role: "Gym owner",
    products: ["Isolate"],
    launch: "1–3 months",
    budget: "Discuss on call",
    quantity: "Need guidance",
    brandReady: "Not yet",
  };
  assert.deepEqual(validateStep(1, values), {});
});

test("visit rejects closed batches, invalid alternates, duplicate dates and missing consent", () => {
  const batches = [
    { id: "open", seatsLeft: 3 },
    { id: "full", seatsLeft: 0 },
  ];
  const values = {
    ...emptyApplication,
    batch: "open",
    people: "2",
    travellingFrom: "Surat",
    consent: true,
  };
  assert.deepEqual(validateStep(2, values, batches), {});
  assert.ok(validateStep(2, { ...values, batch: "full" }, batches).batch);
  assert.ok(
    validateStep(2, { ...values, alternate1: "full" }, batches).alternate1,
  );
  assert.ok(
    validateStep(2, { ...values, alternate1: "open" }, batches).alternate1,
  );
  assert.ok(validateStep(2, { ...values, consent: false }, batches).consent);
  assert.ok(validateStep(2, { ...values, people: "4" }, batches).people);
});

test("without a published calendar, a real future date is required", () => {
  const values = {
    ...emptyApplication,
    batch: "2099-12-20",
    people: "1",
    travellingFrom: "Surat",
    consent: true,
  };
  assert.deepEqual(validateStep(2, values), {});
  assert.ok(validateStep(2, { ...values, batch: "2020-01-01" }).batch);
  assert.ok(validateStep(2, { ...values, batch: "stale-batch-id" }).batch);
  assert.ok(validateStep(2, { ...values, batch: "2099-02-31" }).batch);
  assert.equal(nextDate("2099-12-20"), "2099-12-21");
  assert.ok(validateStep(2, { ...values, alternate1: "2099-12-19" }).alternate1);
  assert.ok(validateStep(2, { ...values, alternate1: "2099-12-20" }).alternate1);
  assert.deepEqual(validateStep(2, { ...values, alternate1: "2099-12-21" }), {});
});

test("published alternate batch must start after the preferred batch", () => {
  const batches = [
    { id: "early", date: "2099-12-19", seatsLeft: 2 },
    { id: "preferred", date: "2099-12-20", seatsLeft: 2 },
    { id: "later", date: "2099-12-21", seatsLeft: 2 },
  ];
  const values = {
    ...emptyApplication,
    batch: "preferred",
    people: "1",
    travellingFrom: "Surat",
    consent: true,
  };
  assert.ok(validateStep(2, { ...values, alternate1: "early" }, batches).alternate1);
  assert.deepEqual(validateStep(2, { ...values, alternate1: "later" }, batches), {});
});

test("attribution only captures supported campaign keys", () => {
  const result = getAttribution(
    "?utm_source=instagram&utm_campaign=factory&name=private",
  );
  assert.equal(result.utm_source, "instagram");
  assert.equal(result.utm_campaign, "factory");
  assert.equal(result.name, undefined);
});

test("a retired alternate date cannot silently block submission of a restored draft", () => {
  const draft = {
    ...emptyApplication, batch: "2099-12-20", alternate2: "2020-01-01",
    travellingFrom: "Surat", consent: true,
  };
  assert.deepEqual(validateStep(2, draft), {});
  assert.ok(validateStep(2, { ...draft, travellingFrom: "S" }).travellingFrom);
});

test("a saved inquiry alone does not confirm either welcome message", () => {
  assert.deepEqual(applicationReceipt({ data: { inquiryId: "123" } }), {
    id: "123", email: "unknown", whatsapp: "unknown",
  });
  assert.throws(() => applicationReceipt({ emailMessageId: "mail" }), /confirm/);
  assert.deepEqual(applicationReceipt({ applicationId: "123", emailMessageId: "mail" }), {
    id: "123", email: "accepted", whatsapp: "unknown",
  });
});

test("welcome notification statuses are reported independently", () => {
  for (const [email, whatsapp] of [
    ["accepted", "failed"], ["pending", "accepted"], ["failed", "pending"],
  ]) {
    const result = { applicationId: "123", notifications: { email, whatsapp } };
    assert.deepEqual(applicationReceipt(result), { id: "123", email, whatsapp });
  }
});

test("email handoff includes products, visit preferences and consent", () => {
  const text = applicationText({
    ...emptyApplication,
    cardImageUrl: "https://files.fggroup.in/contact-inquiry/test-card.jpg",
    name: "Test Visitor",
    products: ["Whey concentrate", "Creatine"],
    batch: "2099-12-20",
  });
  assert.match(text, /Whey concentrate, Creatine/);
  assert.match(text, /Preferred batch \/ date: 2099-12-20/);
  assert.match(text, /subject to screening/);
  assert.match(text, /Consent to contact and WhatsApp updates: Yes/);
  assert.doesNotMatch(text, /companyFax/);
});

test("downloaded application is formatted and escapes visitor content", () => {
  const html = applicationHtml({
    ...emptyApplication,
    name: "A <script>alert(1)</script>",
    products: ["Whey", "Creatine"],
    batch: "2099-12-20",
    alternate1: "2099-12-21",
  });
  assert.match(html, /<h1>Factory Visit Application<\/h1>/);
  assert.match(html, /Prepared copy · Not submitted/);
  assert.match(html, /A &lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(html, /<script>alert\(1\)<\/script>/);
  assert.match(html, /Whey, Creatine/);
  assert.match(html, /20 December 2099/);
  assert.match(html, /21 December 2099/);
});

test("classifyServerError identifies offline, timeout, and 5xx errors without flagging 4xx", () => {
  assert.deepEqual(classifyServerError(new TypeError("Failed to fetch")), {
    kind: "offline",
    codeLabel: "Offline",
  });

  const timeoutErr = new Error("Timed out");
  timeoutErr.name = "TimeoutError";
  assert.deepEqual(classifyServerError(timeoutErr), {
    kind: "timeout",
    codeLabel: "Timed out",
  });

  const abortErr = new Error("Aborted");
  abortErr.name = "AbortError";
  assert.deepEqual(classifyServerError(abortErr), {
    kind: "timeout",
    codeLabel: "Timed out",
  });

  for (const status of [500, 502, 503, 504]) {
    assert.deepEqual(classifyServerError(null, status), {
      kind: "server",
      status,
      codeLabel: `HTTP ${status}`,
    });
  }

  for (const status of [400, 401, 403, 404, 422]) {
    assert.equal(classifyServerError(new Error("Bad request"), status), null);
  }
});

test("resolveHealthEndpoint derives /health from application endpoint or uses override", () => {
  assert.equal(
    resolveHealthEndpoint("http://localhost:80/public/v1/factory-visit-application"),
    "http://localhost/health",
  );
  assert.equal(
    resolveHealthEndpoint("https://api.fggroup.in/public/v1/factory-visit-application"),
    "https://api.fggroup.in/health",
  );
  assert.equal(
    resolveHealthEndpoint(
      "https://api.fggroup.in/public/v1/factory-visit-application",
      "https://status.example.com/ping",
    ),
    "https://status.example.com/ping",
  );
  assert.equal(resolveHealthEndpoint(""), "");
});

test("postJson attaches HTTP status and isServerUnavailable flag on non-OK responses", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ message: "Service down" }), {
      status: 503,
      headers: { "Content-Type": "application/json" },
    });

  try {
    await assert.rejects(
      () => postJson("https://example.invalid/api", { ok: true }),
      (err) => {
        assert.equal(err.message, "Service down");
        assert.equal(err.status, 503);
        assert.equal(err.isServerUnavailable, true);
        return true;
      },
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
