import { StaticPage } from "../../components/static-page";
import { pageMetadata } from "../../lib/seo";
export const metadata = pageMetadata({ path: "/credits/", title: "Site Credits", description: "Credits for the open-source libraries, icons, and photography used on Truong Phan’s website." });
export default function Credits() { return <StaticPage page="credits" />; }
