"use client";

import { useRef, useState } from "react";
import { quoteCoverPath } from "../../lib/quote-fields";
import styles from "../../components/quotes.module.css";
import QuoteContent from "./quote-content";

export default function SurpriseQuote({ deck }) {
  const [quote, setQuote] = useState(null);
  const remaining = useRef([]);
  const card = useRef(null);
  const busy = useRef(false);
  const covers = [];
  for (const item of deck) {
    if (item.has_cover && !covers.some((cover) => cover.book === item.book)) covers.push(item);
    if (covers.length === 3) break;
  }

  async function shuffle() {
    const node = card.current;
    if (busy.current) return;
    busy.current = true;
    try {
      if (!remaining.current.length) {
        remaining.current = deck.filter((item) => item.id !== quote?.id);
      }
      const index = Math.floor(Math.random() * remaining.current.length);
      const [next] = remaining.current.splice(index, 1);
      const animate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (animate) {
        const center = node.querySelector("[data-center]");
        if (center) await center.animate({ translate: ["0", "0 -12px"] }, { duration: 160, fill: "forwards" }).finished;
        await node.animate({ transform: ["perspective(1000px) rotateY(0)", "perspective(1000px) rotateY(90deg)"] },
          { duration: 180, easing: "ease-in" }).finished;
      }
      setQuote(next);
      if (animate) await node.animate({ transform: ["perspective(1000px) rotateY(-90deg)", "perspective(1000px) rotateY(0)"] },
        { duration: 230, easing: "ease-out" }).finished;
    } finally {
      busy.current = false;
    }
  }

  return <aside ref={card} className={`${styles.quote} ${styles.discovery}`} aria-label="Random book passage">
    <div className={styles.reveal} aria-live="polite">
      {quote ? <figure key={quote.id}><QuoteContent quote={quote} /></figure>
        : <div className={styles.invitation}>
          {covers.length > 0 && <div className={styles.fan} aria-hidden="true">
            {covers.map(({ id }, i) => <img key={id} src={quoteCoverPath(id)} loading="lazy" alt=""
              width={82} height={122} data-center={i === Math.floor(covers.length / 2) || undefined} />)}
          </div>}
          <div>
            <h2>A little serendipity</h2>
            <p>Open a book at random and see what you find.</p>
          </div>
        </div>}
    </div>
    {(!quote || deck.length > 1) && <button className={styles.shuffle} type="button" onClick={shuffle}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 6h2c6 0 8 12 14 12h2m-3-3 3 3-3 3M3 18h2c2 0 3.5-1.5 5-3.5M14 9c1.5-2 3-3 5-3h2m-3-3 3 3-3 3" />
      </svg>
      {quote ? "Shuffle again" : "Surprise me"}
    </button>}
  </aside>;
}
