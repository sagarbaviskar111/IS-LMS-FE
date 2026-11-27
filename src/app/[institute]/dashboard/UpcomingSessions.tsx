"use client";

import { useEffect, useState } from "react";
import { Session } from "@/lib/api";
import adminStyles from "./admin/admin.module.css";
import styles from "./overview.module.css";
import { todayKey } from "./TodaySessions";

export type UpcomingSession = Session & { batchName?: string };

const pad = (n: number) => String(n).padStart(2, "0");
const calendarDay = (s: Session) => new Date(`${s.date.slice(0, 10)}T00:00:00`);

export const hasEnded = (s: Session, now = new Date()) => {
  const today = todayKey(now);
  const day = s.date.slice(0, 10);
  return day < today || (day === today && `${pad(now.getHours())}:${pad(now.getMinutes())}` >= s.endTime);
};

export const bySoonest = (a: Session, b: Session) =>
  a.date.slice(0, 10).localeCompare(b.date.slice(0, 10)) || a.startTime.localeCompare(b.startTime);

// "Live now", "Starts in 20 min", "Today", "Tomorrow" or "In 4 days".
const when = (s: Session, now: Date): { text: string; live: boolean } => {
  if (hasEnded(s, now)) return { text: "Ended", live: false };
  const start = new Date(`${s.date.slice(0, 10)}T${s.startTime}:00`);
  if (s.date.slice(0, 10) === todayKey(now)) {
    const minutes = Math.ceil((start.getTime() - now.getTime()) / 60000);
    if (minutes <= 0) return { text: "Live now", live: true };
    return { text: minutes < 60 ? `Starts in ${minutes} min` : "Today", live: false };
  }
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((calendarDay(s).getTime() - midnight.getTime()) / 86400000);
  return { text: days === 1 ? "Tomorrow" : `In ${days} days`, live: false };
};

function Row({ s, now, featured }: { s: UpcomingSession; now: Date; featured: boolean }) {
  const day = calendarDay(s);
  const status = when(s, now);
  return (
    <div className={featured ? styles.next : styles.row}>
      <div className={styles.date}>
        <span>{day.toLocaleDateString(undefined, { weekday: "short" })}</span>
        <strong>{day.getDate()}</strong>
        <span>{day.toLocaleDateString(undefined, { month: "short" })}</span>
      </div>
      <div className={styles.info}>
        <span className={status.live ? styles.chipLive : styles.chip}>
          {featured && !status.live ? `Next class · ${status.text}` : status.text}
        </span>
        <p className={styles.topic}>{s.topic}</p>
        <p className={styles.meta}>
          {s.startTime} - {s.endTime}
          {s.batchName ? ` · ${s.batchName}` : ""}
          {s.notes ? ` · ${s.notes}` : ""}
        </p>
      </div>
      <div className={styles.actions}>
        {s.meetingLink && status.text !== "Ended" ? (
          <a
            className={`${featured || status.live ? adminStyles.primaryButton : adminStyles.smallButton} ${styles.join}`}
            href={s.meetingLink}
            target="_blank"
            rel="noreferrer"
          >
            Join
          </a>
        ) : (
          featured && <span className={styles.meta}>No meeting link yet</span>
        )}
      </div>
    </div>
  );
}

// Classes in the order they happen; the next one still to finish is highlighted.
export default function UpcomingSessions({
  sessions,
  highlight = true,
}: {
  // Already sorted soonest first.
  sessions: UpcomingSession[];
  highlight?: boolean;
}) {
  // Keeps "Starts in 5 min" and "Live now" current while the page stays open.
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const next = highlight ? sessions.find((s) => !hasEnded(s, now)) : undefined;
  const ordered = next ? [next, ...sessions.filter((s) => s._id !== next._id)] : sessions;

  return (
    <div className={styles.list}>
      {ordered.map((s) => (
        <Row key={s._id} s={s} now={now} featured={s._id === next?._id} />
      ))}
    </div>
  );
}
