"use client";

import { useState } from "react";
import { ApiError } from "@/lib/api";
import adminStyles from "../admin/admin.module.css";

const MAX_BYTES = 900 * 1024;

const EXAMPLE = `{
  "title": "Unit 2 Test",
  "description": "Optional",
  "questions": [
    {
      "question": "What is 12 x 8?",
      "options": ["86", "96", "108"],
      "answer": "96",
      "marks": 2
    }
  ]
}`;

// Picks a JSON file, reads it and hands it to `onImport`. Shows the format and a
// sample file to download.
export default function ExamImport({
  buttonLabel,
  onImport,
  children,
}: {
  buttonLabel: string;
  // Returns the message to show when it worked.
  onImport: (exam: unknown) => Promise<string>;
  // Extra options shown above the button.
  children?: React.ReactNode;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [fileKey, setFileKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setError("");
    setDone("");
    if (file.size > MAX_BYTES) {
      setError("The file is too large (900 KB at most).");
      return;
    }
    let exam: unknown;
    try {
      // Some editors add an invisible mark at the start of the file.
      exam = JSON.parse((await file.text()).replace(/^﻿/, ""));
    } catch (err) {
      setError(`This is not valid JSON: ${err instanceof Error ? err.message : "could not read the file"}`);
      return;
    }
    setBusy(true);
    try {
      setDone(await onImport(exam));
      setFile(null);
      setFileKey((k) => k + 1);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not import the file");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className={adminStyles.form} onSubmit={submit}>
      <label className={`${adminStyles.label} ${adminStyles.fullRow}`}>
        <span>JSON file <span className={adminStyles.required}>*</span></span>
        <input
          key={fileKey}
          className={adminStyles.input}
          style={{ minWidth: 0 }}
          type="file"
          accept=".json,application/json"
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            setError("");
            setDone("");
          }}
          required
        />
      </label>

      <div className={adminStyles.fullRow}>
        <a className={adminStyles.linkButton} href="/samples/exam-sample.json" download="exam-sample.json">
          Download sample file
        </a>
        <details style={{ marginTop: 8 }}>
          <summary className={adminStyles.hint} style={{ cursor: "pointer" }}>
            How to write the file
          </summary>
          <pre
            style={{ margin: "8px 0", padding: 12, overflowX: "auto", fontSize: "0.8rem", borderRadius: 8, border: "1px solid var(--border)", background: "var(--surface-alt)" }}
          >
            {EXAMPLE}
          </pre>
          <ul className={adminStyles.hint} style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>
            <li>Each question needs 2 to 6 options.</li>
            <li>
              <code>answer</code>: the exact option text (&quot;96&quot;), its letter (&quot;B&quot;), or its position written as a number (2 = second option).
            </li>
            <li>
              <code>marks</code> is optional (1 if left out). Up to 200 questions.
            </li>
          </ul>
        </details>
      </div>

      {children}

      <div className={adminStyles.formActions} style={{ flexWrap: "wrap" }}>
        <button className={adminStyles.primaryButton} type="submit" disabled={busy || !file}>
          {busy ? "Importing…" : buttonLabel}
        </button>
      </div>
      {error && (
        <p className={`${adminStyles.messageError} ${adminStyles.fullRow}`} role="alert" style={{ whiteSpace: "pre-wrap" }}>
          {error}
        </p>
      )}
      {done && (
        <p className={`${adminStyles.messageSuccess} ${adminStyles.fullRow}`} role="status">
          {done}
        </p>
      )}
    </form>
  );
}
