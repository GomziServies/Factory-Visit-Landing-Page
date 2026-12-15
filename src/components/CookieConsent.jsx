import React, { useEffect, useState } from "react";
import Modal from "./Modal.jsx";

const COOKIE_CHOICE_KEY = "fg_cookie_choice";

function readCookieChoice() {
  try {
    return window.localStorage.getItem(COOKIE_CHOICE_KEY);
  } catch {
    return null;
  }
}

function saveCookieChoice(value) {
  try {
    window.localStorage.setItem(COOKIE_CHOICE_KEY, value);
  } catch {
    /* Storage disabled */
  }
}

export default function CookieConsent({ openTrigger = 0 }) {
  const [visible, setVisible] = useState(() => !readCookieChoice());
  const [policyOpen, setPolicyOpen] = useState(false);

  useEffect(() => {
    if (openTrigger > 0) {
      setVisible(true);
    }
  }, [openTrigger]);

  const handleAccept = () => {
    saveCookieChoice("accepted");
    window.fgTracker?.acceptCookies?.();
    setVisible(false);
  };

  const handleReject = () => {
    saveCookieChoice("rejected");
    window.fgTracker?.rejectCookies?.();
    setVisible(false);
  };

  return (
    <>
      {visible && (
        <div
          className="cookie-banner-wrap"
          role="dialog"
          aria-label="Cookie and data consent"
        >
          <div className="cookie-banner-card">
            <p className="cookie-banner-text">
              <span className="cookie-banner-emoji" aria-hidden="true">
                🍪
              </span>{" "}
              We use cookies and browser storage to improve your experience and
              analyse site traffic. Accepting lets our team&apos;s CRM save your
              visit summary (pages viewed, interests, device and browser
              storage) — no personal details are added unless you send the
              booking form.{" "}
              <button
                type="button"
                className="cookie-policy-link"
                onClick={() => setPolicyOpen(true)}
              >
                Read our Cookie &amp; Data Policy
              </button>
            </p>
            <div className="cookie-banner-actions">
              <button
                type="button"
                className="btn btn-outline btn-sm cookie-btn-reject"
                onClick={handleReject}
              >
                Reject All
              </button>
              <button
                type="button"
                className="btn btn-red btn-sm cookie-btn-accept"
                onClick={handleAccept}
              >
                Accept All
              </button>
            </div>
          </div>
        </div>
      )}

      {policyOpen && (
        <Modal
          title="Cookie & Data Policy"
          onClose={() => setPolicyOpen(false)}
        >
          <div className="cookie-policy-body">
            <p>
              <strong>1. Essential Browser Storage:</strong> Used to keep your
              multi-step factory visit application draft saved in this browser
              tab so you do not lose your progress on refresh.
            </p>
            <p>
              <strong>2. Visit Summary &amp; Analytics (Optional):</strong>{" "}
              When you click <strong>Accept All</strong>, our first-party
              tracker stores a visitor ID (<code>fg_vid</code>) and shares your
              visit summary (pages viewed, section interactions, campaign UTMs,
              and device/browser details) with the Gomzi Lifesciences CRM. No
              name, email, or phone number is collected unless you submit the
              application form.
            </p>
            <p>
              <strong>3. Rejecting or Changing Choice:</strong> Clicking{" "}
              <strong>Reject All</strong> stops visit tracking immediately and
              clears the visitor ID from your browser cookies and local storage.
              You can update your preference anytime via{" "}
              <strong>Cookie Settings</strong> in the footer.
            </p>
            <div className="cookie-policy-actions">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  handleReject();
                  setPolicyOpen(false);
                }}
              >
                Reject All
              </button>
              <button
                type="button"
                className="btn btn-red btn-sm"
                onClick={() => {
                  handleAccept();
                  setPolicyOpen(false);
                }}
              >
                Accept All
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
