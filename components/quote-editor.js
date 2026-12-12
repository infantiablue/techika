"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { maxCoverBytes, quoteCoverPath } from "../lib/quote-fields";
import styles from "./quotes.module.css";

export function QuoteEditor({ quote }) {
  const formRef = useRef(null);
  const submitLock = useRef(false);
  const duplicateDialog = useRef(null);
  const [manual, setManual] = useState(false);
  const [query, setQuery] = useState(quote?.book || "");
  const [search, setSearch] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [searchMessage, setSearchMessage] = useState("");
  const [book, setBook] = useState(quote?.book || "");
  const [author, setAuthor] = useState(quote?.author || "");
  const [cover, setCover] = useState(quote?.has_cover ? quoteCoverPath(quote.id) : "");
  const [coverSelection, setCoverSelection] = useState("");
  const [preview, setPreview] = useState("");
  const [text, setText] = useState(quote?.text || "");
  const [saving, setSaving] = useState(false);
  const submitLabel = quote ? (saving ? "Saving…" : "Save Quote") : (saving ? "Publishing…" : "Publish Quote");
  const [error, setError] = useState("");
  const [duplicate, setDuplicate] = useState(null);

  useEffect(() => {
    if (!search || manual || query.trim().length < 3) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const result = await fetch(`/api/admin/quotes/books/?${new URLSearchParams({ q: query })}`, { signal: controller.signal });
        const data = await result.json();
        if (controller.signal.aborted) return;
        if (!result.ok) throw new Error(data.error);
        setSuggestions(data.books);
        setSearchMessage(data.googleUnavailable
          ? "Google Books is unavailable. You can enter the details manually."
          : data.books.length ? "" : "No books found. Try another search or enter details manually.");
      } catch (error) {
        if (!controller.signal.aborted) setSearchMessage(error.message || "Book search is unavailable.");
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, search, manual]);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  useEffect(() => {
    if (duplicate) duplicateDialog.current?.showModal();
  }, [duplicate]);

  function clearFile() {
    formRef.current.elements.cover.value = "";
    setPreview("");
  }

  function selectBook(result) {
    setBook(result.book);
    setAuthor(result.author);
    setQuery(result.book);
    setCover(result.cover || "");
    setCoverSelection(result.coverSelection || "remove");
    setSearch(false);
    setSearchMessage("");
    setSuggestions([]);
    clearFile();
  }

  function changeBookDetails(setField, value) {
    setField(value);
    setCover("");
    setCoverSelection("remove");
  }

  function uploadCover(event) {
    const file = event.target.files[0];
    setError("");
    if (file && (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > maxCoverBytes)) {
      clearFile();
      setError("Choose a JPEG, PNG, or WebP cover up to 3 MB.");
      return;
    }
    setPreview(file ? URL.createObjectURL(file) : "");
  }

  async function save(allowDuplicate = false) {
    if (submitLock.current || !formRef.current.reportValidity()) return;
    const form = new FormData(formRef.current);
    if (!book.trim() || !author.trim()) {
      setError("Select a book or enter its title and author manually.");
      return;
    }

    if (allowDuplicate) form.set("allowDuplicate", "true");
    if (quote) {
      form.set("id", quote.id);
      form.set("version", quote.revision);
    }
    submitLock.current = true;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/admin/quotes/", { method: "POST", body: form });
      const data = await response.json();
      if (data.duplicate) {
        setDuplicate(data.duplicate);
        return;
      }
      if (!response.ok) throw new Error(data.error || "Could not save the quote.");
      window.location.assign("/admin/quotes/");
    } catch (error) {
      setError(error.message || "Could not save the quote. Try again.");
    } finally {
      submitLock.current = false;
      setSaving(false);
    }
  }

  return <main className={`admin-shell ${styles.editor}`}>
    <Link className={styles.back} href="/admin/quotes/">← Quotes</Link>
    <header className={styles.heading}><h1>{quote ? "Edit quote" : "Add new quote"}</h1></header>
    <form ref={formRef} className={styles.form} onSubmit={(event) => { event.preventDefault(); save(); }}>
      <fieldset className={styles.panel} disabled={saving}>
        <legend>Book Information</legend>
        <label className={styles.check}><input type="checkbox" checked={manual} onChange={(event) => {
          setManual(event.target.checked);
          setSearch(false);
          setSearchMessage("");
          setSuggestions([]);
        }} /> Enter book details manually</label>
        {!manual && <div className={styles.search}>
          <label htmlFor="book-search">Search for Book</label>
          <input id="book-search" value={query} autoComplete="off" type="search"
            placeholder="Type a book title or author (min 3 characters)"
            onChange={(event) => {
              setQuery(event.target.value);
              setSuggestions([]);
              setSearchMessage(event.target.value.trim().length >= 3 ? "Searching…" : "");
              setSearch(true);
            }} />
          <div className={styles.help} role="status">{searchMessage}</div>
          {!!suggestions.length && <ul className={styles.suggestions} aria-label="Book suggestions">
            {suggestions.map((item) => <li key={JSON.stringify([item.book, item.author])}>
              <button type="button" onClick={() => selectBook(item)}>
                <strong>{item.book}</strong><span>{item.author} · {item.source}</span>
              </button>
            </li>)}
          </ul>}
        </div>}
        <div className={styles.columns}>
          <label>Book Title <input name="book" maxLength={300} value={book} onChange={(event) => changeBookDetails(setBook, event.target.value)} readOnly={!manual} required /></label>
          <label>Author <input name="author" maxLength={300} value={author} onChange={(event) => changeBookDetails(setAuthor, event.target.value)} readOnly={!manual} required /></label>
        </div>
        <div className={styles.cover}>
          {(preview || cover) && <img src={preview || cover} alt="Book cover preview" referrerPolicy="no-referrer" />}
          <div>
            <label>Book Cover <input name="cover" type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadCover} /></label>
            <small className={styles.help}>Optional. JPEG, PNG, or WebP up to 3 MB.</small>
            {(preview || cover) && <button className={styles.textButton} type="button" onClick={() => {
              clearFile();
              setCover("");
              setCoverSelection("remove");
            }}>Remove cover</button>}
          </div>
        </div>
        <input name="coverSelection" type="hidden" value={coverSelection} />
      </fieldset>
      <fieldset className={styles.panel} disabled={saving}>
        <legend>Quote Details</legend>
        <label>Quote Content
          <textarea name="text" rows={5} value={text} required maxLength={10000}
            onChange={(event) => setText(event.target.value)} aria-describedby="quote-length" />
        </label>
        <small id="quote-length" className={styles.help}>{text.length.toLocaleString()} characters</small>
        <div className={styles.columns}>
          <label>Page Number (optional) <input name="page" type="number" min="1" max="2147483647" step="1" defaultValue={quote?.page || ""} /></label>
          {quote && <label className={styles.check}><input name="is_public" type="checkbox" defaultChecked={quote.is_public} /> Make this quote public</label>}
        </div>
        {quote && <label className={styles.check}><input name="pinned" type="checkbox" defaultChecked={quote.pinned} /> Pin this quote</label>}
      </fieldset>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <div className={styles.actions}>
        <button className={styles.primary} disabled={saving} type="submit">{submitLabel}</button>
        <Link href="/admin/quotes/" className={styles.secondary}>Cancel</Link>
      </div>
    </form>
    <dialog ref={duplicateDialog} className={styles.dialog} aria-labelledby="duplicate-heading" onClose={() => setDuplicate(null)}>
      {duplicate && <>
        <h2 id="duplicate-heading">This quote is already in your collection</h2>
        <blockquote>{duplicate.text}</blockquote>
        <p>{duplicate.book} · {duplicate.author}{duplicate.page && ` · p. ${duplicate.page}`}</p>
        <div className={styles.actions}>
          <Link href={`/admin/quotes/${duplicate.id}/`} className={styles.secondary}>Open existing quote</Link>
          <button type="button" className={styles.primary} onClick={() => { duplicateDialog.current.close(); save(true); }}>Save anyway</button>
          <button type="button" className={styles.secondary} onClick={() => duplicateDialog.current.close()}>Back</button>
        </div>
      </>}
    </dialog>
  </main>;
}
