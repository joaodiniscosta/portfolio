import { roles } from "../content.js";

export default function Experience() {
  return (
    <section className="section experience" id="experience" aria-labelledby="experience-title">
      <h2 id="experience-title">Where I’ve worked</h2>
      <ol className="roles">
        {roles.map((role, i) => (
          <li key={role.title} className="role">
            <p className="role-period">{role.period}</p>
            <div className="role-body">
              <h3>{role.title}</h3>
              <p className="role-company">{role.company}</p>
              <p className="role-summary">{role.summary}</p>
              <details open={i === 0}>
                <summary>What I {i === 0 ? "do" : "did"} there</summary>
                <dl>
                  {role.points.map(([name, text]) => (
                    <div key={name}>
                      <dt>{name}</dt>
                      <dd>{text}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
