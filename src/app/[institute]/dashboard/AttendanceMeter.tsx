import styles from "./overview.module.css";

export const attendanceColor = (pct: number | null) =>
  pct === null ? "var(--border-strong)" : pct >= 75 ? "var(--success)" : pct >= 50 ? "var(--warning)" : "var(--danger)";

export const percentText = (pct: number | null | undefined) => (pct === null || pct === undefined ? "No data" : `${pct}%`);

// A thin bar showing an attendance percentage.
export default function AttendanceMeter({ percentage }: { percentage: number | null }) {
  return (
    <span className={styles.bar} aria-hidden="true">
      <span className={styles.barFill} style={{ width: `${percentage ?? 0}%`, background: attendanceColor(percentage) }} />
    </span>
  );
}
