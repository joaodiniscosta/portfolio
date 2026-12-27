import { certificates, degrees } from "../content.js";
import Seal from "./Seal.jsx";

export default function Credentials() {
  return (
    <section className="section credentials" id="credentials" aria-labelledby="credentials-title">
      <h2 id="credentials-title">What I’ve studied</h2>
      <div className="degrees">
        {degrees.map((d) => (
          <article key={d.title} className="degree">
            <Seal text={`${d.title}, ${d.issuer}`} />
            <div>
              <h3>{d.title}</h3>
              <p className="degree-meta">
                {d.issuer}, {d.period}
              </p>
              <ul>
                {d.subjects.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
      <h3 className="certificates-title">Certificates</h3>
      <ul className="certificates">
        {certificates.map((c) => (
          <li key={c.title}>
            <Seal text={`${c.title}, ${c.issuer}, ${c.year}`} line={0.8} />
            <div>
              <p className="certificate-name">{c.title}</p>
              <p className="certificate-meta">
                {c.issuer}, {c.year}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
