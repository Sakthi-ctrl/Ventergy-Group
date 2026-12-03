import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "i419 | Ventergy",
  description:
    "Bridging founders, businesses, universities, professionals and communities together to innovate Northwest Ohio.",
};

const pillars = [
  {
    title: "Venture building",
    description:
      "Bring founders and local partners together to test ideas and build companies.",
  },
  {
    title: "Startup acceleration",
    description:
      "Help startups find early customers and prepare for growth.",
  },
  {
    title: "Technology adoption",
    description:
      "Help local businesses put new technology to work through practical pilots and workshops.",
  },
];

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
            <h2>What we’re building</h2>
            <div className="grid">
              {pillars.map((pillar) => (
                <article key={pillar.title}>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
