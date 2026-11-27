"use client";

import { useEffect, useState } from "react";
import { api, ApiError, Batch, Session, StudentAttendance } from "@/lib/api";
import dashboardStyles from "../dashboard.module.css";
import adminStyles from "../admin/admin.module.css";
import studentStyles from "./student.module.css";
import overviewStyles from "../overview.module.css";
import StudentEmptyState from "./StudentEmptyState";
import Pagination from "../Pagination";
import UpcomingSessions from "../UpcomingSessions";
import AttendanceMeter, { percentText } from "../AttendanceMeter";

const SESSION_PAGE_SIZE = 5;
const ATTENDANCE_PAGE_SIZE = 10;

function dateLabel(dateStr: string): string {
  return new Date(dateStr.slice(0, 10) + "T00:00:00").toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export default function StudentOverview() {
  const [batch, setBatch] = useState<Batch | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [sessionsTotal, setSessionsTotal] = useState(0);
  const [sessionsPage, setSessionsPage] = useState(1);
  const [sessionsTotalPages, setSessionsTotalPages] = useState(1);
  const [attendance, setAttendance] = useState<StudentAttendance | null>(null);
  const [attendancePage, setAttendancePage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      api.myStudentBatch(),
      api.studentSessions({ page: sessionsPage, limit: SESSION_PAGE_SIZE }),
      api.studentAttendance({ page: attendancePage, limit: ATTENDANCE_PAGE_SIZE }),
    ])
      .then(([batchRes, sessionsRes, attendanceRes]) => {
        setBatch(batchRes.batch);
        setSessions(sessionsRes.sessions);
        setSessionsTotal(sessionsRes.total);
        setSessionsTotalPages(sessionsRes.totalPages);
        setAttendance(attendanceRes);
        setError("");
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load your dashboard"))
      .finally(() => setLoading(false));
  }, [sessionsPage, attendancePage]);

  if (!loading && !batch && !error) {
    return (
      <div>
        <h1 className={dashboardStyles.pageTitle}>Student dashboard</h1>
        <StudentEmptyState
          title="You're not assigned to a batch yet"
          hint="Ask your admin to assign you one to see your classes and progress here."
        />
      </div>
    );
  }

  const percentage = attendance?.percentage ?? null;

  return (
    <div>
      <h1 className={dashboardStyles.pageTitle}>Student dashboard</h1>
      <p className={dashboardStyles.pageSubtitle}>{batch ? batch.name : "Your classes and progress."}</p>
      {error && <p className={adminStyles.messageError}>{error}</p>}

      <section className={adminStyles.section} style={{ marginBottom: 20 }}>
        <div className={adminStyles.sectionHead}>
          <div>
            <h2 className={adminStyles.sectionTitle}>Upcoming sessions</h2>
            <p className={adminStyles.sectionSubtitle}>
              {loading ? "Loading…" : `${sessionsTotal} scheduled for ${batch?.name || "your batch"}`}
            </p>
          </div>
        </div>

        {!loading && sessions.length === 0 && <StudentEmptyState title="No upcoming sessions scheduled yet" />}
        <UpcomingSessions sessions={sessions} highlight={sessionsPage === 1} />

        {sessionsTotalPages > 1 && (
          <Pagination page={sessionsPage} totalPages={sessionsTotalPages} total={sessionsTotal} onPageChange={setSessionsPage} />
        )}
      </section>

      <section className={adminStyles.section}>
        <div className={adminStyles.sectionHead}>
          <div>
            <h2 className={adminStyles.sectionTitle}>Attendance record</h2>
            <p className={adminStyles.sectionSubtitle}>
              {attendance ? `${attendance.present} of ${attendance.total} sessions attended` : ""}
            </p>
          </div>
        </div>

        {attendance && (
          <>
            <div className={overviewStyles.stats}>
              <div className={overviewStyles.stat}>
                <span>Attendance</span>
                <strong>{percentText(percentage)}</strong>
              </div>
              <div className={overviewStyles.stat}>
                <span>Present</span>
                <strong>{attendance.present}</strong>
              </div>
              <div className={overviewStyles.stat}>
                <span>Missed</span>
                <strong>{attendance.total - attendance.present}</strong>
              </div>
            </div>
            <AttendanceMeter percentage={percentage} />
            {percentage !== null && percentage < 75 && (
              <p className={adminStyles.messageError}>Your attendance is below 75%. Try not to miss the next classes.</p>
            )}
          </>
        )}

        {!loading && (!attendance || attendance.sessions.length === 0) && (
          <StudentEmptyState title="No attendance has been marked yet" />
        )}

        {attendance && attendance.sessions.length > 0 && (
          <div className={`${adminStyles.tableWrap} table-scroll`} style={{ marginTop: 14 }}>
            <table className={adminStyles.table}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Topic</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {attendance.sessions.map((row, i) => (
                  <tr key={row.session?._id || i}>
                    <td>{row.session ? dateLabel(row.session.date) : "—"}</td>
                    <td>{row.session ? `${row.session.startTime} - ${row.session.endTime}` : "—"}</td>
                    <td>{row.session?.topic || "—"}</td>
                    <td>
                      <span className={row.status === "present" ? studentStyles.badgeSuccess : studentStyles.badgeDanger}>
                        {row.status === "present" ? "Present" : "Missed"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {attendance && (
          <Pagination
            page={attendancePage}
            totalPages={attendance.totalPages}
            total={attendance.total}
            onPageChange={setAttendancePage}
          />
        )}
      </section>
    </div>
  );
}
