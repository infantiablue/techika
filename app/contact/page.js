import { StaticPage } from "../../components/static-page";
import { pageMetadata } from "../../lib/seo";
export const metadata = pageMetadata({ path: "/contact/", title: "Contact", description: "Find Truong Phan’s email address and X profile for questions about his writing and web projects." });
export default function Contact() { return <StaticPage page="contact" />; }
