import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "i419 | Ventergy",
  description:
    "Bridging founders, businesses, universities, professionals and communities together to innovate Northwest Ohio.",
};

export default function TechhubPage() {
  return (
    <div className="studio-page">
      <main>
        <section className="section dark" id="techhub">
          <div className="wrap split">
            <div>
              <p className="tag">Regional Initiative</p>
              <h1>i419</h1>
              <p className="techhub-tagline">Bringing Innovation to Toledo</p>
            </div>
            <p className="lead">
              Bridging founders, businesses, universities, professionals and
              communities together to innovate Northwest Ohio.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <p className="tag">Status</p>
            <h2>Coming Soon</h2>
            <p className="lead">
              We are currently preparing the full i419 experience. Check back
              soon for updates.
            </p>
            <Link className="button" href="/">
              Back to Home
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
