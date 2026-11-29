import { StaticPage } from "../../components/static-page";
import { pageMetadata } from "../../lib/seo";
export const metadata = pageMetadata({ path: "/projects/", title: "Independent Web Projects", description: "Explore Truong Phan’s web projects, including Wordcy, the DCA Value calculator, WOW Avatars, and an open-source Hacker News reader." });
export default function Projects() { return <StaticPage page="projects" />; }
