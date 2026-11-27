"use client";

import { useEffect, useState } from "react";

// A tool's logo, or its first letter when it has none (or the image fails).
export default function ToolLogo({ name, src, size = 36 }: { name: string; src?: string | null; size?: number }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [src]);

  const box: React.CSSProperties = {
    width: size,
    height: size,
    flexShrink: 0,
    borderRadius: 8,
    border: "1px solid var(--border)",
  };

  if (src && !broken) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" style={{ ...box, objectFit: "contain", background: "#fff" }} onError={() => setBroken(true)} />;
  }
  return (
    <span
      aria-hidden="true"
      style={{ ...box, display: "grid", placeItems: "center", background: "var(--brand-soft)", color: "var(--brand)", fontWeight: 700 }}
    >
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}
