"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, Role } from "@/lib/api";
import { canOpenPage } from "@/lib/permissions";
import ThemeToggle from "@/components/ThemeToggle";
import BrandLogo from "@/components/BrandLogo";
import BrandStyle from "@/components/BrandStyle";
import TableCards from "./TableCards";
import BillingBanner from "./BillingBanner";
import ProfileEditModal from "./ProfileEditModal";
import PushPrompt from "./PushPrompt";
import { onPushMessage } from "@/lib/push";
import styles from "./dashboard.module.css";

interface NavItem {
  href: string;
  label: string;
  badge?: number;
}

interface NavSection {
  // Omitted for a section that shouldn't show a header (e.g. the lone
  // "Overview" link, or roles with too few items to bother grouping).
  title?: string;
  items: NavItem[];
}

function getNavSections(
  base: string,
  role: Role,
  pendingCount: number,
  unreadCount: number,
  chatUnreadCount: number
): NavSection[] {
  const notifications = { href: `${base}/dashboard/${role}/notifications`, label: "Notifications", badge: unreadCount };
  const network = { href: `${base}/dashboard/${role}/network`, label: "Class Network", badge: chatUnreadCount };

  switch (role) {
    // Menus are grouped by what people do together, most-used first:
    // related pages sit under one heading instead of one long flat list.
    case "superadmin":
      return [
        { items: [{ href: `${base}/dashboard/superadmin`, label: "Overview" }] },
        {
          title: "Business",
          items: [
            { href: `${base}/dashboard/superadmin/pricing`, label: "Plans & Pricing" },
            { href: `${base}/dashboard/superadmin/institutes`, label: "Institutes & Billing" },
            { href: `${base}/dashboard/superadmin/demo-requests`, label: "Demo Requests" },
            { href: `${base}/dashboard/superadmin/portfolios`, label: "Student Portfolios" },
          ],
        },
        {
          title: "Website",
          items: [
            { href: `${base}/dashboard/superadmin/testimonials`, label: "Landing Reviews" },
            { href: `${base}/dashboard/superadmin/job-emails`, label: "Job Email Contacts" },
          ],
        },
        {
          title: "Platform",
          items: [{ href: `${base}/dashboard/superadmin/email`, label: "Email Settings" }, notifications],
        },
      ];
    case "admin":
      return [
        { items: [{ href: `${base}/dashboard/admin`, label: "Overview" }] },
        {
          title: "Admissions",
          items: [
            { href: `${base}/dashboard/admin/leads`, label: "Leads" },
            { href: `${base}/dashboard/admin/inquiry-forms`, label: "Inquiry Forms" },
            { href: `${base}/dashboard/admin/pending`, label: "Pending Approvals", badge: pendingCount },
          ],
        },
        {
          title: "People",
          items: [
            { href: `${base}/dashboard/admin/students`, label: "Students" },
            { href: `${base}/dashboard/admin/groups`, label: "Student Groups" },
            { href: `${base}/dashboard/admin/teachers`, label: "Teachers" },
            { href: `${base}/dashboard/admin/telecallers`, label: "Telecallers" },
          ],
        },
        {
          title: "Academics",
          items: [
            { href: `${base}/dashboard/admin/courses`, label: "Courses" },
            { href: `${base}/dashboard/admin/batches`, label: "Batches" },
          ],
        },
        {
          title: "Finance & Records",
          items: [
            { href: `${base}/dashboard/admin/finance`, label: "Finance" },
            { href: `${base}/dashboard/admin/certificates`, label: "Certificates" },
            { href: `${base}/dashboard/admin/placements`, label: "Job Placements" },
          ],
        },
        {
          title: "Workspace",
          items: [
            { href: `${base}/dashboard/admin/tools`, label: "Tools" },
            { href: `${base}/dashboard/admin/subadmins`, label: "Sub-admins" },
            { href: `${base}/dashboard/admin/billing`, label: "Plan & Billing" },
            { href: `${base}/dashboard/admin/settings`, label: "Settings" },
            notifications,
          ],
        },
      ];
    case "teacher":
      return [
        { items: [{ href: `${base}/dashboard/teacher`, label: "Overview" }] },
        {
          title: "Classes",
          items: [
            { href: `${base}/dashboard/teacher/sessions`, label: "Sessions" },
            { href: `${base}/dashboard/teacher/attendance`, label: "Attendance" },
            { href: `${base}/dashboard/teacher/syllabus`, label: "Syllabus" },
            { href: `${base}/dashboard/teacher/materials/recordings`, label: "Session Recording" },
            { href: `${base}/dashboard/teacher/materials/study`, label: "Study Material" },
          ],
        },
        {
          title: "Assessments",
          items: [
            { href: `${base}/dashboard/teacher/exams`, label: "Exams" },
            { href: `${base}/dashboard/teacher/assignments`, label: "Assignments" },
          ],
        },
        {
          title: "Connect & Tools",
          items: [network, notifications, { href: `${base}/dashboard/teacher/tools`, label: "Tools" }],
        },
      ];
    case "student":
      return [
        { items: [{ href: `${base}/dashboard/student`, label: "Overview" }] },
        {
          title: "Learning",
          items: [
            { href: `${base}/dashboard/student/syllabus`, label: "Syllabus" },
            { href: `${base}/dashboard/student/materials/recordings`, label: "Session Recording" },
            { href: `${base}/dashboard/student/materials/study`, label: "Study Material" },
            { href: `${base}/dashboard/student/assignments`, label: "Assignments" },
            { href: `${base}/dashboard/student/exams`, label: "Exams" },
          ],
        },
        {
          title: "My Records",
          items: [
            { href: `${base}/dashboard/student/payments`, label: "Payments" },
            { href: `${base}/dashboard/student/certificates`, label: "My Certificates" },
            { href: `${base}/dashboard/student/documents`, label: "My Documents" },
          ],
        },
        {
          title: "Career",
          items: [
            { href: `${base}/dashboard/student/placements`, label: "Job Placements" },
            { href: `${base}/dashboard/student/tools`, label: "Tools" },
          ],
        },
        { title: "Connect", items: [network, notifications] },
      ];
    case "telecaller":
      return [
        { items: [{ href: `${base}/dashboard/telecaller`, label: "Overview" }] },
        {
          title: "Leads",
          items: [
            { href: `${base}/dashboard/telecaller/leads`, label: "My Leads" },
            { href: `${base}/dashboard/telecaller/inquiry-forms`, label: "Inquiry Forms" },
          ],
        },
        {
          title: "Communication",
          items: [{ href: `${base}/dashboard/telecaller/quick-messages`, label: "Quick Messages" }, notifications],
        },
      ];
    default:
      return [{ items: [{ href: `${base}/dashboard/${role}`, label: "Overview" }, notifications] }];
  }
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, institute, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const params = useParams<{ institute: string }>();
  const base = `/${params.institute}`;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [chatUnreadCount, setChatUnreadCount] = useState(0);
  // Changes when the unread badges should be fetched again.
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") setTick((t) => t + 1);
    };
    const timer = setInterval(refresh, 30000);
    document.addEventListener("visibilitychange", refresh);
    const stop = onPushMessage(() => setTick((t) => t + 1));
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      stop();
    };
  }, []);

  // Modals render in a portal on <body>, outside this shell — scope the brand
  // palette to <body> too so they pick up the institute colours.
  const hasBrand = !!institute?.brandColor;
  useEffect(() => {
    if (!hasBrand) return;
    document.body.setAttribute("data-brand-scope", "");
    return () => document.body.removeAttribute("data-brand-scope");
  }, [hasBrand]);

  // Drawer behaviour (phone / tablet): close on route change, Esc, or when the
  // viewport grows back to the desktop layout; lock page scroll while open;
  // move focus into the drawer and give it back to the menu button on close.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const mq = window.matchMedia("(min-width: 1025px)");
    const onMq = () => mq.matches && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const opener = menuButtonRef.current;
    drawerCloseRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
      document.body.style.overflow = prevOverflow;
      opener?.focus();
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!loading && !user) {
      router.push(`${base}/login`);
    }
  }, [loading, user, router, base]);

  useEffect(() => {
    if (user?.role !== "admin") return;
    // Only the accurate `total` is needed for the badge — smallest possible page.
    api
      .listUsers({ status: "pending", limit: 1 })
      .then((res) => setPendingCount(res.total))
      .catch(() => {});
  }, [user, pathname]);

  useEffect(() => {
    if (!user) return;
    api
      .unreadNotificationCount()
      .then((res) => setUnreadCount(res.count))
      .catch(() => {});
  }, [user, pathname, tick]);

  useEffect(() => {
    if (user?.role !== "student" && user?.role !== "teacher") return;
    api
      .chatUnreadSummary()
      .then((res) => setChatUnreadCount(res.total))
      .catch(() => {});
  }, [user, pathname, tick]);

  if (loading || !user) {
    return <div className={styles.loading}>Loading...</div>;
  }

  // A sub-admin only sees the pages their admin gave them.
  const navSections = getNavSections(base, user.role, pendingCount, unreadCount, chatUnreadCount)
    .map((section) => ({ ...section, items: section.items.filter((item) => canOpenPage(user, item.href)) }))
    .filter((section) => section.items.length > 0);
  const baseHref = `${base}/dashboard/${user.role}`;

  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const sidebarContent = (
    <>
      <div className={styles.brand}>
        <BrandLogo height={32} />
        <button
          type="button"
          ref={drawerCloseRef}
          className={styles.drawerClose}
          onClick={() => setMenuOpen(false)}
          aria-label="Close menu"
        >
          ×
        </button>
      </div>

      <nav className={styles.nav}>
        {navSections.map((section, i) => (
          <div className={styles.navSection} key={section.title || `section-${i}`}>
            {section.title && <p className={styles.navSectionTitle}>{section.title}</p>}
            {section.items.map((item) => {
              const isActive =
                item.href === pathname || (item.href !== baseHref && pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={isActive ? styles.navItemActive : styles.navItem}
                >
                  <span className={styles.navDot} />
                  {item.label}
                  {!!item.badge && <span className={styles.navBadge}>{item.badge}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className={styles.userBlock}>
        <button
          type="button"
          className={styles.userRow}
          onClick={() => setProfileOpen(true)}
          title="Edit profile"
        >
          <div className={styles.avatar}>
            {user.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.avatarUrl} alt={user.name} />
            ) : (
              initials
            )}
          </div>
          <div className={styles.userInfo}>
            <div className={styles.userName}>{user.name}</div>
            <div className={styles.userRole}>{user.subadmin ? "sub-admin" : user.role}</div>
          </div>
        </button>
        <button className={styles.logoutButton} onClick={logout}>
          Logout
        </button>
      </div>
    </>
  );

  return (
    <div className={styles.pageShell} data-brand-scope="">
      <BrandStyle color={institute?.brandColor} />
      <TableCards />
      <header className={styles.topBrandBar}>
        <div className={styles.topBrandSide}>
          <BrandLogo height={28} />
        </div>
        <div className={styles.topBrandSide}>
          {institute &&
            (institute.logoUrl ? (
              <span className={styles.instituteLogoChip}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={institute.logoUrl} alt={institute.name} className={styles.instituteLogo} />
              </span>
            ) : (
              <span className={styles.topBrandText}>{institute.name}</span>
            ))}
          <ThemeToggle />
        </div>
      </header>

      <div className={styles.shell}>
        <aside
          id="dashboard-drawer"
          className={`${styles.sidebar} ${menuOpen ? styles.sidebarOpen : ""}`}
          aria-label="Main navigation"
        >
          {sidebarContent}
        </aside>

        <div
          className={`${styles.overlay} ${menuOpen ? styles.overlayOpen : ""}`}
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />

        <div className={styles.content}>
          <div className={styles.topbar}>
            <button
              type="button"
              ref={menuButtonRef}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="dashboard-drawer"
              className={styles.menuButton}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span />
            </button>
            <BrandLogo height={26} className={styles.topbarBrand} />
            <div className={styles.topbarActions}>
              {institute &&
                (institute.logoUrl ? (
                  <span className={styles.topbarInstitute}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={institute.logoUrl} alt={institute.name} />
                  </span>
                ) : (
                  <span className={`${styles.topbarInstitute} ${styles.topbarInstituteText}`}>{institute.name}</span>
                ))}
              <ThemeToggle />
              <button
                type="button"
                className={styles.avatarButton}
                onClick={() => setProfileOpen(true)}
                title="Edit profile"
                aria-label="Edit profile"
              >
                <div className={styles.avatar}>
                  {user.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.avatarUrl} alt={user.name} />
                  ) : (
                    initials
                  )}
                </div>
              </button>
            </div>
          </div>

          <main className={styles.main}>
            <BillingBanner base={base} role={user.role} />
            <PushPrompt userId={user._id} />
            {canOpenPage(user, pathname) ? (
              children
            ) : (
              <div>
                <h1 className={styles.pageTitle}>No access</h1>
                <p className={styles.pageSubtitle}>
                  Your sub-admin account can&apos;t open this page. Ask {user.subadmin?.adminName || "the admin"} if you need it.
                </p>
              </div>
            )}
          </main>
        </div>
      </div>

      {profileOpen && <ProfileEditModal user={user} onClose={() => setProfileOpen(false)} />}
    </div>
  );
}
