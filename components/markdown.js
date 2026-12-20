import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";
import { PropertyExample, TransportExample } from "./article-examples";
import { DecisionTriageExample } from "./decision-triage-example";
import { PolicyLookupExample } from "./policy-lookup-example";

function Example({ node, ...props }) {
  if (props.name === "property-check") return <PropertyExample />;
  if (props.name === "transport-cost") return <TransportExample />;
  if (props.name === "decision-triage") return <DecisionTriageExample />;
  if (props.name === "policy-lookup") return <PolicyLookupExample />;
  return <fieldset {...props} />;
}

export function Markdown({ children, highlightCode = true }) { return <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={highlightCode ? [rehypeRaw, rehypeHighlight] : [rehypeRaw]} components={{ fieldset: Example, a: ({ href, children: label, ...props }) => <a {...props} href={href} {...(/^https?:\/\//.test(href || "") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{label}</a>, img: ({ alt = "", ...props }) => <img {...props} alt={alt} loading="lazy" decoding="async" />, pre: ({ children: code, ...props }) => <pre {...props} suppressHydrationWarning={!highlightCode}>{code}</pre>, table: ({ children: rows, ...props }) => <div className="markdown-table"><table {...props}>{rows}</table></div> }}>{children}</ReactMarkdown>; }
