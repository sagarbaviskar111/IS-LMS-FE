"use client";

import { useEffect, useState, useCallback } from "react";
import { api, ApiError, Batch, Tool, ToolPayload } from "@/lib/api";
import dashboardStyles from "../dashboard.module.css";
import styles from "./admin.module.css";
import Modal from "../Modal";
import Pagination from "../Pagination";
import ToolLogo from "../ToolLogo";
import ListToolbar from "./ListToolbar";
import { useDebounced } from "./useDebounced";

const MAX_LOGO_BYTES = 5 * 1024 * 1024;

const emptyForm: ToolPayload = { name: "", url: "", audience: "all", batches: [], logo: null, removeLogo: false };

// The add and edit forms are the same: name, link, logo and who can see it.
function ToolForm({
  initial,
  currentLogo,
  batches,
  submitLabel,
  busyLabel,
  onSubmit,
  onCancel,
}: {
  initial: ToolPayload;
  currentLogo?: string | null;
  batches: Batch[];
  submitLabel: string;
  busyLabel: string;
  onSubmit: (payload: ToolPayload) => Promise<void>;
  onCancel?: () => void;
}) {
  const [form, setForm] = useState(initial);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileKey, setFileKey] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!form.logo) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(form.logo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [form.logo]);

  const pickLogo = (file: File | null) => {
    if (file && file.size > MAX_LOGO_BYTES) {
      setError("The logo must be under 5 MB.");
      setFileKey((k) => k + 1);
      return;
    }
    setError("");
    setForm((f) => ({ ...f, logo: file, removeLogo: false }));
  };

  const toggleBatch = (id: string) =>
    setForm((f) => ({
      ...f,
      batches: f.batches.includes(id) ? f.batches.filter((b) => b !== id) : [...f.batches, id],
    }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.audience === "batches" && form.batches.length === 0) {
      setError("Choose at least one batch.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await onSubmit(form);
      if (!onCancel) {
        setForm(emptyForm);
        setFileKey((k) => k + 1);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save the tool");
    } finally {
      setBusy(false);
    }
  };

  const shownLogo = preview || (form.removeLogo ? null : currentLogo);
  const allPicked = batches.length > 0 && form.batches.length === batches.length;

  return (
    <form className={styles.form} onSubmit={submit}>
      <label className={styles.label}>
        <span>Name<span className={styles.required}>*</span></span>
        <input
          className={styles.input}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="e.g. Zoom"
          required
        />
      </label>

      <label className={styles.label}>
        <span>Link<span className={styles.required}>*</span></span>
        <input
          className={styles.input}
          type="url"
          value={form.url}
          onChange={(e) => setForm({ ...form, url: e.target.value })}
          placeholder="https://example.com"
          autoComplete="off"
          inputMode="url"
          required
        />
      </label>

      <div className={`${styles.label} ${styles.fullRow}`}>
        Logo (optional)
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <ToolLogo name={form.name || "?"} src={shownLogo} size={48} />
          <input
            key={fileKey}
            className={styles.input}
            style={{ flex: "1 1 200px", minWidth: 0 }}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            aria-label="Logo image"
            onChange={(e) => pickLogo(e.target.files?.[0] ?? null)}
          />
          {shownLogo && (
            <button
              type="button"
              className={styles.smallButton}
              onClick={() => {
                setForm((f) => ({ ...f, logo: null, removeLogo: !!currentLogo }));
                setFileKey((k) => k + 1);
              }}
            >
              Remove logo
            </button>
          )}
        </div>
        <span className={styles.hint}>PNG, JPG or WebP, up to 5 MB. A square image looks best.</span>
      </div>

      <div className={`${styles.label} ${styles.fullRow}`}>
        Who can see this
        <div className={styles.tabs}>
          <button
            type="button"
            className={form.audience === "all" ? styles.tabActive : styles.tab}
            onClick={() => setForm({ ...form, audience: "all" })}
          >
            Everyone
          </button>
          <button
            type="button"
            className={form.audience === "batches" ? styles.tabActive : styles.tab}
            onClick={() => setForm({ ...form, audience: "batches" })}
          >
            Selected batches
          </button>
        </div>
      </div>

      {form.audience === "batches" && (
        <fieldset className={`${styles.formSection} ${styles.fullRow}`}>
          <legend className={styles.formSectionTitle}>Batches ({form.batches.length} selected)</legend>
          {batches.length === 0 && <p className={styles.empty}>Create a batch first.</p>}
          {batches.length > 1 && (
            <label className={styles.checkRow}>
              <input
                type="checkbox"
                checked={allPicked}
                onChange={() => setForm({ ...form, batches: allPicked ? [] : batches.map((b) => b._id) })}
              />
              <strong>Select all</strong>
            </label>
          )}
          <div style={{ display: "grid", gap: 6, maxHeight: 200, overflowY: "auto" }}>
            {batches.map((b) => (
              <label key={b._id} className={styles.checkRow}>
                <input type="checkbox" checked={form.batches.includes(b._id)} onChange={() => toggleBatch(b._id)} />
                {b.name}
              </label>
            ))}
          </div>
          <span className={styles.hint}>Only students and teachers of these batches will see the tool.</span>
        </fieldset>
      )}

      <div className={styles.formActions} style={{ gridColumn: "1 / -1" }}>
        <button className={styles.primaryButton} type="submit" disabled={busy}>
          {busy ? busyLabel : submitLabel}
        </button>
        {onCancel && (
          <button className={styles.smallButton} type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
        {error && <p className={styles.messageError} role="alert">{error}</p>}
      </div>
    </form>
  );
}

const audienceLabel = (t: Tool) =>
  t.audience === "batches" ? t.batches?.map((b) => b.name).join(", ") || "No batch (hidden)" : "Everyone";

export default function AdminTools() {
  const [tools, setTools] = useState<Tool[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const q = useDebounced(search);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [editing, setEditing] = useState<Tool | null>(null);
  const [rowError, setRowError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listTools({ page, limit, q, sort });
      setTools(res.tools);
      setTotalPages(res.totalPages);
      setTotal(res.total);
    } catch (err) {
      setRowError(err instanceof ApiError ? err.message : "Could not load tools");
    } finally {
      setLoading(false);
    }
  }, [page, limit, q, sort]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    api
      .listBatches({ limit: 200 })
      .then((res) => setBatches(res.batches))
      .catch(() => {});
  }, []);

  const removeTool = async (t: Tool) => {
    if (!window.confirm(`Delete "${t.name}"? This cannot be undone.`)) return;
    setRowError("");
    try {
      await api.deleteTool(t._id);
      load();
    } catch (err) {
      setRowError(err instanceof ApiError ? err.message : "Could not delete tool");
    }
  };

  return (
    <div>
      <h1 className={dashboardStyles.pageTitle}>Tools</h1>
      <p className={dashboardStyles.pageSubtitle}>
        Add links to tools your teachers and students should have quick access to. Share each one with everyone or only
        with the batches you choose.
      </p>

      <div className={styles.grid}>
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <div>
              <h2 className={styles.sectionTitle}>Add a tool</h2>
            </div>
          </div>
          <ToolForm
            initial={emptyForm}
            batches={batches}
            submitLabel="Add tool"
            busyLabel="Adding…"
            onSubmit={async (payload) => {
              await api.createTool(payload);
              setPage(1);
              await load();
            }}
          />
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <div>
              <h2 className={styles.sectionTitle}>All tools</h2>
              <p className={styles.sectionSubtitle}>{total} total</p>
            </div>
          </div>

          <ListToolbar
            search={search}
            onSearch={(v) => { setSearch(v); setPage(1); }}
            placeholder="Search tools by name or link"
            sort={{
              key: "sort",
              label: "Sort by",
              value: sort,
              options: [
                { value: "newest", label: "Newest first" },
                { value: "oldest", label: "Oldest first" },
                { value: "name", label: "Name (A-Z)" },
              ],
              onChange: (v) => { setSort(v); setPage(1); },
            }}
            onClear={() => { setSearch(""); setSort("newest"); setPage(1); }}
            total={total}
          />
          {rowError && <p className={styles.messageError}>{rowError}</p>}

          {!loading && tools.length === 0 && (
            <div className={styles.emptyState}>
              <span className={styles.emptyStateIcon} aria-hidden="true">🔗</span>
              <p className={styles.emptyStateText}>{q ? "No tools match your search." : "No tools yet — add one above."}</p>
            </div>
          )}

          {tools.length > 0 && (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Link</th>
                    <th>Visible to</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {tools.map((t) => (
                    <tr key={t._id}>
                      <td style={{ overflowWrap: "anywhere", minWidth: 160 }}>
                        <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <ToolLogo name={t.name} src={t.logoUrl} />
                          {t.name}
                        </span>
                      </td>
                      <td>
                        <a href={t.url} target="_blank" rel="noopener noreferrer" className={styles.linkButton} style={{ overflowWrap: "anywhere", textAlign: "left" }}>
                          {t.url}
                        </a>
                      </td>
                      <td style={{ overflowWrap: "anywhere" }}>{audienceLabel(t)}</td>
                      <td>
                        <div className={styles.rowActions}>
                          <button className={styles.smallButton} onClick={() => setEditing(t)}>
                            Edit
                          </button>
                          <button className={styles.dangerButton} onClick={() => removeTool(t)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <Pagination page={page} totalPages={totalPages} total={total} onPageChange={setPage} limit={limit} onLimitChange={(n) => { setPage(1); setLimit(n); }} />
        </section>
      </div>

      {editing && (
        <Modal onClose={() => setEditing(null)} dialogStyle={{ maxWidth: 620, width: "100%", maxHeight: "92vh", overflowY: "auto" }}>
          <div className={dashboardStyles.modalHead}>
            <h2 className={styles.sectionTitle}>Edit {editing.name}</h2>
            <button className={dashboardStyles.modalCloseButton} type="button" onClick={() => setEditing(null)} aria-label="Close">
              ✕
            </button>
          </div>
          <ToolForm
            initial={{
              name: editing.name,
              url: editing.url,
              audience: editing.audience || "all",
              batches: (editing.batches || []).map((b) => b._id),
              logo: null,
              removeLogo: false,
            }}
            currentLogo={editing.logoUrl}
            batches={batches}
            submitLabel="Save"
            busyLabel="Saving…"
            onCancel={() => setEditing(null)}
            onSubmit={async (payload) => {
              await api.updateTool(editing._id, payload);
              setEditing(null);
              await load();
            }}
          />
        </Modal>
      )}
    </div>
  );
}
