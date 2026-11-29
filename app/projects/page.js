import { StaticPage } from "../../components/static-page";
import { pageMetadata } from "../../lib/seo";
export const metadata = pageMetadata({ path: "/projects/", title: "Independent Web Projects", description: "Explore Truong Phan’s web projects, from FundingPulse and DCA Value to Roadster Club, Wordcy, and WOW Avatars." });
export default function Projects() { return <StaticPage page="projects" />; }
