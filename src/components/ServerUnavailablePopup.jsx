import React, { useEffect, useRef, useState } from "react";
import "./ServerUnavailablePopup.css";

const AUTO_CHECK_INTERVAL_MS = 15000;

const STATUS_LABELS = {
  500: "Internal Server Error",
  502: "Bad Gateway",
  503: "Service Unavailable",
  504: "Gateway Timeout",
};

function formatErrorLine(error) {
  const status = Number(error?.status);
  if (Number.isFinite(status) && status >= 500) {
    return `Error: ${status} ${STATUS_LABELS[status] || "Service Unavailable"}`;
  }
  if (error?.kind === "timeout") {
    return "Error: Connection Timed Out";
  }
  if (error?.kind === "config") {
    return "Error: Service Unavailable";
  }
  return "Error: 503 Service Unavailable";
}

function getDescription(context, kind, hasWhatsapp) {
  const contactAction = hasWhatsapp
    ? "message us on WhatsApp"
    : "email our team";

  if (context === "submit" && kind === "timeout") {
    return `The application server took too long to respond. Please check your email and WhatsApp before applying again, or ${contactAction} for help with your Factory Visit.`;
  }
  if (context === "scan") {
    return `The card scanner server is offline right now. Try again in a moment, or ${contactAction} to apply for a Factory Visit.`;
  }
  if (context === "otp") {
    return `The verification server is offline right now. Try again in a moment, or ${contactAction} to apply for a Factory Visit.`;
  }
  if (context === "config" || context === "server") {
    return `The server is offline right now. Try again in a moment, or ${contactAction} to apply for a Factory Visit.`;
  }
  return `The application server is offline right now. Try again in a moment, or ${contactAction} to apply for a Factory Visit.`;
}

async function probeServer(healthUrl) {
  if (!healthUrl) return false;
  try {
    const res = await fetch(healthUrl, {
      method: "GET",
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    return res.status < 500;
  } catch {
    return false;
  }
}

export default function ServerUnavailablePopup({
  error,
  healthUrl = "",
  whatsappHref,
  contactLabel = "Message us on WhatsApp",
  hasWhatsapp = false,
  onRetry,
  onRecovered,
  onClose,
  onContactClick,
}) {
  const headingRef = useRef(null);
  const prevFocusRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const onRecoveredRef = useRef(onRecovered);
  const errorRef = useRef(error);
  const mountedRef = useRef(true);
  const [checking, setChecking] = useState(false);
  const isOpen = Boolean(error);

  useEffect(() => {
    onCloseRef.current = onClose;
    onRecoveredRef.current = onRecovered;
    errorRef.current = error;
  }, [onClose, onRecovered, error]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    prevFocusRef.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      headingRef.current?.focus({ preventScroll: true });
    }, 40);

    const onKeyDown = (e) => {
      if (e.key === "Escape" && onCloseRef.current) {
        e.preventDefault();
        onCloseRef.current();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      prevFocusRef.current?.focus?.();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    let active = true;

    const handleOnline = async () => {
      if (!active) return;
      if (!healthUrl) {
        onRecoveredRef.current?.(errorRef.current);
        return;
      }
      const alive = await probeServer(healthUrl);
      if (active && alive) {
        onRecoveredRef.current?.(errorRef.current);
      }
    };

    window.addEventListener("online", handleOnline);

    const timer = healthUrl
      ? window.setInterval(async () => {
          if (document.hidden) return;
          const alive = await probeServer(healthUrl);
          if (active && alive) {
            onRecoveredRef.current?.(errorRef.current);
          }
        }, AUTO_CHECK_INTERVAL_MS)
      : null;

    return () => {
      active = false;
      window.removeEventListener("online", handleOnline);
      if (timer) window.clearInterval(timer);
    };
  }, [isOpen, healthUrl]);

  if (!isOpen) return null;

  const context = error.context || "submit";
  const errorLine = formatErrorLine(error);
  const description = getDescription(context, error.kind, hasWhatsapp);
  const canGoBack = Boolean(onClose) && context !== "config" && context !== "server";

  const handleTryAgain = async () => {
    if (checking) return;
    if (!healthUrl) {
      onRetry?.(error);
      return;
    }

    setChecking(true);
    const alive = await probeServer(healthUrl);
    if (!mountedRef.current) return;
    setChecking(false);

    if (alive) {
      onRetry?.(error);
    }
  };

  return (
    <div
      className="maint-screen"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="maint-title"
      aria-describedby="maint-desc"
    >
      <div className="maint-container">
        <header className="maint-brand">
          <img
            src="/images/gomzi-logo.webp"
            alt="Gomzi Lifesciences"
            className="maint-logo"
            height="38"
          />
        </header>

        <main className="maint-main">
          <h1 id="maint-title" ref={headingRef} tabIndex={-1} className="maint-title">
            Website under
            <br />
            maintenance
          </h1>

          <p id="maint-desc" className="maint-desc">
            {description}
          </p>

          <div className="maint-error-line" role="status">
            <span className="maint-dot" aria-hidden="true" />
            <span>{errorLine}</span>
          </div>

          <div className="maint-actions">
            <button
              type="button"
              className="maint-retry-btn"
              onClick={handleTryAgain}
              disabled={checking}
            >
              {checking ? "Checking…" : "Try again"}
            </button>

            {whatsappHref && (
              <a
                href={whatsappHref}
                className="maint-contact-link"
                target={hasWhatsapp ? "_blank" : undefined}
                rel={hasWhatsapp ? "noopener noreferrer" : undefined}
                onClick={() => onContactClick?.()}
              >
                {contactLabel}
              </a>
            )}
          </div>
        </main>

        <footer className="maint-footer">
          <span>
            {healthUrl
              ? "We check the server automatically while this page stays open."
              : "Your details stay saved locally. Try again once the server is back online."}
          </span>
          {canGoBack && (
            <button type="button" className="maint-back-link" onClick={onClose}>
              Back to page
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
