import CopyQuote from "./copy-quote";
import styles from "../../components/quotes.module.css";
import { quoteCoverPath } from "../../lib/quote-fields";

export default function QuoteContent({ quote }) {
  return <>
    <div className={styles.tools}>
      <span aria-hidden="true">“</span>
      {quote.pinned && <strong>Pinned</strong>}
      <CopyQuote text={`${quote.text}\n— ${quote.author}, ${quote.book}${quote.page ? `, p. ${quote.page}` : ""}`} />
    </div>
    <blockquote>{quote.text}</blockquote>
    <figcaption>
      {quote.has_cover && <img src={quoteCoverPath(quote.id)} alt="" loading="lazy" width={72} height={106} />}
      <span><cite>{quote.book}</cite><small>{quote.author}{quote.page && ` · p. ${quote.page}`}</small></span>
    </figcaption>
  </>;
}
