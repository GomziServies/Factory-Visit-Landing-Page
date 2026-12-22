import React from "react";
import SelectField from "./SelectField.jsx";
import MultiSelectField from "./MultiSelectField.jsx";
import CardUploadBox from "./CardUploadBox.jsx";
import Icon from "./Icons.jsx";
import { nextDate, normalizePhone } from "../lib/application.js";

const ROLES = [
  "Gym owner",
  "Distributor / Retailer",
  "Fitness creator",
  "Existing supplement brand",
  "D2C seller",
  "New entrepreneur",
  "Other",
];

const PRODUCT_OPTIONS = [
  "Protein Powders",
  "Multivitamin Tablets",
  "Creatine",
  "Health and Wellness Products",
  "EAA – 8 g",
  "Pre-Workout – 12 g",
  "Plant Protein – 30 g",
  "Yeast Protein – 30 g",
  "Strong Pre-Workout",
  "Whey Protein",
  "BCAA",
  "Inventory Label Cost",
  "Effervescent 20 Tablet pack",
  "Pre-Workout",
  "Mass Gainer",
  "Yeast Protein",
  "women Protein",
  "kids Protein",
  "Fat Burner",
  "WHEY PROTEIN LAB REPORT",
  "YEAST PROTEIN LAB REPORT",
  "Hydration and focus powder",
  "CAPSULE",
  "Printed Pouch",
  "TABLET",
  "Design charge",
  "Freight charges",
  "Whey&East Blend protein",
  "Whey&East Protein blend",
  "L-Carnitine",
  "Collagen Peptides",
  "Electrolytes",
  "peanut butter",
  "PRE WORKOUT",
  "Service Quotation",
  "EAA",
  "Tea",
  "Coffee",
  "Tablets",
  "CELLAE DAILY GREENS",
  "Whey Protein Concentrate",
  "Product 8",
  "Intra Workout",
  "Creatine Electrolytes",
  "Women Weight Gainer",
  "Omega",
  "Cap",
  "Nutrition Powder",
  "Whey Blend",
  "Whey Isolate",
  "Capsules",
  "Atta",
];

const LAUNCH_OPTIONS = [
  "Within 1 month",
  "1–3 months",
  "3–6 months",
  "Just exploring",
];

const BRAND_READY_OPTIONS = ["Yes, name and logo", "Name only", "Not yet"];

export default function ApplicationForm({
  config,
  form,
  step,
  errors,
  submitError,
  submitting,
  receipt,
  openBatches,
  today,
  dateLabel,
  otpSent,
  otp,
  setOtp,
  verification,
  otpBusy,
  otpMessage,
  formHeadingRef,
  hasSavedDraft = false,
  onDismissDraft,
  onDiscardDraft,
  onUpdate,
  onVerifyPhone,
  onChangeStep,
  onSubmit,
  onOpenPrivacy,
  onOpenTour,
  getWhatsappHref,
  manualEntry = false,
  onManualEntryChange,
}) {
  const renderField = (key, label, type = "text", placeholder = "", required = false) => (
    <div className="form-group">
      <label htmlFor={key}>
        {label}
        {required && <span className="req-star"> *</span>}
      </label>
      <input
        id={key}
        name={key}
        type={type}
        required={required}
        value={form[key]}
        placeholder={placeholder}
        maxLength={key === "questions" ? 1500 : 180}
        onChange={(e) => onUpdate(key, e.target.value)}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `${key}-error` : undefined}
        autoComplete={
          {
            name: "name",
            phone: "tel",
            email: "email",
            city: "address-level2",
            brand: "organization",
          }[key] || "off"
        }
      />
      {errors[key] && (
        <span className="field-error" id={`${key}-error`} role="alert">
          {errors[key]}
        </span>
      )}
    </div>
  );

  const preferredBatchDate = openBatches.find((batch) => batch.id === form.batch)?.date;

  const renderSelect = (key, label, options, required = true, disabled = false) => (
    <div className="form-group">
      <label htmlFor={key}>
        {label}
        {required && <span className="req-star"> *</span>}
      </label>
      <SelectField
        id={key}
        required={required}
        clearable={!required}
        value={form[key]}
        options={options}
        disabled={disabled}
        onChange={(val) => onUpdate(key, val)}
        invalid={Boolean(errors[key])}
        describedBy={errors[key] ? `${key}-error` : undefined}
      />
      {errors[key] && (
        <span className="field-error" id={`${key}-error`} role="alert">
          {errors[key]}
        </span>
      )}
    </div>
  );

  return (
    <section className="section alt-bg" id="apply">
      <div className="container">
        <div className="section-header">
          <span className="hero-kicker center-kicker">SCREENED APPLICATION</span>
          <h2>Apply for a Factory Visit</h2>
          <p className="section-subtitle">
            Every application is personally screened so every visitor gets dedicated
            time with our formulation and production team.
          </p>
        </div>

        <div className="contact-grid">
          <div className="contact-form">
            {receipt ? (
              <div className="form-result-panel" role="status" ref={formHeadingRef} tabIndex={-1}>
                <div className="result-badge-icon">
                  <Icon name="check" size={28} />
                </div>
                <h3>Application received</h3>
                <p>Our team will review your request before confirming a visit date.</p>
                <p>
                  If your email is missing, check your spam folder. For help with either message,{" "}
                  <a
                    href={
                      getWhatsappHref
                        ? getWhatsappHref(
                            `Hi, I submitted my factory visit application (ID: ${receipt.id}) and need help.`,
                          )
                        : `mailto:${config.email}?subject=Factory%20visit%20${encodeURIComponent(receipt.id)}`
                    }
                    target={config.whatsappNumber ? "_blank" : undefined}
                    rel={config.whatsappNumber ? "noopener noreferrer" : undefined}
                  >
                    contact our team
                  </a>.
                  {" "}You don’t need to apply again.
                </p>
              </div>
            ) : (
              <form onSubmit={onSubmit} aria-busy={submitting} noValidate>
                {hasSavedDraft && (
                  <div className="draft-resume-banner" role="status">
                    <div>
                      <strong>Continue your application</strong>
                      <span>
                        {" "}
                        · Saved progress at Step {step + 1} of 3
                      </span>
                    </div>
                    <div className="draft-resume-actions">
                      <button
                        type="button"
                        className="inline-link-btn"
                        onClick={onDismissDraft}
                      >
                        Keep editing
                      </button>
                      <button
                        type="button"
                        className="inline-link-btn"
                        onClick={onDiscardDraft}
                      >
                        Start fresh
                      </button>
                    </div>
                  </div>
                )}
                <div className="progress-header">
                  <span className="progress-title">Factory Visit Application</span>
                  <span className="progress-step-badge">Step {step + 1} of 3</span>
                </div>
                <div
                  className="progress-bar-track"
                  role="progressbar"
                  aria-label="Application progress"
                  aria-valuenow={step + 1}
                  aria-valuemin={1}
                  aria-valuemax={3}
                >
                  <span
                    className="progress-bar-fill"
                    style={{ width: `${((step + 1) / 3) * 100}%` }}
                  />
                </div>

                <div className="step-pills">
                  {["About you", "Your brand plan", "Your visit"].map((title, idx) => (
                    <span
                      key={title}
                      className={`step-pill${step === idx ? " active" : ""}${idx < step ? " completed" : ""
                        }`}
                    >
                      {idx < step ? "✓" : idx + 1}. {title}
                    </span>
                  ))}
                </div>

                <h3 ref={formHeadingRef} tabIndex={-1} className="form-step-title">
                  {
                    [
                      "Step 1: About you",
                      "Step 2: Your brand plan",
                      "Step 3: Plan your visit",
                    ][step]
                  }
                </h3>

                {step === 0 && (
                  <div className="form-fields-grid">
                    <div className="full-span">
                      <CardUploadBox
                        config={config}
                        cardImageUrl={form.cardImageUrl}
                        onCardScanned={({ cardImageUrl, extracted }) => {
                          if (cardImageUrl) onUpdate("cardImageUrl", cardImageUrl);
                          if (extracted?.name) onUpdate("name", extracted.name);
                          if (extracted?.phone) onUpdate("phone", extracted.phone);
                          if (extracted?.email) onUpdate("email", extracted.email);
                          if (extracted?.city) onUpdate("city", extracted.city);
                          if (extracted?.address) onUpdate("address", extracted.address);
                          if (extracted?.brand) onUpdate("brand", extracted.brand);
                          if (extracted?.website) onUpdate("website", extracted.website);
                          if (extracted?.gst) onUpdate("gst", extracted.gst);
                          const hasAllRequired =
                            Boolean(extracted?.name) &&
                            Boolean(extracted?.phone) &&
                            Boolean(extracted?.email) &&
                            Boolean(extracted?.city);
                          onManualEntryChange?.(!hasAllRequired);
                        }}
                        onScanError={() => {
                          onManualEntryChange?.(true);
                        }}
                        onClearCard={() => {
                          onUpdate("cardImageUrl", "");
                          onUpdate("name", "");
                          onUpdate("phone", "");
                          onUpdate("email", "");
                          onUpdate("city", "");
                          onUpdate("address", "");
                          onUpdate("brand", "");
                          onUpdate("website", "");
                          onManualEntryChange?.(false);
                        }}
                      />
                    </div>

                    {!manualEntry &&
                      (errors.cardImageUrl ||
                        errors.name ||
                        errors.phone ||
                        errors.email ||
                        errors.city ||
                        errors.website) && (
                        <div className="card-upload-error full-span" role="alert">
                          <strong>Please check your card:</strong>{" "}
                          {errors.cardImageUrl ||
                            [errors.name, errors.phone, errors.email, errors.city, errors.website]
                              .filter(Boolean)
                              .join(" ")}{" "}
                          <button
                            type="button"
                            className="inline-link-btn"
                            onClick={() => onManualEntryChange?.(true)}
                          >
                            Enter details manually
                          </button>
                        </div>
                      )}

                    {manualEntry && (
                      <>
                        <div className="form-info-banner full-span">
                          Card scan could not capture everything — please fill or verify your
                          details manually below.
                        </div>
                        {renderField("name", "Full name", "text", "Your full name", true)}
                        {renderField(
                          "phone",
                          "WhatsApp number",
                          "tel",
                          "+91 98765 43210",
                          true,
                        )}
                        {renderField("email", "Email address", "email", "you@company.com", true)}
                        {renderField("city", "City & state", "text", "e.g. Surat, Gujarat", true)}
                        <div className="full-span">
                          {renderField(
                            "address",
                            "Address (optional)",
                            "text",
                            "Full office / shop address (if available)",
                          )}
                        </div>
                        {renderField(
                          "brand",
                          "Company or brand name",
                          "text",
                          "Your brand name (if decided)",
                        )}
                        {renderField(
                          "website",
                          "Instagram or website link",
                          "text",
                          "@yourbrand or https://...",
                        )}
                      </>
                    )}

                    {config.otpSendEndpoint && config.otpVerifyEndpoint && (
                      <div className="otp-inline-box full-span">
                        {otpSent && !verification && (
                          <input
                            aria-label="Verification code"
                            inputMode="numeric"
                            maxLength={6}
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            placeholder="Enter 6-digit OTP"
                          />
                        )}
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={onVerifyPhone}
                          disabled={otpBusy || Boolean(verification)}
                        >
                          {otpBusy
                            ? "Please wait…"
                            : verification
                              ? "✓ WhatsApp Verified"
                              : otpSent
                                ? "Verify Code"
                                : "Send OTP"}
                        </button>
                        {otpMessage && (
                          <span className="otp-status-msg" role="status">
                            {otpMessage}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {step === 1 && (
                  <div className="form-fields-grid">
                    <div className="full-span">
                      {renderSelect("role", "I am a…", ROLES, true)}
                    </div>
                    <div className="full-span">
                      {renderField(
                        "gst",
                        "GST number (optional)",
                        "text",
                        "15-character GSTIN (if available)",
                      )}
                    </div>
                    <div className="form-group full-span">
                      <label htmlFor="products">
                        Products interested in <span className="req-star">*</span>
                      </label>
                      <MultiSelectField
                        id="products"
                        required
                        value={form.products.filter((item) =>
                          PRODUCT_OPTIONS.includes(item),
                        )}
                        options={PRODUCT_OPTIONS}
                        onChange={(vals) => onUpdate("products", vals)}
                        invalid={Boolean(errors.products)}
                        describedBy={errors.products ? "products-error" : undefined}
                        placeholder="Select product categories"
                      />
                      {errors.products && (
                        <span className="field-error" id="products-error" role="alert">
                          {errors.products}
                        </span>
                      )}
                    </div>

                    {renderSelect("launch", "When do you want to launch?", LAUNCH_OPTIONS, true)}
                    {renderSelect(
                      "brandReady",
                      "Do you already have a brand name / logo?",
                      BRAND_READY_OPTIONS,
                      true,
                    )}

                    {config.budgetBands?.length
                      ? renderSelect(
                        "budget",
                        "Planned investment for first order",
                        config.budgetBands,
                        true,
                      )
                      : renderField(
                        "budget",
                        "Planned investment for first order",
                        "text",
                        "Estimated budget or 'Discuss on call'",
                        true,
                      )}

                    {config.quantityBands?.length
                      ? renderSelect(
                        "quantity",
                        "Expected first order quantity",
                        config.quantityBands,
                        true,
                      )
                      : renderField(
                        "quantity",
                        "Expected first order quantity",
                        "text",
                        "e.g. 200 jars or 'Need guidance'",
                        true,
                      )}
                  </div>
                )}

                {step === 2 && (
                  <div className="form-fields-grid">
                    {openBatches.length > 0 ? (
                      <>
                        {renderSelect(
                          "batch",
                          "Preferred batch start date",
                          openBatches.map((b) => ({
                            value: b.id,
                            label: `${dateLabel(b.date)} (${b.seatsLeft} of ${b.capacity} seats left)`,
                          })),
                          true,
                        )}
                        {renderSelect(
                          "alternate1",
                          "Alternate start date (optional)",
                          openBatches
                            .filter((b) => preferredBatchDate && b.date > preferredBatchDate)
                            .map((b) => ({
                              value: b.id,
                              label: dateLabel(b.date),
                            })),
                          false,
                          !form.batch,
                        )}
                      </>
                    ) : (
                      <>
                        <div className="form-info-banner full-span">
                          Select your preferred start date below — our team will confirm
                          the nearest open batch on your call.
                        </div>
                        <div className="form-group">
                          <label htmlFor="batch">
                            Preferred start date <span className="req-star">*</span>
                          </label>
                          <input
                            id="batch"
                            type="date"
                            min={today}
                            value={form.batch}
                            onChange={(e) => onUpdate("batch", e.target.value)}
                            aria-invalid={Boolean(errors.batch)}
                          />
                          {errors.batch && (
                            <span className="field-error" role="alert">
                              {errors.batch}
                            </span>
                          )}
                        </div>
                        <div className="form-group">
                          <label htmlFor="alternate1">Alternate start date (optional)</label>
                          <input
                            id="alternate1"
                            name="alternate1"
                            type="date"
                            min={nextDate(form.batch) || undefined}
                            value={form.alternate1}
                            disabled={!form.batch}
                            onChange={(e) => onUpdate("alternate1", e.target.value)}
                            aria-invalid={Boolean(errors.alternate1)}
                            aria-describedby={errors.alternate1 ? "alternate1-error" : undefined}
                          />
                          {errors.alternate1 && (
                            <span className="field-error" id="alternate1-error" role="alert">
                              {errors.alternate1}
                            </span>
                          )}
                        </div>
                      </>
                    )}

                    {renderSelect("people", "Number of people coming", ["1", "2", "3"], true)}
                    {renderField(
                      "travellingFrom",
                      "Travelling from (city)",
                      "text",
                      "e.g. Mumbai / Ahmedabad / Delhi",
                      true,
                    )}

                    <div className="form-group full-span">
                      <label htmlFor="questions">Anything you want to see or ask?</label>
                      <textarea
                        id="questions"
                        rows={3}
                        maxLength={1500}
                        value={form.questions}
                        onChange={(e) => onUpdate("questions", e.target.value)}
                        placeholder="Flavours you want to taste, packaging goals, or questions for our R&D team…"
                      />
                    </div>

                    <div className="consent-row full-span">
                      <label className="consent-label">
                        <input
                          type="checkbox"
                          checked={form.consent}
                          aria-invalid={Boolean(errors.consent)}
                          aria-describedby={errors.consent ? "consent-error" : undefined}
                          onChange={(e) => onUpdate("consent", e.target.checked)}
                        />
                        <span>
                          I agree to the{" "}
                          <button
                            type="button"
                            className="inline-link-btn"
                            onClick={onOpenPrivacy}
                          >
                            privacy policy
                          </button>{" "}
                          and consent to receiving application updates on WhatsApp. *
                        </span>
                      </label>
                      {errors.consent && (
                        <span className="field-error" id="consent-error" role="alert">
                          {errors.consent}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div className="honeypot-field" aria-hidden="true">
                  <label htmlFor="companyFax">Company fax</label>
                  <input
                    id="companyFax"
                    name="companyFax"
                    value={form.companyFax}
                    onChange={(e) => onUpdate("companyFax", e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                {submitError && (
                  <p className="submit-error-banner" role="alert">
                    {submitError}
                  </p>
                )}

                <div className="form-nav-actions">
                  {step > 0 && (
                    <button
                      type="button"
                      className="btn btn-outline btn-lg"
                      disabled={submitting}
                      onClick={() => onChangeStep(step - 1)}
                    >
                      Back
                    </button>
                  )}
                  <button
                    type="submit"
                    className="btn btn-red btn-lg flex-grow-btn"
                    disabled={submitting}
                  >
                    {submitting
                      ? "Submitting Application…"
                      : step === 2
                        ? "Apply for My Visit"
                        : "Continue to Next Step →"}
                  </button>
                </div>

                <p className="form-footnote">
                  Every visit is by application &amp; screening only. Progress auto-saves in
                  this browser tab.
                </p>
              </form>
            )}
          </div>

          <aside className="form-sidebar">
            <div className="contact-info-card">
              <h3>Factory Location</h3>
              <p>
                <strong>Surat, Gujarat, India</strong>
              </p>
              <p>{config.address}</p>
              <iframe
                title="Gomzi Lifesciences Factory Location Map"
                className="factory-map-frame"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src="https://www.google.com/maps?q=21.1886305,72.7441119+(Gomzi+Life+Sciences+LLP)&z=17&output=embed"
              />
              <a
                href="https://www.google.com/maps/place/Gomzi+Life+Sciences+LLP/@21.1886081,72.743592,630m/data=!3m1!1e3!4m6!3m5!1s0x3be04d6049b09c4b:0x2b5491773a2ee8f3!8m2!3d21.1886305!4d72.7441119!16s%2Fg%2F11y5ngt6y7?entry=ttu"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
              >
                <Icon name="pin" size={15} />
                Open in Google Maps
              </a>
            </div>

            <div className="contact-info-card">
              <h3>Need Guidance First?</h3>
              <p>
                Not sure if you are ready to travel yet? Watch our virtual factory
                walkthrough or connect with our team first.
              </p>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={onOpenTour}
              >
                Watch Virtual Tour
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
