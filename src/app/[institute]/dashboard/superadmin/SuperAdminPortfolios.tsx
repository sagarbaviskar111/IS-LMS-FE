"use client";

import { useCallback, useEffect, useState } from "react";
import * as XLSX from "xlsx";
import { api, ApiError } from "@/lib/api";
import dashboardStyles from "../dashboard.module.css";
import styles from "../admin/admin.module.css";
import Modal from "../Modal";

type Row = {
  name: string; email: string; dob: string; phone: string; password: string; headline: string; location: string; skills: string;
  qualification: string; college: string;
};
type Result = Awaited<ReturnType<typeof api.saBulkCreatePortfolios>>;
type Item = Awaited<ReturnType<typeof api.saListPortfolios>>["portfolios"][number];

const errMsg = (err: unknown, fallback: string) => (err instanceof ApiError ? err.message : fallback);

const ALIASES: Record<keyof Row, string[]> = {
  name: ["name", "full name", "fullname", "student name", "full name (as required on certificate)"],
  email: ["email", "e-mail", "email address"],
  dob: ["dob", "date of birth", "birth date", "birthdate"],
  phone: ["phone", "mobile", "phone number", "mobile number", "contact", "whatsapp number", "whatsapp"],
  password: ["password"],
  headline: ["headline", "title", "designation", "current professional status"],
  location: ["location", "city"],
  skills: ["skills", "skill"],
  qualification: ["educational qualification", "qualification", "degree"],
  college: ["college / university name", "college", "university", "institution"],
};

const EMPTY: Row = { name: "", email: "", dob: "", phone: "", password: "", headline: "", location: "", skills: "", qualification: "", college: "" };

async function parseFile(file: File): Promise<Row[]> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array", cellDates: true });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
  return raw.map((r) => {
    const n: Record<string, string> = {};
    for (const [k, v] of Object.entries(r)) {
      const key = k.trim().toLowerCase();
      // Real Excel dates arrive as Date objects — turn them into yyyy-mm-dd without timezone drift.
      n[key] =
        v instanceof Date
          ? `${v.getFullYear()}-${String(v.getMonth() + 1).padStart(2, "0")}-${String(v.getDate()).padStart(2, "0")}`
          : String(v ?? "").trim();
    }
    const out = { ...EMPTY };
    (Object.keys(ALIASES) as (keyof Row)[]).forEach((f) => {
      out[f] = ALIASES[f].map((a) => n[a]).find(Boolean) || "";
    });
    // Location comes from "Current City" + "Current State" when there is no single location column.
    if (!out.location) out.location = [n["current city"] || n["city"], n["current state"] || n["state"]].filter(Boolean).join(", ");
    // "WhatsApp Number" etc. may come through as a number or with spaces/+91 — keep as text.
    return out;
  });
}

function downloadCreated(created: Result["created"]) {
  const rows = [
    ["Student Name", "Email", "Phone No", "Portfolio Link"],
    ...created.map((c) => [c.name, c.email, c.phone || "", `${window.location.origin}/student-portfolio/${c.slug}`]),
  ];
  // BOM so Excel reads Indian names/UTF-8 correctly.
  const csv = "﻿" + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `portfolios-created-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function downloadTemplate() {
  const rows = [
    ["Name", "Email", "DOB", "Phone", "Password", "Headline", "Location", "Skills"],
    ["Jane Doe", "jane@example.com", "25/04/2003", "9998887766", "", "Web Developer", "Pune", "HTML, CSS, React"],
  ];
  const csv = rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "portfolio-upload-template.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export default function SuperAdminPortfolios() {
  const [items, setItems] = useState<Item[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState<"none" | "single" | "excel">("none");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async (q: string) => {
    try {
      const res = await api.saListPortfolios(q);
      setItems(res.portfolios);
      setTotal(res.total);
      setError("");
    } catch (err) {
      setError(errMsg(err, "Could not load portfolios"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => load(search), 300);
    return () => clearTimeout(t);
  }, [search, load]);

  const remove = async (ids: string[], label: string) => {
    if (ids.length === 0) return;
    if (!window.confirm(`Permanently delete ${label}? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      await api.saDeletePortfolios(ids);
      setSelected(new Set());
      await load(search);
    } catch (err) {
      setError(errMsg(err, "Could not delete"));
    } finally {
      setDeleting(false);
    }
  };
  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const allSelected = items.length > 0 && items.every((p) => selected.has(p._id));

  return (
    <div>
      <h1 className={dashboardStyles.pageTitle}>Student Portfolios</h1>
      <p className={dashboardStyles.pageSubtitle}>
        Public portfolio accounts (separate from institute students). Add them one by one or upload an Excel/CSV file.
      </p>

      <section className={styles.section} style={{ marginTop: 16 }}>
        <div className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>Portfolios ({total})</h2>
          <div className={styles.rowActions}>
            <button className={styles.primaryButton} type="button" onClick={() => setModal("single")}>
              Add one by one
            </button>
            <button className={styles.primaryButton} type="button" onClick={() => setModal("excel")}>
              Upload Excel / CSV
            </button>
            {selected.size > 0 && (
              <button
                className={styles.smallButton}
                type="button"
                disabled={deleting}
                onClick={() => remove([...selected], `${selected.size} selected portfolio${selected.size === 1 ? "" : "s"}`)}
              >
                {deleting ? "Deleting…" : `Delete selected (${selected.size})`}
              </button>
            )}
          </div>
        </div>
        <div className={styles.form} style={{ marginBottom: 14 }}>
          <input className={styles.input} placeholder="Search name, email, phone or link" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        {error && <p className={styles.messageError}>{error}</p>}
        {loading ? (
          <p className={styles.empty}>Loading…</p>
        ) : items.length === 0 ? (
          <p className={styles.empty}>No portfolios yet.</p>
        ) : (
          <div className={`${styles.tableWrap} table-scroll`}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      aria-label="Select all"
                      checked={allSelected}
                      onChange={() => setSelected(allSelected ? new Set() : new Set(items.map((p) => p._id)))}
                    />
                  </th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Portfolio link</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {items.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <input type="checkbox" aria-label={`Select ${p.name}`} checked={selected.has(p._id)} onChange={() => toggle(p._id)} />
                    </td>
                    <td>
                      <strong>{p.name}</strong>
                      {p.headline && <div style={{ color: "var(--muted)", fontSize: "0.82rem" }}>{p.headline}</div>}
                    </td>
                    <td style={{ overflowWrap: "anywhere" }}>{p.email}</td>
                    <td>{p.phone || "—"}</td>
                    <td>
                      <a href={`/student-portfolio/${p.slug}`} target="_blank" rel="noreferrer">
                        /student-portfolio/{p.slug}
                      </a>
                    </td>
                    <td>
                      <button className={styles.smallButton} type="button" disabled={deleting} onClick={() => remove([p._id], `${p.name}'s portfolio`)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modal !== "none" && <AddModal mode={modal} onClose={() => setModal("none")} onChanged={() => load(search)} />}
    </div>
  );
}

function AddModal({ mode, onClose, onChanged }: { mode: "single" | "excel"; onClose: () => void; onChanged: () => void }) {
  const [form, setForm] = useState<Row>(EMPTY);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [fileName, setFileName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  const send = async (list: Row[]) => {
    setBusy(true);
    setError("");
    try {
      const res = await api.saBulkCreatePortfolios(
        list.map((r) => ({
          name: r.name,
          email: r.email,
          dob: r.dob,
          phone: r.phone || undefined,
          password: r.password || undefined,
          headline: r.headline || undefined,
          location: r.location || undefined,
          skills: r.skills || undefined,
          qualification: r.qualification || undefined,
          college: r.college || undefined,
        }))
      );
      setResult(res);
      setRows(null);
      if (res.created.length) onChanged();
    } catch (err) {
      setError(errMsg(err, "Upload failed"));
    } finally {
      setBusy(false);
    }
  };

  const onFile = async (file: File | null) => {
    setRows(null);
    setResult(null);
    setError("");
    if (!file) return;
    setFileName(file.name);
    try {
      const parsed = await parseFile(file);
      if (parsed.length === 0) setError("No rows found in that file.");
      else setRows(parsed);
    } catch {
      setError("Could not read that file — use a CSV or Excel (.xlsx) file.");
    }
  };

  const set = (k: keyof Row) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <Modal onClose={onClose} dialogStyle={{ maxWidth: 620, width: "100%", maxHeight: "92vh", overflowY: "auto" }}>
      <div className={dashboardStyles.modalHead}>
        <h2 className={styles.sectionTitle}>{mode === "single" ? "Add portfolio" : "Upload portfolios"}</h2>
        <button className={dashboardStyles.modalCloseButton} type="button" onClick={onClose} aria-label="Close">
          ✕
        </button>
      </div>

      {result ? (
        <section className={styles.section} style={{ marginTop: 16 }}>
          <p className={styles.messageSuccess} role="status">
            {result.created.length} portfolio{result.created.length === 1 ? "" : "s"} created.
          </p>
          {result.created.length > 0 && (
            <div className={`${styles.tableWrap} table-scroll`}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Password</th>
                  </tr>
                </thead>
                <tbody>
                  {result.created.map((c) => (
                    <tr key={c.email}>
                      <td>{c.name}</td>
                      <td style={{ overflowWrap: "anywhere" }}>{c.email}</td>
                      <td style={{ fontFamily: "monospace" }}>{c.password || (c.passwordIsPhone ? "Phone number" : "(as provided)")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {result.created.some((c) => c.password) && (
            <p className={styles.hint}>Auto-generated passwords are shown only now — save them.</p>
          )}
          {result.skipped.length > 0 && (
            <>
              <h3 className={styles.sectionTitle} style={{ fontSize: "0.9rem", marginTop: 16 }}>
                {result.skipped.length} skipped
              </h3>
              <div className={`${styles.tableWrap} table-scroll`}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Row</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.skipped.map((s) => (
                      <tr key={s.row}>
                        <td>{s.row}</td>
                        <td>{s.name || "—"}</td>
                        <td style={{ overflowWrap: "anywhere" }}>{s.email || "—"}</td>
                        <td className={styles.messageError} style={{ margin: 0 }}>
                          {s.reason}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          <div className={styles.formActions} style={{ marginTop: 16 }}>
            {result.created.length > 0 && (
              <button className={styles.primaryButton} type="button" onClick={() => downloadCreated(result.created)}>
                Download CSV ({result.created.length})
              </button>
            )}
            <button className={styles.smallButton} type="button" onClick={onClose}>
              Done
            </button>
          </div>
        </section>
      ) : mode === "single" ? (
        <form
          className={styles.form}
          onSubmit={(e) => {
            e.preventDefault();
            send([form]);
          }}
        >
          <label className={styles.label}>
            Name
            <input className={styles.input} value={form.name} onChange={set("name")} required />
          </label>
          <label className={styles.label}>
            Email
            <input className={styles.input} type="email" value={form.email} onChange={set("email")} required />
          </label>
          <label className={styles.label}>
            Date of birth (optional)
            <input className={styles.input} type="date" value={form.dob} onChange={set("dob")} />
          </label>
          <label className={styles.label}>
            Password
            <input className={styles.input} value={form.password} onChange={set("password")} />
            <span className={styles.hint}>Min 6 characters. Leave empty to generate one.</span>
          </label>
          <label className={styles.label}>
            Phone
            <input className={styles.input} value={form.phone} onChange={set("phone")} />
          </label>
          <label className={styles.label}>
            Headline
            <input className={styles.input} value={form.headline} onChange={set("headline")} />
          </label>
          <label className={styles.label}>
            Location
            <input className={styles.input} value={form.location} onChange={set("location")} />
          </label>
          <label className={styles.label}>
            Skills (comma separated)
            <input className={styles.input} value={form.skills} onChange={set("skills")} />
          </label>
          {error && <p className={`${styles.messageError} ${styles.fullRow}`}>{error}</p>}
          <div className={styles.modalFooter}>
            <button type="button" className={styles.smallButton} onClick={onClose}>
              Cancel
            </button>
            <button className={styles.primaryButton} disabled={busy}>
              {busy ? "Adding…" : "Add portfolio"}
            </button>
          </div>
        </form>
      ) : (
        <section className={styles.section} style={{ marginTop: 16 }}>
          <p className={styles.sectionSubtitle}>
            Works with the webinar sheet as-is: <strong>Full Name</strong> and <strong>Email address</strong> are required; <strong>WhatsApp Number</strong>, Educational Qualification, College, Professional Status, City and State are picked up automatically. Other columns are ignored. If there is no Password column the phone number becomes the password. Also accepted: DOB (DD/MM/YYYY), Headline, Location, Skills.
          </p>
          <div className={styles.inviteRow} style={{ marginBottom: 16 }}>
            <button className={styles.smallButton} type="button" onClick={downloadTemplate}>
              Download template
            </button>
          </div>
          <label className={styles.label} style={{ gridColumn: "1 / -1" }}>
            <span>CSV or Excel file</span>
            <input
              className={styles.fileInput}
              type="file"
              accept=".csv,.xlsx,.xls,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              onChange={(e) => onFile(e.target.files?.[0] || null)}
            />
          </label>
          {error && <p className={styles.messageError} role="alert">{error}</p>}
          {rows && (
            <>
              <p className={styles.sectionSubtitle} style={{ marginTop: 12 }}>
                {fileName} — {rows.length} row{rows.length === 1 ? "" : "s"} found
              </p>
              <div className={`${styles.tableWrap} table-scroll`} style={{ maxHeight: 260, overflowY: "auto" }}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>DOB</th>
                      <th>Phone</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) => (
                      <tr key={i} style={!r.name || !r.email ? { opacity: 0.5 } : undefined}>
                        <td>{r.name || "—"}</td>
                        <td style={{ overflowWrap: "anywhere" }}>{r.email || "—"}</td>
                        <td>{r.dob || "—"}</td>
                        <td>{r.phone || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className={styles.formActions} style={{ marginTop: 16 }}>
                <button className={styles.primaryButton} type="button" disabled={busy} onClick={() => send(rows)}>
                  {busy ? "Uploading…" : `Upload ${rows.length} portfolio${rows.length === 1 ? "" : "s"}`}
                </button>
                <button className={styles.smallButton} type="button" onClick={onClose} disabled={busy}>
                  Cancel
                </button>
              </div>
            </>
          )}
        </section>
      )}
    </Modal>
  );
}
