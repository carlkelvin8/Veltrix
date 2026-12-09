import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { ArrowLeft } from "@/components/Icons";

export default function NotFound() {
  return (
    <>
      <Nav />
      <main id="main" className="not-found">
        <div className="container">
          <p className="nf-code" aria-hidden="true">404</p>
          <p className="eyebrow">Page not found</p>
          <h1>This page has <em>moved on.</em></h1>
          <p className="lead">The page you are looking for does not exist or has moved.</p>
          <Link href="/" className="btn"><ArrowLeft size={18} /> Back to home</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
