import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "The Studio | Ventergy",
  description:
    "How Ventergy Venture Studio builds independent companies around real operating problems.",
};

const approaches = [
  {
    title: "Venture Lab",
    description:
      "We work with operators and early customers to identify problems, test prototypes, and check demand and delivery through Signal OS.",
  },
  {
    title: "Venture Launch",
    description:
      "We form the founding team, win the first paying customers, and launch the venture as an independent company.",
  },
  {
    title: "Venture Growth",
    description:
      "We help ventures make sales and delivery repeatable, enter new markets, and raise capital when needed.",
  },
];

const teamMembers = [
  { src: "/team-operations.webp", caption: "Venture & Operations" },
  { src: "/team-engineering.webp", caption: "Product & Engineering" },
  { src: "/team-commercial.webp", caption: "Commercial & Partnerships" },
];

const partners = [
  { icon: "◆", label: "Industry" },
  { icon: "◉", label: "Research" },
  { icon: "✳", label: "Community" },
];

export default function StudioPage() {
  return (
    <div className="studio-page">
      <main>
        <section className="intro">
          <div className="wrap">
            <h1>The Studio</h1>
            <p className="lead">
              We solve real-world operating problems and build independent
              companies around the solutions.
            </p>
          </div>
        </section>

        <section className="section approach">
          <div className="wrap">
            <h2>Our approach</h2>
            <div className="grid">
              {approaches.map((item) => (
                <article key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section studio-roster">
          <div className="wrap">
            <h2>The team</h2>
            <div className="grid">
              {teamMembers.map((member) => (
                <figure key={member.caption}>
                  <Image
                    src={member.src}
                    width={480}
                    height={520}
                    alt=""
                    loading="lazy"
                  />
                  <figcaption>{member.caption}</figcaption>
                </figure>
              ))}
            </div>
            <small>Illustrative team portraits</small>
          </div>
        </section>

        <section className="section partner-section">
          <div className="wrap">
            <h2>Our partners</h2>
            <ul
              className="grid partner-marks"
              aria-label="Placeholder partner logos"
            >
              {partners.map((partner) => (
                <li key={partner.label}>
                  <span aria-hidden="true">{partner.icon}</span> {partner.label}
                </li>
              ))}
            </ul>
            <small>Placeholder partner logos</small>
          </div>
        </section>
      </main>
    </div>
  );
}
