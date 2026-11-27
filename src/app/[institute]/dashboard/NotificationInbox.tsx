"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, Notification } from "@/lib/api";
import { onPushMessage } from "@/lib/push";
import { PushStatus } from "./PushPrompt";
import adminStyles from "./admin/admin.module.css";
import Pagination from "./Pagination";

const PAGE_SIZE = 10;

function senderLabel(n: Notification): string {
  const name = typeof n.sender === "object" ? n.sender.name : "Someone";
  return `${name} (${n.senderRole})`;
}

export default function NotificationInbox({ refreshKey }: { refreshKey?: number }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user, institute } = useAuth();
  const router = useRouter();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listNotifications({ page, limit: PAGE_SIZE });
      setNotifications(res.notifications);
      setTotalPages(res.totalPages);
      setTotal(res.total);
      setUnreadCount(res.unreadCount);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  useEffect(() => onPushMessage(load), [load]);

  // The page a notification is about, when it has one other than this inbox.
  const pageOf = (n: Notification) =>
    n.link && n.link !== "notifications" && user && institute?.slug
      ? `/${institute.slug}/dashboard/${user.role}/${n.link}`
      : null;

  const open = async (n: Notification, href: string) => {
    if (!n.read) await api.markNotificationRead(n._id).catch(() => {});
    router.push(href);
  };

  const markRead = async (id: string) => {
    await api.markNotificationRead(id);
    load();
  };

  const markAllRead = async () => {
    await api.markAllNotificationsRead();
    load();
  };

  return (
    <section className={adminStyles.section}>
      <div className={adminStyles.sectionHead}>
        <div>
          <h2 className={adminStyles.sectionTitle}>Notifications</h2>
          <p className={adminStyles.sectionSubtitle}>
            {total} total{unreadCount > 0 ? ` · ${unreadCount} unread` : ""}
          </p>
        </div>
        {unreadCount > 0 && (
          <button className={adminStyles.smallButton} type="button" onClick={markAllRead}>
            Mark all as read
          </button>
        )}
      </div>

      <PushStatus />

      {loading && notifications.length === 0 && <p className={adminStyles.empty}>Loading...</p>}
      {!loading && notifications.length === 0 && (
        <p className={adminStyles.empty}>No notifications yet. New messages and alerts will appear here.</p>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 4 }}>
        {notifications.map((n) => (
          <div
            key={n._id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 12,
              padding: "12px 14px",
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--border)",
              background: n.read ? "var(--surface)" : "var(--brand-soft)",
            }}
          >
            <div style={{ minWidth: 0 }}>
              <p style={{ fontWeight: n.read ? 500 : 700, color: "var(--foreground)", margin: 0, wordBreak: "break-word" }}>
                {n.title}
              </p>
              <p style={{ color: "var(--muted)", fontSize: "0.88rem", margin: "4px 0", wordBreak: "break-word", whiteSpace: "pre-wrap" }}>{n.message}</p>
              <p style={{ color: "var(--muted)", fontSize: "0.75rem", margin: 0 }}>
                From {senderLabel(n)} · {new Date(n.createdAt).toLocaleString()}
              </p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, flexShrink: 0, height: "fit-content" }}>
              {pageOf(n) && (
                <button className={adminStyles.smallButton} onClick={() => open(n, pageOf(n)!)} type="button">
                  View
                </button>
              )}
              {!n.read && (
                <button className={adminStyles.smallButton} onClick={() => markRead(n._id)} type="button">
                  Mark read
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <Pagination page={page} totalPages={totalPages} total={total} onPageChange={setPage} />
    </section>
  );
}
