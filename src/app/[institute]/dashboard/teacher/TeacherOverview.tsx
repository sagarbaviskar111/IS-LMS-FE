"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useTeacherBatch } from "@/context/TeacherBatchContext";
import { api, ApiError, AttendanceSummaryRow, Session, User } from "@/lib/api";
import dashboardStyles from "../dashboard.module.css";
import adminStyles from "../admin/admin.module.css";
import styles from "./teacher.module.css";
import overviewStyles from "../overview.module.css";
import BatchSwitcher from "./BatchSwitcher";
import Pagination from "../Pagination";
import ListToolbar from "../admin/ListToolbar";
import { useDebounced } from "../admin/useDebounced";
import UpcomingSessions, { bySoonest, hasEnded, UpcomingSession } from "../UpcomingSessions";
import AttendanceMeter, { percentText } from "../AttendanceMeter";
import { todayKey } from "../TodaySessions";

const UPCOMING_SHOWN = 5;

export default function TeacherOverview() {
  const { institute } = useParams<{ institute: string }>();
  const { batches, activeBatchId, activeBatch } = useTeacherBatch();

  // Upcoming classes of every batch this teacher takes.
  const [upcoming, setUpcoming] = useState<UpcomingSession[] | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    const from = todayKey();
    Promise.all(
      batches.map((b) =>
        api.listSessions(b._id, { from }).then((res) => res.sessions.map((s: Session) => ({ ...s, batchName: b.name })))
      )
    )
      .then((lists) => {
        if (alive) setUpcoming(lists.flat().filter((s) => !hasEnded(s)).sort(bySoonest));
      })
      .catch((err) => {
        if (!alive) return;
        setUpcoming([]);
        setError(err instanceof ApiError ? err.message : "Could not load your sessions");
      });
    return () => {
      alive = false;
    };
  }, [batches]);

  // Attendance of the active batch.
  const [summary, setSummary] = useState<AttendanceSummaryRow[]>([]);
  const [sessionCount, setSessionCount] = useState(0);
  const [unmarked, setUnmarked] = useState(0);

  useEffect(() => {
    if (!activeBatchId) return;
    let alive = true;
    Promise.all([api.batchAttendanceSummary(activeBatchId), api.listSessions(activeBatchId)])
      .then(([att, all]) => {
        if (!alive) return;
        setSummary(att.summary);
        setSessionCount(att.sessionCount);
        setUnmarked(all.sessions.filter((s) => !s.attendanceMarked && hasEnded(s)).length);
      })
      .catch((err) => alive && setError(err instanceof ApiError ? err.message : "Could not load attendance"));
    return () => {
      alive = false;
    };
  }, [activeBatchId]);

  const byStudent = useMemo(() => new Map(summary.map((r) => [r.student, r])), [summary]);
  const marked = summary.filter((r) => r.percentage !== null);
  const average = marked.length
    ? Math.round((marked.reduce((sum, r) => sum + (r.percentage || 0), 0) / marked.length) * 10) / 10
    : null;
  const low = marked.filter((r) => (r.percentage || 0) < 75).length;

  // The students of the active batch, newest first.
  const [students, setStudents] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [q, setQ] = useState("");
  const dq = useDebounced(q, 300);
  const [sortBy, setSortBy] = useState("newest");
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (!activeBatchId) return;
    setLoading(true);
    api
      .batchStudents(activeBatchId, { page, limit, q: dq, sort: sortBy })
      .then((res) => {
        setStudents(res.students);
        setTotal(res.total);
        setTotalPages(res.totalPages);
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load students"))
      .finally(() => setLoading(false));
  }, [activeBatchId, page, limit, dq, sortBy]);

  useEffect(() => {
    setPage(1);
  }, [activeBatchId, dq, sortBy]);

  const shown = showAll ? upcoming || [] : (upcoming || []).slice(0, UPCOMING_SHOWN);

  return (
    <div>
      <h1 className={dashboardStyles.pageTitle}>Teacher dashboard</h1>
      <p className={dashboardStyles.pageSubtitle}>Your classes and students.</p>
      {error && <p className={adminStyles.messageError}>{error}</p>}

      <section className={adminStyles.section} style={{ marginBottom: 20 }}>
        <div className={adminStyles.sectionHead}>
          <div>
            <h2 className={adminStyles.sectionTitle}>Upcoming sessions</h2>
            <p className={adminStyles.sectionSubtitle}>
              {upcoming === null ? "Loading…" : `${upcoming.length} scheduled across your batches`}
            </p>
          </div>
          <Link className={adminStyles.smallButton} style={{ textDecoration: "none" }} href={`/${institute}/dashboard/teacher/sessions`}>
            Schedule a session
          </Link>
        </div>

        {upcoming?.length === 0 && (
          <div className={styles.emptyBlock}>
            <span className={styles.emptyIcon} aria-hidden="true" />
            <p className={styles.emptyText}>No upcoming sessions scheduled yet.</p>
          </div>
        )}
        <UpcomingSessions sessions={shown} />
        {upcoming && upcoming.length > UPCOMING_SHOWN && (
          <button type="button" className={adminStyles.smallButton} style={{ marginTop: 12 }} onClick={() => setShowAll((v) => !v)}>
            {showAll ? "Show fewer" : `Show all ${upcoming.length}`}
          </button>
        )}
      </section>

      <BatchSwitcher />

      <section className={adminStyles.section}>
        <div className={adminStyles.sectionHead}>
          <div>
            <h2 className={adminStyles.sectionTitle}>Attendance record</h2>
            <p className={adminStyles.sectionSubtitle}>{activeBatch?.name}</p>
          </div>
          <Link className={adminStyles.smallButton} style={{ textDecoration: "none" }} href={`/${institute}/dashboard/teacher/attendance`}>
            Mark attendance
          </Link>
        </div>

        <div className={overviewStyles.stats}>
          <div className={overviewStyles.stat}>
            <span>Students</span>
            <strong>{summary.length}</strong>
          </div>
          <div className={overviewStyles.stat}>
            <span>Classes marked</span>
            <strong>{sessionCount}</strong>
          </div>
          <div className={overviewStyles.stat}>
            <span>Average attendance</span>
            <strong>{percentText(average)}</strong>
          </div>
          <div className={overviewStyles.stat}>
            <span>Below 75%</span>
            <strong>{low}</strong>
          </div>
        </div>
        {unmarked > 0 && (
          <p className={adminStyles.messageError}>
            {unmarked} finished class{unmarked === 1 ? " has" : "es have"} no attendance marked.
          </p>
        )}

        <ListToolbar
          search={q}
          onSearch={setQ}
          placeholder="Search by name, email or phone"
          total={total}
          sort={{ key: "sort", label: "Sort by", value: sortBy, onChange: setSortBy, options: [{ value: "newest", label: "Newest first" }, { value: "oldest", label: "Oldest first" }, { value: "name", label: "Name (A-Z)" }] }}
          onClear={() => { setQ(""); setSortBy("newest"); }}
        />
        {loading && students.length === 0 && <p className={adminStyles.empty} role="status">Loading students…</p>}
        {!loading && students.length === 0 && (
          <div className={styles.emptyBlock}>
            <span className={styles.emptyIcon} aria-hidden="true" />
            <p className={styles.emptyText}>{q ? "No students match your search." : "No students in this batch yet."}</p>
          </div>
        )}

        {students.length > 0 && (
          <div className={`${adminStyles.tableWrap} ${styles.tableHoverWrap}`}>
            <table className={adminStyles.table}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Attendance</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => {
                  const row = byStudent.get(s._id);
                  return (
                    <tr key={s._id}>
                      <td style={{ overflowWrap: "anywhere" }}>{s.name}</td>
                      <td style={{ overflowWrap: "anywhere" }}>{s.email}</td>
                      <td>{s.phone || "—"}</td>
                      <td>
                        <span className={overviewStyles.meter}>
                          {row && row.total > 0 ? `${percentText(row.percentage)} · ${row.present} of ${row.total}` : "No data"}
                          <AttendanceMeter percentage={row?.percentage ?? null} />
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <Pagination page={page} totalPages={totalPages} total={total} onPageChange={setPage} limit={limit} onLimitChange={(n) => { setPage(1); setLimit(n); }} />
      </section>
    </div>
  );
}
