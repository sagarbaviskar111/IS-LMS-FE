"use client";

import { useEffect, useState } from "react";
import { api, ApiError, MyDocuments, RegistrationDocKind } from "@/lib/api";
import dashboardStyles from "../dashboard.module.css";
import adminStyles from "../admin/admin.module.css";
import StudentLoading from "./StudentLoading";

type Loaded = { url: string; pdf: boolean } | "error";
type Pending = MyDocuments["pending"][number];

const MAX_BYTES = 5 * 1024 * 1024;

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className={dashboardStyles.card}>
      <p className={dashboardStyles.cardLabel}>{label}</p>
      <p className={dashboardStyles.cardValue} style={{ fontSize: "1rem", overflowWrap: "anywhere" }}>
        {value || "—"}
      </p>
    </div>
  );
}

// One missing document. It can be added once; after that it is view-only.
function PendingUpload({
  item,
  idTypes,
  onUploaded,
}: {
  item: Pending;
  idTypes: string[];
  onUploaded: (lists: Pick<MyDocuments, "documents" | "pending">) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [docType, setDocType] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    if (file.size > MAX_BYTES) {
      setError("The file must be under 5 MB.");
      return;
    }
    if (!window.confirm(`Upload this as your ${docType || item.label.toLowerCase()}? You can't change it afterwards.`)) return;
    setBusy(true);
    setError("");
    try {
      onUploaded(await api.uploadMyDocument(item.kind, file, item.needsType ? docType : undefined));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not upload the document");
      setBusy(false);
    }
  };

  return (
    <form className={dashboardStyles.card} style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 10, alignContent: "start" }} onSubmit={submit}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
        <strong>{item.label}</strong>
        <span className={adminStyles.badgePending}>Pending</span>
      </div>
      {item.needsType && (
        <label className={adminStyles.label} style={{ minWidth: 0 }}>
          <span>Document type<span className={adminStyles.required}>*</span></span>
          <select className={adminStyles.select} style={{ width: "100%", minWidth: 0 }} value={docType} onChange={(e) => setDocType(e.target.value)} required>
            <option value="">Select</option>
            {idTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className={adminStyles.label} style={{ minWidth: 0 }}>
        <span>{item.needsType ? "Photo or PDF" : "Photo"} (up to 5 MB)<span className={adminStyles.required}>*</span></span>
        <input
          className={adminStyles.input}
          style={{ width: "100%", minWidth: 0 }}
          type="file"
          accept={item.needsType ? "image/*,application/pdf" : "image/*"}
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          required
        />
      </label>
      <button className={adminStyles.primaryButton} type="submit" disabled={busy || !file}>
        {busy ? "Uploading…" : "Upload"}
      </button>
      {error && <p className={adminStyles.messageError} role="alert">{error}</p>}
    </form>
  );
}

// Registration details are view-only. A document that is still missing can be
// added once; nothing already on file can be edited.
export default function StudentDocuments() {
  const [data, setData] = useState<MyDocuments | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [files, setFiles] = useState<Partial<Record<RegistrationDocKind, Loaded>>>({});

  useEffect(() => {
    api
      .myRegistration()
      .then(setData)
      .catch((err) => setLoadError(err instanceof ApiError ? err.message : "Could not load your documents"))
      .finally(() => setLoading(false));
  }, []);

  const documents = data?.documents;
  useEffect(() => {
    if (!documents) return;
    let alive = true;
    const made: string[] = [];
    documents.forEach(async ({ kind }) => {
      try {
        const blob = await api.myRegistrationFile(kind);
        const url = URL.createObjectURL(blob);
        made.push(url);
        if (alive) setFiles((f) => ({ ...f, [kind]: { url, pdf: blob.type === "application/pdf" } }));
      } catch {
        if (alive) setFiles((f) => ({ ...f, [kind]: "error" }));
      }
    });
    return () => {
      alive = false;
      made.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [documents]);

  const reg = data?.registration;

  return (
    <div>
      <h1 className={dashboardStyles.pageTitle}>My Documents</h1>
      <p className={dashboardStyles.pageSubtitle}>
        View your documents here. If one is pending you can upload it once; it can&apos;t be changed afterwards.
      </p>

      {loading && <StudentLoading />}
      {loadError && <p className={adminStyles.messageError}>{loadError}</p>}

      {reg && (
        <div className={dashboardStyles.cardGrid} style={{ marginBottom: 20 }}>
          <Field label="Full name" value={reg.name} />
          <Field label="Email" value={reg.email} />
          <Field label="Phone" value={reg.phone} />
          <Field label="Date of birth" value={reg.dateOfBirth ? new Date(reg.dateOfBirth).toLocaleDateString() : ""} />
          <Field label="Address" value={reg.address} />
          <Field label="Course" value={reg.course} />
          <Field label="Payment plan" value={reg.plan === "one_time" ? "One-time payment" : "Installments"} />
          <Field label="Course fee" value={`₹${reg.planTotal}`} />
          <Field label="Registered on" value={new Date(reg.registeredAt).toLocaleDateString()} />
        </div>
      )}

      {data && data.pending.length > 0 && (
        <section className={adminStyles.section} style={{ marginBottom: 20 }}>
          <h2 className={adminStyles.sectionTitle}>Pending documents ({data.pending.length})</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 14, marginTop: 12 }}>
            {data.pending.map((item) => (
              <PendingUpload
                key={item.kind}
                item={item}
                idTypes={data.idTypes}
                onUploaded={(lists) => setData((d) => (d ? { ...d, ...lists } : d))}
              />
            ))}
          </div>
        </section>
      )}

      {data && (
        <section className={adminStyles.section}>
          <h2 className={adminStyles.sectionTitle}>Uploaded documents</h2>
          {data.documents.length === 0 && <p className={adminStyles.empty}>Nothing uploaded yet.</p>}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, marginTop: 12 }}>
            {data.documents.map((d) => {
              const item = files[d.kind];
              return (
                <div key={d.kind}>
                  <p className={adminStyles.sectionSubtitle} style={{ marginBottom: 6 }}>
                    {d.label}
                  </p>
                  {!item && <p className={adminStyles.empty}>Loading...</p>}
                  {item === "error" && <p className={adminStyles.messageError}>Could not load</p>}
                  {item && item !== "error" && item.pdf && (
                    <a href={item.url} target="_blank" rel="noreferrer" className={adminStyles.linkButton}>
                      View PDF
                    </a>
                  )}
                  {item && item !== "error" && !item.pdf && (
                    <a href={item.url} target="_blank" rel="noreferrer" title="Open full size">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.url}
                        alt={d.label}
                        style={{ width: "100%", maxHeight: 220, objectFit: "contain", border: "1px solid var(--border)", borderRadius: 8 }}
                      />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
