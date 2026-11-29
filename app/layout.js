import "./globals.css";
import "./theme.css";
import { GoogleAnalytics } from "@next/third-parties/google";
import { SparklingStars } from "../components/sparkling-stars";
import { siteName, siteUrl } from "../lib/seo";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteName, template: `%s | ${siteName}` },
  icons: { icon: { url: "/favicon.ico", sizes: "48x48" } },
};

export const viewport = { width: "device-width", initialScale: 1, maximumScale: 5, themeColor: "#f6f4ef" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <SparklingStars />
        {children}
        <GoogleAnalytics gaId="G-SKQB1ZFXMY" />
      </body>
    </html>
  );
}
