"use client";

import { useEffect, useState } from "react";
import { api, CertEmailSummary } from "@/lib/api";
import dashboardStyles from "../dashboard.module.css";
import adminStyles from "./admin.module.css";
import Modal from "../Modal";
import { errMsg } from "./certificateUtils";

const count = (n: number) => `${n} certificate${n === 1 ? "" : "s"}`;

// Before emailing a selection: send only to those still waiting, or to everyone
// including people who already received theirs.
export default function CertificateSendDialog({
  ids,
  onClose,
  onSend,
}: {
  ids: string[];
  onClose: () => void;
  onSend: (resend: boolean) => void;
}) {
  const [summary, setSummary] = useState<CertEmailSummary | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .certEmailSummary({ ids })
      .then(setSummary)
      .catch((err) => setError(errMsg(err, "Could not check these certificates")));
  }, [ids]);

  const everyone = summary ? summary.pending + summary.sent : 0;
  const tooMany = !!summary && ids.length > summary.max;

  const row = (label: string, n: number) => (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
      <span style={{ color: "var(--muted)" }}>{label}</span>
      <strong>{n}</strong>
    </div>
  );

  return (
    <Modal onClose={onClose} dialogStyle={{ maxWidth: 460, width: "100%" }}>
      <div className={dashboardStyles.modalHead}>
        <h2 className={adminStyles.sectionTitle}>Email {count(ids.length)}</h2>
        <button className={dashboardStyles.modalCloseButton} type="button" onClick={onClose} aria-label="Close">
          ✕
        </button>
      </div>

      {!summary && !error && <p className={adminStyles.empty}>Checking…</p>}
      {error && <p className={adminStyles.messageError}>{error}</p>}

      {summary && (
        <>
          <div style={{ display: "grid", gap: 6, margin: "14px 0" }}>
            {row("Pending (not sent yet)", summary.pending)}
            {row("Already sent", summary.sent)}
            {summary.noEmail > 0 && row("No email address (skipped)", summary.noEmail)}
            {summary.revoked > 0 && row("Revoked (skipped)", summary.revoked)}
          </div>
          {tooMany && (
            <p className={adminStyles.messageError}>Email at most {summary.max} certificates at a time. Select fewer.</p>
          )}
          {everyone === 0 && <p className={adminStyles.sectionSubtitle}>None of these can be emailed.</p>}
          <div style={{ display: "grid", gap: 8 }}>
            <button
              type="button"
              className={adminStyles.primaryButton}
              disabled={tooMany || summary.pending === 0}
              onClick={() => onSend(false)}
            >
              {summary.pending > 0 ? `Send only pending (${summary.pending})` : "Nothing pending"}
            </button>
            <button
              type="button"
              className={adminStyles.smallButton}
              disabled={tooMany || everyone === 0}
              onClick={() => onSend(true)}
            >
              Send to all ({everyone}){summary.sent > 0 ? `, including ${summary.sent} already sent` : ""}
            </button>
            <button type="button" className={adminStyles.smallButton} onClick={onClose}>
              Cancel
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}
