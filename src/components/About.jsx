import { about } from "../content.js";

export default function About() {
  return (
    <section className="about" id="about" aria-labelledby="about-title">
      <div className="section">
        <h2 id="about-title">{about.lead}</h2>
        <div className="about-columns">
          <div className="about-prose">
            {about.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <dl className="facts">
            {about.facts.map(([name, text]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
