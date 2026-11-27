"use client";

import { CertField, CertFieldKey } from "@/lib/api";
import adminStyles from "./admin.module.css";
import styles from "./certificates.module.css";

const ALIGNS: { value: CertField["align"]; label: string; title: string }[] = [
  { value: "left", label: "Left", title: "Text starts at the point and runs to the right" },
  { value: "center", label: "Centre", title: "Text is centred on the point" },
  { value: "right", label: "Right", title: "Text ends at the point" },
];

const percent = (v: string) => Math.min(100, Math.max(0, Number(v) || 0));

// Every item's line in one place: alignment, exact position, and whether the
// position is the printed line the text sits on or the middle of the text.
export default function CertificateAlignment({
  fields,
  labels,
  selected,
  onSelect,
  onChange,
}: {
  fields: CertField[];
  labels: Record<CertFieldKey, string>;
  selected: number | "qr" | null;
  onSelect: (i: number) => void;
  // index null = every item
  onChange: (index: number | null, patch: Partial<CertField>) => void;
}) {
  return (
    <fieldset className={`${adminStyles.formSection} ${styles.alignPanel}`}>
      <legend className={adminStyles.formSectionTitle}>Line alignment</legend>
      <p className={adminStyles.hint}>
        Set each item by hand. X is left to right and Y is top to bottom, in % of the certificate. You can also click the
        certificate and nudge the selected item with the arrow keys (hold Shift for bigger steps).
      </p>

      {fields.length > 1 && (
        <div className={styles.alignAll}>
          <span>All items:</span>
          {ALIGNS.map((a) => (
            <button key={a.value} type="button" className={styles.segment} onClick={() => onChange(null, { align: a.value })}>
              {a.label}
            </button>
          ))}
          <button type="button" className={styles.segment} onClick={() => onChange(null, { valign: "baseline" })}>
            On line
          </button>
          <button type="button" className={styles.segment} onClick={() => onChange(null, { valign: "middle" })}>
            Middle
          </button>
        </div>
      )}

      <div className={styles.alignList}>
        {fields.map((f, i) => {
          const name = `${labels[f.key]}${f.key === "custom" && f.text ? `: ${f.text.slice(0, 18)}` : ""}`;
          return (
            <div key={i} className={selected === i ? styles.alignRowOn : styles.alignRow}>
              <button type="button" className={styles.alignName} onClick={() => onSelect(i)}>
                {name}
              </button>
              <div className={styles.segments} role="group" aria-label={`${name} alignment`}>
                {ALIGNS.map((a) => (
                  <button
                    key={a.value}
                    type="button"
                    title={a.title}
                    aria-pressed={f.align === a.value}
                    className={f.align === a.value ? styles.segmentOn : styles.segment}
                    onClick={() => {
                      onSelect(i);
                      onChange(i, { align: a.value });
                    }}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
              <div className={styles.alignInputs}>
                <label>
                  X
                  <input
                    className={adminStyles.input}
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={f.x}
                    onFocus={() => onSelect(i)}
                    onChange={(e) => onChange(i, { x: percent(e.target.value) })}
                  />
                </label>
                <label>
                  Y
                  <input
                    className={adminStyles.input}
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={f.y}
                    onFocus={() => onSelect(i)}
                    onChange={(e) => onChange(i, { y: percent(e.target.value) })}
                  />
                </label>
                <select
                  className={adminStyles.select}
                  aria-label={`${name}: what Y means`}
                  value={f.valign || "middle"}
                  onFocus={() => onSelect(i)}
                  onChange={(e) => onChange(i, { valign: e.target.value as CertField["valign"] })}
                >
                  <option value="middle">Y is text middle</option>
                  <option value="baseline">Y is the line</option>
                </select>
                <button
                  type="button"
                  className={styles.segment}
                  title="Put this item in the middle of the page, left to right"
                  onClick={() => {
                    onSelect(i);
                    onChange(i, { x: 50, align: "center" });
                  }}
                >
                  Page centre
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
