import React, { useRef, useState } from "react";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const MAX_BYTES = 5 * 1024 * 1024;
const CARD_PREVIEW_KEY = "gomzi-card-preview";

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

function resolveUploadEndpoint(config) {
  const appEndpoint =
    import.meta.env.VITE_APPLICATION_ENDPOINT?.trim() ||
    config?.applicationEndpoint?.trim() ||
    "";
  if (appEndpoint) {
    return appEndpoint.replace(/\/factory-visit-application.*$/, "/file-upload");
  }
  return "https://api.fggroup.in/public/v1/file-upload";
}

export default function CardUploadBox({
  config,
  cardImageUrl,
  onCardUploaded,
  onClearCard,
}) {
  const uploadInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [localPreview, setLocalPreview] = useState(() => readStoredPreview());
  const [dragging, setDragging] = useState(false);

  const handleFile = async (file) => {
    if (!file) return;
    setUploadError("");

    if (!ALLOWED_TYPES.has(String(file.type || "").toLowerCase())) {
      setUploadError("Only JPG, PNG, or WebP card images are supported.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setUploadError("Card image must be under 5 MB. Please upload a smaller file.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("files", file);

      const endpoint = resolveUploadEndpoint(config);
      const res = await fetch(endpoint, {
        method: "POST",
        body: formData,
        signal: AbortSignal.timeout(30000),
      });

      let payload = {};
      try {
        payload = await res.json();
      } catch {
        payload = {};
      }

      const fileKey =
        payload?.data?.fileURLs?.[0] ||
        payload?.fileURLs?.[0] ||
        "";
      const rawLocation =
        payload?.data?.fileLocations?.[0] ||
        payload?.fileLocations?.[0] ||
        "";
      const uploadedUrl = fileKey
        ? `https://files.fggroup.in/${String(fileKey).replace(/^\/+/, "")}`
        : rawLocation;

      if (!res.ok || !uploadedUrl) {
        setUploadError(
          payload?.message || "Could not upload card image. Please try again.",
        );
        return;
      }

      const thumbDataUrl = await makeThumbnailDataUrl(file);
      if (thumbDataUrl) {
        saveStoredPreview(thumbDataUrl);
      }
      const preview = thumbDataUrl || URL.createObjectURL(file);
      setLocalPreview((prev) => {
        if (prev && prev.startsWith("blob:")) URL.revokeObjectURL(prev);
        return preview;
      });
      onCardUploaded(uploadedUrl);
    } catch (err) {
      setUploadError(
        err?.name === "TimeoutError"
          ? "Upload timed out. Please try again with a smaller image."
          : "Unable to upload card image. Please check your connection and try again.",
      );
    } finally {
      setUploading(false);
      if (uploadInputRef.current) uploadInputRef.current.value = "";
      if (cameraInputRef.current) cameraInputRef.current.value = "";
    }
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!uploading) setDragging(true);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!uploading && !dragging) setDragging(true);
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
    if (uploading) return;
    const droppedFile = e.dataTransfer?.files?.[0];
    if (droppedFile) handleFile(droppedFile);
  };

  const activePreview = cardImageUrl ? (localPreview || cardImageUrl) : "";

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
          <span className="card-upload-badge">COMPANY CARD (OPTIONAL)</span>
          <h4>Upload Your Company / Visiting Card</h4>
          <p>
            Drag &amp; drop your visiting card image here, or use Take Photo /
            Upload Card to attach it with your application.
          </p>
        </div>

        <div className="card-upload-actions">
          <input
            ref={uploadInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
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
            disabled={uploading}
            onClick={() => cameraInputRef.current?.click()}
          >
            {uploading ? "Uploading…" : "Take Photo"}
          </button>
          <button
            type="button"
            className="btn btn-red btn-sm"
            disabled={uploading}
            onClick={() => uploadInputRef.current?.click()}
          >
            {uploading ? "Uploading…" : "Upload Card"}
          </button>
        </div>
      </div>

      {uploadError && (
        <div className="card-upload-error" role="alert">
          <strong>Upload Error:</strong> {uploadError}
        </div>
      )}

      {activePreview && (
        <div className="card-upload-preview-row">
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
          <div className="card-upload-preview-meta">
            <strong>Company Card Attached</strong>
            <span>Will be saved with your factory visit application</span>
            <button
              type="button"
              className="card-upload-remove-btn"
              onClick={() => {
                if (localPreview && localPreview.startsWith("blob:")) {
                  URL.revokeObjectURL(localPreview);
                }
                saveStoredPreview("");
                setLocalPreview("");
                setUploadError("");
                onClearCard();
              }}
            >
              Remove Card
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
