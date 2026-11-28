import { ImageResponse } from "next/og";

// The preview card shown when a link is shared on WhatsApp, LinkedIn, X, etc.
export const alt = "InstituteSathi – coaching institute management software for India";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "#047857",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", fontSize: 36, opacity: 0.85 }}>InstituteSathi</div>
        <div style={{ display: "flex", fontSize: 72, lineHeight: 1.15, marginTop: 24 }}>
          Coaching institute management software for India
        </div>
        <div style={{ display: "flex", fontSize: 32, marginTop: 36, opacity: 0.9 }}>
          Admissions · Fees · Attendance · Exams · Leads · Certificates
        </div>
        <div style={{ display: "flex", fontSize: 28, marginTop: 56, opacity: 0.75 }}>institutesathi.com</div>
      </div>
    ),
    size
  );
}
