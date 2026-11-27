"use client";

import { useEffect, useRef, useState } from "react";
import Modal from "./Modal";
import adminStyles from "./admin/admin.module.css";

const OFFICE_MIMES = new Set([
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]);

export default function DocumentViewerModal({
  fileName,
  fileUrl,
  mimeType,
  onClose,
}: {
  fileName: string;
  fileUrl: string;
  mimeType?: string;
  onClose: () => void;
}) {
  const isImage = !!mimeType?.startsWith("image/");
  // Word/PowerPoint/Excel have no native browser renderer — route them through
  // Google's viewer, embedded in our iframe, so the file still opens on this
  // page instead of sending the student off to an external tab.
  const isOffice = !!mimeType && OFFICE_MIMES.has(mimeType);
  const viewerSrc = isOffice ? `https://docs.google.com/viewer?url=${encodeURIComponent(fileUrl)}&embedded=true` : fileUrl;

  const frameRef = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState(false);

  // Keep the button in step when the browser leaves full screen (Esc key).
  useEffect(() => {
    const sync = () => {
      if (!document.fullscreenElement) setFull(false);
    };
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  const toggleFull = async () => {
    if (full) {
      setFull(false);
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
      return;
    }
    // The viewer fills the window straight away; real full screen is added where
    // the browser allows it (iPhone Safari does not).
    setFull(true);
    await frameRef.current?.requestFullscreen?.().catch(() => {});
  };

  const close = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    onClose();
  };

  return (
    <Modal
      onClose={close}
      // A transform or animation on the dialog would trap the full-window viewer inside it.
      dialogStyle={{ maxWidth: "min(95vw, 960px)", width: "100%", ...(full ? { animation: "none", transform: "none" } : {}) }}
    >
      <div
        ref={frameRef}
        style={{
          display: "flex",
          flexDirection: "column",
          ...(full ? { position: "fixed", inset: 0, zIndex: 200, height: "100dvh" } : { height: "80vh" }),
          background: "var(--surface)",
          padding: full ? 10 : 0,
          boxSizing: "border-box",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: full ? 10 : 12, gap: 12 }}>
          <p style={{ fontWeight: 600, color: "var(--foreground)", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 0 }}>
            {fileName}
          </p>
          <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
            <button type="button" className={adminStyles.smallButton} onClick={toggleFull}>
              {full ? "Exit full screen" : "Full screen"}
            </button>
            <button type="button" className={adminStyles.smallButton} onClick={close}>
              Close
            </button>
          </div>
        </div>
        <div style={{ flex: 1, borderRadius: full ? 0 : 10, overflow: "hidden", background: "#fff", minHeight: 0 }}>
          {isImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={fileUrl}
              alt={fileName}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          ) : (
            <iframe src={viewerSrc} title={fileName} allowFullScreen style={{ width: "100%", height: "100%", border: "none" }} />
          )}
        </div>
      </div>
    </Modal>
  );
}
