import React, { useEffect, useRef, useState } from "react";
import { classifyServerError } from "../lib/application.js";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "application/pdf",
]);
const MAX_BYTES = 5 * 1024 * 1024;
const CARD_PREVIEW_KEY = "gomzi-card-preview";
const CARD_COOLDOWN_KEY = "gomzi-card-scan-cooldown-until";
const CARD_COOLDOWN_MS = 15 * 1000;

function readCooldownSeconds() {
  try {
    const until = Number(window.localStorage.getItem(CARD_COOLDOWN_KEY) || 0);
    const remaining = Math.ceil((until - Date.now()) / 1000);
    return remaining > 0 ? remaining : 0;
  } catch {
    return 0;
  }
}

function startCooldownStorage() {
  try {
    window.localStorage.setItem(
      CARD_COOLDOWN_KEY,
      String(Date.now() + CARD_COOLDOWN_MS),
    );
  } catch {
    /* Storage unavailable */
  }
}

function readStoredPreview() {
  try {
    return window.localStorage.getItem(CARD_PREVIEW_KEY) || "";
  } catch {
    return "";
  }
}

function saveStoredPreview(dataUrl) {
  try {
    if (dataUrl) window.localStorage.setItem(CARD_PREVIEW_KEY, dataUrl);
    else window.localStorage.removeItem(CARD_PREVIEW_KEY);
  } catch {
    /* Storage full or unavailable */
  }
}

function makeThumbnailDataUrl(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, 320 / Math.max(img.width, img.height, 1));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.78);
        URL.revokeObjectURL(url);
        resolve(dataUrl);
      } catch {
        URL.revokeObjectURL(url);
        resolve("");
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve("");
    };
    img.src = url;
  });
}

function resolveScanEndpoint(config) {
  const appEndpoint =
    import.meta.env.VITE_APPLICATION_ENDPOINT?.trim() ||
    config?.applicationEndpoint?.trim() ||
    "";
  if (appEndpoint) {
    return appEndpoint.replace(
      /\/factory-visit-application.*$/,
      "/factory-visit/scan-card",
    );
  }
  return "https://api.fggroup.in/public/v1/factory-visit/scan-card";
}

export default function CardUploadBox({
  config,
  cardImageUrl,
  onCardScanned,
  onClearCard,
  onScanError,
  onServerUnavailable,
}) {
  const uploadInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const [scanning, setScanning] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [scanSuccess, setScanSuccess] = useState("");
  const [localPreview, setLocalPreview] = useState(() => readStoredPreview());
  const [dragging, setDragging] = useState(false);
  const [cooldownLeft, setCooldownLeft] = useState(() => readCooldownSeconds());

  useEffect(() => {
    if (cooldownLeft <= 0) return undefined;
    const timer = window.setInterval(() => {
      const next = readCooldownSeconds();
      setCooldownLeft(next);
      if (next <= 0) window.clearInterval(timer);
    }, 500);
    return () => window.clearInterval(timer);
  }, [cooldownLeft]);

  const beginCooldown = () => {
    startCooldownStorage();
    setCooldownLeft(Math.ceil(CARD_COOLDOWN_MS / 1000));
  };

  const handleFile = async (file) => {
    if (!file) return;
    if (scanning) return;

    const remaining = readCooldownSeconds();
    if (remaining > 0) {
      setCooldownLeft(remaining);
      setUploadError(
        `Please wait ${remaining}s before uploading another card.`,
      );
      return;
    }

    setUploadError("");
    setScanSuccess("");

    if (!ALLOWED_TYPES.has(String(file.type || "").toLowerCase())) {
      setUploadError("Only JPG, PNG, WebP, or PDF card files are supported.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setUploadError("Card image must be under 5 MB. Please upload a smaller file.");
      return;
    }

    setScanning(true);
    beginCooldown();
    try {
      const formData = new FormData();
      formData.append("card", file);

      const endpoint = resolveScanEndpoint(config);
      const res = await fetch(endpoint, {
        method: "POST",
        body: formData,
        signal: AbortSignal.timeout(40000),
      });

      let payload = {};
      try {
        payload = await res.json();
      } catch {
        payload = {};
      }

      if (!res.ok) {
        const msg =
          payload?.message ||
          "Could not scan this visiting card. Please upload a clear, non-blurry photo or enter details manually below.";
        setUploadError(msg);
        onScanError?.(msg);
        const serverErr = classifyServerError(null, res.status);
        if (serverErr) {
          onServerUnavailable?.({
            context: "scan",
            ...serverErr,
            message:
              res.status >= 500
                ? "Our visiting card scanner service is temporarily unavailable."
                : msg,
          });
        }
        return;
      }

      const extracted = payload?.extracted || {};
      const filledLabels = [
        ["name", "Name"],
        ["phone", "WhatsApp"],
        ["email", "Email"],
        ["city", "City"],
        ["address", "Address"],
        ["brand", "Company"],
        ["website", "Website"],
        ["gst", "GST"],
      ]
        .filter(([key]) => Boolean(extracted[key]))
        .map(([, label]) => label);

      if (filledLabels.length === 0) {
        const msg =
          "No readable details were found on this card. Please upload a clearer photo or enter details manually below.";
        setUploadError(msg);
        onScanError?.(msg);
        return;
      }

      const isPdf = String(file.type || "").toLowerCase() === "application/pdf";
      const thumbDataUrl = isPdf ? "" : await makeThumbnailDataUrl(file);
      if (thumbDataUrl) {
        saveStoredPreview(thumbDataUrl);
      } else if (isPdf) {
        saveStoredPreview("");
      }
      const preview = isPdf ? "" : thumbDataUrl || URL.createObjectURL(file);
      setLocalPreview((prev) => {
        if (prev && prev.startsWith("blob:")) URL.revokeObjectURL(prev);
        return preview;
      });

      onCardScanned({
        cardImageUrl: payload?.cardImageUrl || "",
        extracted,
      });
      setScanSuccess(
        `Card scanned! Details captured for our CRM team: ${filledLabels.join(", ")}. You can continue to the next step.`,
      );
    } catch (err) {
      const serverErr = classifyServerError(err);
      const msg =
        serverErr?.kind === "timeout"
          ? "Card scan timed out. Please try again or fill the form manually below."
          : "Unable to connect to the card scanner service. Please try again or fill the form manually below.";
      setUploadError(msg);
      onScanError?.(msg);
      onServerUnavailable?.({
        context: "scan",
        ...(serverErr || { kind: "offline", codeLabel: "Offline" }),
        message: msg,
      });
    } finally {
      setScanning(false);
      if (uploadInputRef.current) uploadInputRef.current.value = "";
      if (cameraInputRef.current) cameraInputRef.current.value = "";
    }
  };

  const isBlocked = scanning || cooldownLeft > 0;

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isBlocked) setDragging(true);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isBlocked && !dragging) setDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget)) return;
    setDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    if (isBlocked) {
      if (cooldownLeft > 0 && !scanning) {
        setUploadError(`Please wait ${cooldownLeft}s before uploading another card.`);
      }
      return;
    }
    const droppedFile = e.dataTransfer?.files?.[0];
    if (droppedFile) handleFile(droppedFile);
  };

  const isPdfUrl = Boolean(cardImageUrl) && /\.pdf(\?|$)/i.test(cardImageUrl);
  const activePreview = cardImageUrl
    ? isPdfUrl
      ? cardImageUrl
      : localPreview || cardImageUrl
    : "";

  return (
    <div
      className={`card-upload-box${dragging ? " is-dragging" : ""}`}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="card-upload-header">
        <div>
          <span className="card-upload-badge">AI CARD SCAN</span>
          <h4>Scan or Upload Your Company Card</h4>
          <p>
            Drag &amp; drop a clear, non-blurry visiting card (JPG, PNG, WebP, or
            PDF) here, or use Take Photo / Upload Card. Your details will be
            securely captured for our CRM team.
          </p>
        </div>

        <div className="card-upload-actions">
          <input
            ref={uploadInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            className="sr-only-input"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            className="sr-only-input"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={isBlocked}
            onClick={() => cameraInputRef.current?.click()}
          >
            {scanning
              ? "Scanning…"
              : cooldownLeft > 0
                ? `Wait ${cooldownLeft}s`
                : "Take Photo"}
          </button>
          <button
            type="button"
            className="btn btn-red btn-sm"
            disabled={isBlocked}
            onClick={() => uploadInputRef.current?.click()}
          >
            {scanning
              ? "Scanning with AI…"
              : cooldownLeft > 0
                ? `Wait ${cooldownLeft}s`
                : "Upload Card"}
          </button>
        </div>
      </div>

      {uploadError && (
        <div className="card-upload-error" role="alert">
          <strong>Scan Error:</strong> {uploadError}
        </div>
      )}

      {scanSuccess && !uploadError && (
        <div className="card-upload-success" role="status">
          {scanSuccess}
        </div>
      )}

      {activePreview && (
        <div className="card-upload-preview-row">
          {isPdfUrl ? (
            <div
              className="card-upload-thumb"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: "13px",
                color: "#dc2626",
                background: "#fef2f2",
                border: "1px solid #fecaca",
              }}
            >
              PDF
            </div>
          ) : (
            <img
              src={activePreview}
              alt="Uploaded company visiting card"
              className="card-upload-thumb"
              onError={(e) => {
                const fallback = readStoredPreview();
                if (fallback && e.currentTarget.src !== fallback) {
                  e.currentTarget.src = fallback;
                }
              }}
            />
          )}
          <div className="card-upload-preview-meta">
            <strong>{isPdfUrl ? "Company Card PDF Attached" : "Company Card Attached"}</strong>
            <span>Will be saved with your factory visit application</span>
            <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
              {isPdfUrl && (
                <a
                  href={activePreview}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-link-btn"
                >
                  Open PDF
                </a>
              )}
              <button
                type="button"
                className="card-upload-remove-btn"
                onClick={() => {
                  if (localPreview && localPreview.startsWith("blob:")) {
                    URL.revokeObjectURL(localPreview);
                  }
                  saveStoredPreview("");
                  setLocalPreview("");
                  setScanSuccess("");
                  setUploadError("");
                  onClearCard();
                }}
              >
                Remove Card
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
