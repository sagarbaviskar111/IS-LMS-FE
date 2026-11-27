"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useTeacherBatch } from "@/context/TeacherBatchContext";
import { api, ApiError, ExamSummary } from "@/lib/api";
import dashboardStyles from "../dashboard.module.css";
import adminStyles from "../admin/admin.module.css";
import styles from "./teacher.module.css";
import BatchSwitcher from "./BatchSwitcher";
import Pagination from "../Pagination";
import ListToolbar from "../admin/ListToolbar";
import ExamImport from "./ExamImport";
import { useDebounced } from "../admin/useDebounced";



const STATUS_BADGE: Record<ExamSummary["status"], string> = {
  draft: adminStyles.badgePending,
  published: adminStyles.badge,
  closed: adminStyles.badgeInactive,
};

export default function ExamsList() {
  const { institute } = useParams<{ institute: string }>();
  const { activeBatchId, activeBatch } = useTeacherBatch();
  const [exams, setExams] = useState<ExamSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit, setLimit] = useState(10);
  const [q, setQ] = useState("");
  const dq = useDebounced(q, 300);
  const [filter, setFilter] = useState("");
  const [sortBy, setSortBy] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    if (!activeBatchId) return;
    setLoading(true);
    try {
      const res = await api.listExams(activeBatchId, { page, limit, q: dq, sort: sortBy, status: filter });
      setExams(res.exams);
      setTotalPages(res.totalPages);
      setTotal(res.total);
    } finally {
      setLoading(false);
    }
  }, [activeBatchId, page, limit, dq, filter, sortBy]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [activeBatchId, dq, filter, sortBy]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBatchId) return;
    setError("");
    setSubmitting(true);
    try {
      await api.createExam({ batch: activeBatchId, title, description });
      setTitle("");
      setDescription("");
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not create exam");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1 className={dashboardStyles.pageTitle}>Exams</h1>
      <p className={dashboardStyles.pageSubtitle}>
        Create exams for {activeBatch?.name || "your batch"}, add questions, then publish.
      </p>

      <BatchSwitcher />

      <div className={adminStyles.grid}>
        <section className={adminStyles.section}>
          <div className={adminStyles.sectionHead}>
            <div>
              <h2 className={adminStyles.sectionTitle}>Create an exam</h2>
              <p className={adminStyles.sectionSubtitle}>
                Starts as a draft — add questions before publishing it to students.
              </p>
            </div>
          </div>

          <form className={adminStyles.form} onSubmit={handleCreate}>
            <label className={adminStyles.label}>
              <span>Title <span className={adminStyles.required}>*</span></span>
              <input
                className={adminStyles.input}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Unit 2 Test"
                required
              />
            </label>

            <label className={`${adminStyles.label} ${adminStyles.fullRow}`}>
              <span>Description</span>
              <input
                className={adminStyles.input}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional"
              />
            </label>

            <div className={adminStyles.formActions} style={{ flexWrap: "wrap" }}>
              <button className={adminStyles.primaryButton} type="submit" disabled={submitting}>
                {submitting ? "Creating…" : "Create exam"}
              </button>
              {error && <p className={adminStyles.messageError}>{error}</p>}
            </div>
          </form>
        </section>

        <section className={adminStyles.section}>
          <div className={adminStyles.sectionHead}>
            <div>
              <h2 className={adminStyles.sectionTitle}>Upload an exam (JSON)</h2>
              <p className={adminStyles.sectionSubtitle}>
                Creates a draft with all its questions from one file. Check it, then publish.
              </p>
            </div>
          </div>
          <ExamImport
            buttonLabel="Create exam from file"
            onImport={async (file) => {
              if (!activeBatchId) throw new ApiError("Choose a batch first", 400);
              const { exam } = await api.importExam(activeBatchId, file);
              await load();
              return `"${exam.title}" created with ${exam.questionCount} question${exam.questionCount === 1 ? "" : "s"}. Open it below to check and publish.`;
            }}
          />
        </section>

        <section className={adminStyles.section}>
          <div className={adminStyles.sectionHead}>
            <div>
              <h2 className={adminStyles.sectionTitle}>All exams</h2>
              <p className={adminStyles.sectionSubtitle}>{total} total</p>
            </div>
          </div>

          <ListToolbar
            search={q}
            onSearch={setQ}
            placeholder="Search exams by title"
            total={total}
            filters={[{ key: "status", label: "Status", value: filter, onChange: setFilter, options: [{ value: "", label: "All statuses" }, { value: "draft", label: "Draft" }, { value: "published", label: "Published" }, { value: "closed", label: "Closed" }] }]}
            sort={{ key: "sort", label: "Sort by", value: sortBy, onChange: setSortBy, options: [{ value: "", label: "Newest first" }, { value: "oldest", label: "Oldest first" }, { value: "title", label: "Title (A-Z)" }] }}
            onClear={() => { setQ(""); setFilter(""); setSortBy(""); }}
          />
          {loading && exams.length === 0 && <p className={adminStyles.empty} role="status">Loading exams…</p>}
          {!loading && exams.length === 0 && (
            <div className={styles.emptyBlock}>
              <span className={styles.emptyIcon} aria-hidden="true" />
              <p className={styles.emptyText}>{q || filter ? "No exams match your search or filters." : "No exams yet — create one above."}</p>
            </div>
          )}

          {exams.length > 0 && (
            <div className={`${adminStyles.tableWrap} ${styles.tableHoverWrap}`}>
              <table className={adminStyles.table}>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Status</th>
                    <th>Questions</th>
                    <th>Total marks</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {exams.map((e) => (
                    <tr key={e._id}>
                      <td style={{ overflowWrap: "anywhere", minWidth: 160 }}>{e.title}</td>
                      <td>
                        <span className={STATUS_BADGE[e.status]}>{e.status}</span>
                        {e.resultsAnnounced && (
                          <span
                            className={adminStyles.badge}
                            style={{ marginLeft: 6, background: "var(--info-soft)", color: "var(--info)" }}
                          >
                            results out
                          </span>
                        )}
                      </td>
                      <td>{e.questionCount}</td>
                      <td>{e.totalMarks}</td>
                      <td>
                        <Link
                          className={adminStyles.smallButton}
                          style={{ display: "inline-block", textDecoration: "none" }}
                          href={`/${institute}/dashboard/teacher/exams/${e._id}`}
                        >
                          Open
                        </Link>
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
    </div>
  );
}
