import type { Metadata } from "next";
import "./i419.css";

export const metadata: Metadata = {
  title: "i419 — The Regional Innovation Engine | Ventergy",
  description:
    "Bridging founders, businesses, universities, professionals and communities together to innovate Northwest Ohio.",
};

const programs = [
  {
    eyebrow: "01 / Inspire",
    title: "Seminars & Workshops",
    description:
      "Inspiring new thinking through expert-led sessions, knowledge sharing and practical workshops.",
    image:
      "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1400&q=85",
    alt: "Seminars & Workshops",
    status: "Glass City Talks",
    isHighlight: true,
  },
  {
    eyebrow: "02 / Accelerate",
    title: "Startup Accelerator",
    description:
      "Helping ambitious founders validate, build and scale businesses through structured programs and mentorship.",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1400&q=85",
    alt: "Startup Accelerator",
    status: "Coming Soon",
    isHighlight: false,
  },
  {
    eyebrow: "03 / Transform",
    title: "Transformation & Innovation",
    description:
      "Empowering organizations to innovate, improve performance and transform through proven frameworks and emerging technologies.",
    image:
      "https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=1400&q=85",
    alt: "Transformation & Innovation",
    status: "On Demand",
    isHighlight: false,
  },
  {
    eyebrow: "04 / Collaborate",
    title: "Co-working Space",
    description:
      "A collaborative workspace for founders, startups, professionals and businesses to work, connect and innovate together.",
    image:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1400&q=85",
    alt: "Co-working Space",
    status: "Coming Soon",
    isHighlight: false,
  },
];

export default function TechhubPage() {
  return (
    <div className="i419-page">
      <main>
        <section className="hero">
          <div className="wrap">
            <div className="hero-inner">
              <div className="brand">
                <span>i</span>419
              </div>
              <small>The Regional Innovation Engine</small>
              <h1>Let&apos;s innovate Northwest Ohio. Together.</h1>
              <p>
                Bridging founders, businesses, universities, professionals and
                communities together to innovate Northwest Ohio.
              </p>
            </div>
          </div>
        </section>

        <section className="mist">
          <div className="wrap">
            <small>Our purpose</small>
            <h2>Connecting people. Unlocking possibilities.</h2>
            <p>
              We bring together ideas, expertise, technology and opportunities to
              inspire entrepreneurship, accelerate business growth and enable
              regional innovation.
            </p>
            <strong>
              Turning insights into action and innovation into real-world impact.
            </strong>
            <p className="meta">
              Inspire · Accelerate · Transform · Collaborate
            </p>
          </div>
        </section>

        <section className="talks-section">
          <div className="wrap split">
            <div>
              <h2>Glass City Talks</h2>
            </div>
            <div>
              <p className="talks-lead">
                Ideas worth exploring. Connections worth making.
              </p>
              <p className="talks-body">
                Inspiring innovation, entrepreneurship and economic growth across
                Northwest Ohio through knowledge sharing and meaningful
                connections.
              </p>
              <p className="talks-meta">
                Biweekly · 90 Minutes · Free to Attend
              </p>
              <span className="talks-button">Coming Soon</span>
            </div>
          </div>
        </section>

        <section>
          <div className="wrap">
            <h2>Our programs</h2>
            <p>
              Creating pathways for people and organizations to learn, build,
              transform and grow.
            </p>
            <div className="grid">
              {programs.map((program) => (
                <article key={program.title} className="card visual-card">
                  <img
                    alt={program.alt}
                    className="editorial"
                    src={program.image}
                  />
                  <small>{program.eyebrow}</small>
                  <h3>{program.title}</h3>
                  <p>{program.description}</p>
                  <span
                    className={
                      program.isHighlight ? "program-link" : "program-status"
                    }
                  >
                    {program.status}
                  </span>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
