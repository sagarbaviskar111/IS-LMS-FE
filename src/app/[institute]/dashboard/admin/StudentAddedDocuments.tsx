"use client";

import { useEffect, useState } from "react";
import { api, RegistrationDocument } from "@/lib/api";
import styles from "./admin.module.css";

// Documents the student uploaded themselves from "My Documents".
export default function StudentAddedDocuments({ studentId }: { studentId: string }) {
  const [documents, setDocuments] = useState<RegistrationDocument[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  useEffect(() => {
    api
      .studentAddedDocuments(studentId)
      .then((res) => setDocuments(res.documents))
      .catch(() => {});
  }, [studentId]);

  if (documents.length === 0) return null;

  const open = async (doc: RegistrationDocument) => {
    setError("");
    setBusy(doc.kind);
    // Opened before the download, otherwise the browser blocks it as a pop-up.
    const tab = window.open("", "_blank");
    try {
      const url = URL.createObjectURL(await api.studentAddedDocumentFile(studentId, doc.kind));
      if (tab) tab.location.href = url;
      else window.location.assign(url);
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      tab?.close();
      setError("Could not open the file.");
    } finally {
      setBusy("");
    }
  };

  return (
    <>
      <h3 className={styles.formSectionTitle} style={{ padding: 0, marginTop: 16 }}>
        Uploaded by the student
      </h3>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "8px 0" }}>
        {documents.map((d) => (
          <button key={d.kind} type="button" className={styles.smallButton} onClick={() => open(d)} disabled={busy === d.kind}>
            {busy === d.kind ? "Opening…" : `View ${d.label}`}
          </button>
        ))}
      </div>
      {error && <p className={styles.messageError}>{error}</p>}
    </>
  );
}
