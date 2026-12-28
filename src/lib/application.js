export const emptyApplication = {
  name: "",
  phone: "",
  email: "",
  city: "",
  address: "",
  role: "",
  brand: "",
  website: "",
  gst: "",
  products: [],
  launch: "",
  budget: "",
  quantity: "",
  brandReady: "",
  batch: "",
  alternate1: "",
  people: "1",
  travellingFrom: "",
  questions: "",
  cardImageUrl: "",
  consent: false,
  companyFax: "",
};

export function normalizePhone(value) {
  const digits = String(value).replace(/\D/g, "");
  return digits.length === 12 && digits.startsWith("91")
    ? digits.slice(2)
    : digits;
}

export function nextDate(isoDate) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate || "")) return "";
  const date = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== isoDate)
    return "";
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

export function validateStep(step, values, batches = [], options = {}) {
  const { allowManualFallback = false } = options;
  const errors = {};
  const require = (key, label, minLength = 1) => {
    const value = String(values[key] || "").trim();
    if (!value) errors[key] = `${label} is required.`;
    else if (value.length < minLength)
      errors[key] = `Enter at least ${minLength} characters for ${label.toLowerCase()}.`;
  };
  if (step === 0) {
    if (!allowManualFallback && !String(values.cardImageUrl || "").trim()) {
      errors.cardImageUrl = "Please scan or upload your company visiting card to continue.";
    }
    require("name", "Your full name", 2);
    if (!/^[6-9]\d{9}$/.test(normalizePhone(values.phone)))
      errors.phone = "Enter a valid 10-digit Indian mobile number.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(values.email || "").trim()))
      errors.email = "Enter a valid email address.";
    require("city", "City and state", 2);
    if (
      values.website &&
      !/^(https?:\/\/|www\.|@)[^\s]+$/i.test(values.website)
    )
      errors.website = "Use a website URL or an @Instagram handle.";
  }
  if (step === 1) {
    require("role", "Business type", 2);
    if (
      values.gst &&
      !/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/i.test(values.gst)
    )
      errors.gst = "Enter a valid 15-character GST number, or leave it blank.";
    if (!values.products.length)
      errors.products = "Choose at least one product.";
    else if (values.products.length > 40)
      errors.products = "Choose up to 40 products.";
    require("launch", "Launch timeline");
    require("budget", "Planned investment");
    require("quantity", "Expected quantity");
    require("brandReady", "Brand readiness");
  }
  if (step === 2) {
    require("batch", "Preferred start date");
    if (
      batches.length &&
      !batches.some(
        (b) =>
          b.id === values.batch && b.seatsLeft > 0 && b.status !== "closed",
      )
    )
      errors.batch = "Choose an available batch.";
    if (
      !batches.length &&
      values.batch &&
      !/^\d{4}-\d{2}-\d{2}$/.test(values.batch)
    )
      errors.batch = "Choose a preferred start date.";
    if (batches.length && values.alternate1) {
      const alternate = batches.find((b) => b.id === values.alternate1);
      const preferredDate = batches.find((b) => b.id === values.batch)?.date;
      if (!alternate || !(alternate.seatsLeft > 0) || alternate.status === "closed")
        errors.alternate1 = "Choose an available alternate batch.";
      else if (values.alternate1 === values.batch || alternate.date <= preferredDate)
        errors.alternate1 = "Choose a date after the preferred start date.";
    }
    const today = new Date().toLocaleDateString("en-CA", {
      timeZone: "Asia/Kolkata",
    });
    for (const key of ["batch", "alternate1"]) {
      if (!batches.length && values[key]) {
        const date = new Date(`${values[key]}T12:00:00Z`);
        if (
          !/^\d{4}-\d{2}-\d{2}$/.test(values[key]) ||
          Number.isNaN(date.valueOf()) ||
          date.toISOString().slice(0, 10) !== values[key]
        )
          errors[key] = "Choose a valid date.";
        else if (values[key] < today)
          errors[key] = "Choose today or a future date.";
      }
    }
    if (!batches.length && values.alternate1 && !errors.alternate1 && values.alternate1 <= values.batch)
      errors.alternate1 = "Choose a date after the preferred start date.";
    if (!["1", "2", "3"].includes(values.people))
      errors.people = "Choose between 1 and 3 visitors.";
    require("travellingFrom", "Travel city", 2);
    if (!values.consent)
      errors.consent =
        "Please agree to the privacy notice and WhatsApp updates.";
  }
  return errors;
}

export function validateSingleForm(values, batches = [], options = {}) {
  const step0Errors = validateStep(0, values, batches, options);
  const step2Errors = validateStep(2, values, batches, options);
  delete step2Errors.people;
  delete step2Errors.travellingFrom;
  return { ...step0Errors, ...step2Errors };
}

export function getAttribution(search) {
  const params = new URLSearchParams(search);
  return Object.fromEntries(
    [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_content",
      "utm_term",
      "gclid",
      "fbclid",
    ].map((key) => [key, params.get(key) || ""]),
  );
}

export function applicationText(values) {
  const labels = {
    name: "Name",
    phone: "WhatsApp",
    email: "Email",
    city: "City and state",
    address: "Address",
    role: "Business type",
    brand: "Brand",
    website: "Website / Instagram",
    gst: "GST",
    products: "Products",
    launch: "Launch timeline",
    budget: "Planned investment",
    quantity: "First order quantity",
    brandReady: "Brand readiness",
    batch: "Preferred batch / date",
    alternate1: "Alternate start date",
    people: "Visitors",
    travellingFrom: "Travelling from",
    questions: "Questions",
  };
  return (
    "Factory visit application — subject to screening\n\n" +
    Object.entries(labels)
      .map(
        ([key, label]) =>
          `${label}: ${Array.isArray(values[key]) ? values[key].join(", ") : values[key] || "Not provided"}`,
      )
      .join("\n") +
    "\n\nConsent to contact and WhatsApp updates: Yes"
  );
}

export function applicationHtml(values, batches = [], { sent = false } = {}) {
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

  const display = (value) =>
    escapeHtml(Array.isArray(value) ? value.join(", ") : value || "Not provided");
  const displayDate = (value) => {
    const isoDate = batches.find((batch) => batch.id === value)?.date || value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate || "")) return display(value);
    const date = new Date(`${isoDate}T12:00:00Z`);
    return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === isoDate
      ? escapeHtml(new Intl.DateTimeFormat("en-IN", {
          day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
        }).format(date))
      : display(value);
  };
  const row = (label, value) =>
    `<div class="detail"><dt>${escapeHtml(label)}</dt><dd>${value}</dd></div>`;
  const section = (title, rows) =>
    `<section><h2>${escapeHtml(title)}</h2><dl>${rows.join("")}</dl></section>`;

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Factory Visit Application - Gomzi Lifesciences</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; background: #f4f7ef; color: #26321f; font: 15px/1.55 Arial, sans-serif; }
  main { max-width: 780px; margin: 32px auto; padding: 42px; background: #fff; border: 1px solid #dce8cc; border-radius: 16px; }
  header { padding-bottom: 24px; border-bottom: 3px solid #94bd27; }
  .brand { color: #68891c; font-size: 12px; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; }
  h1 { margin: 8px 0; font-size: 28px; line-height: 1.2; }
  .status { display: inline-block; margin-top: 10px; padding: 7px 12px; border-radius: 100px; background: #f3f7e8; color: #486619; font-size: 13px; font-weight: 700; }
  h2 { margin: 30px 0 12px; font-size: 17px; color: #405e16; }
  dl { margin: 0; border-top: 1px solid #e3eadb; }
  .detail { display: grid; grid-template-columns: 210px minmax(0, 1fr); gap: 18px; padding: 10px 0; border-bottom: 1px solid #e3eadb; }
  dt { color: #687562; font-weight: 600; } dd { margin: 0; overflow-wrap: anywhere; white-space: pre-wrap; font-weight: 600; }
  footer { margin-top: 30px; padding-top: 18px; border-top: 1px solid #dce8cc; color: #687562; font-size: 12px; }
  @media (max-width: 600px) { main { margin: 0; padding: 24px; border-radius: 0; } .detail { grid-template-columns: 1fr; gap: 2px; } }
  @media print { @page { margin: 16mm; } body { background: #fff; } main { max-width: none; margin: 0; padding: 0; border: 0; } section { break-inside: avoid; } }
</style></head><body><main>
<header><div class="brand">Gomzi Lifesciences</div><h1>Factory Visit Application</h1><div class="status">${sent ? "Application copy" : "Prepared copy · Not submitted"}</div></header>
${section("Contact details", [
  row("Full name", display(values.name)), row("WhatsApp number", display(values.phone)),
  row("Email", display(values.email)), row("City and state", display(values.city)),
])}
${section("Business plan", [
  row("Business type", display(values.role)), row("Brand", display(values.brand)),
  row("Website / Instagram", display(values.website)), row("GST", display(values.gst)),
  row("Products", display(values.products)), row("Launch timeline", display(values.launch)),
  row("Planned investment", display(values.budget)), row("First order quantity", display(values.quantity)),
  row("Brand readiness", display(values.brandReady)),
])}
${section("Visit preferences", [
  row("Preferred start date", displayDate(values.batch)),
  row("Alternate start date", displayDate(values.alternate1)),
  row("Number of visitors", display(values.people)),
  row("Travelling from", display(values.travellingFrom)),
  row("Questions or requests", display(values.questions)),
])}
<footer>${sent
    ? "This email contains a copy of the application details you submitted on the Gomzi Lifesciences website."
    : "This is a personal copy of your application details. It has not been sent to Gomzi Lifesciences."}</footer>
</main></body></html>`;
}

export function applicationReceipt(result) {
  const id = result?.applicationId || result?.data?.inquiryId;
  if (!id) throw new Error("We could not confirm your application was saved. Please contact our team.");

  // An older API may acknowledge the application without reporting both sends.
  const { email, whatsapp } = result.notifications || {};
  return {
    id,
    email: email || (result.emailMessageId ? "accepted" : "unknown"),
    whatsapp: whatsapp || "unknown",
  };
}

export function resolveHealthEndpoint(applicationEndpoint, explicitHealthEndpoint) {
  const explicit = String(explicitHealthEndpoint || "").trim();
  if (explicit) return explicit;
  const appUrl = String(applicationEndpoint || "").trim();
  if (!appUrl) return "";
  try {
    return new URL("/health", appUrl).toString();
  } catch {
    return "";
  }
}

export function classifyServerError(error, status) {
  const numericStatus = Number(status ?? error?.status);
  if (error?.name === "TimeoutError" || error?.name === "AbortError") {
    return {
      kind: "timeout",
      codeLabel: "Timed out",
    };
  }
  if (Number.isFinite(numericStatus) && numericStatus >= 500) {
    return {
      kind: "server",
      status: numericStatus,
      codeLabel: `HTTP ${numericStatus}`,
    };
  }
  if (error instanceof TypeError) {
    return {
      kind: "offline",
      codeLabel: "Offline",
    };
  }
  return null;
}

export async function postJson(endpoint, body) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
  });
  const data = await response.json().catch((error) => {
    if (error instanceof SyntaxError) return {};
    throw error;
  });
  if (!response.ok) {
    const error = new Error(
      data.message || "We could not complete your request. Please try again.",
    );
    error.status = response.status;
    error.isServerUnavailable = response.status >= 500;
    throw error;
  }
  return data;
}
