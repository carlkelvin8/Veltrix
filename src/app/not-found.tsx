import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { ArrowLeft } from "@/components/Icons";
import { Izi } from "@/components/Izi";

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
