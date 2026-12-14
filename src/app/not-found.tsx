import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { ArrowLeft } from "@/components/Icons";
import { Izi } from "@/components/Izi";
import { site } from "@/data/site";
import { shareImage } from "@/lib/seo";

// Next.js adds noindex to 404s itself. The canonical and og:url inherited from the layout point at
// the home page, which would say this missing page is the home page, so both are replaced.
export const metadata: Metadata = {
  title: "Page not found",
  alternates: { canonical: null },
  // Matches the noindex Next.js adds, instead of the layout's "index, follow" contradicting it.
  robots: { index: false, follow: true },
  openGraph: { type: "website", siteName: site.name, title: `Page not found | ${site.name}`, images: [shareImage] },
};

export default function NotFound() {
  return (
    <>
      <Nav />
      <main id="main" className="not-found">
        <div className="container nf-layout">
          <p className="nf-code" aria-hidden="true">404</p>
          <Izi pose="sleepy" className="nf-izi" eager />
          <div className="nf-copy">
            <p className="eyebrow">Page not found</p>
            <h1>This page has <em>moved on.</em></h1>
            <p className="lead">The page you are looking for does not exist or has moved.</p>
            <Link href="/" className="btn"><ArrowLeft size={18} /> Back to home</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
