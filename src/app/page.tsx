import Image from "next/image";
import Link from "next/link";

const projectAreas = [
  { src: "/smart-energy.webp", title: "Smart Energy" },
  { src: "/services.webp", title: "Service Tech" },
  { src: "/civil-defense.webp", title: "Civil Defense" },
  { src: "/enterprise-ai.webp", title: "Enterprise AI" },
  { src: "/advanced-manufacturing.webp", title: "Advanced Manufacturing" },
  { src: "/growth-marketing.webp", title: "Growth Marketing" },
];

export default function HomePage() {
  return (
    <main>
      <section className="intro">
        <div className="wrap">
          <h1>Ventergy Venture Studio</h1>
          <p className="lead">
            We collaborate with industry leaders, founders, and early adopters
            to turn complex real-world challenges into innovative solutions,
            scaling them into independent companies.
          </p>
        </div>
      </section>

      <section className="projects" id="projects" aria-label="Projects">
        <div className="wrap">
          <ul className="grid project-areas">
            {projectAreas.map((area) => (
              <li key={area.title}>
                <Image
                  src={area.src}
                  width={480}
                  height={520}
                  alt=""
                  loading="lazy"
                />
                <h2>{area.title}</h2>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" id="studio">
        <div className="wrap split">
          <div>
            <p className="tag">The Studio</p>
            <h2>Together we grow!</h2>
          </div>
          <div className="section-copy">
            <p className="lead">
              Operators, marketers, engineers, founders, and early customers
              build and test ideas together in our labs, then bring solutions to
              market that can scale.
            </p>
            <Link
              className="button"
              href="/studio"
              aria-label="Explore the Studio"
            >
              Explore
            </Link>
          </div>
        </div>
      </section>

      <section className="section dark" id="techhub">
        <div className="wrap split">
          <div>
            <p className="tag">Regional Initiative</p>
            <h2>Innovate 41 North</h2>
          </div>
          <div className="section-copy">
            <p className="lead">
              Bridging founders, businesses, universities, professionals and
              communities together to innovate Northwest Ohio.
            </p>
            <Link
              className="button"
              href="/techhub"
              aria-label="Explore Innovate 41 North"
            >
              Explore
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
