"use client";

import { useEffect, useState } from "react";
import styles from "../../components/quotes.module.css";

export default function CopyQuote({ text }) {
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 2400);
    return () => clearTimeout(timer);
  }, [message]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Copied");
    } catch {
      setMessage("Copy failed");
    }
  }

  return <button className={styles.copy} type="button" onClick={copy} title="Copy quote and source" aria-label="Copy quote and source">
    <span role="status">{message}</span>
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <rect x="8" y="8" width="12" height="13" rx="2" />
      <path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2" />
    </svg>
  </button>;
}
