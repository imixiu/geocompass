import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GeoCompass — SEO & GEO Playbooks for the AI Search Era",
  description: "Practitioner-grade SEO & GEO (Generative Engine Optimization) guides — AI search visibility, answer engine optimization, technical SEO, and link building playbooks.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" type="image/png" href="/favicon.png" />
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-95PY8PSZ0Y"></script>
        <script dangerouslySetInnerHTML={{ __html: "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-95PY8PSZ0Y');" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
