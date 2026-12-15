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
  {
    src: "/paul-jacoby-jr.jpg",
    name: "Paul Jacoby Jr.",
    role: "Chief Executive Officer",
  },
  {
    src: "/paul-jacoby-sr.jpg",
    name: "Paul Jacoby Sr.",
    role: "Business Advisor",
  },
  {
    src: "/ramshankar-cs.jpg",
    name: "Ramshankar C S",
    role: "Strategy & Innovation Advisor",
  },
];

const partners = [
  {
    name: "Jacoby Group",
    src: "/jacoby-group.png",
    href: "https://www.jacoby-group.com/index.html",
  },
  {
    name: "Northstar Factory",
    src: "/northstar-factory.png",
    href: "https://www.northstar-factory.com/",
    imageClassName: "partner-logo-medium",
  },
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
                <figure key={member.name}>
                  <Image
                    src={member.src}
                    width={480}
                    height={520}
                    alt={member.name}
                    loading="lazy"
                  />
                  <figcaption>
                    {member.name}
                    <span className="team-role">{member.role}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section className="section partner-section">
          <div className="wrap">
            <h2>Our partners</h2>
            <ul className="grid partner-marks" aria-label="Partner logos">
              {partners.map((partner) => (
                <li key={partner.name}>
                  <a
                    href={partner.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={partner.name}
                  >
                    <Image
                      src={partner.src}
                      alt={partner.name}
                      width={260}
                      height={90}
                      className={partner.imageClassName}
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}
